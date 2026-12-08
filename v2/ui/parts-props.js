/* Objets de la collection (suite de parts-gear.js) et le tapis volant (dos).
   Un objet est dessiné autour du point de prise (0, 0), la main. fn.grip = false : pas de doigts dessus. */
import { INK, shade, box, slab, poly, path, rect, line, rod } from './parts-kit.js';

const GOLD = '#FFB547', WOOD = '#8A5A34', NIGHT = '#1B1830', STEEL = '#DCE3F2';
const glow = (d, c, w) => line(d, c, w).replace('/>', ' opacity=".28"/>');

/* ——— Dos ——— */
/** Tapis volant sous les pieds (le fakir). opts : color, trim. */
export function tapis(o = {}) {
  const c = o.color || '#C8243C', t = o.trim || GOLD;
  let s = glow('M22 214H96', '#FFB547', 5) + slab(16, 94, 207, 16, 94, 212, c, 9) +
    line('M22 205.4L28.6 199H98.4L91.8 205.4Z', t, 1.1) + poly([[50, 203.6], [58, 199.8], [66, 199.8], [58, 203.6]], t, 0.7) + line('M16 209.6h78', t, 1);
  for (let x = 18; x <= 92; x += 4) s += line('M' + x + ' 212v2.6', t, 1.1);
  return s + poly([[16, 207], [11, 205], [12.4, 209.4]], t, 0.8) + poly([[103, 198], [108.6, 196.4], [106.4, 200.4]], t, 0.8);
}

/* ——— Objets tenus ——— */
/** Filet à fausses notes, avec une note prise dedans. opts : color, note. */
export function filet(o = {}) {
  const c = o.color || WOOD, n = o.note || '#FF3DCB', mesh = '#C9C2DE';
  const hoop = 'M6 -40L1.6 -52L8 -63.4L20.4 -67L31 -59L31.6 -46.6L22 -38.6Z';
  return rod('M-1 8L6.6 -39', c, 2.8) +
    line('M3.4 -47L31.4 -51M4.6 -57L30 -55.6M11.6 -64.4L13 -39.4M20 -66L22.4 -39', mesh, 0.6) +
    path('M11 -47.4q0-4 5-4.4t4.6 3.6q0 3.6-5 4t-4.6-3.2z', n, 0.9) + rod('M20.4 -48.6L22 -60', n, 1.4) +
    path('M22 -60l6 3.4-1 2.2-5-2.6z', n, 0.8) + line('M14.4 -49l2 2M16.4 -49l-2 2', INK, 0.7) +
    line(hoop, INK, 3.6) + line(hoop, mesh, 1.8);
}

/** Keytar : clavier en bandoulière. opts : color, glow. */
export function keytar(o = {}, ctx = {}) {
  const c = o.color || '#1B1830', g = o.glow || '#62E6E8';
  let keys = '';
  for (let i = 0; i < 9; i++) keys += rect(-25 + i * 3.6, -5.6, 3.6, 7, '#F4F1FF', 0.5);
  for (const i of [0, 1, 3, 4, 5, 7]) keys += rect(-22.6 + i * 3.6, -5.6, 2.2, 4.2, NIGHT, 0);
  /* dans la main arrière (salut), le manche passe devant le torse : il ne sort pas du cadre */
  return '<g transform="' + (ctx.side === 'back' ? 'translate(9 -2) rotate(-28)' : 'rotate(-36)') + '">' +
    glow('M-28 6H12', g, 5) + box(-30, -8, 44, 15, c, 4) + keys + line('M-28 4.4H11', g, 1.4) +
    rect(14, -3.6, 22, 5.6, shade(c, 0.2), 1.1) + rect(17, -2.6, 8, 3.4, g, 0.6) + box(36, -6.4, 8, 11, c, 3) +
    rect(4, -5.6, 7, 3, shade(c, 0.35), 0.7) + '</g>';
}

/** Sabre courbe à garde dorée. opts : blade, hilt. */
export function sabre(o = {}) {
  const b = o.blade || STEEL, h = o.hilt || GOLD;
  return '<g transform="rotate(12)">' + rect(-2, -7, 4, 13, '#3A2A20', 1.2) + line('M-5 -9Q-9 0 -2.4 7', INK, 3) +
    line('M-5 -9Q-9 0 -2.4 7', h, 1.6) + path('M-2.8 -10L3 -10Q10 -36 5 -63Q-1 -40 -2.8 -10Z', b) +
    line('M0.4 -12Q6 -36 4 -58', '#FFFFFF', 0.7) + box(-7.4, -11.4, 14.8, 3.6, h, 2) + '</g>';
}

/** Cerceau d'acrobate, rubans. opts : color, ribbon. */
export function cerceau(o = {}) {
  const c = o.color || GOLD, r = o.ribbon || '#C8243C';
  const ring = 'M-4 -2L-16 -12L-20 -28L-14 -44L2 -52L18 -48L28 -34L27 -16L16 -4Z';
  return line(ring, INK, 5.4) + line(ring, c, 3.6) +
    '<path d="' + ring + '" fill="none" stroke="' + r + '" stroke-width="3.6" stroke-dasharray="3 9" stroke-linejoin="round"/>' +
    line('M-4 -2L-10 6M-4 -2L-2 9', r, 1.6);
}

/** Bloc à poser (le robot bâtisseur). opts : color, mark. */
export function bloc(o = {}) {
  const c = o.color || '#C99A3A', m = o.mark || '#62E6E8';
  return box(-9, -18, 18, 18, c, 6) + line('M-9 -12h18M-9 -6h18', shade(c, -0.25), 0.9) +
    path('M-2.6 -14.6h2.2v6.6a2.2 2 0 1 1 -1.6 -1.8z', m, 0.8) + rect(-9, -18, 3, 3, m, 0.7);
}

/** Plan roulé (l'architecte). opts : color. */
export function plan(o = {}) {
  const c = o.color || '#3A6EA5', w = '#E8ECF4';
  return '<g transform="rotate(-58)">' + rect(-8, -4.4, 36, 8.8, c, 1.2) + line('M-4 -1.6h28M-4 1.6h20', w, 0.7) +
    line('M6 -4.4v8.8M16 -4.4v8.8', shade(c, 0.35), 0.7) + rect(-10, -4.8, 3, 9.6, shade(c, 0.25), 1) + rect(27, -4.8, 3, 9.6, shade(c, 0.25), 1) + '</g>';
}

/** Marteau de pierre à cœur de cristal (le golem). opts : head, glow. */
export function marteau(o = {}) {
  const h = o.head || '#6A6258', g = o.glow || '#62E6E8';
  return '<g transform="rotate(12)">' + rect(-2.4, -48, 4.8, 58, WOOD, 1.2) + rect(-3, 2, 6, 7, shade(WOOD, -0.35), 1) +
    glow('M-3 -56H7', g, 9) + box(-16, -64, 32, 17, h, 6) + rect(-3, -60, 6, 9, g, 1) + rect(-2, -59, 1.6, 1.6, '#FFFFFF', 0) +
    line('M-16 -55h9M7 -55h9', shade(h, -0.35), 1) + '</g>';
}

/** Canne de danseur, pommeau tourné vers l'extérieur. opts : color, tip. */
export function canne(o = {}) {
  const c = o.color || '#F4F1FF', t = o.tip || GOLD;
  return rod('M0 -3L5 72', c, 2.8) + rod('M0 -3Q0 -14 7 -14Q13 -14 13 -7', c, 2.8) + rect(3.2, 70, 3.6, 4.6, t, 1) + rect(-1.6, -7, 3.4, 3, t, 0.8);
}

/** Radio portée par la poignée. opts : color, speaker, glow. */
export function radio(o = {}) {
  const c = o.color || '#B9C0D4', sp = o.speaker || '#2E2A48', g = o.glow || '#FF3DCB';
  const spk = (x) => rect(x - 6.4, 9, 12.8, 12.8, sp, 1.2) + rect(x - 3.6, 11.8, 7.2, 7.2, shade(sp, 0.3), 0.9) + rect(x - 1.3, 14.1, 2.6, 2.6, g, 0);
  return line('M-7 6V-2.4H11V6', INK, 4.2) + line('M-7 6V-2.4H11V6', shade(c, -0.25), 2.4) +
    box(-15, 5, 37, 19.6, c, 6) + spk(-6.4) + spk(14.4) + rect(1.6, 9, 6.4, 5, '#1B1830', 0.9) + rect(2.4, 16, 4.8, 2, g, 0) +
    rect(1.6, 19.6, 2, 2, shade(c, -0.4), 0.6) + rect(5.8, 19.6, 2, 2, shade(c, -0.4), 0.6);
}

/** Bouclier (pièces d'échecs). opts : color, emblem, trim. */
export function bouclier(o = {}) {
  const c = o.color || '#E9E4D4', e = o.emblem || '#7B5CFF', t = o.trim || GOLD;
  return path('M12 -20L16 -23.6V-6Q16 7 4 15L0 17Q12 10 12 -4Z', shade(c, -0.32)) + path('M-12 -20H12V-4Q12 10 0 17Q-12 10 -12 -4Z', c) +
    line('M-9 -17H9V-4Q9 7.6 0 13Q-9 7.6 -9 -4Z', t, 1.2) +
    rect(-4.6, 4, 9.2, 3, e, 0.8) + rect(-2.6, -3.4, 5.2, 7.4, e, 0.8) + box(-3.4, -11, 6.8, 6.8, e, 2);
}
bouclier.grip = false;

/** Lance à fanion (les cavaliers). opts : color, flag. */
export function lance(o = {}) {
  const c = o.color || '#E9E4D4', f = o.flag || '#7B5CFF';
  return rod('M-2 12L12 -66', c, 3) + poly([[10.4, -64.6], [15, -63.6], [16, -80]], STEEL) +
    poly([[10.6, -58], [29, -55], [22.4, -50.6], [29.4, -46], [9.4, -50.4]], f) + rect(-3, 4, 5, 3, shade(c, -0.35), 0.8);
}

/** Crosse (les fous). opts : color, gem. */
export function crosse(o = {}) {
  const c = o.color || GOLD, g = o.gem || '#7B5CFF';
  return rod('M-1 10L4 -66', c, 3) + rod('M4 -66Q3 -80 13 -80Q22 -80 21 -71Q20 -64 13 -65Q9 -66 10 -70', c, 3) +
    box(10.6, -74.4, 5, 5, g, 2) + rect(1, -40, 6, 3, shade(c, -0.25), 0.9);
}

/** Torche de cracheur de feu. opts : color. */
export function torche(o = {}) {
  const c = o.color || '#FF8A3D';
  return rect(-2, -26, 4, 32, WOOD, 1.2) + glow('M0 -34V-56', c, 16) + box(-3.6, -31, 7.2, 5, '#5A5A6A', 2) +
    path('M0 -31Q-11 -38 -4 -53Q-2 -46 0 -48Q0 -58 6 -65Q6 -54 10 -50Q13 -40 0 -31Z', c) +
    path('M0.6 -33Q-5 -38 -1 -46Q1 -42 2 -45Q4 -40 6 -43Q7 -37 0.6 -33Z', '#FFE27A', 0);
}
