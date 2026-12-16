import { test, eq, ok, fakeStorage } from './harness.js';
import { createStore, migrate, KEY, SCHEMA, STARTER } from '../store.js';

const DEF_INPUT = { source: 'auto', channel: 1, leftChannel: 1, lights: true, volume: 0.6, mic: false, out: '', lightSound: false, fall: true, metro: true, latency: {}, wait: true };

test('sauvegarde : neuve', () => {
  const st = createStore(fakeStorage());
  eq(st.data, { schema: 11, current: null, profiles: {}, input: DEF_INPUT });
  eq(st.notice, null);
  eq(st.current(), null);
  eq([KEY, SCHEMA], ['octave2', 11]);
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
  const raw = JSON.stringify({ schema: 12, profiles: { x: {} } });
  s.setItem('octave2', raw);
  const st = createStore(s);
  eq(st.notice, 'corrupt');
  eq(s.getItem('octave2.corrupt'), raw);
});

test('sauvegarde : migrate schéma 7 et futur', () => {
  const d = { schema: 7, current: null, profiles: {}, input: DEF_INPUT };
  eq(migrate(d), d);
  let threw = false;
  try { migrate({ schema: 12 }); } catch (e) { threw = e.message === 'schema-futur'; }
  ok(threw, 'schema 11 doit lever schema-futur');
});

test('migration 5 → 6 : un morceau commencé ne refait pas ses parties', () => {
  const songs = { a: { stage: 2, passes: 0, stars: 0, best: 0.8, at: 1, tries: [{ at: 1, acc: 0.8, stage: 1 }] },
    b: { stage: 0, passes: 0, stars: 2, best: 0.85, at: 1 }, c: { stage: 0, passes: 0, stars: 0, best: 0, at: 0, tries: [{ at: 1, acc: 0.4, stage: 0 }] } };
  const d = migrate({ schema: 5, current: 'p', profiles: { p: { id: 'p', lessons: {}, songs: JSON.parse(JSON.stringify(songs)) } }, input: DEF_INPUT });
  eq(d.schema, 11);
  const s = d.profiles.p.songs;
  eq([s.a.part, s.b.part, s.c.part], [99, 99, 0]);
  eq({ ...s.a, part: undefined }, { ...songs.a, part: undefined }, 'le reste est intact');
});
test('morceau : part garde le maximum, 0 par défaut', () => {
  const st = createStore(fakeStorage()); st.addProfile('Axel', 'adulte');
  eq(st.song('x').part, 0);
  st.setSongProgress('x', { part: 3 }); st.setSongProgress('x', { part: 1 });
  eq(st.song('x').part, 3); eq(st.song('x').stage, 0);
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
test('sauvegarde : notes qui tombent et métronome, oui par défaut, même dans une ancienne sauvegarde', () => {
  const s = fakeStorage();
  const st = createStore(s);
  eq([st.data.input.fall, st.data.input.metro], [true, true]);
  st.setInput({ fall: false, metro: false });
  eq([createStore(s).data.input.fall, createStore(s).data.input.metro], [false, false]);
  const old = fakeStorage();
  old.setItem('octave2', JSON.stringify({ schema: 5, current: null, profiles: {}, input: { source: 'auto', lights: true } }));
  eq([createStore(old).data.input.fall, createStore(old).data.input.metro], [true, true]);
});

test('migration 1 → 2 : étoiles gardées, champs ajoutés', () => {
  const v1 = { schema: 1, current: 'p1', input: {}, profiles: { p1: { id: 'p1', name: 'Axel', kind: 'adulte', voice: true, lessons: { L1: { stars: 3, best: 1, at: 5 } } } } };
  const d = migrate(JSON.parse(JSON.stringify(v1)));
  eq(d.schema, 11);
  eq(d.profiles.p1.lessons.L1, { stars: 3, best: 1, at: 5, stage: 0, passes: 0, part: 0 });
  eq(d.profiles.p1.coins, 0); eq(d.profiles.p1.weak, []);
  eq(d.profiles.p1.songs, {});
});
const L = { stars: 2, best: 0.88, at: 7, stage: 2, passes: 1, part: 0 };
const V2 = { schema: 2, current: 'p1', input: DEF_INPUT, profiles: { p1: { id: 'p1', name: 'Axel', kind: 'adulte', voice: true, coins: 4, weak: [{ lesson: 'L3', bar: 2, misses: 3, at: 1 }], lessons: { L3: L } } } };
test('migration 2 → 3 : leçons intactes, morceaux ajoutés', () => {
  const s = fakeStorage(); s.setItem('octave2', JSON.stringify(V2));
  const st = createStore(s);
  eq(st.notice, null); eq(st.data.schema, 11);
  eq(st.current().lessons.L3, L); eq(st.current().coins, 4); eq(st.current().weak.length, 1);
  eq(st.current().songs, {});
});
test('morceaux : progression, record et essais', () => {
  const st = createStore(fakeStorage()); st.addProfile('Axel', 'adulte');
  eq(st.current().songs, {});
  eq(st.song('lune'), { stage: 0, passes: 0, stars: 0, best: 0, at: 0, part: 0, tries: [] });
  st.setSongProgress('lune', { stage: 2 }); st.setSongProgress('lune', { stage: 1, passes: 1 });
  eq([st.song('lune').stage, st.song('lune').passes], [2, 1]);
  st.recordSong('lune', { stars: 3, best: 0.97 }); st.recordSong('lune', { stars: 1, best: 0.6 });
  eq([st.song('lune').stars, st.song('lune').best, st.song('lune').stage], [3, 0.97, 2]);
  for (let i = 0; i < 35; i++) st.addTry('lune', { acc: i / 100, stage: 1 });
  eq(st.song('lune').tries.length, 30);
  eq(st.song('lune').tries[0].acc, 0.34); ok(st.song('lune').tries[0].at > 0, 'date');
  eq(st.lesson('lune').stage, 0); /* les morceaux ne touchent pas aux leçons */
  st.resetProfile(); eq(st.current().songs, {});
});
test('migration : une sauvegarde v1 rechargée garde L1', () => {
  const s = fakeStorage();
  s.setItem('octave2', JSON.stringify({ schema: 1, current: 'p1', input: {}, profiles: { p1: { id: 'p1', name: 'Axel', kind: 'adulte', voice: true, lessons: { L1: { stars: 3, best: 1, at: 5 } } } } }));
  const st = createStore(s);
  eq(st.notice, null); eq(st.lesson('L1').stars, 3); eq(st.lesson('L1').stage, 0);
  st.save(); eq(JSON.parse(s.getItem('octave2')).schema, 11);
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
  eq(st.data.schema, 11);
});
test('migration 3 → 4 : lumières sur le canal 1, comme l’ancienne appli', () => {
  const v3 = (input) => ({ schema: 3, current: null, profiles: {}, input });
  eq(migrate(v3({ source: 'auto', channel: 4, leftChannel: 3, lights: true, out: '' })).input,
    { source: 'auto', channel: 1, leftChannel: 1, lights: true, out: '' });
  /* un réglage choisi à la main (autre que 4 et 3) est gardé */
  eq(migrate(v3({ channel: 2, leftChannel: 2 })).input, { channel: 2, leftChannel: 2 });
  eq(migrate(v3({ channel: 4, leftChannel: 4 })).input, { channel: 4, leftChannel: 4 });
  eq(migrate(v3({ channel: 4, leftChannel: 3 })).schema, 11);
});
test('migration 4 → 5 : les essais des morceaux restent intacts', () => {
  const tries = [{ at: 9, acc: 0.8, stage: 1 }, { at: 5, acc: 0.6, stage: 0 }];
  const v4 = { schema: 4, current: 'p1', input: DEF_INPUT, profiles: { p1: { id: 'p1', name: 'Axel', kind: 'adulte', voice: true, coins: 0, weak: [], lessons: {}, songs: { lune: { stage: 1, passes: 0, stars: 1, best: 0.8, at: 9, tries } } } } };
  const s = fakeStorage(); s.setItem('octave2', JSON.stringify(v4));
  const st = createStore(s);
  eq(st.notice, null); eq(st.data.schema, 11);
  eq(st.song('lune').tries, tries);
});
test('morceaux : chaque essai garde sa vitesse', () => {
  const st = createStore(fakeStorage()); st.addProfile('Axel', 'adulte');
  st.addTry('lune', { acc: 0.82, stage: 1, f: 0.75 });
  eq(st.song('lune').tries[0].f, 0.75);
  st.addTry('lune', { acc: 0.9, stage: 1 });
  ok(!('f' in st.song('lune').tries[0]), 'sans vitesse connue, pas de champ');
});
/* 2.12 : la liste « Mes morceaux » de chaque profil (schéma 7) */
test('mes morceaux : les 18 morceaux de départ, sans doublon', () => {
  eq(STARTER.length, 18); eq(new Set(STARTER).size, 18);
  ok(STARTER.includes('lune') && STARTER.includes('doucenuit2') && STARTER.includes('jingle'), 'music.js et Noël');
});
test('migration 6 → 7 : chaque profil reçoit les morceaux de départ et ceux qu’il a commencés', () => {
  const songs = { lune: { stage: 2, stars: 1 }, 'elise~f1': { best: 0.9 }, perso: { stage: 1 }, 'autre~f2': { best: 0.5 } };
  const d = migrate({ schema: 6, current: 'a', input: DEF_INPUT, profiles: {
    a: { id: 'a', lessons: {}, songs: JSON.parse(JSON.stringify(songs)) }, b: { id: 'b', lessons: {} } } });
  eq(d.schema, 11);
  eq(d.profiles.a.mine, [...STARTER, 'perso', 'autre']);
  eq(d.profiles.b.mine, STARTER);
  eq(d.profiles.a.songs, songs, 'les progressions ne bougent pas');
});
test('mes morceaux : nouveau profil, ajouter, retirer, profils séparés', () => {
  const s = fakeStorage(), st = createStore(s);
  const axel = st.addProfile('Axel', 'adulte');
  eq(st.mine(), STARTER);
  st.addMine('gymno'); st.addMine('gymno');
  eq(st.mine().filter((x) => x === 'gymno').length, 1); eq(st.mine().at(-1), 'gymno');
  st.setSongProgress('lune', { stage: 2 });
  st.removeMine('lune');
  ok(!st.mine().includes('lune'), 'retiré'); eq(st.song('lune').stage, 2, 'la progression reste');
  st.addMine('lune'); eq(st.song('lune').stage, 2);
  st.addProfile('Léonard', 'enfant');
  eq(st.mine(), STARTER, 'Léonard a sa propre liste');
  st.switchProfile(axel.id);
  ok(st.mine().includes('gymno'), 'la liste d’Axel est gardée');
  eq(createStore(s).mine(), st.mine(), 'gardée après rechargement');
  st.resetProfile(); ok(st.mine().includes('gymno'), 'recommencer à zéro garde la liste');
});
test('mes morceaux : sans profil, liste vide et rien ne casse', () => {
  const st = createStore(fakeStorage());
  eq(st.mine(), []); st.addMine('x'); st.removeMine('x'); eq(st.mine(), []);
});

/* 2.21 : la collection de Léonard (schéma 9) */
const V8 = () => ({ schema: 8, current: 'k', input: DEF_INPUT, profiles: {
  k: { id: 'k', name: 'Léonard', kind: 'enfant', voice: true, coins: 37, weak: [], lessons: { L1: { stars: 2, best: 0.9, at: 1, stage: 3, passes: 0, part: 0 } }, songs: {}, mine: ['lune'] },
  a: { id: 'a', name: 'Axel', kind: 'adulte', voice: true, coins: 0, weak: [], lessons: {}, songs: {}, mine: ['lune'] } } });
const kidWith = (coins, storage = fakeStorage()) => { const st = createStore(storage); st.addProfile('Léonard', 'enfant'); st.addCoins(coins); return st; };

test('collection : schéma 8 → 9, pièces et étoiles gardées', () => {
  const s = fakeStorage(); s.setItem(KEY, JSON.stringify(V8()));
  const st = createStore(s);
  eq(st.notice, null); eq(st.data.schema, 11);
  eq(st.current().coins, 37); eq(st.lesson('L1').stars, 2);
  const c = st.current().collect;
  ok(c.owned.boule > 0 && c.owned.kaze > 0, 'Boule et Kaze possédés');
  eq([c.accent, c.companion], ['magenta', null]);
  eq(c.seen, ['boule', 'kaze']);
  ok(st.data.profiles.a.collect && st.data.profiles.a.collect.owned.boule > 0, 'le profil adulte reçoit aussi collect');
});
test('collection : schéma 9, un collect existant est gardé', () => {
  const d = V8(); d.profiles.k.collect = { owned: { boule: 1, kaze: 1, hurlo: 5 }, seen: [], companion: 'hurlo', accent: 'magenta' };
  eq(migrate(d).profiles.k.collect.owned.hurlo, 5);
});
test('collection : sauvegarde de schéma 2 jusqu’au 9', () => {
  const s = fakeStorage(); s.setItem(KEY, JSON.stringify(V2));
  const st = createStore(s);
  eq(st.notice, null); eq(st.data.schema, 11);
  eq(st.current().coins, 4); eq(st.current().lessons.L3, L);
  ok(st.current().collect.owned.kaze > 0, 'collect créé');
  st.save(); eq(JSON.parse(s.getItem(KEY)).schema, 11);
});
test('collection : nouveau profil et valeurs de départ', async () => {
  const { FOUNDERS, freshCollect } = await import('../store-collect.js');
  eq(FOUNDERS, ['boule', 'kaze']);
  eq(freshCollect(7), { owned: { boule: 7, kaze: 7 }, seen: ['boule', 'kaze'], companion: null, accent: 'magenta' });
  const st = kidWith(0);
  const c = st.collection();
  eq([Object.keys(c.owned), c.seen, c.companion, c.accent], [['boule', 'kaze'], ['boule', 'kaze'], null, 'magenta']);
  c.owned.x = 1; c.seen.push('x'); ok(!st.owns('x') && !st.collection().seen.includes('x'), 'collection() rend une copie');
  ok(st.owns('boule') && st.owns('kaze') && !st.owns('hurlo'), 'owns');
});
test('collection : acheter', () => {
  const st = kidWith(30);
  eq(st.buy('hurlo', 60), false); eq(st.current().coins, 30); ok(!st.owns('hurlo'), 'pas assez de pièces');
  eq(st.buy('capitaine', 25), true); eq(st.current().coins, 5); ok(st.owns('capitaine'), 'possédé');
  eq(st.buy('capitaine', 25), false); eq(st.current().coins, 5, 'jamais payé deux fois');
  eq(st.buy('x', 0), false); eq(st.buy('x', -3), false); eq(st.buy('x', 2.5), false); eq(st.buy('x', '3'), false);
  eq(st.current().coins, 5); ok(!st.owns('x'), 'prix refusé');
  eq(st.buy('kaze', 1), false, 'déjà possédé');
});
test('collection : pièces abîmées (NaN) = on n’achète pas', () => {
  const st = kidWith(30);
  st.current().coins = NaN;
  eq(st.buy('capitaine', 25), false); ok(!st.owns('capitaine'), 'pas offert'); ok(Number.isNaN(st.current().coins), 'rien changé');
  st.current().coins = Infinity; eq(st.buy('capitaine', 25), false, 'Infinity non plus');
  st.current().coins = undefined; eq(st.buy('capitaine', 25), false, 'sans pièces');
});
test('collection : pile le bon compte', () => {
  const st = kidWith(25);
  eq(st.buy('vira', 25), true); eq(st.current().coins, 0);
  eq(st.buy('autre', 25), false); eq(st.current().coins, 0, 'jamais sous 0');
});
test('collection : une seule sauvegarde par achat', () => {
  const base = fakeStorage(); let writes = 0;
  const s = { ...base, getItem: base.getItem, setItem: (k, v) => { writes++; base.setItem(k, v); } };
  const st = kidWith(30, s);
  writes = 0; eq(st.buy('capitaine', 25), true); eq(writes, 1);
  writes = 0; eq(st.buy('capitaine', 25), false); eq(writes, 0, 'un refus n’écrit rien');
  const again = createStore(base); ok(again.owns('capitaine'), 'gardé après rechargement'); eq(again.current().coins, 5);
});
test('collection : compagnon et couleur', () => {
  const st = kidWith(0);
  eq(st.setCompanion('kaze'), false); eq(st.setCompanion('boule'), false);
  eq(st.setCompanion('hurlo'), false);
  st.grant('hurlo'); eq(st.setCompanion('hurlo'), true); eq(st.collection().companion, 'hurlo');
  eq(st.setCompanion(null), true); eq(st.collection().companion, null);
  eq(st.setAccent('lave'), false); eq(st.collection().accent, 'magenta');
  st.grant('lave'); eq(st.setAccent('lave'), true); eq(st.collection().accent, 'lave');
  eq(st.setAccent('magenta'), true); eq(st.collection().accent, 'magenta');
});
test('collection : grant et déjà vu', () => {
  const st = kidWith(0);
  eq(st.grant('hurlo'), true); eq(st.grant('hurlo'), false); ok(st.owns('hurlo'), 'possédé');
  ok(!st.collection().seen.includes('hurlo'), 'pas encore vu');
  st.markSeen('hurlo'); st.markSeen('hurlo');
  eq(st.collection().seen.filter((x) => x === 'hurlo').length, 1);
});
test('collection : sans profil, tout est refusé sans planter', () => {
  const st = createStore(fakeStorage());
  eq([st.owns('kaze'), st.buy('x', 5), st.grant('x'), st.setCompanion(null), st.setAccent('magenta')], [false, false, false, false, false]);
  st.markSeen('x');
});

/* 2.23 */
test('sauvegarde : 10 → 11, l’étape à 70 % ne fait perdre aucune progression', () => {
  const old = () => ({ schema: 10, current: 'a', input: {}, profiles: {
    a: { id: 'a', kind: 'adulte',
      songs: { x: { stage: 0, stars: 0 }, y: { stage: 1, stars: 1 }, z: { stage: 2, stars: 2, part: 99 }, 'z~c': { stage: 4, stars: 3 } },
      lessons: { L16: { stage: 3, stars: 1 }, L17: { stage: 4, stars: 2 }, L19: { stage: 5, stars: 3 }, L1: { stage: 3, stars: 3 } } },
    k: { id: 'k', kind: 'enfant', songs: { z: { stage: 2, stars: 3 } }, lessons: { L16: { stage: 3, stars: 3 } } },
    v: { id: 'v', kind: 'adulte' } } });
  const m = migrate(old()), a = m.profiles.a;
  eq(m.schema, 11);
  eq(Object.values(a.songs).map((s) => s.stage), [0, 1, 3, 5]);
  eq(Object.values(a.songs).map((s) => s.stars), [0, 1, 2, 3]); eq(a.songs.z.part, 99);
  eq([a.lessons.L16.stage, a.lessons.L17.stage, a.lessons.L19.stage, a.lessons.L1.stage], [3, 5, 6, 3]);
  eq([m.profiles.k.songs.z.stage, m.profiles.k.lessons.L16.stage], [2, 3]);
  eq(migrate(JSON.parse(JSON.stringify(m))), m);       /* déjà au schéma 11 : rien ne bouge */
});
