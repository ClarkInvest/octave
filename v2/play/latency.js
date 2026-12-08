/* Le décalage du jeu (2.18.1) : un retard constant entre le doigt et l'appli (câble, téléphone, son).
   On le mesure sur 8 notes jouées avec le métronome, puis la vue le retire avant de juger. Logique pure. */

export const LAT_MAX = 250, FAR = 350, MIN_NOTES = 5;

const median = (xs) => { const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const clampLat = (ms) => Math.max(-LAT_MAX, Math.min(LAT_MAX, Math.round(ms)));

/**
 * @param {number[]} deltas écarts en ms (note jouée moins clic) ; positif = en retard
 * @returns {{offset:number, spread:number, n:number}|null} null s'il y a moins de 5 notes utilisables
 */
export function measureOffset(deltas) {
  const ok = (deltas || []).filter((d) => Number.isFinite(d) && Math.abs(d) <= FAR);
  if (ok.length < MIN_NOTES) return null;
  const mid = median(ok);
  return { offset: clampLat(mid), spread: Math.round(median(ok.map((d) => Math.abs(d - mid)))), n: ok.length };
}

/** « 80 ms en retard », « 30 ms en avance », « aucun » */
export function latencyLabel(ms) {
  if (!ms) return 'aucun';
  return Math.abs(ms) + ' ms ' + (ms > 0 ? 'en retard' : 'en avance');
}
