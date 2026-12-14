import { test, eq, ok, fakeStorage } from './harness.js';
import { createStore, migrate, KEY } from '../store.js';
import { freshAvatar, WEAR_SLOTS } from '../store-avatar.js';

/* 2.22 : l'avatar de Léonard (schéma 10) */
const DEF_INPUT = { source: 'auto', channel: 1, leftChannel: 1, lights: true, volume: 0.6, mic: false, out: '', lightSound: false, fall: true, metro: true, latency: {} };
const COLLECT = { owned: { boule: 1, kaze: 1, hurlo: 5 }, seen: ['boule', 'kaze'], companion: null, accent: 'magenta' };
const V9 = () => ({ schema: 9, current: 'k', input: DEF_INPUT, profiles: {
  k: { id: 'k', name: 'Léonard', kind: 'enfant', voice: true, coins: 37, weak: [], lessons: { L1: { stars: 2, best: 0.9, at: 1, stage: 3, passes: 0, part: 0 } }, songs: {}, mine: ['lune'], collect: { ...COLLECT } },
  a: { id: 'a', name: 'Axel', kind: 'adulte', voice: true, coins: 0, weak: [], lessons: {}, songs: {}, mine: ['lune'], collect: { ...COLLECT } } } });
const V2 = { schema: 2, current: 'p1', input: DEF_INPUT, profiles: { p1: { id: 'p1', name: 'Axel', kind: 'adulte', voice: true, coins: 4, weak: [], lessons: {} } } };
const kid = () => { const st = createStore(fakeStorage()); st.addProfile('Léonard', 'enfant'); return st; };

test('avatar : schéma 9 → 10', () => {
  const s = fakeStorage(); s.setItem(KEY, JSON.stringify(V9()));
  const st = createStore(s);
  eq(st.notice, null); eq(st.data.schema, 10);
  eq(st.data.profiles.k.avatar, freshAvatar()); eq(st.data.profiles.a.avatar, freshAvatar());
  eq(st.current().coins, 37); eq(st.lesson('L1').stars, 2); eq(st.current().collect.owned.hurlo, 5);
});
test('avatar : valeurs de départ', () => {
  eq(freshAvatar(), { skin: '#E8B894', hair: 'court', hairColor: '#3B2A20', eyes: '#3A2A1E', glasses: null,
    wear: { hat: null, top: { key: 'depart:tee', color: '#7B5CFF' }, legs: { key: 'depart:pantalon', color: '#1B1830' }, shoes: { key: 'depart:baskets', color: '#F4F1FF' }, back: null, hand: null }, made: false });
  eq(WEAR_SLOTS, ['hat', 'top', 'legs', 'shoes', 'back', 'hand']);
});
test('avatar : migrate idempotent', () => {
  const d = migrate(migrate(V9()));
  eq(d.profiles.k.avatar, freshAvatar());
  const e = V9(); e.profiles.k.avatar = { ...freshAvatar(), hair: 'pics', made: true };
  const m = migrate(e);
  eq(m.profiles.k.avatar, { ...freshAvatar(), hair: 'pics', made: true });
  eq(m.schema, 10);
});
test('avatar : sauvegarde de schéma 2 jusqu’au 10', () => {
  const s = fakeStorage(); s.setItem(KEY, JSON.stringify(V2));
  const st = createStore(s);
  eq(st.notice, null); eq(st.data.schema, 10);
  eq(st.avatar(), freshAvatar());
});
test('avatar : setAvatar', () => {
  const st = kid();
  eq(st.avatar().made, false);
  eq(st.setAvatar({ hair: 'pics' }), true);
  eq(st.avatar().hair, 'pics'); eq(st.avatar().made, true);
  eq(st.setAvatar({ wear: { hat: { key: 'cubo:hat' } } }), true);
  eq(st.avatar().wear.hat, { key: 'cubo:hat' });
  eq(st.avatar().wear.top, freshAvatar().wear.top);
  const a = st.avatar(); a.wear.top.color = '#000000'; a.hair = 'x';
  eq(st.avatar().hair, 'pics'); eq(st.avatar().wear.top.color, '#7B5CFF');
  const s = fakeStorage(); const k = createStore(s); k.addProfile('L', 'enfant'); k.setAvatar({ eyes: '#112233' });
  eq(createStore(s).avatar().eyes, '#112233');
});
test('avatar : setAvatar refuse', () => {
  const bad = [{ skin: 'red' }, { wear: { top: { key: 'Cubo hat' } } }, { wear: { tete: null } }, { glasses: 'or' },
    { wear: { top: { key: 'depart:tee', color: '#12345' } } }, { hair: 'Pics', skin: '#000000' }];
  for (const patch of bad) {
    const st = kid(); const before = st.avatar();
    eq(st.setAvatar(patch), false, JSON.stringify(patch));
    eq(st.avatar(), before, JSON.stringify(patch));
  }
  const st = kid(); eq(createStore(fakeStorage()).setAvatar({ hair: 'pics' }), false, 'sans profil'); eq(st.avatar().made, false);
});
test('avatar : réparé à la lecture', () => {
  const d = V9(); d.profiles.k.avatar = { skin: 42, wear: null, made: true };
  const s = fakeStorage(); s.setItem(KEY, JSON.stringify(d));
  const a = createStore(s).avatar();
  eq(a.skin, freshAvatar().skin); eq(a.wear, freshAvatar().wear); eq(a.made, true);
  const e = V9(); e.profiles.k.avatar = { ...freshAvatar(), hairColor: 'rouge', glasses: 'or', wear: { hat: { key: 'Mauvaise clé' }, top: { key: 'cubo:top', color: '#ABCDEF' }, cape: null } };
  const s2 = fakeStorage(); s2.setItem(KEY, JSON.stringify(e));
  const b = createStore(s2).avatar();
  eq(b.hairColor, freshAvatar().hairColor); eq(b.glasses, null); eq(b.wear.hat, null);
  eq(b.wear.top, { key: 'cubo:top', color: '#ABCDEF' }); eq(b.wear.cape, undefined);
});
test('avatar : remettre à zéro', () => {
  const st = kid(); st.setAvatar({ hair: 'pics' });
  st.resetProfile(); eq(st.avatar(), freshAvatar());
});
