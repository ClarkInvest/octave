/* Le pupitre (2.16) : la partition en lignes de quelques mesures, pour le mode Pages (comme sur papier) et le Défilement.
   Logique pure, à part le dessin des portées confié à Music.staff. Les temps sont comptés en temps (noire = 1). */

const X0 = 46, PAD = 10, EPS = 1e-6;

/** la place d'un temps (unités du SVG) : la plus petite valeur du morceau reçoit 26 unités avec son nom (« Sol♯ »),
    16 sans les noms (2.20.1) ; entre 22 et 104 */
export function beatUnits(tl, names = true) {
  const min = Math.max(0.25, Math.min(1, ...tl.notes.map((n) => n.d)));
  return Math.min(104, Math.max(22, (names ? 26 : 16) / min));
}

/** mesures par ligne : autant qu'il en tient dans la largeur (en px), à l'échelle du téléphone (1,05 px par unité)
    ou de la tablette (1,5) ; zoom = taille choisie */
export function perLineFor(width, tl, zoom = 1, names = true) {
  const units = width / ((width < 600 ? 1.05 : 1.5) * zoom);
  return Math.max(1, Math.floor((units - X0 - PAD) / (tl.bar * beatUnits(tl, names))));
}

/** la largeur et la hauteur (unités du SVG) d'une ligne : la même pour toutes les lignes d'une partition */
export const lineBox = (tl, per, names = true) => ({ w: X0 + per * tl.bar * beatUnits(tl, names) + PAD, h: tl.hasLeft ? 134 : 112 });

/** les lignes : [{ s0, s1, end, from, to, per, bar, unit }] ; la levée (mesure 0) va avec la première ligne.
    2.20.1 : chaque ligne a sa vraie largeur (lineWidth), à la même échelle. La première ligne, avec la levée, a une mesure
    de moins (comme le retrait d'une partition imprimée) pour ne pas tasser ses notes ; la dernière ne garde que ses mesures. */
export function layout(tl, per, names = true) {
  const bars = Math.max(1, Math.ceil((tl.beats - tl.pickup) / tl.bar - EPS));
  const lines = [], unit = beatUnits(tl, names);
  for (let first = 1; first <= bars;) {
    const lead = first === 1 && tl.pickup > 0;
    const n = Math.min(lead && per > 1 ? per - 1 : per, bars - first + 1);
    const s0 = first === 1 ? 0 : tl.pickup + (first - 1) * tl.bar, s1 = tl.pickup + (first - 1 + n) * tl.bar;
    lines.push({ s0, s1, end: s1, from: lead ? 0 : first, to: first + n - 1, per: n, bar: tl.bar, unit });
    first += n;
  }
  return lines;
}

/** la largeur d'une ligne (unités du SVG), levée comprise */
export const lineWidth = (line) => X0 + (line.s1 - line.s0) * line.unit + PAD;
const xOf = (line, t) => X0 + (t - line.s0) * line.unit;

/** le SVG d'une ligne : clé, notes, barres de mesure numérotées et barre de fin */
export function lineSvg(tl, line, { names = true, fingers = true } = {}) {
  const box = { w: lineWidth(line), h: tl.hasLeft ? 134 : 112 };
  const notes = tl.notes.filter((n) => n.t >= line.s0 - EPS && n.t < line.s1 - EPS).map((n) => ({
    m: n.m, d: n.d, h: n.h, x: xOf(line, n.t) + 6, gi: n.i, label: names ? n.name : undefined, finger: fingers ? n.f : undefined }));
  const bars = [];
  for (let k = Math.max(0, Math.ceil((line.s0 - tl.pickup) / tl.bar + EPS)); tl.pickup + k * tl.bar <= line.end + EPS; k++) {
    const t = tl.pickup + k * tl.bar;
    if (t <= line.s0 + EPS) continue;
    bars.push({ x: Math.min(box.w - 2, xOf(line, t)), n: t < line.end - EPS ? k + 1 : undefined });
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
  const l = lines[i], w = lineWidth(l);
  const u = Math.min(1, Math.max(0, (Math.min(t, l.end) - l.s0) / (l.s1 - l.s0)));
  return { line: i, frac: (X0 + u * (w - X0 - PAD)) / w };
}
