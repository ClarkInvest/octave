import { test, eq, ok, fakeStorage } from './harness.js';
import { createStore, migrate, KEY, SCHEMA } from '../store.js';

const DEF_INPUT = { source: 'auto', channel: 4, leftChannel: 3, lights: true, volume: 0.6, mic: false, out: '' };

test('sauvegarde : neuve', () => {
  const st = createStore(fakeStorage());
  eq(st.data, { schema: 2, current: null, profiles: {}, input: DEF_INPUT });
  eq(st.notice, null);
  eq(st.current(), null);
  eq([KEY, SCHEMA], ['octave2', 2]);
});

test('sauvegarde : aller-retour', () => {
  const s = fakeStorage();
  const a = createStore(s);
  const p = a.addProfile('Axel', 'adulte');
  a.recordLesson('L1', { stars: 2, best: 0.85 });
  const b = createStore(s);
  eq(b.current().name, 'Axel');
  eq(b.current().id, p.id);
  eq(b.current().kind, 'adulte');
  eq(b.current().voice, true);
  eq(b.current().lessons.L1.stars, 2);
  eq(b.current().lessons.L1.best, 0.85);
});

test('sauvegarde : rejouer moins bien garde le record', () => {
  const st = createStore(fakeStorage());
  st.addProfile('Léonard', 'enfant');
  st.recordLesson('L1', { stars: 3, best: 1 });
  st.recordLesson('L1', { stars: 1, best: 0.5 });
  eq(st.current().lessons.L1.stars, 3);
  eq(st.current().lessons.L1.best, 1);
});

test('sauvegarde : abîmée, copie gardée et départ à neuf', () => {
  const s = fakeStorage();
  s.setItem('octave2', '{pas du json');
  const st = createStore(s);
  eq(st.notice, 'corrupt');
  eq(s.getItem('octave2.corrupt'), '{pas du json');
  eq(st.data.profiles, {});
});

test('sauvegarde : venue du futur, jamais écrasée', () => {
  const s = fakeStorage();
  const raw = JSON.stringify({ schema: 3, profiles: { x: {} } });
  s.setItem('octave2', raw);
  const st = createStore(s);
  eq(st.notice, 'corrupt');
  eq(s.getItem('octave2.corrupt'), raw);
});

test('sauvegarde : migrate schéma 2 et futur', () => {
  const d = { schema: 2, current: null, profiles: {}, input: DEF_INPUT };
  eq(migrate(d), d);
  let threw = false;
  try { migrate({ schema: 9 }); } catch (e) { threw = e.message === 'schema-futur'; }
  ok(threw, 'schema 9 doit lever schema-futur');
});

test('sauvegarde : remise à zéro', () => {
  const st = createStore(fakeStorage());
  st.addProfile('Axel', 'adulte');
  st.recordLesson('L1', { stars: 3, best: 1 });
  st.resetProfile();
  eq(st.current().lessons, {});
  eq(st.current().name, 'Axel');
});

test('sauvegarde : réglages d’entrée', () => {
  const s = fakeStorage();
  createStore(s).setInput({ mic: true });
  eq(createStore(s).data.input.mic, true);
});

test('migration 1 → 2 : étoiles gardées, champs ajoutés', () => {
  const v1 = { schema: 1, current: 'p1', input: {}, profiles: { p1: { id: 'p1', name: 'Axel', kind: 'adulte', voice: true, lessons: { L1: { stars: 3, best: 1, at: 5 } } } } };
  const d = migrate(JSON.parse(JSON.stringify(v1)));
  eq(d.schema, 2);
  eq(d.profiles.p1.lessons.L1, { stars: 3, best: 1, at: 5, stage: 0, passes: 0, part: 0 });
  eq(d.profiles.p1.coins, 0); eq(d.profiles.p1.weak, []);
});
test('migration : une sauvegarde v1 rechargée garde L1', () => {
  const s = fakeStorage();
  s.setItem('octave2', JSON.stringify({ schema: 1, current: 'p1', input: {}, profiles: { p1: { id: 'p1', name: 'Axel', kind: 'adulte', voice: true, lessons: { L1: { stars: 3, best: 1, at: 5 } } } } }));
  const st = createStore(s);
  eq(st.notice, null); eq(st.lesson('L1').stars, 3); eq(st.lesson('L1').stage, 0);
  st.save(); eq(JSON.parse(s.getItem('octave2')).schema, 2);
});
test('progression : valeurs par défaut', () => {
  const st = createStore(fakeStorage()); st.addProfile('Axel', 'adulte');
  eq(st.lesson('L9'), { stars: 0, best: 0, at: 0, stage: 0, passes: 0, part: 0 });
  eq(st.current().coins, 0); eq(st.current().weak, []);
});
test('progression : stage garde le max, recordLesson ne l’efface pas', () => {
  const st = createStore(fakeStorage()); st.addProfile('Axel', 'adulte');
  st.setProgress('L2', { stage: 2, part: 3 }); st.setProgress('L2', { stage: 1, passes: 1 });
  eq(st.lesson('L2').stage, 2); eq(st.lesson('L2').passes, 1); eq(st.lesson('L2').part, 3);
  st.recordLesson('L2', { stars: 2, best: 0.9 });
  eq([st.lesson('L2').stage, st.lesson('L2').stars, st.lesson('L2').part], [2, 2, 3]);
  st.setProgress('L2', { part: 0 }); eq(st.lesson('L2').part, 0);
});
test('mesures ratées : 50 au plus, pas de doublon', () => {
  const st = createStore(fakeStorage()); st.addProfile('Axel', 'adulte');
  for (let i = 0; i < 60; i++) st.addWeak({ lesson: 'L1', bar: i, misses: 2 });
  eq(st.current().weak.length, 50);
  st.addWeak({ lesson: 'L2', bar: 3, misses: 2 }); st.addWeak({ lesson: 'L2', bar: 3, misses: 4 });
  eq(st.current().weak.filter((w) => w.lesson === 'L2').length, 1);
  eq([st.current().weak[0].lesson, st.current().weak[0].misses], ['L2', 4]);
});
test('pièces', () => {
  const st = createStore(fakeStorage()); st.addProfile('Léonard', 'enfant');
  st.addCoins(5); st.addCoins(1); eq(st.current().coins, 6);
  st.resetProfile(); eq(st.current().coins, 0);
});
test('profils : passer de l’un à l’autre sans rien perdre', () => {
  const s = fakeStorage(), st = createStore(s);
  const axel = st.addProfile('Axel', 'adulte'); st.recordLesson('L1', { stars: 3, best: 1 });
  const leo = st.addProfile('Léonard', 'enfant');
  eq(st.current().id, leo.id); eq(st.lesson('L1').stars, 0);
  eq(st.switchProfile(axel.id), true);
  eq(st.current().name, 'Axel'); eq(st.lesson('L1').stars, 3);
  eq(createStore(s).current().id, axel.id); /* gardé après rechargement */
  eq(st.switchProfile('inconnu'), false); eq(st.current().id, axel.id);
  eq(st.data.schema, 2);
});
