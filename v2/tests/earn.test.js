import { test, eq, ok, fakeStorage } from './harness.js';
import { createStore } from '../store.js';
import { CHAPTERS } from '../lessons/index.js';
import { CHARACTERS } from '../rewards/collection.js';
import { CONDITIONS, earned, checkEarned, unseen } from '../rewards/earn.js';

const kid = () => { const st = createStore(fakeStorage()); st.addProfile('Léonard', 'enfant'); return st; };
const stars = (ids, n) => Object.fromEntries(ids.map((id) => [id, { stars: n }]));
const FRESH = {};

test('gains : conditions connues pour chaque personnage gagné', () => {
  const used = CHARACTERS.filter((c) => c.get.earn && !c.get.soon && c.get.earn !== 'depart').map((c) => c.get.earn);
  ok(used.length > 0);
  for (const k of used) ok(typeof CONDITIONS[k] === 'function', k);
});

test('gains : kaze-dojo', () => {
  ok(!CONDITIONS['kaze-dojo'](FRESH));
  ok(!CONDITIONS['kaze-dojo']({ dojo: { best: { a: { won: false } } } }));
  ok(CONDITIONS['kaze-dojo']({ dojo: { best: { a: { won: false }, b: { won: true } } } }));
});

test('gains : serie-dojo', () => {
  ok(!CONDITIONS['serie-dojo'](FRESH));
  ok(!CONDITIONS['serie-dojo']({ dojo: { best: { a: { combo: 29 } } } }));
  ok(CONDITIONS['serie-dojo']({ dojo: { best: { a: { combo: 5 }, b: { combo: 30 } } } }));
});

for (const n of [1, 2, 3]) {
  test(`gains : chapitre-${n}`, () => {
    const ids = CHAPTERS[n - 1].ids;
    ok(!CONDITIONS[`chapitre-${n}`](FRESH));
    ok(!CONDITIONS[`chapitre-${n}`]({ lessons: stars(ids, 1) }));
    ok(CONDITIONS[`chapitre-${n}`]({ lessons: stars(ids, 2) }));
    ok(CONDITIONS[`chapitre-${n}`]({ lessons: stars(ids, 3) }));
  });
}

test('gains : chapitre 1 à 6 leçons sur 7 = faux', () => {
  const ids = CHAPTERS[0].ids;
  eq(ids.length, 7);
  ok(!CONDITIONS['chapitre-1']({ lessons: stars(ids.slice(0, 6), 3) }));
});

test('gains : boss-5', () => {
  ok(!CONDITIONS['boss-5'](FRESH));
  ok(!CONDITIONS['boss-5']({ songs: stars(['a', 'b', 'c', 'd'], 2) }));
  ok(!CONDITIONS['boss-5']({ songs: stars(['a', 'b', 'c', 'd', 'e'], 1) }));
  ok(CONDITIONS['boss-5']({ songs: stars(['a', 'b', 'c', 'd', 'e'], 2) }));
});

test('gains : boss-5 ne compte pas deux fois lune et lune~f1', () => {
  ok(!CONDITIONS['boss-5']({ songs: stars(['lune', 'lune~f1', 'lune~f2', 'a', 'b'], 3) }));
  ok(CONDITIONS['boss-5']({ songs: stars(['lune', 'lune~f1', 'a', 'b', 'c', 'd'], 3) }));
});

test('gains : etoiles-30', () => {
  ok(!CONDITIONS['etoiles-30'](FRESH));
  ok(!CONDITIONS['etoiles-30']({ lessons: stars(['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'], 2), songs: stars(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'], 1) }));
  ok(CONDITIONS['etoiles-30']({ lessons: stars(['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'], 2), songs: stars(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'], 1) }));
  ok(CONDITIONS['etoiles-30']({ songs: { 'x~f1': { stars: 30 } } }));
});

test('gains : echecs toujours faux', () => {
  ok(!CONDITIONS.echecs(FRESH));
  ok(!CONDITIONS.echecs({ lessons: stars(['L1'], 3), songs: stars(['a'], 3) }));
});

test('gains : earned, sans depart ni soon', () => {
  eq(earned(FRESH), []);
  const p = { dojo: { best: { a: { won: true, combo: 31 } } } };
  const got = earned(p);
  ok(got.includes('alpha') && got.includes('etoile'));
  ok(!got.includes('boule') && !got.includes('kaze'));
  ok(!CHARACTERS.some((c) => c.get.soon && got.includes(c.id)));
  const all = earned({ lessons: stars(CHAPTERS.flatMap((c) => c.ids), 3) });
  ok(all.includes('golem') && all.includes('amirale') && all.includes('corsaire') && all.includes('fakir'));
});

test('gains : checkEarned accorde une fois', () => {
  const st = kid();
  st.current().dojo = { best: { lune: { won: true, combo: 3, points: 100 } } };
  eq(checkEarned(st), ['alpha']);
  ok(st.owns('alpha'));
  eq(checkEarned(st), []);
});

test('gains : adulte = rien', () => {
  const st = createStore(fakeStorage());
  st.addProfile('Axel', 'adulte');
  st.current().dojo = { best: { lune: { won: true, combo: 40 } } };
  eq(checkEarned(st), []);
  ok(!st.owns('alpha'));
  const none = createStore(fakeStorage());
  eq(checkEarned(none), []);
});

test('gains : profil sans dojo, leçons ni morceaux', () => {
  const st = kid();
  const p = st.current();
  delete p.dojo; delete p.lessons; delete p.songs;
  eq(checkEarned(st), []);
});

test('gains : unseen après grant', () => {
  const st = kid();
  eq(unseen(st), []);
  st.grant('golem'); st.grant('alpha');
  const u = unseen(st);
  eq(u.sort(), ['alpha', 'golem']);
  eq(unseen(st), CHARACTERS.map((c) => c.id).filter((id) => u.includes(id)));
  st.markSeen('golem'); st.markSeen('alpha');
  eq(unseen(st), []);
});
