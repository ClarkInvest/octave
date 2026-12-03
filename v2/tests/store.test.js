import { test, eq, ok, fakeStorage } from './harness.js';
import { createStore, migrate, KEY, SCHEMA } from '../store.js';

const DEF_INPUT = { source: 'auto', channel: 4, leftChannel: 3, lights: true, volume: 0.6, mic: false };

test('sauvegarde : neuve', () => {
  const st = createStore(fakeStorage());
  eq(st.data, { schema: 1, current: null, profiles: {}, input: DEF_INPUT });
  eq(st.notice, null);
  eq(st.current(), null);
  eq([KEY, SCHEMA], ['octave2', 1]);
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
  const raw = JSON.stringify({ schema: 2, profiles: { x: {} } });
  s.setItem('octave2', raw);
  const st = createStore(s);
  eq(st.notice, 'corrupt');
  eq(s.getItem('octave2.corrupt'), raw);
});

test('sauvegarde : migrate schéma 1 et futur', () => {
  const d = { schema: 1, current: null, profiles: {}, input: DEF_INPUT };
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
