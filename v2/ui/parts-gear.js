/* Le dos (cape, queue) et les objets tenus du mannequin.
   Un objet est dessiné autour du point de prise (0, 0), la main ; il monte surtout vers le haut,
   pour aller dans la main avant comme dans la main arrière (salut). fn.grip = false : pas de doigts dessus. */
import { INK, WHITE, shade, box, poly, path, rect, line, rod } from './parts-kit.js';

const GOLD = '#FFB547', WOOD = '#8A5A34', NIGHT = '#1B1830';

/* ——— Dos (dessiné sous tout le reste) ——— */
/** Cape avec col montant. opts : color, lining, collar (false pour l'enlever). */
export function cape(o = {}) {
  const c = o.color || '#7B5CFF', l = o.lining || shade(c, -0.4);
  return (o.collar === false ? '' : poly([[43.4, 67], [45, 53], [69, 53], [73, 66]], shade(c, 0.12)) + poly([[69, 53], [74, 50], [77, 63], [73, 66]], shade(c, -0.3))) +
    poly([[36, 66], [84, 62], [97, 204], [21, 204]], c) + poly([[40, 72], [80, 68], [90, 201], [28, 201]], l) +
    line('M30 196L38 120M88 196L82 120', shade(l, 0.18), 1);
}

/** Queue touffue qui sort derrière la hanche droite et remonte. opts : color, tip. */
export function queue(o = {}) {
  const c = o.color || '#6E6A86', t = o.tip || '#C9C2DE';
  const body = [[70, 121], [84, 120], [93, 114], [99, 104], [100, 93], [108, 86], [113, 93], [111.4, 99], [115, 104], [110.4, 110],
    [111, 118], [104.4, 122], [101, 130], [93, 132], [88, 138], [80, 135], [70, 136]];
  const tip = [[100, 93], [108, 86], [113, 93], [111.4, 99], [115, 104], [110.4, 108], [102, 104]];
  return poly(body.map(([x, y]) => [x + 3.4, y - 3.4]), shade(c, -0.32)) + poly(body, c) + poly(tip, t) +
    line('M78 128q9 0 14-6M90 124q7-5 9-14', shade(c, 0.28), 1.1);
}

/* ——— Objets tenus ——— */
/** Guitare électrique. opts : color, neck. */
export function guitare(o = {}, ctx = {}) {
  const flip = ctx.side === 'back' ? '<g transform="scale(-1 1)">' : '<g>';
  const c = o.color || '#E2554B', nk = o.neck || '#5A3A22';
  const body = [[-27, -4], [-21, -15], [-13, -12.4], [-7, -19], [0, -12], [-2.4, -2], [2, 6], [-6, 12.4], [-22, 12.4], [-29, 6]];
  return flip + poly(body.map(([x, y]) => [x + 3, y - 3]), shade(c, -0.35)) +
    rod('M-8 -6L24 -48', nk, 3.4) + line('M-1 -15l2.4 1.8M5 -23l2.4 1.8M11 -31l2.4 1.8M17 -39l2.4 1.8', shade(nk, 0.4), 0.8) +
    poly([[22, -46], [27, -55], [32, -52.4], [26.6, -44]], NIGHT) +
    poly(body, c) + path('M-20 -2L-12 -11.6L-6 -6L-9 6L-19 7Z', WHITE, 1) +
    rect(-17, -3, 7, 2.4, NIGHT, 0.8) + rect(-15, 2, 7, 2.4, NIGHT, 0.8) + rect(-23.4, 6, 2.4, 2.4, GOLD, 0.7) +
    line('M-13 4L23 -46M-11.6 4.8L24.4 -45', '#EDEAFF', 0.5) + '</g>';
}

/** Bâton lumineux. opts : color. */
export function baton(o = {}) {
  const c = o.color || '#62E6E8', d = 'M1 -6L17 -60';
  return line(d, c, 8).replace('/>', ' opacity=".28"/>') + rod(d, c, 3.6) + line('M2 -10L16 -57', '#F0FFFF', 1.2) +
    rod('M-1 6L2 -8', NIGHT, 4);
}

/** Épée. opts : blade, hilt. */
export function epee(o = {}) {
  const b = o.blade || '#DCE3F2', h = o.hilt || GOLD;
  return '<g transform="rotate(14)">' + rect(-2, -7, 4, 13, '#3A2A20', 1.2) + box(-2.8, 5.6, 5.6, 3.2, h, 1.6) +
    poly([[-2.8, -10], [2.8, -10], [2.8, -54], [0, -61], [-2.8, -54]], b) + line('M0 -13V-52', shade(b, -0.3), 1) +
    line('M-1.6 -14V-52', '#FFFFFF', 0.7) + box(-9, -11, 18, 3.6, h, 2) + '</g>';
}

/** Sceptre. opts : gold, gem. */
export function sceptre(o = {}) {
  const g = o.gold || GOLD, gem = o.gem || '#FF3DCB';
  return rect(-1.8, -50, 3.6, 60, g, 1.2) + rect(-3, -10, 6, 2.4, shade(g, -0.2), 1) + rect(-3, -44, 6, 2.4, shade(g, -0.2), 1) +
    path('M-5 -50L-6 -55L-2.4 -53L0 -58L2.4 -53L6 -55L5 -50Z', g, 1.1) + box(-4, -66, 8, 8, gem, 3) + rect(-2.6, -64.6, 1.6, 1.6, '#FFFFFF', 0);
}

/** Baguettes de batterie. opts : color. */
export function baguettes(o = {}) {
  const c = o.color || '#E8C898';
  return rod('M-2 5L12 -38', c, 2.4) + rect(10.6, -41.4, 3.4, 3.4, shade(c, 0.3), 1) +
    rod('M2 5L24 -32', c, 2.4) + rect(22.6, -35.4, 3.4, 3.4, shade(c, 0.3), 1);
}

/** Platine de DJ, tenue par le bord. opts : color, glow. */
export function platine(o = {}) {
  const c = o.color || '#2E2A48', g = o.glow || '#FF3DCB';
  return box(-31, -6, 30, 8, c, 11) + path('M-23.4 -8.6L-15.6 -14.4L-8.4 -14.4L-11 -8.6Z', '#0D0B16', 1) +
    line('M-21 -9.4L-14.4 -13.8', '#3A3360', 0.7) + rect(-15.4, -11.8, 2, 1.4, g, 0) +
    line('M-4 -14L-6 -9.6l-3 0', '#C9C2DE', 1.1) + rect(-28, -3, 6, 1.6, g, 0) + rect(-19, -3, 3, 1.6, '#62E6E8', 0) +
    box(-2.6, -4, 6, 8, shade(c, -0.1), 2);
}
platine.grip = false;

/** Longue-vue. opts : color. */
export function longueVue(o = {}) {
  const c = o.color || '#C99A3A', d = shade(c, -0.4);
  return '<g transform="rotate(-62)">' + rect(-7, -3.8, 15, 7.6, c, 1.2) + rect(8, -3, 11, 6, shade(c, 0.15), 1.2) +
    rect(19, -2.4, 9, 4.8, shade(c, 0.3), 1.2) + rect(-8.4, -4.4, 2.6, 8.8, d, 1) + rect(6.6, -3.6, 2.4, 7.2, d, 1) +
    rect(26.6, -2.8, 2.2, 5.6, d, 1) + line('M-5 -2.2h12', shade(c, 0.5), 0.8) + '</g>';
}

/** Pioche à pointe de cristal. opts : metal, tip. */
export function pioche(o = {}) {
  const m = o.metal || '#9AA0B8', t = o.tip || '#62E6E8';
  return '<g transform="rotate(14)">' + rect(-1.8, -46, 3.6, 54, WOOD, 1.2) +
    path('M-17 -41Q0 -52 17 -41L16 -38Q0 -46 -16 -38Z', m, 1.2) + poly([[-17, -41], [-21, -36], [-16, -38]], t, 1) +
    poly([[17, -41], [21, -36], [16, -38]], t, 1) + rect(-3, -47, 6, 6, shade(m, -0.25), 1) + '</g>';
}

/* Une quille de jongleur. */
const pin = (x, y, r, c, s) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')">' +
  path('M-1.6 8L-2.2 0Q-5 -5 -3.4 -10L-1.4 -14H1.4L3.4 -10Q5 -5 2.2 0L1.6 8Z', c, 1.1) + rect(-3.6, -8, 7.2, 2.4, s, 0) +
  rect(-2, 7, 4, 2.4, s, 0.9) + '</g>';
/** Quilles : une en main, deux en l'air. opts : color, stripe. */
export function quilles(o = {}, ctx = {}) {
  const c = o.color || WHITE, s = o.stripe || '#E2554B', k = ctx.side === 'back' ? -1 : 1;
  return pin(18 * k, -58, 30 * k, c, s) + pin(27 * k, -34, -24 * k, c, s) + pin(0, -6, 0, c, s);
}

/** Fouet de dompteur. opts : color, handle. */
export function fouet(o = {}) {
  const c = o.color || '#5A3A22', h = o.handle || '#E2554B';
  const d = 'M4 -14Q30 -34 20 -56Q12 -72 30 -80';
  return line(d, INK, 3.2) + line(d, c, 1.6) + rect(29, -82.6, 3, 3, h, 0.8) +
    '<g transform="rotate(16)">' + rect(-2.2, -14, 4.4, 20, h, 1.2) + rect(-2.6, -15, 5.2, 2.6, GOLD, 0.9) + '</g>';
}

/** Micro. opts : color. */
export function micro(o = {}) {
  const c = o.color || '#B9C0D4';
  return rect(-2.2, -16, 4.4, 20, NIGHT, 1.2) + box(-4.4, -25, 8.8, 9, c, 3) + line('M-2.6 -22h5M-2.6 -19.4h5', shade(c, -0.35), 0.8);
}

/** Métronome. opts : color, arm. */
export function metronome(o = {}) {
  const c = o.color || WOOD, a = o.arm || '#F4F1FF';
  return poly([[5, -26], [8, -28], [13.4, 4], [10.4, 7]], shade(c, -0.32)) + poly([[-10, 7], [10.4, 7], [5, -26], [-5, -26]], c) +
    poly([[-5, -26], [5, -26], [8, -28], [-2, -28]], shade(c, 0.28)) + path('M-6 -1L6 -1L4.4 -20L-4.4 -20Z', '#F4E6CC', 1) +
    line('M0 4L6 -22', INK, 2.2) + line('M0 4L6 -22', a, 1) + rect(2.4, -14, 4, 3, GOLD, 0.8) + rect(-10, 3, 20.4, 4, shade(c, -0.15), 1);
}
