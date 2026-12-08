/* Le score du dojo de Kaze (2.19) : 100 points par cible, 150 pour un tir doré, multipliés par la série
   (×2 dès 10 de suite, ×3 à 20, ×4 à 30). Une cible ratée remet la série à zéro ; une fausse note ne compte pas.
   Kaze est vaincu quand 60 % des cibles sont touchées. Logique pure. */

export const WIN = 0.6, BASE = 100, GOLD = 150;

export const multiplier = (combo) => (combo >= 30 ? 4 : combo >= 20 ? 3 : combo >= 10 ? 2 : 1);

/** @param {number} total nombre de cibles */
export function createTally(total) {
  const need = Math.max(1, Math.ceil(total * WIN));
  const t = {
    total, need, points: 0, combo: 0, best: 0, golden: 0, hits: 0,
    hit(gold) {
      t.combo++; t.hits++; if (gold) t.golden++;
      t.best = Math.max(t.best, t.combo);
      t.points += (gold ? GOLD : BASE) * multiplier(t.combo);
    },
    miss() { t.combo = 0; },
    /** vie de Kaze, de 1 (pleine) à 0 (vaincu) */
    life: () => Math.max(0, 1 - t.hits / need),
    won: () => total > 0 && t.hits >= need,
    summary: () => ({ points: t.points, combo: t.best, golden: t.golden, hits: t.hits, total, won: t.won() })
  };
  return t;
}
