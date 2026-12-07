import { test, eq, ok, fakeStorage } from './harness.js';
import { createRecorder, createRecordings, scheduleNotes } from '../play/recorder.js';

function fakeEngine() {
  const ls = new Set();
  return { on(fn) { ls.add(fn); return () => ls.delete(fn); }, emit(ev) { ls.forEach((f) => f(ev)); }, ls };
}

test('enregistrement : les notes jouées, en ms depuis le premier temps', () => {
  const E = fakeEngine(); let T = 0;
  const r = createRecorder({ engine: E, now: () => T });
  E.emit({ type: 'on', midi: 50, src: 'midi' }); /* avant le départ : ignorée */
  r.start(1000);
  T = 1100; E.emit({ type: 'on', midi: 60, src: 'midi' });
  T = 1400; E.emit({ type: 'off', midi: 60, src: 'midi' });
  T = 1500; E.emit({ type: 'on', midi: 62, src: 'ecran' });
  T = 1900;
  eq(r.stop(), [[60, 100, 400], [62, 500, 900]], 'une note pas relâchée finit à l’arrêt');
  eq(E.ls.size, 0, 'plus d’écoute');
  T = 2000; E.emit({ type: 'on', midi: 64, src: 'midi' });
  eq(r.stop(), [[60, 100, 400], [62, 500, 900]], 'rien après l’arrêt');
});
test('enregistrement : les notes du décompte comptent (avant le premier temps)', () => {
  const E = fakeEngine(); let T = 0;
  const r = createRecorder({ engine: E, now: () => T });
  r.start(1000);
  T = 950; E.emit({ type: 'on', midi: 60, src: 'midi' }); T = 1200; E.emit({ type: 'off', midi: 60, src: 'midi' });
  eq(r.stop(), [[60, -50, 200]]);
});

const rec = (acc, at) => ({ acc, at, f: 1, tempo: 80, notes: [[60, 0, 500]] });

test('enregistrements : le dernier et le meilleur de chaque morceau', () => {
  const s = fakeStorage(); const R = createRecordings(s);
  eq(R.get('p1', 'lune'), { last: null, best: null });
  R.keep('p1', 'lune', rec(0.5, 1));
  eq(R.get('p1', 'lune').last.acc, 0.5); eq(R.get('p1', 'lune').best.acc, 0.5);
  R.keep('p1', 'lune', rec(0.8, 2)); R.keep('p1', 'lune', rec(0.6, 3));
  eq([R.get('p1', 'lune').last.acc, R.get('p1', 'lune').best.acc], [0.6, 0.8]);
  eq(createRecordings(s).get('p1', 'lune').best.at, 2, 'gardé après rechargement');
  eq(R.get('p2', 'lune'), { last: null, best: null }, 'chaque profil a les siens');
  ok(s.getItem('octave2.rec'), 'clé à part');
  eq(s.getItem('octave2'), null, 'la sauvegarde principale n’est pas touchée');
});
test('enregistrements : 40 au plus, les plus anciens partent', () => {
  const s = fakeStorage(); const R = createRecordings(s);
  for (let i = 0; i < 30; i++) { R.keep('p1', 's' + i, rec(0.9, i * 10)); R.keep('p1', 's' + i, rec(0.5, i * 10 + 1)); }
  const all = JSON.parse(s.getItem('octave2.rec'));
  const n = Object.values(all.p1).reduce((k, x) => k + (x.last ? 1 : 0) + (x.best && x.best.at !== x.last?.at ? 1 : 0), 0);
  ok(n <= 40, n + ' enregistrements');
  eq(R.get('p1', 's0'), { last: null, best: null }, 'le plus ancien est parti');
  eq(R.get('p1', 's29').last.acc, 0.5, 'le plus récent est là');
});
test('enregistrements : clé abîmée = on repart à vide, sans planter', () => {
  const s = fakeStorage(); s.setItem('octave2.rec', '{oups');
  const R = createRecordings(s);
  eq(R.get('p1', 'lune'), { last: null, best: null });
  R.keep('p1', 'lune', rec(0.7, 1)); eq(R.get('p1', 'lune').last.acc, 0.7);
});
test('réécoute : chaque note jouée et arrêtée à son heure', () => {
  const calls = [], at = [];
  const sound = { play: (m) => calls.push(['play', m]), stop: (m) => calls.push(['stop', m]) };
  const kb = { setLit: (n) => calls.push(['lit', n.slice()]) };
  const later = (fn, ms) => at.push([ms, fn]);
  const dur = scheduleNotes([[60, 100, 400], [62, 500, 900]], { sound, kb, later });
  eq(dur, 900);
  at.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());
  eq(calls.filter((c) => c[0] !== 'lit'), [['play', 60], ['stop', 60], ['play', 62], ['stop', 62]]);
  eq(calls.filter((c) => c[0] === 'lit').at(-1), ['lit', []], 'touches éteintes à la fin');
  eq(scheduleNotes([[60, -50, 200]], { sound, kb, later: () => {} }), 250, 'une note du décompte décale tout');
});
