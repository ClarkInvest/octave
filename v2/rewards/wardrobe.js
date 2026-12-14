/* La garde-robe de l'avatar (2.22) : les pièces de départ, plus celles que prêtent les personnages
   possédés. Une pièce prêtée par plusieurs personnages à l'identique n'existe qu'une fois.
   Piece = { key, slot, part, opts, from, lenders } ; key = « idDuPremierPrêteur:emplacement ». */
import { CHARACTERS } from './collection.js';
import { WEAR_SLOTS } from '../store-avatar.js';
import { figure } from '../ui/rig.js';

export const FACE = {
  skins: ['#F3D2B5', '#E8B894', '#D9A47C', '#C68B62', '#8D5A3B', '#5A3A28'],
  hairs: ['court', 'ras', 'houppe', 'boucles', 'pics', 'long', 'queue', 'aucun'],
  hairColors: ['#120C0A', '#3B2A20', '#7A4A2A', '#B5562A', '#E8C77A', '#C9C2DE', '#7B5CFF', '#FF3DCB'],
  eyes: ['#3A2A1E', '#2E6A5A', '#3A5A9A', '#5A3A22'],
  glasses: [null, 'lunettes', 'soleil']
};
export const PALETTE = ['#7B5CFF', '#FF3DCB', '#62E6E8', '#FFB547', '#E2554B', '#3DDC84', '#4B4F6E', '#1B1830', '#F4F1FF'];

const dep = (slot, name, part, opts = {}) => ({ key: 'depart:' + name, slot, part, opts, from: 'depart', lenders: [] });
export const STARTER = {
  top: [dep('top', 'tee', 'tee'), dep('top', 'tee-long', 'tee', { long: true }), dep('top', 'sweat', 'sweat')],
  legs: [dep('legs', 'pantalon', 'pantalon'), dep('legs', 'short', 'short')],
  shoes: [dep('shoes', 'baskets', 'baskets')]
};
/* tour et cheval (pièces d'échecs) et queue, pattes : faits pour un corps d'animal ou de pièce ; les 25 autres coiffes, vues sur une tête humaine, tiennent bien (cristaux, casque compris) */
export const EXCLUDE = { hat: ['tour', 'cheval'], back: ['queue'], shoes: ['pattes'] };

const same = (a, b) => JSON.stringify(Object.entries(a || {}).sort()) === JSON.stringify(Object.entries(b || {}).sort());

/** Les pièces prêtées, une fois chacune : list = [{ id, slot, part, opts }] dans l'ordre des personnages. */
export function dedupe(list) {
  const out = [];
  for (const { id, slot, part, opts } of list) {
    const twin = out.find((p) => p.slot === slot && p.part === part && same(p.opts, opts));
    if (twin) twin.lenders.push(id);
    else out.push({ key: id + ':' + slot, slot, part, opts: opts || {}, from: id, lenders: [id] });
  }
  return out;
}

/** Sépare les pièces selon la possession : { slot: { mine, toWin } }. `from` = le premier prêteur possédé. */
export function split(pieces, owns) {
  const w = {};
  for (const slot of WEAR_SLOTS) w[slot] = { mine: (STARTER[slot] || []).slice(), toWin: [] };
  for (const p of pieces) {
    const lender = p.lenders.find(owns);
    if (lender) w[p.slot].mine.push({ ...p, from: lender });
    else w[p.slot].toWin.push({ ...p, from: p.lenders[0] });
  }
  return w;
}

const LENT = dedupe(CHARACTERS.flatMap((c) => WEAR_SLOTS.flatMap((slot) => {
  const v = c.look && c.look[slot];
  return v && !(EXCLUDE[slot] || []).includes(v[0]) ? [{ id: c.id, slot, part: v[0], opts: v[1] || {} }] : [];
})));
const BY_KEY = new Map([...Object.values(STARTER).flat(), ...LENT].map((p) => [p.key, p]));

export const wardrobe = (owns) => split(LENT, owns);
export const pieceByKey = (key) => BY_KEY.get(key) || null;

const COLORABLE = new Map();
/** La pièce change-t-elle de dessin quand on change `color` ? */
export function colorable(slot, part) {
  const k = slot + ':' + part;
  if (!COLORABLE.has(k)) {
    const draw = (color) => figure({ head: ['humain', {}], [slot]: [part, { color }] });
    COLORABLE.set(k, draw('#111111') !== draw('#EEEEEE'));
  }
  return COLORABLE.get(k);
}

const FALLBACK = { top: 'tee', legs: 'pantalon', shoes: 'baskets' };
const usable = (p, owns) => p && (p.from === 'depart' || p.lenders.some(owns));

/** Le `look` de figure() pour un avatar : une pièce possédée ou, à défaut, la pièce de départ. */
export function avatarLook(avatar, owns) {
  const a = avatar || {};
  const look = { skin: a.skin, head: ['humain', { hair: a.hair, color: a.hairColor, eyes: a.eyes }] };
  if (a.glasses === 'lunettes') look.head[1].glasses = '#2A2545';
  if (a.glasses === 'soleil') look.head[1].shades = '#120C0A';
  for (const slot of WEAR_SLOTS) {
    const w = a.wear && a.wear[slot];
    let p = w && pieceByKey(w.key);
    if (!usable(p, owns)) p = null;
    if (p) look[slot] = [p.part, w.color && colorable(slot, p.part) ? { ...p.opts, color: w.color } : { ...p.opts }];
    else if (FALLBACK[slot]) look[slot] = [FALLBACK[slot], w && w.color ? { color: w.color } : {}];
  }
  return look;
}
