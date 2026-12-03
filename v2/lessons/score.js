/* Étoiles : la même règle pour toute l'appli.
   1 = leçon finie · 2 = au moins 80 % de notes justes du premier coup · 3 = au moins 95 %. */
export const THRESHOLDS = { two: 0.8, three: 0.95 };

/** @param {number} firstTry @param {number} total @returns {number} entre 0 et 1 */
export function accuracy(firstTry, total) {
  return total > 0 ? firstTry / total : 1;
}

/** @param {{finished:boolean, firstTry:number, total:number}} r @returns {0|1|2|3} */
export function stars({ finished, firstTry, total }) {
  if (!finished) return 0;
  const a = accuracy(firstTry, total);
  if (a >= THRESHOLDS.three) return 3;
  if (a >= THRESHOLDS.two) return 2;
  return 1;
}
