import { test, eq } from './harness.js';
import { stars, accuracy, THRESHOLDS } from '../lessons/score.js';

test('étoiles : leçon pas finie = 0', () => eq(stars({ finished: false, firstTry: 10, total: 10 }), 0));
test('étoiles : finie = au moins 1', () => {
  eq(stars({ finished: true, firstTry: 0, total: 20 }), 1);
  eq(stars({ finished: true, firstTry: 79, total: 100 }), 1);
});
test('étoiles : 80 % = 2, 94 % = 2', () => {
  eq(stars({ finished: true, firstTry: 80, total: 100 }), 2);
  eq(stars({ finished: true, firstTry: 94, total: 100 }), 2);
});
test('étoiles : 95 % = 3, parfait = 3', () => {
  eq(stars({ finished: true, firstTry: 95, total: 100 }), 3);
  eq(stars({ finished: true, firstTry: 16, total: 16 }), 3);
});
test('précision : aucune note = 1', () => eq(accuracy(0, 0), 1));
test('seuils', () => eq(THRESHOLDS, { two: 0.8, three: 0.95 }));
