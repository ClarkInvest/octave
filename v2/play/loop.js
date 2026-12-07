/* Boucle sur un passage : la vitesse qui monte, le passage proposé, les pièces de l'enfant. Logique pure. */

const STEP = 0.05, TOP = 1, FLOOR = 0.5, MAX = 1.2;
const round = (x) => Math.round(x * 100) / 100;

/** Vitesse de la boucle : +5 % après un passage réussi (2 étoiles ou plus), −5 % après deux ratés de suite. */
export function createLoopPace({ start = 0.7 } = {}) {
  let f = start, fails = 0;
  return {
    factor: () => f,
    /** @param {number} stars étoiles du passage @returns {number} la vitesse du passage suivant */
    after(stars) {
      /* la montée s'arrête à 100 % ; une vitesse choisie au-delà (pause) est gardée */
      if (stars >= 2) { fails = 0; f = f >= TOP ? f : round(Math.min(TOP, f + STEP)); }
      else if (++fails >= 2) { fails = 0; f = round(Math.max(FLOOR, f - STEP)); }
      return f;
    },
    /** « Plus lent » : −5 % tout de suite */
    slower() { fails = 0; f = round(Math.max(FLOOR, f - STEP)); return f; },
    /** vitesse choisie dans la feuille de pause (50 à 120 %) */
    set(x) { fails = 0; f = round(Math.min(MAX, Math.max(FLOOR, x))); return f; }
  };
}

/** Le passage proposé : la mesure la plus ratée du morceau et la suivante (ou la précédente à la fin), sinon 1 et 2. */
export function defaultPassage(tl, weak = [], key = '') {
  const last = Math.max(1, tl.bars);
  const mine = weak.filter((w) => w.lesson === key && w.bar >= 1 && w.bar <= last);
  if (!mine.length) return { from: 1, to: Math.min(2, last) };
  const worst = mine.reduce((a, b) => (b.misses > a.misses ? b : a));
  return worst.bar < last ? { from: worst.bar, to: worst.bar + 1 } : { from: Math.max(1, last - 1), to: last };
}

/** Pièces de l'entraînement en boucle (enfant) : 1 tous les 3 passages réussis, 5 au plus. */
export const loopCoins = (passes) => Math.min(5, Math.floor(passes / 3));
