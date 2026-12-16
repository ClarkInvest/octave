import { test, eq, ok } from './harness.js';
import { partsOf, learnPlan, planIndex, planProgress } from '../songs/parts.js';
import { buildTimeline, slice } from '../play/timeline.js';

/* un morceau de n mesures en noires (4 temps), avec une levée de p temps */
const song = (n, p = 0, extra = {}) => ({ id: 'S', title: 'Test', tempo: 80, pickup: p || undefined,
  rh: Array.from({ length: n * 4 + p }, (_, i) => ['C4', 'D4', 'E4', 'F4'][i % 4]).join(' '), ...extra });
const ranges = (s) => partsOf(buildTimeline(s), s.parts).map((x) => [x.from, x.to]);

test('parties : 6 mesures ou moins, pas de parties', () => { eq(ranges(song(6)), []); eq(ranges(song(3)), []); });
test('parties : 16 mesures, 4 parties de 4 mesures', () => eq(ranges(song(16)), [[1, 4], [5, 8], [9, 12], [13, 16]]));
test('parties : une dernière mesure seule rejoint la précédente', () => {
  eq(ranges(song(9)), [[1, 4], [5, 9]]); eq(ranges(song(10)), [[1, 4], [5, 8], [9, 10]]);
});
test('parties : la levée va avec la partie 1', () => eq(ranges(song(8, 1)), [[0, 4], [5, 8]]));
test('parties : coupures écrites à la main', () => eq(ranges(song(12, 0, { parts: [1, 7] })), [[1, 6], [7, 12]]));

const ids = (plan) => plan.stages.map((s) => (s.part ? s.group + ':' + s.id + ':' + s.from + '-' + s.to : s.id));
test('plan adulte : chaque partie lente puis à 85 %, les enchaînements, puis le morceau entier sans l’attente', () => {
  const plan = learnPlan(song(12), 'adulte');
  eq(ids(plan), ['p1:attente:1-4', 'p1:r85:1-4', 'p2:attente:5-8', 'p2:r85:5-8', 'p2:r85:1-8',
    'p3:attente:9-12', 'p3:r85:9-12', 'r70', 'r85', 'first85', 'lecture']);
  eq([plan.count, plan.steps.length, plan.skip], [3, 7, 1]);
  eq(plan.stages[0].label, 'Partie 1 sur 3 · lent, en attente');
  eq(plan.stages[4].label, 'Parties 1 à 2 · en rythme, 85 %');
  eq(plan.stages[4].factor, 0.85); eq(plan.stages[0].mode, 'attente');
});
test('plan enfant : chaque partie lente, puis attente et Kaze', () => {
  eq(ids(learnPlan(song(12), 'enfant')), ['p1:attente:1-4', 'p2:attente:5-8', 'p3:attente:9-12', 'attente', 'r85']);
  eq(learnPlan(song(12), 'enfant').skip, 0);
});
test('plan : un morceau court garde les étapes d’avant', () => {
  eq(ids(learnPlan(song(4), 'adulte')), ['attente', 'r70', 'r85', 'first85', 'lecture']);
  eq(ids(learnPlan(song(4), 'enfant')), ['attente', 'r85']);
});
test('plan : indice de l’écran ↔ sauvegarde', () => {
  const a = learnPlan(song(12), 'adulte');
  eq(planIndex(a, { part: 0, stage: 0 }), 0); eq(planIndex(a, { part: 4, stage: 0 }), 4);
  eq(planIndex(a, { part: 7, stage: 1 }), 7, 'parties finies : morceau entier, 85 %');
  eq(planIndex(a, { part: 99, stage: 2 }), 8, 'morceau déjà commencé');
  eq(planProgress(a, 3), { part: 3 }); eq(planProgress(a, 7), { part: 7, stage: 1 }); eq(planProgress(a, 9), { stage: 3 });
  const short = learnPlan(song(4), 'adulte');
  eq(planIndex(short, { part: 0, stage: 2 }), 2); eq(planProgress(short, 2), { stage: 2 });
  const k = learnPlan(song(12), 'enfant');
  eq(planProgress(k, 3), { part: 3, stage: 0 }); eq(planIndex(k, { part: 3, stage: 1 }), 4);
});
test('slice : keep garde les vrais numéros de mesure et la levée', () => {
  const tl = buildTimeline(song(8, 1));
  const a = slice(tl, 0, 4, { keep: true });
  eq([a.pickup, a.bars, a.barBase, a.notes[0].t, a.notes[0].bar], [1, 4, 0, 0, 0]);
  eq(a.notes.length, 17);
  const b = slice(tl, 5, 8, { keep: true });
  eq([b.pickup, b.bars, b.barBase, b.notes[0].t, b.notes[0].bar, b.beats], [0, 4, 4, 0, 5, 16]);
  const c = slice(tl, 5, 8);
  eq([c.notes[0].bar, c.barBase || 0], [1, 0], 'sans keep : comme avant');
});
