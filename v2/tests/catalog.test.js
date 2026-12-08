import { test, eq, ok, fakeStorage } from './harness.js';
import { GENRES, LEVELS, levelName, checkSong, checkEntry, builtinEntries, fetchIndex, download, entries, filterEntries, options, isBuiltin, missingIds, syncMissing } from '../songs/catalog.js';
import { createLibrary, LIB_KEY } from '../songs/library.js';
import { allSongs, songById, listSections } from '../songs/index.js';
import { STARTER } from '../store.js';
import { versions } from '../songs/simplify.js';

const M = window.Music;
const EPS = 1e-6;
const GOOD = { id: 'essai', title: 'Petit essai', by: 'Traditionnel', author: 'Traditionnel', genre: 'Traditionnel', level: 1, tempo: 90,
  rh: 'C4 D4 E4 F4 G4:4', source: 'Mélodie traditionnelle', licence: 'Domaine public', arrangement: 'Octave' };
const ENTRY = { id: 'essai', title: 'Petit essai', by: 'Traditionnel', author: 'Traditionnel', genre: 'Traditionnel', level: 1, hands: 1,
  file: 'essai.json', source: 'Mélodie traditionnelle', licence: 'Domaine public' };

/* un faux réseau : une table url → contenu (ou false pour une erreur 404) ; offline = tout échoue */
function fakeFetch(table, { offline = false } = {}) {
  const calls = [];
  const fn = async (url) => {
    calls.push(url);
    if (offline) throw new TypeError('Failed to fetch');
    const key = Object.keys(table).find((k) => url.endsWith(k));
    if (!key || table[key] === false) return { ok: false, status: 404, json: async () => { throw new Error('404'); } };
    return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(table[key])) };
  };
  fn.calls = calls;
  return fn;
}
const fails = async (p) => { try { await p; return ''; } catch (e) { return e.message; } };

test('catalogue : genres, difficultés', () => {
  eq(GENRES, ['Classique', 'Traditionnel', 'Noël', 'Électro', 'Groove pop', 'Exercices']);
  eq(LEVELS, ['Débutant', 'Intermédiaire', 'Avancé', 'Expert']);
  eq([levelName(1), levelName(4), levelName(9)], ['Débutant', 'Expert', 'Expert']);
});
test('catalogue : un bon fichier est accepté, nettoyé', () => {
  const r = checkSong({ ...GOOD, pirate: '<script>', lh: 'C3:4 G3:4' });
  ok(r.ok, r.error);
  eq(r.song.id, 'essai'); eq(r.song.lh, 'C3:4 G3:4');
  ok(!('pirate' in r.song), 'les champs inconnus sont jetés');
  ok(checkSong({ ...GOOD, bar: 3, pickup: 1, key: { tonic: 7, mode: 'maj' }, parts: [1, 5], season: 'noel', desc: 'x' }).ok, 'champs facultatifs');
});
test('catalogue : un mauvais fichier est refusé', () => {
  const bad = (patch, why) => ok(!checkSong({ ...GOOD, ...patch }).ok, why);
  ok(!checkSong(null).ok && !checkSong('texte').ok, 'pas un objet');
  bad({ id: 'a-b' }, 'tiret interdit'); bad({ id: 'a~f1' }, 'tilde interdit'); bad({ id: 'x' }, 'trop court'); bad({ id: 'Majuscule' }, 'majuscules');
  bad({ title: '' }, 'sans titre');
  bad({ rh: 'Z9 Q' }, 'note illisible'); bad({ rh: '' }, 'sans notes'); bad({ rh: 'r:4' }, 'que des silences'); bad({ rh: 'C4:abc' }, 'durée illisible');
  bad({ lh: 'H2' }, 'main gauche illisible');
  bad({ tempo: 10 }, 'tempo'); bad({ bar: 9 }, 'mesure'); bad({ bar: 3, pickup: 3 }, 'levée trop longue'); bad({ level: 5 }, 'difficulté');
  bad({ genre: 'Rock' }, 'genre inconnu'); bad({ licence: '' }, 'sans licence'); bad({ source: undefined }, 'sans source');
});
test('catalogue : entrées de l’index', () => {
  eq(checkEntry(ENTRY).file, 'essai.json');
  eq(checkEntry({ ...ENTRY, file: '../../secret.json' }), null, 'pas de chemin');
  eq(checkEntry({ ...ENTRY, hands: 3 }), null);
  eq(checkEntry({ ...ENTRY, genre: 'Rock' }), null);
});
test('catalogue : les 12 morceaux de l’appli ont genre, auteur et licence', () => {
  const b = builtinEntries();
  eq(b.length, M.SONGS.length);
  b.forEach((e) => { ok(GENRES.includes(e.genre) && e.author && e.licence && e.builtin, e.id); ok(isBuiltin(e.id), e.id); });
  eq(b.find((e) => e.id === 'lune2').hands, 2);
  eq(b.find((e) => e.id === 'nuit').genre, 'Électro');
  eq(b.find((e) => e.id === 'elise').author, 'Beethoven');
  ok(!isBuiltin('doucenuit'), 'Noël vient du catalogue');
});
test('catalogue : lire l’index (faux réseau)', async () => {
  const f = fakeFetch({ 'index.json': { version: 1, songs: [ENTRY, { ...ENTRY, id: 'x-x' }, { ...ENTRY, id: 'lune' }] } });
  const list = await fetchIndex({ fetchFn: f });
  eq(list.map((e) => e.id), ['essai'], 'les entrées abîmées et les morceaux de l’appli sont ignorés');
  eq(await fails(fetchIndex({ fetchFn: fakeFetch({}, { offline: true }) })), 'reseau');
  eq(await fails(fetchIndex({ fetchFn: fakeFetch({ 'index.json': false }) })), 'reseau');
  eq(await fails(fetchIndex({ fetchFn: fakeFetch({ 'index.json': { songs: 'non' } }) })), 'fichier');
});
test('catalogue : télécharger range le morceau, refuse un fichier abîmé', async () => {
  const lib = createLibrary(fakeStorage());
  const song = await download(ENTRY, { lib, fetchFn: fakeFetch({ 'essai.json': GOOD }) });
  eq(song.title, 'Petit essai'); ok(lib.has('essai'), 'rangé');
  const lib2 = createLibrary(fakeStorage());
  eq(await fails(download(ENTRY, { lib: lib2, fetchFn: fakeFetch({ 'essai.json': { ...GOOD, rh: 'Z9' } }) })), 'fichier');
  eq(await fails(download(ENTRY, { lib: lib2, fetchFn: fakeFetch({ 'essai.json': { ...GOOD, id: 'autre' } }) })), 'fichier', 'id différent');
  eq(await fails(download(ENTRY, { lib: lib2, fetchFn: fakeFetch({}, { offline: true }) })), 'reseau');
  ok(!lib2.has('essai'), 'rien rangé');
});
test('tiroir : gardé, abîmé = vide sans toucher la sauvegarde', () => {
  const s = fakeStorage();
  s.setItem('octave2', '{"schema":7}');
  const a = createLibrary(s); a.put(checkSong(GOOD).song);
  eq(createLibrary(s).get('essai').title, 'Petit essai');
  eq(LIB_KEY, 'octave2.songs');
  s.setItem(LIB_KEY, '{abîmé');
  eq(createLibrary(s).all(), []); eq(s.getItem('octave2'), '{"schema":7}');
  s.setItem(LIB_KEY, JSON.stringify({ v: 1, songs: { essai: { ...GOOD }, casse: { id: 'casse', rh: 'Z9' } } }));
  eq(createLibrary(s).all().map((x) => x.id), ['essai'], 'un morceau abîmé est ignoré');
});
test('catalogue : fusion, filtres, options', () => {
  const remote = [{ ...ENTRY }, { ...ENTRY, id: 'gnoss', title: 'Gnossienne', author: 'Satie', genre: 'Classique', level: 3 }];
  const all = entries(builtinEntries(), remote);
  eq(all.length, M.SONGS.length + 2);
  const levels = all.map((e) => e.level); eq(levels, [...levels].sort((a, b) => a - b), 'triés par difficulté');
  eq(filterEntries(all, { genre: 'Classique', level: 3 }).map((e) => e.id).sort(), ['elise', 'gnoss', 'joie2']);
  eq(filterEntries(all, { author: 'Satie' }).map((e) => e.id), ['gnoss']);
  eq(filterEntries(all, {}).length, all.length);
  const o = options(all);
  eq(o.genres, GENRES.filter((g) => all.some((e) => e.genre === g)), 'dans l’ordre des genres');
  ok(o.authors.includes('Satie') && o.levels.includes(3), 'auteurs et difficultés présents');
});
test('catalogue : morceaux de la liste à télécharger', async () => {
  const lib = createLibrary(fakeStorage());
  eq(missingIds(['lune', 'essai', 'gnoss'], lib), ['essai', 'gnoss']);
  const f = fakeFetch({ 'index.json': { version: 1, songs: [ENTRY] }, 'essai.json': GOOD });
  const r = await syncMissing(['lune', 'essai', 'gnoss'], { lib, fetchFn: f });
  eq(r.got, ['essai']); eq(r.failed, false);
  eq(missingIds(['lune', 'essai'], lib), []);
  const again = await syncMissing(['lune', 'essai'], { lib, fetchFn: f });
  eq(again.got, []); eq(f.calls.filter((u) => u.endsWith('essai.json')).length, 1, 'à jour : rien à retélécharger');
  const none = fakeFetch({}); await syncMissing(['lune'], { lib: createLibrary(fakeStorage()), fetchFn: none }); eq(none.calls, [], 'tiroir vide, rien qui manque = pas de réseau');
  const off = await syncMissing(['gnoss'], { lib, fetchFn: fakeFetch({}, { offline: true }) });
  eq(off.failed, true);
});
test('morceaux : music.js et le tiroir, la liste du profil', () => {
  const lib = createLibrary(fakeStorage());
  eq(allSongs(lib).length, M.SONGS.length);
  lib.put(checkSong({ ...GOOD, genre: 'Noël', season: 'noel' }).song);
  eq(songById('essai', lib).title, 'Petit essai'); eq(songById('rien', lib), null);
  const dec = listSections(new Date(2026, 11, 7), ['lune', 'essai'], lib);
  eq(dec.map((s) => s.title), ['Noël', 'Tous les morceaux']);
  eq(dec.map((s) => s.songs.map((x) => x.id)), [['essai'], ['lune']]);
  eq(listSections(new Date(2026, 11, 7), ['lune'], lib).map((s) => s.title), ['Tous les morceaux'], 'section vide cachée');
  eq(listSections(new Date(2026, 11, 7), [], lib), []);
});

/* les vrais fichiers du catalogue */
const real = async (f) => (await fetch('catalogue/' + f, { cache: 'no-store' })).json();
test('vrai catalogue : l’index et chaque fichier se lisent', async () => {
  const idx = await real('index.json');
  eq(idx.version, 1);
  ok(idx.songs.length >= 6, 'au moins les 6 chants de Noël');
  for (const e of idx.songs) {
    ok(checkEntry(e), 'entrée ' + e.id);
    const r = checkSong(await real(e.file));
    ok(r.ok, e.id + ' : ' + r.error);
    eq([r.song.id, r.song.title, r.song.genre, r.song.level, r.song.licence], [e.id, e.title, e.genre, e.level, e.licence], e.id + ' : index = fichier');
    eq(r.song.lh ? 2 : 1, e.hands, e.id + ' : mains');
  }
  const ids = [...idx.songs.map((e) => e.id), ...M.SONGS.map((s) => s.id)];
  eq(new Set(ids).size, ids.length, 'ids uniques');
  STARTER.forEach((id) => ok(ids.includes(id), 'morceau de départ ' + id));
});
test('vrai catalogue (2.13) : 33 morceaux (2.19 : la ferme), mesures pleines, tessitures, versions, licences', async () => {
  const idx = await real('index.json');
  eq(idx.songs.length + M.SONGS.length, 33);
  for (const e of idx.songs) {
    const s = checkSong(await real(e.file)).song;
    const r = M.parse(s.rh), l = s.lh ? M.parse(s.lh) : null;
    const len = Math.max(r.length, l ? l.length : 0), bar = s.bar || 4, pick = s.pickup || 0;
    ok(Math.abs((len - pick) % bar) < EPS || Math.abs(len % bar) < EPS, s.id + ' : ' + len + ' temps pour des mesures de ' + bar);
    if (l) ok(Math.abs(l.length - r.length) < EPS, s.id + ' : les deux mains finissent ensemble (' + r.length + ' / ' + l.length + ')');
    const rm = r.notes.map((n) => n.m), lm = l ? l.notes.map((n) => n.m) : [];
    ok(Math.min(...rm) >= 48 && Math.max(...rm) <= 81, s.id + ' : main droite ' + Math.min(...rm) + '–' + Math.max(...rm));
    if (lm.length) ok(Math.min(...lm) >= 36 && Math.max(...lm) <= 62, s.id + ' : main gauche ' + Math.min(...lm) + '–' + Math.max(...lm));
    ok(versions(s).length >= 2, s.id + ' : au moins une version simplifiée');
    if (s.author === 'Création Octave') eq([s.licence, s.source], ['Création Octave', 'Écrit pour Octave'], s.id);
    else eq(s.licence, 'Domaine public', s.id);
  }
  const genres = new Set(idx.songs.map((e) => e.genre));
  ['Classique', 'Traditionnel', 'Électro', 'Groove pop'].forEach((g) => ok(genres.has(g), 'genre ' + g));
  ok(idx.songs.some((e) => e.level === 4), 'au moins un morceau Expert');
});
test('vrai catalogue : les chants de Noël, domaine public, mesures pleines, main droite 55–76', async () => {
  const idx = await real('index.json');
  const noel = idx.songs.filter((e) => e.genre === 'Noël');
  eq(noel.map((e) => e.id).sort(), ['anges', 'doucenuit', 'doucenuit2', 'ilestne', 'sapin', 'wish']);
  for (const e of noel) {
    const s = checkSong(await real(e.file)).song;
    eq(s.season, 'noel'); eq(s.licence, 'Domaine public'); ok(!/Octave/.test(s.by), s.id + ' : auteur');
    const r = M.parse(s.rh), l = s.lh ? M.parse(s.lh) : null;
    const len = Math.max(r.length, l ? l.length : 0), bar = s.bar || 4, pick = s.pickup || 0;
    ok(Math.abs((len - pick) % bar) < EPS || Math.abs(len % bar) < EPS, s.id + ' : mesures pleines');
    if (l) ok(Math.abs(l.length - r.length) < EPS, s.id + ' : les deux mains finissent ensemble');
    const ms = r.notes.map((n) => n.m);
    ok(Math.min(...ms) >= 55 && Math.max(...ms) <= 76, s.id + ' : tessiture');
  }
  eq((checkSong(await real('doucenuit.json')).song).key, { tonic: 7, mode: 'maj' });
});
