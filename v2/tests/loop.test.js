import { test, eq, ok } from './harness.js';
import { createLoopPace, defaultPassage, loopCoins } from '../play/loop.js';
import { buildTimeline } from '../play/timeline.js';

const TL = buildTimeline({ rh: 'C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 G5 F5 E5', tempo: 80 }); /* 4 mesures */

test('boucle : départ à 70 %, +5 % à chaque passage réussi, jusqu’à 100 %', () => {
  const p = createLoopPace();
  eq(p.factor(), 0.7);
  eq(p.after(2), 0.75); eq(p.after(3), 0.8);
  for (let i = 0; i < 10; i++) p.after(3);
  eq(p.factor(), 1);
});
test('boucle : −5 % après deux ratés de suite, jamais sous 50 %', () => {
  const p = createLoopPace({ start: 0.6 });
  eq(p.after(1), 0.6, 'un seul raté : on garde');
  eq(p.after(0), 0.55, 'deux de suite : on ralentit');
  eq(p.after(1), 0.55, 'le compte repart');
  eq(p.after(1), 0.5);
  p.after(0); p.after(0); eq(p.factor(), 0.5, 'plancher');
  eq(p.after(2), 0.55, 'une réussite fait remonter');
});
test('boucle : « Plus lent » retire 5 %, jamais sous 50 %', () => {
  const p = createLoopPace({ start: 0.55 });
  eq(p.slower(), 0.5); eq(p.slower(), 0.5);
});
test('boucle : vitesse choisie à la pause, de 50 à 120 % ; au-delà de 100 %, une réussite la garde', () => {
  const p = createLoopPace();
  eq(p.set(1.1), 1.1); eq(p.after(3), 1.1, 'ne redescend pas à 100 %');
  eq(p.set(2), 1.2); eq(p.set(0.1), 0.5);
});
test('boucle : le passage par défaut = la mesure la plus ratée et la suivante', () => {
  eq(defaultPassage(TL, []), { from: 1, to: 2 });
  eq(defaultPassage(TL, [{ lesson: 'morceau:x', bar: 2, misses: 1 }, { lesson: 'morceau:x', bar: 3, misses: 4 }], 'morceau:x'), { from: 3, to: 4 });
  eq(defaultPassage(TL, [{ lesson: 'morceau:x', bar: 4, misses: 2 }], 'morceau:x'), { from: 3, to: 4 }, 'la dernière mesure : on prend la précédente');
  eq(defaultPassage(TL, [{ lesson: 'L1', bar: 3, misses: 9 }], 'morceau:x'), { from: 1, to: 2 }, 'une autre leçon ne compte pas');
  const one = buildTimeline({ rh: 'C4 D4 E4 F4', tempo: 80 });
  eq(defaultPassage(one, []), { from: 1, to: 1 }, 'morceau d’une mesure');
});
test('boucle : 1 pièce tous les 3 passages réussis, 5 au plus', () => {
  eq([loopCoins(0), loopCoins(2), loopCoins(3), loopCoins(7), loopCoins(40)], [0, 0, 1, 2, 5]);
  ok(true);
});
