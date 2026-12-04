import { test, eq } from './harness.js';
import { createRunner, noteName } from '../lessons/runner.js';

const parts = () => [
  { kind: 'decouvrir', steps: [{ text: 'a', expect: [60], light: [60] }] },
  { kind: 'technique', label: 'Technique', steps: [
    { text: 'b', expect: [48, 60, 72], light: [48, 60, 72], distinct: 2 },
    { type: 'hold', text: 'tiens', expect: [60], light: [60], ms: 800 }
  ] },
  { kind: 'theorie', steps: [{ type: 'quiz', question: 'Une blanche dure ?', choices: ['1 temps', '2 temps'], answer: 1, explain: '2 temps.' }] },
  { kind: 'rythme', steps: [{ type: 'play', text: 'frappe', rh: 'C4 C4 C4:2', tempo: 70, mode: 'rythme' }] }
];

test('déroulé : chaque type de pas, jusqu’à la fin', () => {
  const r = createRunner(parts());
  eq(r.state().kind, 'decouvrir'); eq(r.press(60), 'ok');
  eq(r.state().kind, 'technique'); eq(r.state().label, 'Technique');
  eq(r.press(48), 'ok'); eq(r.press(48), 'ignored'); eq(r.state().hit, [48]); eq(r.press(72), 'ok');
  eq(r.state().step.type, 'hold'); eq(r.press(60), 'holding'); eq(r.release(60, 900), 'ok');
  eq(r.state().kind, 'theorie'); eq(r.answer(1), 'ok');
  eq(r.state().kind, 'rythme'); eq(r.complete({ accuracy: 1 }), 'ok');
  eq(r.state().done, true); eq(r.press(60), 'ignored');
});
test('déroulé : une mauvaise note ne fait pas avancer', () => {
  const r = createRunner(parts()); eq(r.press(61), 'wrong'); eq(r.state().part, 0); eq(r.press(60), 'ok');
});
test('déroulé : reprise à une partie', () => {
  const r = createRunner(parts(), { startPart: 2 }); eq(r.state().part, 2); eq(r.state().kind, 'theorie');
  eq(createRunner(parts(), { startPart: 9 }).state().done, true);
});
test('déroulé : quiz faux puis juste', () => {
  const r = createRunner(parts(), { startPart: 2 }); eq(r.answer(0), 'wrong'); eq(r.state().kind, 'theorie'); eq(r.answer(1), 'ok');
});
test('déroulé : hold trop court', () => {
  const r = createRunner([parts()[1]]); r.press(48); r.press(60);
  eq(r.press(61), 'wrong'); eq(r.press(60), 'holding'); eq(r.release(60, 300), 'short'); eq(r.release(60, 900), 'ignored');
  eq(r.press(60), 'holding'); eq(r.release(60, 900), 'ok'); eq(r.state().done, true);
});
test('déroulé : play sous le seuil = retry', () => {
  const r = createRunner(parts(), { startPart: 3 });
  eq(r.complete({ accuracy: 0.5 }), 'retry'); eq(r.state().done, false); eq(r.complete({ accuracy: 0.9 }), 'ok');
});
test('déroulé : les pas inadaptés sont ignorés', () => {
  const r = createRunner(parts());
  eq(r.answer(0), 'ignored'); eq(r.complete({ accuracy: 1 }), 'ignored'); eq(r.release(60, 100), 'ignored');
});
test('déroulé : liste des parties', () => {
  eq(createRunner(parts()).parts(), [{ kind: 'decouvrir', label: '', total: 1 }, { kind: 'technique', label: 'Technique', total: 2 },
    { kind: 'theorie', label: '', total: 1 }, { kind: 'rythme', label: '', total: 1 }]);
  eq(noteName(62), 'Ré');
});
