/* La version Complète (2.17) : songs/full.js, et où elle apparaît. */
import { test, eq, ok, fakeStorage } from './harness.js';
import { expand, fullOf, checkFull, spansOf, FULL } from '../songs/full.js';
import { checkSong, checkEntry, syncMissing } from '../songs/catalog.js';
import { createLibrary } from '../songs/library.js';
import { songById, baseId, songPage } from '../songs/index.js';
import { versions, versionLabel } from '../songs/simplify.js';
import { learnPlan } from '../songs/parts.js';
import { createStore, migrate, SCHEMA, KEY } from '../store.js';
import * as page from '../screens/song-page.js';
import * as free from '../screens/free.js';
import * as songPlay from '../screens/song-play.js';

const M = window.Music;
const EPS = 1e-6;
/* un petit morceau avec levée et sa Complète : A A B A, deux mesures par section */
const FS = { id: 'fs', title: 'Petit air', by: 'Traditionnel', author: 'Traditionnel', genre: 'Traditionnel', level: 2, tempo: 90, bar: 4, pickup: 1,
  rh: 'G3 C4 D4 E4 F4 G4:4', source: 'Mélodie traditionnelle', licence: 'Domaine public',
  full: { lead: { rh: 'G3', lh: 'r' }, form: 'A A B A',
    sections: { A: { rh: 'C4 D4 E4 F4 G4:4', lh: 'C3:4 G2:4' }, B: { rh: 'E4 E4 D4 D4 C4:4', lh: 'A2:4 C3:4' } } } };
const len = (t) => M.parse(t).length;

test('complète : la forme est déroulée, la levée jouée une fois', () => {
  const x = expand(FS);
  eq(x.rh, 'G3 C4 D4 E4 F4 G4:4 C4 D4 E4 F4 G4:4 E4 E4 D4 D4 C4:4 C4 D4 E4 F4 G4:4');
  eq(x.lh, 'r C3:4 G2:4 C3:4 G2:4 A2:4 C3:4 C3:4 G2:4');
  eq(len(x.rh), 33); eq(len(x.lh), 33);
});
test('complète : une partie par section à sa première apparition, la levée avec la première', () => {
  eq(expand(FS).spans, [{ from: 0, to: 2 }, { from: 5, to: 6 }]);
  /* sans levée ; une section de plus de 8 mesures est coupée par 4, une mesure seule rejoint la précédente */
  eq(spansOf({ A: 10, B: 9, C: 2 }, ['A', 'B', 'A', 'C'], 0),
    [{ from: 1, to: 4 }, { from: 5, to: 8 }, { from: 9, to: 10 }, { from: 11, to: 14 }, { from: 15, to: 19 }, { from: 30, to: 31 }]);
});
test('complète : une variante (A2) ne refait pas de partie', () => {
  eq(spansOf({ A: 2, A2: 2, B: 2 }, ['A', 'A2', 'B', 'A2'], 1), [{ from: 0, to: 2 }, { from: 5, to: 6 }]);
});
test('vraies Complètes : 13 morceaux (2.19 : la ferme), deux mains, plus longues, mesures pleines, tessitures, rev', async () => {
  const real = async (f) => (await fetch('catalogue/' + f, { cache: 'no-store' })).json();
  const idx = await real('index.json'), lib = createLibrary(fakeStorage()), withFull = [];
  for (const e of idx.songs) {
    const raw = await real(e.file), s = checkSong(raw).song;
    eq(raw.rev || 1, e.rev || 1, e.id + ' : rev de l’index = rev du fichier');
    if (raw.full) { ok(s.full, e.id + ' : full refusé'); withFull.push(e.id); }
    lib.put(s);
  }
  withFull.push(...M.SONGS.filter((s) => FULL[s.id]).map((s) => s.id));
  eq(withFull.sort(), ['amazing', 'boulevard', 'claque', 'elise', 'ferme', 'greensleeves', 'jingle', 'joie', 'korobeiniki', 'lune', 'menuet', 'neon', 'wish']);
  for (const id of withFull) {
    const o = songById(id, lib), c = songById(id + '~c', lib), bar = c.bar || 4;
    ok(c && c.rh && c.lh, id + ' : deux mains');
    const r = M.parse(c.rh), l = M.parse(c.lh), ro = Math.max(M.parse(o.rh).length, o.lh ? M.parse(o.lh).length : 0);
    ok(Math.abs(r.length - l.length) < EPS, id + ' : les mains finissent ensemble');
    ok(Math.abs((r.length - (c.pickup || 0)) % bar) < EPS, id + ' : mesures pleines');
    ok(r.length > ro + EPS, id + ' : plus longue que l’original (' + r.length + ' / ' + ro + ')');
    const rm = r.notes.map((n) => n.m), lm = l.notes.map((n) => n.m);
    ok(Math.min(...rm) >= 48 && Math.max(...rm) <= 81, id + ' : main droite ' + Math.min(...rm) + '–' + Math.max(...rm));
    ok(Math.min(...lm) >= 36 && Math.max(...lm) <= 62, id + ' : main gauche ' + Math.min(...lm) + '–' + Math.max(...lm));
    ok(c.spans.length >= 2, id + ' : au moins deux parties');
    eq([c.licence, c.genre], [o.licence, o.genre], id + ' : licence et genre de l’original');
  }
});
test('complète : le morceau ID~c', () => {
  const c = fullOf(FS);
  eq([c.id, c.base, c.title, c.level, c.tempo, c.pickup, c.bar], ['fs~c', 'fs', 'Petit air · Complète', 3, 90, 1, 4]);
  eq([c.genre, c.licence, c.source], ['Traditionnel', 'Domaine public', 'Mélodie traditionnelle']);
  ok(c.rh && c.lh, 'deux mains'); eq(c.full, undefined, 'pas de full dans la Complète');
  eq(fullOf(FS), c, 'la même à chaque appel');
  eq(fullOf({ ...FS, full: { ...FS.full, tempo: 120, level: 4 } }).tempo, 120);
  eq(fullOf({ id: 'x', title: 'X', rh: 'C4', level: 4 }), null, 'sans full');
  eq(fullOf({ ...FS, level: 4 }).level, 4, 'Expert au plus');
});
test('complète : un fichier du catalogue garde son full et son rev ; un full abîmé est retiré', () => {
  const r = checkSong({ ...FS, rev: 2 });
  ok(r.ok, r.error); eq(r.song.rev, 2); eq(r.song.full.form, 'A A B A'); eq(Object.keys(r.song.full.sections), ['A', 'B']);
  const bad = (full) => checkSong({ ...FS, full }).song.full;
  eq(bad({ ...FS.full, form: 'A C' }), undefined, 'section inconnue');
  eq(bad({ ...FS.full, sections: { ...FS.full.sections, B: { rh: 'E4 E4 D4 D4 C4:4', lh: 'A2:4' } } }), undefined, 'mains de durées différentes');
  eq(bad({ ...FS.full, sections: { ...FS.full.sections, B: { rh: 'E4 E4 D4', lh: 'A2:3' } } }), undefined, 'mesure incomplète');
  eq(bad({ ...FS.full, lead: undefined }), undefined, 'levée manquante');
  eq(bad({ ...FS.full, form: '' }), undefined, 'forme vide');
  eq(bad('n’importe quoi'), undefined);
  eq(checkFull(FS.full, 4, 1).form, 'A A B A');
  eq(checkEntry({ id: 'fs', title: 'Petit air', genre: 'Traditionnel', level: 2, hands: 1, file: 'fs.json', source: 's', licence: 'l', rev: 3 }).rev, 3);
});
test('complète : songById, baseId, page du morceau', () => {
  const lib = createLibrary(fakeStorage());
  lib.put(checkSong(FS).song);
  eq(songById('fs~c', lib).id, 'fs~c'); eq(songById('lune~c', lib).base, 'lune', 'les morceaux de l’appli (songs/full.js)');
  eq(songById('lune2~c', lib), null); eq(songById('rien~c', lib), null);
  eq(baseId('fs~c'), 'fs'); eq(baseId('fs~f1'), 'fs'); eq(baseId('fs'), 'fs'); eq(songPage('fs~c'), '#morceau-fs');
  ok(Object.keys(FULL).includes('elise'), 'Lettre à Élise');
});
test('complète : en tête des versions, « Complète » pour tous', () => {
  const v = versions(checkSong(FS).song);
  eq(v[0].lvl, -1); eq(v[0].song.id, 'fs~c'); eq(v[1].lvl, 0);
  eq(versionLabel(-1), 'Complète'); eq(versionLabel(-1, true), 'Complète');
  eq(versions({ id: 'x', title: 'X', rh: 'C4 D4' })[0].lvl, 0, 'sans Complète');
});
test('complète : Apprendre suit ses parties', () => {
  const plan = learnPlan(fullOf(FS), 'adulte');
  eq(plan.count, 2); eq(plan.steps.map((s) => [s.from, s.to]), [[0, 2], [0, 2], [5, 6], [5, 6]]);
});
test('complète : sauvegarde schéma 10, les morceaux ne changent pas', () => {
  eq(SCHEMA, 11);
  const old = { schema: 7, current: 'a', profiles: { a: { id: 'a', songs: { lune: { stage: 2, stars: 1, part: 99 } }, mine: ['lune'] } } };
  const m = migrate(JSON.parse(JSON.stringify(old)));
  eq(m.schema, 11); eq(m.profiles.a.songs, old.profiles.a.songs); eq(m.profiles.a.mine, ['lune']);
  const st = fakeStorage(); st.setItem(KEY, JSON.stringify(old));
  const store = createStore(st); eq(store.song('lune').stage, 2);
  store.setSheetPrefs({ lvl: -1 }); eq(store.sheetPrefs().lvl, -1, 'le pupitre garde Complète');
});
test('complète : un morceau téléchargé plus ancien que l’index est retéléchargé', async () => {
  const lib = createLibrary(fakeStorage());
  const { full, ...old } = FS;
  lib.put(checkSong(old).song);
  const entry = { id: 'fs', title: 'Petit air', genre: 'Traditionnel', level: 2, hands: 1, file: 'fs.json', source: 's', licence: 'l', rev: 2 };
  const calls = [];
  const fetchFn = async (url) => { calls.push(url); return { ok: true, json: async () => JSON.parse(JSON.stringify(url.endsWith('index.json') ? { version: 1, songs: [entry] } : { ...FS, rev: 2 })) }; };
  const r = await syncMissing(['fs'], { lib, fetchFn });
  eq(r.got, ['fs']); eq(lib.get('fs').rev, 2); ok(lib.get('fs').full, 'la Complète est arrivée');
  const again = await syncMissing(['fs'], { lib, fetchFn });
  eq(again.got, [], 'à jour : rien à retélécharger');
  eq(calls.filter((u) => u.endsWith('fs.json')).length, 1);
});

/* les écrans */
const lookup = (x) => (x === 'fs' ? FS : x === 'fs~c' ? fullOf(FS) : null);
function mount(mod, id, kind = 'adulte', extra = {}) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  const went = [], views = [];
  const playView = (el, opts) => { const v = { opts, start() {}, stop() {}, running: () => false, pause: () => false, paused: () => false, resume() {},
    finish(r) { opts.onDone(r); } }; views.push(v); return v; };
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush() {} }, go: (h) => went.push(h), songById: lookup,
    input: { source: () => 'ecran' }, playView, recordings: { keep() {}, get: () => ({}) }, ...extra };
  const root = document.createElement('div');
  document.body.appendChild(root);
  const cleanup = mod.render(root, ctx, id);
  return { store, went, views, root, $: (s) => root.querySelector(s), end: () => { cleanup?.(); root.remove(); document.querySelector('.sheet')?.remove(); } };
}
test('complète : la page du morceau propose « Apprendre la version Complète » (adulte)', () => {
  const s = mount(page, 'fs');
  const b = s.$('#learn-full');
  ok(b && /Apprendre la version Complète/.test(b.textContent), 'le bouton');
  ok(/2 parties/.test(b.textContent), 'son état'); ok(/Conseillé après l’original/.test(b.textContent), 'le conseil');
  b.click(); eq(s.went, ['#apprendre-fs~c']); s.end();
  const k = mount(page, 'fs', 'enfant'); eq(k.$('#learn-full'), null, 'pas pour l’enfant'); k.end();
});
test('complète : Jouer la Complète, en rythme : sa courbe à elle', () => {
  const s = mount(free, 'fs');
  ok(/Complète/.test(s.$('[data-lvl="-1"]').textContent));
  s.$('[data-lvl="-1"]').click(); s.$('[data-mode="rythme"]').click(); s.$('#go').click();
  const v = s.views[s.views.length - 1];
  ok(v.opts.tl.notes.some((n) => n.h === 'g'), 'deux mains');
  const notes = v.opts.tl.notes.map((n) => ({ i: n.i, m: n.m, bar: n.bar, hit: true, wrong: [], delta: 0, grade: 'good', held: null }));
  v.finish({ mode: 'rythme', notes, extras: 0, accuracy: 0.9 });
  eq(s.store.song('fs~c').tries.length, 1); eq(s.store.song('fs').tries.length, 0); eq(s.store.song('fs~c').stars, 0, 'Jouer ne donne pas d’étoiles');
  s.$('#close').click(); eq(s.went, ['#morceau-fs']); s.end();
});
test('complète : Apprendre la Complète revient à la page du morceau', () => {
  const s = mount(songPlay, 'fs~c');
  ok(/Complète/.test(s.root.textContent), 'le titre');
  s.$('#close')?.click();
  ok(s.went.includes('#morceau-fs'), 'retour : ' + s.went.join(',')); s.end();
});
