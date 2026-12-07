/* La partition qui défile : 2 mesures à la fois, dessinées avec Music.staff, et un curseur.
   On ne redessine le SVG qu'au changement de fenêtre ; sinon on déplace le curseur et on colore les notes jouées. */

const W = 360, X0 = 46, PAD = 12, NS = 'http://www.w3.org/2000/svg';

/** @param {HTMLElement} el @param {import('./timeline.js').Timeline} tl
 *  slide : la fenêtre avance d'une mesure à la fois (la mesure suivante est toujours visible),
 *  pour la partition seule, sans notes qui tombent ; la levée a alors sa fenêtre. */
export function createScoreView(el, tl, { names = true, fingers = true, slide = false } = {}) {
  const span = 2 * tl.bar, step = slide ? tl.bar : span;
  const first = slide && tl.pickup > 0 ? -1 : 0;
  const marks = new Map();
  let win = null, svg = null, cursor = null;
  /* la fenêtre de la levée commence au début du morceau (temps 0), pas une mesure avant */
  const startOf = (w) => (w < 0 ? 0 : tl.pickup + w * step);
  const xOf = (t, w) => X0 + ((t - startOf(w)) / span) * (W - X0 - PAD);
  const COLOR = { ok: '#E8962A', bad: '#FF8F7A' };

  function render(w) {
    win = w;
    const s0 = startOf(w), s1 = s0 + span;
    const notes = tl.notes.filter((n) => n.t >= s0 - 1e-6 && n.t < s1 - 1e-6).map((n) => ({
      m: n.m, d: n.d, h: n.h, x: xOf(n.t, w), gi: n.i,
      label: names ? n.name : undefined, finger: fingers ? n.f : undefined,
      color: marks.has(n.i) ? COLOR[marks.get(n.i)] : undefined
    }));
    /* chaque barre de mesure dans la fenêtre, avec le numéro de la mesure qui commence */
    const bars = [];
    for (let k = Math.ceil((s0 - tl.pickup) / tl.bar + 1e-6); tl.pickup + k * tl.bar < s1 - 1e-6; k++) {
      bars.push({ x: xOf(tl.pickup + k * tl.bar, w), n: k + 1 + (tl.barBase || 0) });
    }
    const opts = tl.hasLeft
      ? { notes, grand: true, width: W, gap: 7, top: 22, sep: 30, height: 22 + 28 + 30 + 28 + 26, bars, label: 'Partition' }
      : { notes, clef: window.Music.clefFor(tl.notes), width: W, gap: 9, top: 30, height: 30 + 36 + 30, bars, label: 'Partition' };
    el.innerHTML = window.Music.staff(opts);
    svg = el.querySelector('svg');
    cursor = document.createElementNS(NS, 'rect');
    cursor.setAttribute('width', '3'); cursor.setAttribute('rx', '1.5'); cursor.setAttribute('y', '6');
    cursor.setAttribute('height', String(opts.height - 12)); cursor.setAttribute('class', 'score-cursor');
    svg.appendChild(cursor);
  }

  return {
    /** @param {number} tBeats */
    show(tBeats) {
      const w = Math.max(first, Math.floor((tBeats - tl.pickup) / step + 1e-9));
      if (w !== win) render(w);
      cursor.setAttribute('x', String(Math.max(X0 - 6, Math.min(W - 4, xOf(tBeats, w) - 1.5))));
    },
    /** @param {number} i @param {'ok'|'bad'} how */
    mark(i, how) {
      marks.set(i, how);
      svg?.querySelectorAll('.sn[data-gi="' + i + '"]').forEach((g) => {
        g.querySelectorAll('[fill]:not([fill="none"])').forEach((x) => x.setAttribute('fill', COLOR[how]));
        g.querySelectorAll('[stroke]').forEach((x) => x.setAttribute('stroke', COLOR[how]));
      });
    }
  };
}
