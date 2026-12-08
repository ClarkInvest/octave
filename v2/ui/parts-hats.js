/* Les coiffes du mannequin, posées sur la tête (face 45-69, haut à 33, dessus jusqu'à 27).
   Certaines couvrent toute la tête (casque tour, tête de cheval). (opts, { mood }) => SVG. */
import { INK, shade, box, poly, path, rect, line } from './parts-kit.js';

const GOLD = '#FFB547', IVORY = '#E9E4D4';

/** Casquette. opts : color, visor, turned (visière derrière). */
export function casquette(o = {}) {
  const c = o.color || '#FF3DCB', v = o.visor || shade(c, -0.3);
  if (o.turned) {
    return poly([[70, 31], [77, 24], [85, 27.4], [78, 34.4]], v) + box(44, 29.4, 26, 7, c, 7) +
      rect(52.6, 31.6, 8.8, 4.8, shade(c, -0.45), 1) + line('M53.4 34.4h7.2', shade(c, 0.4), 0.9);
  }
  return box(44, 29.4, 26, 7, c, 7) + line('M57 29.4v7M47 27l3.2-3.2M60.6 22.4h6', shade(c, 0.35), 0.9) +
    rect(58.6, 22.8, 3, 1.4, shade(c, -0.3), 0) +
    poly([[42.6, 36.4], [71.4, 36.4], [69.4, 40.6], [44.6, 40.6]], v) + line('M44.6 37.6h24.8', shade(v, 0.35), 0.9);
}

/** Tricorne de pirate. opts : color, trim, emblem. */
export function tricorne(o = {}) {
  const c = o.color || '#1F1B33', t = o.trim || GOLD, e = o.emblem || '#F4F1FF';
  return box(47.4, 23, 20, 8, shade(c, 0.1), 5) +
    poly([[38.6, 33], [44.6, 24.4], [57, 29.6], [69.4, 24.4], [77.4, 30.6], [71.4, 36.2], [57, 39], [43.6, 36.6]], c) +
    line('M39.6 32.6L44.8 25.4L57 30.6L69.2 25.4L76.4 30.6', t, 1.3) +
    poly([[70.4, 26], [77.4, 30.6], [79.6, 28], [73.6, 23.4]], shade(c, -0.25)) +
    path('M56.4 36.6a2.4 2.4 0 1 1 1.6-2V30h3.6v1.6h-2.2v3.2z', e, 0.8);
}

/** Chapeau à bord (danseur). opts : color, band. */
export function chapeau(o = {}) {
  const c = o.color || '#3A3360', b = o.band || '#FF3DCB';
  return box(39, 31, 37, 3.4, c, 8) + box(48.6, 15.6, 19, 13, c, 5) +
    rect(48.6, 24.4, 19, 4.2, b, 1.2) + poly([[67.6, 24.4], [72.6, 19.4], [72.6, 23.6], [67.6, 28.6]], shade(b, -0.32), 1.2) +
    line('M54 15.6l3.4-1.6 3.4 1.6', shade(c, 0.35), 1) + line('M41 32.4h33', shade(c, 0.3), 0.8);
}

/** Chignon (sur les cheveux). opts : color, pin. */
export function chignon(o = {}) {
  const c = o.color || '#3B2A20', p = o.pin || GOLD;
  return line('M50.6 25.4L68.6 18.6', INK, 2.4) + line('M50.6 25.4L68.6 18.6', p, 1.1) +
    box(52.4, 20.4, 13.6, 9.6, c, 5.6) + rect(52.4, 26, 13.6, 2.2, shade(c, -0.3), 0) +
    line('M55 23.4q2.6-1.6 5.2 0M57.6 21.8q2.4-1.2 4.8 .2', shade(c, 0.35), 0.9) + rect(63.4, 26, 2.6, 2.2, p, 0.7);
}

function crownBase(g, gem) {
  return box(45, 26.4, 24, 6.4, g, 6) +
    path('M45 26.4L46.4 18.6L50.6 23.4L54 16.4L57 22.6L60 16.4L63.4 23.4L67.6 18.6L69 26.4Z', g) +
    rect(49, 28.4, 3, 2.6, gem, 0.9) + rect(55.6, 28, 3, 3, '#62E6E8', 0.9) + rect(62.2, 28.4, 3, 2.6, gem, 0.9) +
    rect(45.6, 17.4, 1.6, 1.6, shade(g, 0.4), 0.8) + rect(66.8, 17.4, 1.6, 1.6, shade(g, 0.4), 0.8);
}

/** Couronne. opts : gold, gem. */
export function couronne(o = {}) {
  const g = o.gold || GOLD;
  return crownBase(g, o.gem || '#FF3DCB') + rect(53.2, 15, 1.6, 1.6, shade(g, 0.4), 0.8) + rect(59.2, 15, 1.6, 1.6, shade(g, 0.4), 0.8);
}

/** Couronne à croix (le roi). opts : gold, gem. */
export function couronneCroix(o = {}) {
  const g = o.gold || GOLD;
  return box(55.4, 5, 4.2, 13, g, 2) + box(51.6, 8.4, 11.8, 3.8, g, 2) + crownBase(g, o.gem || '#E2554B');
}

/** Casque tour (couvre la tête). opts : color, glow. */
export function tour(o = {}, c = {}) {
  const col = o.color || IVORY, glow = o.glow || '#62E6E8', mood = c.mood || 'calme', j = shade(col, -0.25);
  let s = box(43, 27, 28, 34, col, 7);
  for (const x of [43, 54, 65]) s += box(x, 21, 6, 6, col, 3);
  s += line('M43 33.4h28M50 27v6.4M62 27v6.4M43 50.4h28M56 44.4v6M48.6 50.4v10.6M64 50.4v10.6', j, 0.9) +
    rect(46, 38, 22, 6, INK, 0) + rect(55.4, 53.6, 3.2, 5.4, shade(col, -0.45), 0.9);
  s += mood === 'content' ? line('M49.4 42.6l2-2.2 2 2.2M60.6 42.6l2-2.2 2 2.2', glow, 1.5, 'square')
    : rect(49.4, 39.6, 4.2, 2.6, glow, 0) + rect(60.4, 39.6, 4.2, 2.6, glow, 0);
  return s;
}

/** Mitre (le fou). opts : color, trim. */
export function mitre(o = {}) {
  const c = o.color || IVORY, t = o.trim || GOLD;
  return poly([[68.4, 21], [72.2, 18.4], [72.2, 29.4], [68.4, 33.4]], shade(c, -0.32)) +
    poly([[45.6, 33.4], [45.6, 21], [57, 6.6], [68.4, 21], [68.4, 33.4]], c) +
    line('M57.4 8.6L51.4 25', INK, 1.8) + rect(45.6, 29, 22.8, 4.4, t, 1.2) + rect(55.4, 9, 3.2, 20, t, 0) +
    line('M55.4 9v20M58.6 9v20', INK, 0.8) + box(55, 2.6, 4, 4, t, 2);
}

/** Tête de cheval (le cavalier, couvre la tête). opts : color, mane, strap. */
export function cheval(o = {}, c = {}) {
  const col = o.color || IVORY, mane = o.mane || '#BDB49A', strap = o.strap || '#FF3DCB', mood = c.mood || 'calme';
  let s = box(71.4, 24, 6.6, 40, mane, 4) + poly([[77.4, 24], [81.6, 30], [78, 34], [82, 40], [78, 45], [81.6, 51], [78, 56]], mane) +
    box(46, 29, 25, 32, col, 6) +
    poly([[47.6, 29], [50.4, 15.6], [56.4, 29]], col) + poly([[50.2, 26.6], [51, 20], [54, 26.6]], shade(col, -0.35), 0) +
    poly([[59.6, 25.4], [64.4, 12.4], [67.4, 24]], shade(col, -0.12)) + path('M56.4 29l3-5.4 3 3.2 3-4.4 3 3.6 2.6-3V29z', mane, 1.1) +
    box(33.4, 43, 15.6, 15, col, 5) + rect(35.2, 46, 2.6, 2.6, INK, 0) + line('M34.6 54h7.4', INK, 1.2) +
    line('M49 47.6H33.4M46.4 43v15', strap, 1.5);
  s += mood === 'calme' ? rect(54.6, 39.4, 4.4, 4.4, INK, 0) + rect(55.2, 40, 1.4, 1.4, '#FFFFFF', 0)
    : line('M54.2 43q2.4-2.8 4.8 0', INK, 1.7);
  return s + line(mood === 'calme' ? 'M53.4 37.2l6.4 .6' : 'M53.4 36l6.4-.8', INK, 1.7);
}

/** Casque de pion. opts : color. */
export function pion(o = {}) {
  const c = o.color || IVORY;
  return box(44, 28.6, 26, 7.4, c, 6.6) + box(51.6, 22.6, 14, 3, c, 4) + box(53.6, 13.2, 10, 9.4, c, 4) +
    line('M55.4 16l1.6-1.4', shade(c, 0.6), 1) + line('M44 33.6h26', shade(c, -0.25), 1);
}

/** Bandana noué. opts : color, dots. */
export function bandana(o = {}) {
  const c = o.color || '#E2554B', d = o.dots || '#F4F1FF';
  let s = poly([[74.4, 32], [81, 35.4], [79.4, 38.6], [74.4, 36]], shade(c, -0.2)) + poly([[74.4, 33.6], [79.6, 42.4], [76.6, 43.6], [73, 37]], shade(c, -0.35)) +
    path('M44 38.4V33.4L50.6 26.4H76.4V33.4L70 39.6Z', c) + poly([[70, 33.4], [76.4, 26.4], [76.4, 33.4], [70, 39.6]], shade(c, -0.32));
  for (const [x, y] of [[47.4, 35.4], [53, 34.2], [59, 35.6], [64.6, 34.2], [55, 30], [62, 29.4], [68, 30]]) s += rect(x, y, 1.6, 1.6, d, 0);
  return s;
}

/** Casque audio. opts : color (écouteurs), band. */
export function casque(o = {}) {
  const c = o.color || '#62E6E8', b = o.band || '#1B1830';
  return line('M42.6 44V35Q42.6 20.6 58.4 20.6Q75.6 20.6 75.6 33V42', INK, 5.4) +
    line('M42.6 44V35Q42.6 20.6 58.4 20.6Q75.6 20.6 75.6 33V42', b, 3) +
    box(73, 38, 6, 12, b, 3) + rect(74.6, 41.4, 2.8, 5.2, c, 0.8) + box(39.4, 41, 6, 12, b, 3) + rect(40.6, 43.6, 3.6, 6.8, c, 0.8);
}
