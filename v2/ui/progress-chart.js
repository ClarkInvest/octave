/* Courbe de progression d'un morceau : la précision de chaque essai (le plus ancien à gauche),
   avec les repères des étoiles (80 % et 95 %). Une seule série, en lilas (la couleur de la progression) ;
   le détail d'un point (précision, vitesse) s'affiche au survol ou au toucher (<title>). */

const pct = (x) => Math.round(x * 100) + ' %';
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/** @param {{acc:number, at:number, f?:number}[]} tries du plus récent au plus ancien @returns {{text:string}} */
export function progressSummary(tries, { kid = false } = {}) {
  if (tries.length < 2) return { text: 'Joue le morceau deux fois pour voir ta courbe.' };
  const accs = tries.map((t) => t.acc);
  const record = 'Ton record : ' + pct(Math.max(...accs)) + '.';
  if (kid) {
    const half = Math.ceil(accs.length / 2);
    const better = mean(accs.slice(0, half)) > mean(accs.slice(half)) + 1e-9;
    return { text: (better ? 'Tu joues de mieux en mieux !' : 'Continue, ça vient !') + ' ' + record };
  }
  const last = accs.slice(0, 5), before = accs.slice(5, 10);
  const avg = 'Sur tes ' + last.length + ' derniers essais : ' + pct(mean(last)) + ' en moyenne';
  return { text: record + ' ' + avg + (before.length >= 5 ? ', contre ' + pct(mean(before)) + ' pour les 5 d’avant.' : '.') };
}

/** @returns {string} le SVG de la courbe */
export function progressChart(tries, { w = 340, h = 180 } = {}) {
  const pad = { l: 34, r: 12, t: 12, b: 18 };
  const list = tries.slice().reverse(); /* le plus ancien à gauche */
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  /* l'échelle part de 50 %, ou de la dizaine sous le pire essai : la courbe n'est pas écrasée en haut */
  const lo = Math.min(0.5, Math.floor(Math.min(...list.map((t) => t.acc)) * 10) / 10);
  const x = (i) => pad.l + (list.length > 1 ? (i / (list.length - 1)) * iw : iw / 2);
  const y = (acc) => pad.t + (1 - (Math.max(acc, lo) - lo) / (1 - lo)) * ih;
  const ref = (v) => '<line class="ref" x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>' +
    '<text class="ref-label" x="' + (pad.l - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + Math.round(v * 100) + '</text>';
  const path = list.map((t, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(t.acc).toFixed(1)).join(' ');
  const dots = list.map((t, i) => '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(t.acc).toFixed(1) + '" r="4.5"><title>' +
    pct(t.acc) + (typeof t.f === 'number' ? ' à ' + pct(t.f) + ' du tempo' : '') + '</title></circle>').join('');
  return '<svg class="progress-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Précision de tes ' + list.length + ' derniers essais">' +
    '<line class="axis" x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + y(lo) + '" y2="' + y(lo) + '"/>' +
    '<text class="ref-label floor-label" x="' + (pad.l - 6) + '" y="' + (y(lo) + 4) + '" text-anchor="end">' + Math.round(lo * 100) + '</text>' +
    ref(0.8) + ref(0.95) + (list.length > 1 ? '<path class="line" d="' + path + '"/>' : '') + dots + '</svg>';
}
