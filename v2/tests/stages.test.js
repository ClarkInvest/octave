import { test, eq } from './harness.js';
import { STAGES, stagesFor, validates, lessonDone } from '../lessons/stages.js';

const Lx = { adulte: { stages: ['attente', 'r85', 'r100'] }, enfant: { stages: ['attente', 'r85'], passes: 2 } };
const L1 = { adulte: { stages: ['attente'] }, enfant: {} };

test('étapes : adulte et enfant', () => {
  eq(stagesFor(Lx, 'adulte').map((s) => s.id), ['attente', 'r85', 'r100']);
  eq(stagesFor(Lx, 'enfant').map((s) => s.id), ['attente', 'r85']);
  eq(stagesFor(L1, 'adulte').map((s) => s.id), ['attente']);
  eq(stagesFor(L1, 'enfant').map((s) => s.id), ['attente', 'r85']);
  eq(STAGES.r85, { id: 'r85', label: 'en rythme, 85 %', mode: 'rythme', factor: 0.85, names: true, fingers: true });
});
test('étapes : ralenti ne valide pas', () => {
  eq(validates(STAGES.r100, { stars: 3, factor: 0.9 }), false);
  eq(validates(STAGES.r100, { stars: 2, factor: 1 }), true);
  eq(validates(STAGES.r100, { stars: 1, factor: 1 }), false);
  eq(validates(STAGES.attente, { stars: 2, factor: 0.5 }), true);
});
test('étapes : fin de leçon', () => {
  eq(lessonDone(Lx, 'adulte', { stage: 2, passes: 0 }), false);
  eq(lessonDone(Lx, 'adulte', { stage: 3, passes: 0 }), true);
  eq(lessonDone(Lx, 'enfant', { stage: 2, passes: 1 }), false);
  eq(lessonDone(Lx, 'enfant', { stage: 2, passes: 2 }), true);
});
