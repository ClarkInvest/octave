/* Carte de tournée du chapitre (mode enfant) : une route de nuit, une date par leçon, le grand concert à la fin. */
import { esc } from './dom.js';

const W = 360, H = 128;

/* positions en zigzag doux le long de la route */
function points(n) {
  return Array.from({ length: n }, (_, i) => ({ x: Math.round(28 + i * (W - 56) / Math.max(1, n - 1)), y: i % 2 ? 44 : 78 }));
}

function road(p) {
  let d = 'M' + p[0].x + ' ' + p[0].y;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], mx = (a.x + b.x) / 2;
    d += ' C' + mx + ' ' + a.y + ' ' + mx + ' ' + b.y + ' ' + b.x + ' ' + b.y;
  }
  return d;
}

const STAR = 'M0 -15l4.4 9 9.9 1.4-7.2 7 1.7 9.8L0 7.6l-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z';

/**
 * @param {{id:string,n:number,title:string}[]} lessons
 * @param {(lesson) => 'done'|'now'|'next'} state
 */
export function tourMap(lessons, state) {
  const p = points(lessons.length);
  const done = lessons.filter((l) => state(l) === 'done').length;
  const label = 'Tournée : ' + done + ' date' + (done > 1 ? 's' : '') + ' jouée' + (done > 1 ? 's' : '') + ' sur ' + lessons.length;
  const stops = lessons.map((l, i) => {
    const s = state(l), last = i === lessons.length - 1, { x, y } = p[i];
    const mark = last
      ? '<path class="star" d="' + STAR + '"/><text class="cap" y="31">Concert</text>'
      : '<circle r="13"/><text class="num" y="5">' + l.n + '</text>';
    return '<g class="stop ' + s + (last ? ' concert' : '') + '" data-id="' + esc(l.id) + '" transform="translate(' + x + ' ' + y + ')">' +
      '<title>' + esc('Leçon ' + l.n + ', ' + l.title) + '</title>' + (s === 'now' ? '<circle class="halo" r="19"/>' : '') + mark + '</g>';
  }).join('');
  return '<svg class="tour" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + label + '">' +
    '<path class="road" d="' + road(p) + '"/><path class="road-line" d="' + road(p) + '"/>' + stops + '</svg>';
}
