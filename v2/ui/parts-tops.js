/* Hauts de la collection (suite de parts.js) : uniforme d'amirale, gilet, gilet de sécurité,
   salopette, torse de pierre, veste de scène. Chaque haut : (opts, ctx) => SVG, avec fn.arms et fn.collar. */
import { INK, shade, box, poly, path, rect, line, tx, band, torso } from './parts-kit.js';

const GOLD = '#FFB547';
const crew = (c) => line('M51 66.4q6 4.2 12 0', shade(c, -0.25), 2.4) + line('M50.6 66q6.4 5.4 12.8 0', INK, 0.9);
const shirtCollar = (c) => {
  const k = shade(c, 0.25);
  return poly([[50.6, 63], [57, 68.4], [52, 72.4]], k, 1.2) + poly([[63.4, 63], [57, 68.4], [62, 72.4]], k, 1.2);
};
/* Les deux pans d'une veste ouverte, et son côté. */
const panels = (c, l = 51.4, r = 62.6) => poly([[37.5, 66], [l, 66], [l + 2, 120], [42, 120]], c) +
  poly([[r, 66], [76.5, 66], [72, 120], [r - 2, 120]], c) + poly([[76.5, 66], [82.5, 60], [78, 114], [72, 120]], shade(c, -0.32));
const glowLine = (d, g, w = 1.4) => line(d, g, w * 3).replace('/>', ' opacity=".3"/>') + line(d, g, w);

/** Uniforme d'amirale : boutons d'or, écharpe, épaulettes. opts : color, trim, sash. */
export function uniforme(o = {}) {
  const c = o.color || '#1B2550', t = o.trim || GOLD, s = o.sash || '#1F8A8A';
  const btn = [74, 83, 92, 101].map((y) => rect(50.4, y, 2.4, 2.4, t, 0.7) + rect(61.4, y, 2.4, 2.4, t, 0.7)).join('');
  return torso(c) + line('M57 67v43', shade(c, 0.3), 1) + btn +
    poly([[38.6, 72], [43.6, 67], [72.6, 108.6], [70.4, 113.4]], s, 1.2) + line('M41 70.6L71.4 110.6', shade(s, 0.35), 0.8) +
    band(110, 115, shade(t, -0.12), 1.1) + rect(54.6, 109.4, 4.8, 6.2, t, 1) +
    rect(64.6, 76, 6, 2, '#C8243C', 0.6) + rect(64.6, 78.4, 6, 2, t, 0.6);
}
uniforme.arms = (o) => ({ color: o.color || '#1B2550', cuff: o.trim || GOLD, pad: o.trim || GOLD });
uniforme.collar = (o) => box(50, 61.8, 14, 5.8, o.color || '#1B2550', 3) + line('M50 64.2h14', o.trim || GOLD, 1.2);

/** Gilet sur chemise, nœud papillon. opts : color, shirt, tie. */
export function gilet(o = {}) {
  const c = o.color || '#C8243C', sh = o.shirt || '#F4E6CC';
  return torso(sh) + poly([[37.5, 66], [50.4, 66], [57, 96], [57, 120], [42, 120]], c) +
    poly([[63.6, 66], [76.5, 66], [72, 120], [57, 120], [57, 96]], c) + poly([[76.5, 66], [82.5, 60], [78, 114], [72, 120]], shade(c, -0.32)) +
    line('M57 96v24', shade(c, -0.35), 1) + [100, 106, 112].map((y) => rect(58.2, y, 2.2, 2.2, GOLD, 0.6)).join('') +
    line('M44 90h6M64.6 90h6', shade(c, 0.3), 1.1) + line('M46 78l3 -1M65 77l3 1', shade(c, 0.3), 0.9);
}
gilet.arms = (o) => ({ color: o.shirt || '#F4E6CC', cuff: shade(o.shirt || '#F4E6CC', -0.14) });
gilet.collar = (o) => {
  const t = o.tie || GOLD;
  return shirtCollar(o.shirt || '#F4E6CC') + poly([[51, 65.6], [56, 68.2], [51, 71]], t, 1) + poly([[63, 65.6], [58, 68.2], [63, 71]], t, 1) +
    rect(55.6, 66.6, 2.8, 3.2, shade(t, -0.2), 0.9);
};

/** Gilet de sécurité à bandes réfléchissantes, sur une chemise. opts : color, shirt, reflect. */
export function secu(o = {}) {
  const c = o.color || '#FF8A3D', sh = o.shirt || '#A8C8F0', r = o.reflect || '#E8ECF4';
  const stripe = (y) => {
    const [a0] = tx(y), [a1] = tx(y + 3.6);
    return poly([[a0, y], [51.8, y], [52, y + 3.6], [a1, y + 3.6]], r, 0.8) +
      poly([[62.2, y], [tx(y)[1], y], [tx(y + 3.6)[1], y + 3.6], [62, y + 3.6]], r, 0.8);
  };
  return torso(sh) + line('M57 70v48', shade(sh, -0.25), 0.9) + panels(c) + stripe(94) + stripe(104) +
    rect(64.4, 76, 6, 5, shade(c, -0.15), 0.9) + line('M66 76v-3', '#1B1830', 1.4);
}
secu.arms = (o) => ({ color: o.shirt || '#A8C8F0', cuff: shade(o.shirt || '#A8C8F0', -0.15) });
secu.collar = (o) => shirtCollar(o.shirt || '#A8C8F0');

/** Salopette sur un tee-shirt. opts : color, tee. */
export function salopette(o = {}) {
  const c = o.color || '#4A5470', t = o.tee || '#FF8A3D';
  const strap = (d) => line(d, INK, 4.4) + line(d, c, 2.8);
  return torso(t) + strap('M49.6 86L44.4 67') + strap('M64.4 86L69.6 67') + path('M48 84H66L66.6 104H47.4Z', c, 1.3) +
    band(103, 120, c) + rect(52.4, 89, 9.2, 7, shade(c, -0.12), 1) + line('M57 104v16', shade(c, -0.3), 1) +
    rect(48.4, 84.6, 2.6, 2.6, GOLD, 0.7) + rect(63, 84.6, 2.6, 2.6, GOLD, 0.7);
}
salopette.arms = (o) => ({ color: o.tee || '#FF8A3D', short: true });
salopette.collar = (o) => crew(o.tee || '#FF8A3D');

/** Torse de pierre, fissures lumineuses et mousse aux épaules (le golem). opts : stone, moss, glow. */
export function roc(o = {}) {
  const c = o.stone || '#8C8478', m = o.moss || '#5FA65A', g = o.glow || '#62E6E8', k = shade(c, -0.3);
  return torso(c) + line('M40 92h34M42 106h30', k, 1.2) + line('M47 66v26M66 92v14M52 106v14', k, 1) +
    glowLine('M57 74L54 84L59 92L55 102L58 112', g) + poly([[57, 77], [61.4, 82], [57, 87], [52.6, 82]], g, 1.2) +
    rect(55.8, 80, 1.6, 1.6, '#FFFFFF', 0) + path('M37.5 66H47L45 70.4L41 69L38.4 72Z', m, 1.1) + path('M66 66H76.5L75 71.6L71 69.4L68 71Z', m, 1.1);
}
roc.arms = (o) => ({ color: o.stone || '#8C8478', pad: o.moss || '#5FA65A', glove: shade(o.stone || '#8C8478', -0.22) });

/** Veste de scène : épaulettes, liserés lumineux, étoile. opts : color, glow, star, tee. */
export function scene(o = {}) {
  const c = o.color || '#7B5CFF', g = o.glow || '#62E6E8', s = o.star || GOLD, t = o.tee || '#1B1830';
  const st = [[46, 80], [47.5, 84], [51.6, 84.2], [48.4, 86.8], [49.6, 91], [46, 88.4], [42.4, 91], [43.6, 86.8], [40.4, 84.2], [44.5, 84]];
  return torso(t) + line('M50 74l3.4 4 3.4-4 3.4 4', g, 1) + panels(c) + glowLine('M51.4 67L53.4 119', g) + glowLine('M62.6 67L60.6 119', g) +
    poly(st, s, 0.9) + line('M64 98l6-6M65 106l6.6-6.6', shade(c, 0.45), 1.1) + rect(42, 112, 9.6, 2.4, g, 0) + rect(61.4, 112, 9.6, 2.4, g, 0);
}
scene.arms = (o) => ({ color: o.color || '#7B5CFF', cuff: o.glow || '#62E6E8', pad: shade(o.color || '#7B5CFF', 0.18) });
scene.collar = (o) => {
  const k = shade(o.color || '#7B5CFF', 0.2);
  return poly([[45.4, 58.6], [52.4, 66.4], [49.6, 73], [43.6, 65.6]], k, 1.3) + poly([[68.6, 58.6], [61.6, 66.4], [64.4, 73], [70.4, 65.6]], k, 1.3);
};
