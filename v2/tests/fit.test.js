/* 2.20 : le clavier à l'écran cadré sur le morceau entier */
import { test, eq, ok } from './harness.js';
import { fitRange, lessonMidis } from '../ui/keyboard.js';
import { mountPlayView } from '../play/view.js';
import { buildTimeline } from '../play/timeline.js';

const whites = (a, b) => { let n = 0; for (let m = a; m <= b; m++) if (![1, 3, 6, 8, 10].includes(m % 12)) n++; return n; };

test('cadrage : Do à Sol, une touche de marge, au moins 10 touches blanches', () => {
  eq(fitRange([60, 62, 64, 65, 67]), [57, 72]);
  eq(whites(57, 72), 10);
});
test('cadrage : une note noire garde sa touche blanche voisine, plus la marge', () => {
  eq(fitRange([61]), [53, 69]);
});
test('cadrage : un morceau large n’a pas de marge, ni de maximum', () => {
  eq(fitRange([48, 60, 72]), [48, 72], 'deux octaves : 15 touches, comme avant');
  eq(fitRange([36, 84]), [36, 84]);
  eq(fitRange([50, 70]), [48, 72], 'la marge s’arrête à 15 touches blanches');
  eq(fitRange([48, 64]), [47, 65], 'avec la marge, 12 touches');
});
test('cadrage : bornes du piano, et rien sans notes', () => {
  const [a, b] = fitRange([21, 23]);
  eq(a, 21); ok(whites(a, b) >= 10);
  eq(fitRange([108])[1], 108);
  eq(fitRange([]), null);
});
test('cadrage : les notes d’une leçon (pas guidés, copie, exercices joués)', () => {
  const parts = [{ steps: [{ expect: [60], light: [60] }, { expect: [64], light: [], demo: [62, 64, 67] }] },
    { steps: [{ type: 'quiz', choices: ['a'] }, { type: 'play', rh: 'C4 A4', lh: 'C3:2' }] }];
  const ms = lessonMidis(parts);
  eq([Math.min(...ms), Math.max(...ms)], [48, 69]);
  eq(lessonMidis([]), []);
});
test('vue de jeu : le clavier suit span, sinon les notes jouées', () => {
  const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:-9999px;width:412px;height:700px'; document.body.appendChild(el);
  const lights = { show() {}, clear() {} };
  const keys = () => { const k = [...el.querySelectorAll('[data-midi]')].map((x) => +x.dataset.midi); return [k[0], k[k.length - 1]]; };
  let v = mountPlayView(el, { tl: buildTimeline({ rh: 'C4 D4 E4:2', tempo: 60 }), mode: 'attente', lights });
  eq(keys(), [55, 71]); v.stop(); el.innerHTML = '';
  v = mountPlayView(el, { tl: buildTimeline({ rh: 'C4 D4 E4:2', tempo: 60 }), mode: 'attente', lights, span: buildTimeline({ rh: 'C4 C5', lh: 'C3:2', tempo: 60 }) });
  eq(keys(), [48, 72]); v.stop(); el.remove();
});
