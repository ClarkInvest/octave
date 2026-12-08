/* Le mannequin en blocs de la collection : il assemble les pièces de parts.js.
   Un look = { skin, head: [nom, opts], hat, top, legs, shoes, back, hand } ; seuls head, top, legs, shoes
   sont nécessaires (sinon une pièce par défaut). SVG sans id : plusieurs figures par page. */
import { INK, SKIN, shade, box, rect, ARM, GRIP } from './parts-kit.js';
import { PARTS } from './parts.js';

export { INK, shade, box };
export const SLOTS = ['head', 'hat', 'top', 'legs', 'shoes', 'back', 'hand'];
const MOODS = ['calme', 'content', 'salut'];
const DEFAULTS = { head: ['humain', {}], top: ['tee', {}], legs: ['pantalon', {}], shoes: ['baskets', {}] };
const LOCK = '#2A2545';
/* La pièce nommée, seulement si c'est une propriété propre (« constructor » n'est pas une pièce). */
const partFn = (slot, name) => (PARTS[slot] && Object.hasOwn(PARTS[slot], name) && typeof PARTS[slot][name] === 'function' ? PARTS[slot][name] : null);

/** Les « slot:nom » du look qui n'existent pas dans PARTS. */
export function unknownParts(look) {
  const out = [];
  for (const slot of SLOTS) {
    const v = look && look[slot];
    if (v && !partFn(slot, v[0])) out.push(slot + ':' + v[0]);
  }
  return out;
}

/* La pièce d'un emplacement : [fonction, opts], la pièce par défaut si besoin, ou null. */
function pick(look, slot) {
  const v = look[slot];
  const fn = v && partFn(slot, v[0]);
  if (fn) return [fn, v[1] || {}];
  const d = DEFAULTS[slot];
  return d ? [PARTS[slot][d[0]], d[1]] : null;
}

/* Bandes horizontales sur un bras (rayures, poignet), face et côté. */
function bands(x, y0, y1, w, d, color, step, size) {
  let s = '';
  for (let y = y0; y + size <= y1 + 0.1; y += step) {
    s += rect(x, y, w, size, color, 0) +
      '<path d="M' + (x + w) + ' ' + y + 'l' + d + ' ' + -d + 'v' + size + 'l' + -d + ' ' + d + 'z" fill="' + shade(color, -0.32) + '"/>';
  }
  return s;
}

/* Un bras qui pend, avec sa manche (spec donnée par le haut : color, short, bare, cuff, stripe, pad, glove). */
function arm(x, sp, skin) {
  const { y, w, h, d } = ARM, sleeve = sp.bare ? skin : sp.color, hand = sp.glove || skin;
  let s = '';
  if (sp.short && !sp.bare) {
    s += box(x, y, w, h, skin, d) + box(x - 0.6, y - 0.5, w + 1.2, 19, sleeve, d);
    if (sp.stripe) s += bands(x - 0.6, y + 5, y + 17, w + 1.2, d, sp.stripe, 6, 2.6);
  } else {
    s += box(x, y, w, h, sleeve, d);
    if (sp.stripe && !sp.bare) s += bands(x, y + 6, y + h - 6, w, d, sp.stripe, 7, 3);
    if (sp.cuff) s += box(x - 0.4, y + h - 5, w + 0.8, 5, sp.cuff, d);
  }
  s += box(x + 0.5, y + h, w - 1, 9, hand, 3);
  if (sp.pad) s += box(x - 2.5, y - 4, w + 5, 11, sp.pad, d + 1);
  return s;
}

/* Le bras avant levé qui salue : bras à l'horizontale, avant-bras dressé, main ouverte. */
function wave(sp, skin) {
  const sleeve = sp.bare ? skin : sp.color, hand = sp.glove || skin;
  const fore = sp.short || sp.bare ? skin : sleeve;
  const x = ARM.front, w = ARM.w;
  let s = box(x, 66, 18, w, sp.short ? skin : sleeve, 4);
  if (sp.short && !sp.bare) s += box(x - 0.5, 65.5, 11.5, w + 1, sleeve, 4);
  s += box(x + 10, 34, w, 41, fore, 4);
  if (sp.cuff && !sp.short && !sp.bare) s += box(x + 9.6, 34, w + 0.8, 5, sp.cuff, 4);
  s += rect(x + 7.2, 27, 3.6, 5, hand) + box(x + 10.5, 25, w - 1, 9, hand, 3);
  if (sp.pad) s += box(x - 2.5, 62, w + 5, 11, sp.pad, 5);
  return s;
}

/* Les doigts qui se referment sur l'objet tenu. */
const fingers = (gx, gy, hand) => box(gx - 5, gy - 2, 10, 4.2, hand, 2);

/* Silhouette « ??? » : un contour d'encre épais, puis tout en une seule teinte, sans détail. */
function silhouette(s) {
  const flat = (c) => s.replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, '$1="' + c + '"');
  const halo = flat(INK).replace(/stroke-width="([\d.]+)"/g, (m, w) => 'stroke-width="' + (Number(w) + 2.6) + '"');
  return '<g class="halo">' + halo + '</g>' + flat(LOCK);
}

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** Le personnage en SVG. Humeurs : calme, content, salut (inconnue → calme). */
export function figure(look, { mood = 'calme', locked = false, label = '' } = {}) {
  look = look || {};
  const m = MOODS.includes(mood) ? mood : 'calme';
  const skin = look.skin || SKIN;
  const [headFn, headO] = pick(look, 'head'), [topFn, topO] = pick(look, 'top');
  const [legsFn, legsO] = pick(look, 'legs'), [shoesFn, shoesO] = pick(look, 'shoes');
  const hat = pick(look, 'hat'), back = pick(look, 'back'), item = pick(look, 'hand');
  const ctx = { mood: m, skin, hat: !!hat, locked };
  const sp = Object.assign({ color: topO.color || '#4B4F6E' }, topFn.arms ? topFn.arms(topO, ctx) : {});
  const hand = sp.glove || skin;
  const salut = m === 'salut';
  /* l'objet : dans la main avant, ou dans la main arrière pendant le salut */
  let held = '';
  if (item) {
    const [gx, gy] = salut ? GRIP.back : GRIP.front;
    held = '<g transform="translate(' + gx + ' ' + gy + ')">' + item[0](item[1], { ...ctx, side: salut ? 'back' : 'front' }) + '</g>' +
      (item[0].grip === false ? '' : fingers(gx, gy, hand));
  }
  /* ordre : dos, jambes, chaussures, bras arrière, torse, bras avant, objet, tête, visage, coiffe
     (le dos passe sous les jambes : une cape cache sinon le pantalon) */
  let body = (back ? back[0](back[1], ctx) : '') + legsFn(legsO, ctx) + shoesFn(shoesO, ctx) +
    arm(ARM.back, sp, skin) + topFn(topO, ctx) +
    '<g class="bras-avant">' + (salut ? wave(sp, skin) : arm(ARM.front, sp, skin)) + (salut ? '' : held) + '</g>' +
    (salut ? held : '');
  const neck = headFn.neck ? headFn.neck(headO, ctx) : skin;
  body += '<g class="tete">' + box(52, 57, 10, 11, neck, 3) + rect(52, 64.5, 10, 3.5, shade(neck, -0.25), 0) +
    (topFn.collar ? topFn.collar(topO, ctx) : '') + headFn(headO, ctx) + (hat ? hat[0](hat[1], ctx) : '') + '</g>';
  if (locked) body = silhouette(body);
  /* une silhouette ne dit jamais le nom, même aux lecteurs d'écran */
  const name = locked ? 'Personnage à découvrir' : label || 'Personnage';
  return '<svg class="fig m-' + m + (locked ? ' locked' : '') + '" viewBox="0 0 120 220" role="img" aria-label="' + esc(name) + '">' +
    '<ellipse class="ombre" cx="60" cy="208" rx="30" ry="4.5" fill="' + (locked ? INK : '#000000') + '" opacity=".45"/>' +
    '<g class="corps">' + body + '</g></svg>';
}
