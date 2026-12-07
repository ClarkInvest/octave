/* Le pupitre (2.16) : la partition en lignes de quelques mesures, pour le mode Pages (comme sur papier) et le Défilement.
   Logique pure, à part le dessin des portées confié à Music.staff. Les temps sont comptés en temps (noire = 1). */

const X0 = 46, PAD = 10, EPS = 1e-6;

/** la place d'un temps (unités du SVG) : assez pour la plus petite valeur du morceau et son nom (entre 22 et 56) */
export function beatUnits(tl) {
  const min = Math.max(0.25, Math.min(1, ...tl.notes.map((n) => n.d)));
  return Math.min(56, Math.max(22, 14 / min));
}

/** mesures par ligne : autant qu'il en tient dans la largeur (en px), à l'échelle du téléphone (1,05 px par unité)
    ou de la tablette (1,5) ; zoom = taille choisie */
export function perLineFor(width, tl, zoom = 1) {
  const units = width / ((width < 600 ? 1.05 : 1.5) * zoom);
  return Math.max(1, Math.floor((units - X0 - PAD) / (tl.bar * beatUnits(tl))));
}

/** la largeur et la hauteur (unités du SVG) d'une ligne : la même pour toutes les lignes d'une partition */
export const lineBox = (tl, per) => ({ w: X0 + per * tl.bar * beatUnits(tl) + PAD, h: tl.hasLeft ? 134 : 96 });

/** les lignes : [{ s0, s1, end, from, to, per, bar, unit }] ; la levée (mesure 0) va avec la première ligne */
export function layout(tl, per) {
  const bars = Math.max(1, Math.ceil((tl.beats - tl.pickup) / tl.bar - EPS));
  const lines = [];
  for (let first = 1; first <= bars; first += per) {
    const s0 = first === 1 ? 0 : tl.pickup + (first - 1) * tl.bar, s1 = tl.pickup + (first - 1 + per) * tl.bar;
    lines.push({ s0, s1, end: Math.min(s1, tl.pickup + bars * tl.bar), from: first === 1 && tl.pickup > 0 ? 0 : first, to: Math.min(bars, first + per - 1), per, bar: tl.bar, unit: beatUnits(tl) });
  }
  return lines;
}

const xOf = (tl, line, t) => { const W = lineBox(tl, line.per).w; return X0 + ((t - line.s0) / (line.s1 - line.s0)) * (W - X0 - PAD); };

/** le SVG d'une ligne : clé, notes, barres de mesure numérotées et barre de fin */
export function lineSvg(tl, line, { names = true, fingers = true } = {}) {
  const box = lineBox(tl, line.per);
  const notes = tl.notes.filter((n) => n.t >= line.s0 - EPS && n.t < line.s1 - EPS).map((n) => ({
    m: n.m, d: n.d, h: n.h, x: xOf(tl, line, n.t) + 6, gi: n.i, label: names ? n.name : undefined, finger: fingers ? n.f : undefined }));
  const bars = [];
  for (let k = Math.max(0, Math.ceil((line.s0 - tl.pickup) / tl.bar + EPS)); tl.pickup + k * tl.bar <= line.end + EPS; k++) {
    const t = tl.pickup + k * tl.bar;
    if (t <= line.s0 + EPS) continue;
    bars.push({ x: Math.min(box.w - 2, xOf(tl, line, t)), n: t < line.end - EPS ? k + 1 : undefined });
  }
  const label = 'Partition, mesures ' + line.from + ' à ' + line.to;
  return tl.hasLeft
    ? window.Music.staff({ notes, grand: true, width: box.w, height: box.h, gap: 7, top: 22, sep: 30, bars, label })
    : window.Music.staff({ notes, clef: window.Music.clefFor(tl.notes), width: box.w, height: box.h, gap: 9, top: 30, bars, label });
}

/** découpe en pages (tableaux d'éléments) */
export function paginate(items, perPage) {
  const out = [];
  for (let i = 0; i < items.length; i += perPage) out.push(items.slice(i, i + perPage));
  return out;
}

/** combien de lignes tiennent dans une hauteur, pour une largeur donnée (au moins une) */
export const linesPerPage = (height, width, box, gap = 20) => Math.max(1, Math.floor(height / ((width * box.h) / box.w + gap)));

/** le curseur au temps t : la ligne et la position, en fraction de la largeur de la ligne (clé comprise) */
export function cursorAt(lines, t) {
  let i = 0;
  while (i + 1 < lines.length && lines[i + 1].s0 <= t + EPS) i++;
  const l = lines[i], w = X0 + l.per * l.bar * l.unit + PAD;
  const u = Math.min(1, Math.max(0, (Math.min(t, l.end) - l.s0) / (l.s1 - l.s0)));
  return { line: i, frac: (X0 + u * (w - X0 - PAD)) / w };
}
