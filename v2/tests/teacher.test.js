import { test, eq, ok } from './harness.js';
import { analyse, weakBars, drillSteps, FINGER, stalledBars } from '../teacher.js';
import { buildTimeline } from '../play/timeline.js';

const TROIS = buildTimeline({ rh: 'C4 D4 E4 C4 E4 D4 C4:2 D4 E4 D4 C4 E4 E4 D4 D4 C4:2', tempo: 80, fingers: { 60: 1, 62: 2, 64: 3 } });
const LONG = buildTimeline({ rh: 'C4:2 D4 E4:2 F4 G4:2 E4 C4:4', tempo: 60 });

/* un essai parfait, que chaque test abîme */
function mk(tl, mode = 'rythme', patch = {}) {
  const notes = tl.notes.map((n) => mode === 'rythme'
    ? { i: n.i, m: n.m, bar: n.bar, hit: true, wrong: [], delta: 0, grade: 'good', held: 1 }
    : { i: n.i, m: n.m, bar: n.bar, hit: true, wrong: [], firstTry: true });
  Object.entries(patch).forEach(([i, p]) => Object.assign(notes[i], p));
  return { mode, notes, extras: 0, accuracy: 1 };
}

test('professeur : même note fausse deux fois', () => {
  const r1 = mk(TROIS, 'rythme', { 5: { wrong: [64] } }), r2 = mk(TROIS, 'rythme', { 5: { wrong: [64] } });
  const a = analyse(TROIS, r2, r1);
  eq(a.kind, 'wrongNote'); eq(a.bar, 2); eq(a.text, 'En mesure 2, c’est Ré, pas Mi : ton index, doigt 2.');
  eq(analyse(TROIS, r2, r1, { kid: true }).text, 'Défi : en mesure 2, c’est Ré. Joue-le avec ton index !');
});
test('professeur : une seule fausse note ne suffit pas', () => {
  eq(analyse(TROIS, mk(TROIS, 'rythme', { 5: { wrong: [64] } }), null).kind, 'praise');
});
test('professeur : en avance après les blanches', () => {
  const r = mk(LONG, 'rythme', { 1: { grade: 'early', delta: -200 }, 3: { grade: 'early', delta: -220 }, 5: { grade: 'early', delta: -180 } });
  const a = analyse(LONG, r, null);
  eq(a.kind, 'rushing'); ok(/après les blanches/.test(a.text), a.text);
  eq(analyse(LONG, r, null, { kid: true }).text, 'Défi : attends le métronome avant chaque note !');
});
test('professeur : en retard', () => {
  const r = mk(LONG, 'rythme', { 0: { grade: 'late' }, 2: { grade: 'late' }, 4: { grade: 'late' } });
  eq(analyse(LONG, r, null).kind, 'dragging');
});
test('professeur : pas de tendance en mode attente', () => {
  eq(analyse(LONG, mk(LONG, 'attente'), null).kind, 'praise');
});
test('professeur : blanches écourtées', () => {
  const a = analyse(LONG, mk(LONG, 'rythme', { 0: { held: 0.4 }, 2: { held: 0.5 } }), null);
  eq(a.kind, 'short'); eq(a.text, 'Tiens les blanches deux temps entiers : compte 1, 2 avant de lever le doigt.');
});
test('professeur : notes ratées → plus lent', () => {
  const miss = { hit: false, grade: 'miss', held: undefined, delta: undefined };
  const a = analyse(TROIS, mk(TROIS, 'rythme', { 1: miss, 2: miss, 3: miss }), null);
  eq(a.kind, 'missed'); eq(a.slower, true);
});
test('professeur : priorité de la note fausse sur le rythme', () => {
  const p = { 1: { grade: 'early' }, 3: { grade: 'early' }, 5: { grade: 'early', wrong: [65] } };
  eq(analyse(LONG, mk(LONG, 'rythme', p), mk(LONG, 'rythme', p)).kind, 'wrongNote');
});
test('professeur : éloges précis', () => {
  eq(analyse(TROIS, mk(TROIS), null).text, 'Rythme régulier sur tout le morceau.');
  eq(analyse(TROIS, mk(TROIS, 'attente'), null).text, '16 notes justes sur 16.');
  eq(analyse(TROIS, mk(TROIS, 'rythme', { 0: { grade: 'late' } }), null).text, '16 notes justes sur 16, dont 15 pile à temps.');
});
test('professeur : mesures ratées', () => {
  const r = mk(TROIS, 'rythme', { 7: { grade: 'late' }, 8: { wrong: [65] }, 1: { grade: 'late' } });
  eq(weakBars(TROIS, r), [{ bar: 3, misses: 2 }]);
  eq(analyse(TROIS, r, null).bar, 3);
});
test('professeur : retravail', () => {
  eq(drillSteps({ bars: 5 }, 3), [{ from: 3, to: 3, factor: 0.7, goal: 2, max: 5 }, { from: 2, to: 4, factor: 0.7, goal: 1, max: 3 }]);
  eq(drillSteps({ bars: 5 }, 1)[1], { from: 1, to: 2, factor: 0.7, goal: 1, max: 3 });
  eq(FINGER[5], 'ton petit doigt');
});

/* 2.23 : les gels */
test('professeur : mesures où l’élève s’est perdu deux fois', () => {
  eq(stalledBars({ ...mk(TROIS), stalls: [{ bar: 2 }, { bar: 2 }, { bar: 3 }] }), [2]);
  eq(stalledBars(mk(TROIS)), []);
});
test('professeur : après un gel, la mesure où l’on s’est perdu', () => {
  const r = { ...mk(TROIS), stalls: [{ bar: 3 }, { bar: 2 }, { bar: 2 }] };
  const a = analyse(TROIS, r, null);
  eq([a.kind, a.bar, a.slower], ['stalled', 2, true]); ok(/mesure 2/.test(a.text), a.text);
  ok(/^Défi/.test(analyse(TROIS, r, null, { kid: true }).text), 'enfant');
  eq(analyse(TROIS, { ...mk(TROIS), stalls: [{ bar: 3 }, { bar: 2 }] }, null).bar, 2, 'à égalité, la plus petite');
});
test('professeur : la même note fausse garde la priorité, sans gel on félicite', () => {
  const r1 = mk(TROIS, 'rythme', { 5: { wrong: [64] } }), r2 = { ...mk(TROIS, 'rythme', { 5: { wrong: [64] } }), stalls: [{ bar: 3 }] };
  eq(analyse(TROIS, r2, r1).kind, 'wrongNote');
  eq(analyse(TROIS, { ...mk(TROIS), stalls: [] }, null).kind, 'praise');
});
