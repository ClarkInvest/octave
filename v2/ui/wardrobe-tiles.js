/* Les vignettes et les pastilles de l'atelier (2.22) : une pièce posée sur un mannequin au visage de l'avatar,
   recadré sur son emplacement (valeurs de la maquette A). Les vignettes ne respirent pas (voir atelier.css). */
import { esc } from './dom.js';
import { figure } from './rig.js';
import { avatarLook, FACE, PALETTE } from '../rewards/wardrobe.js';
import { characterById } from '../rewards/collection.js';
import { howToGet } from '../rewards/earn.js';

export const CROP = { hat: '34 2 52 52', top: '22 56 76 76', legs: '30 112 58 92', shoes: '30 184 58 30', back: '0 34 120 186', hand: '40 50 80 130', visage: '36 14 46 52' };
const crop = (svg, slot) => svg.replace('viewBox="0 0 120 220"', 'viewBox="' + CROP[slot] + '"');

/* des habits neutres, pour que la pièce essayée ressorte */
const NEUTRAL = { top: ['tee', { color: '#3A3550' }], legs: ['pantalon', { color: '#2B2640' }], shoes: ['baskets', { color: '#2B2640' }] };
/** Le visage de l'avatar, sans ses habits. */
export const faceLook = (a) => ({ ...avatarLook({ ...a, wear: {} }, () => false), ...NEUTRAL });

const on = (yes) => (yes ? ' on' : '') + '" aria-pressed="' + (yes ? 'true' : 'false') + '"';

/** Le prêteur d'une pièce à gagner : de préférence un personnage qui s'achète, sinon le premier. */
export function lenderOf(p) {
  const all = (p.lenders || []).map(characterById).filter(Boolean);
  return all.find((x) => howToGet(x).price !== null) || all[0] || null;
}

/** Le nom de celui qui prête la pièce (« ??? » pour un personnage à gagner qui ne s'achète pas). */
export function whoOf(p, locked) {
  if (p.from === 'depart') return 'De départ';
  const c = locked ? lenderOf(p) : characterById(p.from);
  return !c ? '???' : locked && howToGet(c).price === null ? '???' : c.name;
}

/** Une pièce : `opts` remplace les réglages de la pièce (la couleur portée), `locked` la met en silhouette. */
export function pieceTile(avatar, p, { worn = false, locked = false, opts = p.opts } = {}) {
  const look = { ...faceLook(avatar), [p.slot]: [p.part, opts] };
  const who = whoOf(p, locked);
  return '<button class="tile' + (locked ? ' lock' : '') + on(worn && !locked) + ' data-key="' + esc(p.key) + '" aria-label="' +
    esc(locked ? 'Pièce à gagner' : who === 'De départ' ? 'Pièce de départ' : 'Pièce de ' + who) + '">' +
    crop(figure(look, { locked }), p.slot) + '<span class="who">' + esc(who) + '</span></button>';
}

export const noneTile = (worn) => '<button class="tile none' + on(worn) + ' data-none="">Rien</button>';

/* ——— le visage ——— */
const HAIRS = { court: 'Court', ras: 'Ras', houppe: 'Houppe', boucles: 'Boucles', pics: 'Pics', long: 'Long', queue: 'Queue', aucun: 'Sans cheveux' };
const GLASSES = [['', 'Sans'], ['lunettes', 'Lunettes'], ['soleil', 'Soleil']];
const swatch = (attr, c, cur, label) => '<button class="sw' + on(c === cur) + ' data-' + attr + '="' + c + '" style="background:' + c + '" aria-label="' + esc(label) + '"></button>';
const face = (a, patch) => crop(figure(faceLook({ ...a, ...patch })), 'visage');

export function faceTray(a) {
  return '<h3>Peau</h3><div class="swatches">' + FACE.skins.map((c, i) => swatch('skin', c, a.skin, 'Peau ' + (i + 1))).join('') + '</div>' +
    '<h3>Coiffure</h3><div class="at-grid">' + FACE.hairs.map((s) =>
      '<button class="tile' + on(a.hair === s) + ' data-hair="' + s + '" aria-label="' + esc(HAIRS[s] || s) + '">' + face(a, { hair: s }) + '</button>').join('') + '</div>' +
    '<h3>Cheveux</h3><div class="swatches">' + FACE.hairColors.map((c, i) => swatch('hc', c, a.hairColor, 'Cheveux ' + (i + 1))).join('') + '</div>' +
    '<h3>Yeux</h3><div class="swatches">' + FACE.eyes.map((c, i) => swatch('eyes', c, a.eyes, 'Yeux ' + (i + 1))).join('') + '</div>' +
    '<h3>Lunettes</h3><div class="at-grid">' + GLASSES.map(([v, label]) =>
      '<button class="tile' + on((a.glasses || '') === v) + ' data-glasses="' + v + '" aria-label="' + label + '">' + face(a, { glasses: v || null }) +
      '<span class="who">' + label + '</span></button>').join('') + '</div>';
}

/** La palette d'une pièce, avec « D'origine » en tête. */
export function colorRow(color) {
  return '<div class="swatches"><button class="sw orig' + on(!color) + ' data-color="">D’origine</button>' +
    PALETTE.map((c, i) => swatch('color', c, color, 'Couleur ' + (i + 1))).join('') + '</div>';
}
