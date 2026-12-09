/* Briques de dessin du mannequin : couleurs, boîtes à trois tons, repères du corps.
   Tout est en couleurs hexadécimales (la silhouette « ??? » les remplace toutes), sans id. */

export const INK = '#17132B';
export const SKIN = '#D9A47C';
export const WHITE = '#F7F5FF';
export const MOUTH = '#4A1626';

const n = (v) => Math.round(v * 10) / 10;

/** k > 0 éclaircit vers le blanc, k < 0 assombrit. */
export function shade(hex, k) {
  let h = String(hex || '#808080').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const v = parseInt(h.slice(0, 6), 16) || 0;
  const f = (c) => Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k))));
  return '#' + [v >> 16, (v >> 8) & 255, v & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
}

const st = (w) => (w === 0 ? '' : ' stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"');

/** Polygone fermé ; w = épaisseur du contour (0 : sans contour). */
export const poly = (pts, fill, w) => '<path d="M' + pts.map(([x, y]) => n(x) + ' ' + n(y)).join('L') + 'Z" fill="' + fill + '"' + st(w) + '/>';
export const path = (d, fill, w) => '<path d="' + d + '" fill="' + fill + '"' + st(w) + '/>';
export const rect = (x, y, w, h, fill, sw) =>
  '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" fill="' + fill + '"' + st(sw) + '/>';
export const line = (d, color, w = 1.6, cap = 'round') =>
  '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="' + cap + '" stroke-linejoin="round"/>';
/** Trait épais cerné d'encre (manche, tige, bâton). */
export const rod = (d, color, w = 3) => line(d, INK, w + 1.6) + line(d, color, w);

/** Bloc trapézoïdal : face (l0-r0 en haut, l1-r1 en bas), dessus éclairci, côté assombri. */
export function slab(l0, r0, y0, l1, r1, y1, color, d = 6) {
  return poly([[l0, y0], [l0 + d, y0 - d], [r0 + d, y0 - d], [r0, y0]], shade(color, 0.28)) +
    poly([[r0, y0], [r0 + d, y0 - d], [r1 + d, y1 - d], [r1, y1]], shade(color, -0.32)) +
    poly([[l0, y0], [r0, y0], [r1, y1], [l1, y1]], color);
}

/** Boîte à trois tons : face, dessus, côté, contour sombre. */
export const box = (x, y, w, h, color, depth = 6) => slab(x, x + w, y, x, x + w, y + h, color, depth);

/** Étoile à cinq branches. */
export function star(cx, cy, r, fill, w = 0.9) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.45 : r;
    pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]);
  }
  return poly(pts, fill, w);
}

/* ——— Repères du corps (viewBox 0 0 120 220, faces avant) ——— */
export const HEAD = { x: 45, y: 33, w: 24, h: 27, d: 6 };
export const TORSO = { y0: 66, y1: 120, l0: 37.5, r0: 76.5, l1: 42, r1: 72, d: 6 };
export const ARM = { back: 26.5, front: 77.5, y: 68, w: 11, h: 58, d: 4 };
export const LEG = { y: 114, h: 84, w: 14, l: 43, r: 57, d: 5 };
export const FOOT = { y: 197, h: 10 };
/** Point de prise de l'objet tenu : main avant, ou main arrière pendant le salut. */
export const GRIP = { front: [83, 131], back: [32, 131] };

/** Bords gauche et droit du torse à la hauteur y (épaules plus larges que les hanches). */
export function tx(y) {
  const k = (y - TORSO.y0) / (TORSO.y1 - TORSO.y0);
  return [TORSO.l0 + (TORSO.l1 - TORSO.l0) * k, TORSO.r0 + (TORSO.r1 - TORSO.r0) * k];
}

/** Bande horizontale sur le torse (rayure, ceinture, ourlet), face et côté. */
export function band(y0, y1, color, w = 0) {
  const [a0, b0] = tx(y0), [a1, b1] = tx(y1), d = TORSO.d;
  return poly([[b0, y0], [b0 + d, y0 - d], [b1 + d, y1 - d], [b1, y1]], shade(color, -0.32), w) +
    poly([[a0, y0], [b0, y0], [b1, y1], [a1, y1]], color, w);
}

/** Contour seul du torse (à redessiner par-dessus un motif). */
export const torsoOutline = () => slab(TORSO.l0, TORSO.r0, TORSO.y0, TORSO.l1, TORSO.r1, TORSO.y1, '#000000', TORSO.d).replace(/fill="#[0-9a-fA-F]+"/g, 'fill="none"');
/** Torse nu de la couleur donnée. */
export const torso = (color) => slab(TORSO.l0, TORSO.r0, TORSO.y0, TORSO.l1, TORSO.r1, TORSO.y1, color, TORSO.d);
