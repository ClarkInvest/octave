/* 2.19 : la ligne remontée, la notation douce pour l'enfant, le dojo de Kaze. */
import { test, eq, ok, fakeStorage } from './harness.js';
import { grade, noteScore, createRhythmJudge, WINDOWS } from '../play/judge.js';
import { createFall, lineOf } from '../play/fall.js';
import { buildTimeline } from '../play/timeline.js';
import { createTally, multiplier, WIN } from '../play/dojo-score.js';
import { createDojoFall, countLabel } from '../play/dojo-fall.js';
import { createStore } from '../store.js';
import { checkSong } from '../songs/catalog.js';
import { fullOf } from '../songs/full.js';
import * as dojo from '../screens/dojo.js';
import { dojoPick } from '../screens/home.js';
import { bossBar } from '../ui/boss.js';
import { avatarFigure } from '../ui/avatar.js';

test('notation douce : l’enfant a ±200 ms de juste et ±350 ms de décalé', () => {
  eq([grade(180, 'midi'), grade(180, 'midi', true), grade(-190, 'ecran', true), grade(330, 'ecran', true), grade(360, 'ecran', true)],
    ['late', 'good', 'good', 'late', 'miss']);
  eq(WINDOWS.kid, { good: 200, near: 350 });
  eq(grade(250, 'micro', true), 'good', 'au micro, toujours +100 ms');
});

test('notation douce : une note longue relâchée tôt n’est pas pénalisée pour l’enfant', () => {
  const r = { hit: true, grade: 'good', held: 0.3 };
  eq([noteScore(r), noteScore(r, true)], [0.5, 1]);
  const j = createRhythmJudge(buildTimeline({ rh: 'C4:2 D4:2', tempo: 60 }), { beatMs: 1000, src: 'midi', kid: true });
  j.press(60, 180); j.release(60, 400); j.press(62, 2340); j.close(5000);
  eq(j.result().notes.map((n) => n.grade), ['good', 'late']); eq(j.result().accuracy, 0.75);
});

test('ligne remontée : 18 % de la chute au-dessus du clavier, au moins 36 px', () => {
  eq([lineOf(500), lineOf(150)], [410, 114]);
  const c = document.createElement('canvas');
  c.style.cssText = 'position:absolute;left:-9999px;width:300px;height:500px'; document.body.appendChild(c);
  const f = createFall(c, { lane: () => ({ left: 0, width: 10 }) });
  f.resize(); eq(f.lineY(), 410);
  /* une note à son instant a son bas sur la ligne */
  eq(f.yOf(4, 4), 410); ok(f.yOf(5, 4) < 410, 'à venir : au-dessus'); ok(f.yOf(3, 4) > 410, 'passée : dans la marge');
  c.remove();
});

test('dojo : 100 points par cible, 150 en or, multipliés par la série', () => {
  eq([multiplier(0), multiplier(9), multiplier(10), multiplier(19), multiplier(20), multiplier(30), multiplier(99)], [1, 1, 2, 2, 3, 4, 4]);
  const t = createTally(20);
  for (let i = 0; i < 10; i++) t.hit(false);
  eq([t.points, t.combo, t.best, t.hits], [1100, 10, 10, 10]);
  t.miss(); eq([t.combo, t.best], [0, 10]);
  t.hit(true); eq([t.points, t.golden, t.combo], [1250, 1, 1]);
  eq(t.summary(), { points: 1250, combo: 10, golden: 1, hits: 11, total: 20, won: false });
});

test('dojo : Kaze est vaincu à 60 % des cibles, sa vie baisse avec', () => {
  eq(WIN, 0.6);
  const t = createTally(10);
  eq(t.need, 6); eq(t.life(), 1);
  for (let i = 0; i < 3; i++) t.hit(false);
  eq(t.life(), 0.5); eq(t.won(), false);
  for (let i = 0; i < 3; i++) t.hit(false);
  eq([t.life(), t.won()], [0, true]);
  eq(createTally(0).won(), false, 'sans cible, pas de victoire');
});

test('dojo : le décompte 3, 2, 1, Go ! sur la mesure de décompte', () => {
  eq([-3.5, -2.5, -1.5, -0.5, 0, 2].map((b) => countLabel(b, 4)), ['3', '2', '1', 'Go !', '', '']);
  eq([-2.5, -1.5, -0.5].map((b) => countLabel(b, 3)), ['2', '1', 'Go !']);
  eq(countLabel(-5.5, 6), '', 'au-delà de 3, rien');
});

test('dojo : la chute signale les cibles touchées (en or ou non), ratées, et les annonces', () => {
  const c = document.createElement('canvas');
  c.style.cssText = 'position:absolute;left:-9999px;width:300px;height:500px'; document.body.appendChild(c);
  const hits = [], misses = [], said = [];
  const tl = buildTimeline({ rh: 'C4 D4 E4 F4', tempo: 60 });
  const f = createDojoFall(c, { lane: () => ({ left: 10, width: 10 }), mode: 'rythme', now: () => 0,
    cues: [{ t: 0, text: 'La vache !' }, { t: 2, text: 'Le cochon !' }],
    onHit: (n, gold) => hits.push([n.i, gold]), onMiss: (n) => misses.push(n.i), onCue: (x) => said.push(x) });
  f.resize(); eq(f.lineY(), 410);
  const st = tl.notes.map(() => ({ hit: false }));
  f.draw(-1, tl.notes, st); eq(said, []);
  st[0] = { hit: true, grade: 'good' }; f.draw(0.1, tl.notes, st);
  st[1] = { hit: true, grade: 'late' }; f.draw(1.1, tl.notes, st);
  st[2] = { hit: false, grade: 'miss' }; f.draw(2.6, tl.notes, st); f.draw(2.7, tl.notes, st);
  eq(hits, [[0, true], [1, false]]); eq(misses, [2]); eq(said, ['La vache !', 'Le cochon !']);
  ok(f.effects() >= 2, 'des shurikens en vol');
  c.remove();
});

test('dojo : en entraînement, l’or = juste du premier coup', () => {
  const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:-9999px;width:300px;height:400px'; document.body.appendChild(c);
  const hits = [];
  const tl = buildTimeline({ rh: 'C4 D4', tempo: 60 });
  const f = createDojoFall(c, { lane: () => ({ left: 0, width: 10 }), mode: 'attente', onHit: (n, g) => hits.push(g) });
  f.draw(0, tl.notes, [{ hit: true, firstTry: true }, { hit: true, firstTry: false }]);
  eq(hits, [true, false]); c.remove();
});

test('dojo : réglages et record par profil, sans migration', () => {
  const s = createStore(fakeStorage()); s.addProfile('Léo', 'enfant');
  eq(s.dojoPrefs(), { lvl: 0, hands: 'd', mode: 'rythme', factor: 0.8 });
  s.setDojoPrefs({ mode: 'attente', factor: 1.7, hands: 'x' });
  eq(s.dojoPrefs(), { lvl: 0, hands: 'd', mode: 'attente', factor: 1.2 });
  eq(s.dojoBest('ferme'), { points: 0, combo: 0, won: false, at: 0, wonCombat: false, comboCombat: 0 });
  eq(s.recordDojo('ferme', { points: 900, combo: 12, won: true }), true);
  eq(s.recordDojo('ferme', { points: 500, combo: 20, won: false }), false);
  const b = s.dojoBest('ferme'); eq([b.points, b.combo, b.won], [900, 20, true]);
  const a = createStore(fakeStorage()); a.addProfile('Axel', 'adulte'); eq(a.dojoPrefs().factor, 1);
});

test('dojo : le Combat garde sa propre victoire et sa propre série (wonCombat, comboCombat)', () => {
  const s = createStore(fakeStorage()); s.addProfile('Léo', 'enfant');
  const raw = () => s.current().dojo.best.ferme;
  /* Entraînement : victoire et série comptent, mais pas pour le Combat */
  s.recordDojo('ferme', { points: 5000, combo: 40, won: true, mode: 'attente' });
  eq([raw().won, raw().combo, raw().wonCombat || false, raw().comboCombat || 0], [true, 40, false, 0]);
  /* un vieil appel sans mode ne compte pas non plus pour le Combat */
  s.recordDojo('ferme', { points: 1, combo: 50, won: true });
  eq([raw().wonCombat || false, raw().comboCombat || 0], [false, 0]);
  /* Combat perdu : la série compte, pas la victoire */
  s.recordDojo('ferme', { points: 100, combo: 12, won: false, mode: 'rythme' });
  eq([raw().wonCombat, raw().comboCombat], [false, 12]);
  /* Combat gagné : vrai, ne revient jamais à faux ; la série garde le maximum */
  s.recordDojo('ferme', { points: 100, combo: 31, won: true, mode: 'rythme' });
  s.recordDojo('ferme', { points: 100, combo: 5, won: false, mode: 'rythme' });
  eq([raw().wonCombat, raw().comboCombat], [true, 31]);
  eq([raw().combo, raw().points], [50, 5000], 'les anciens champs gardent leur sens');
  eq(s.dojoBest('ferme').wonCombat, true); eq(s.dojoBest('ferme').comboCombat, 31);
  eq([s.dojoBest('autre').wonCombat, s.dojoBest('autre').comboCombat], [false, 0], 'valeurs par défaut');
  /* un ancien enregistrement (2.19) sans les champs : lu avec les valeurs par défaut, et rien n'est perdu */
  s.current().dojo.best.vieux = { points: 900, combo: 40, won: true, at: 1 };
  eq([s.dojoBest('vieux').wonCombat, s.dojoBest('vieux').comboCombat, s.dojoBest('vieux').won], [false, 0, true]);
  s.recordDojo('vieux', { points: 10, combo: 1, won: false, mode: 'attente' });
  eq([s.current().dojo.best.vieux.won, s.current().dojo.best.vieux.combo], [true, 40]);
});

const M = window.Music;
const whole = (x, bar = 4) => { const n = M.parse(x).length / bar; return Math.abs(n - Math.round(n)) < 1e-6; };

test('la ferme de Mathurin : le couplet de la vache, puis quatre couplets dans la Complète', async () => {
  const raw = await (await fetch('catalogue/ferme.json')).json();
  const r = checkSong(raw); ok(r.ok, 'morceau valide');
  const s = r.song;
  eq([s.genre, s.level, s.licence, s.author], ['Traditionnel', 1, 'Domaine public', 'Traditionnel']);
  eq(M.parse(s.rh).length, 64); eq(M.parse(s.lh).length, 64); ok(whole(s.rh) && whole(s.lh), 'mesures pleines');
  const rhm = M.parse(s.rh).notes.map((n) => n.m);
  ok(Math.min(...rhm) >= 62 && Math.max(...rhm) <= 71, 'mélodie de Ré à Si, sans fa dièse'); ok(!rhm.some((m) => m % 12 === 6), 'pas de fa dièse');
  eq(s.cues, [{ bar: 1, text: 'La vache !' }]);
  const c = fullOf(s);
  eq(M.parse(c.rh).length, 88 * 4); eq(M.parse(c.lh).length, 88 * 4);
  eq(c.cues, [{ bar: 1, text: 'La vache !' }, { bar: 17, text: 'Le cochon !' }, { bar: 37, text: 'Le canard !' }, { bar: 61, text: 'Le mouton !' }]);
  const idx = await (await fetch('catalogue/index.json')).json();
  const e = idx.songs.find((x) => x.id === 'ferme'); eq([e.rev, e.hands, e.file], [1, 2, 'ferme.json']);
});

/* une vue de jeu factice : elle fabrique la chute du dojo et laisse le test jouer les notes */
function fakeView(log) {
  return (el, opts) => {
    const canvas = document.createElement('canvas'); canvas.style.cssText = 'width:300px;height:400px'; el.appendChild(canvas);
    const fall = opts.makeFall(canvas, { lane: () => ({ left: 0, width: 10 }), bar: opts.tl.bar, names: true, mode: opts.mode });
    const v = { opts, fall, started: 0, start() { v.started++; }, stop() {}, pause: () => true, resume() {}, running: () => true };
    log.push(v); return v;
  };
}
const SONG = { id: 'ferme', title: 'Ferme', by: 'T', tempo: 100, rh: 'G4 G4 G4 D4 E4 E4 D4:2', lh: 'G2:4 C3:2 G2:2', cues: [{ bar: 2, text: 'Coucou' }] };

test('écran dojo : réglages enfant, combat, score, Kaze vaincu et record', () => {
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant');
  const log = [], said = [], went = [];
  const ctx = { store, kid: () => true, go: (x) => went.push(x), say: (x) => said.push(x), songById: (x) => (x === 'ferme' ? SONG : null),
    input: { source: () => 'ecran' }, playView: fakeView(log), later: (fn) => { fn(); return 0; }, engine: { sound: { enabled: false } } };
  const root = document.createElement('div'); document.body.appendChild(root);
  const end = dojo.render(root, ctx, 'ferme');
  ok(root.querySelector('[data-mode="rythme"][aria-pressed="true"]'), 'combat par défaut'); ok(/80 %/.test(root.textContent), '80 % pour l’enfant');
  ok(root.querySelector('[data-hands="d"][aria-pressed="true"]'), 'main droite par défaut');
  root.querySelector('#faster').click(); eq(store.dojoPrefs().factor, 0.9);
  root.querySelector('#dj-go').click();
  const v = log[0];
  eq([v.opts.mode, v.opts.factor, v.opts.kid, v.started], ['rythme', 0.9, true, 1]);
  eq(v.opts.tl.notes.every((n) => n.h === 'd'), true, 'main droite seule');
  ok(v.opts.span.notes.some((n) => n.h === 'g'), 'le clavier est cadré sur les deux mains');
  const notes = v.opts.tl.notes, st = notes.map(() => ({ hit: false }));
  notes.forEach((n, i) => { st[i] = i === 6 ? { hit: false, grade: 'miss' } : { hit: true, grade: i < 3 ? 'good' : 'late' }; v.fall.draw(n.t + 0.1, notes, st); });
  eq(said, ['Coucou']);
  eq(root.querySelector('#dj-points').textContent.replace(/\s/g, ''), '750');
  v.opts.onDone({});
  ok(/Kaze est vaincu/.test(root.querySelector('#dj-verdict').textContent), 'vaincu (6 sur 7)');
  ok(/Nouveau record/.test(root.textContent), 'record');
  eq(store.dojoBest('ferme').points, 750); eq(store.dojoBest('ferme').won, true);
  root.querySelector('#close').click(); eq(went, ['#morceau-ferme']);
  end(); root.remove();
});

test('écran dojo : en entraînement, « 3, 2, 1, Go ! » avant le départ', () => {
  const store = createStore(fakeStorage()); store.addProfile('Axel', 'adulte'); store.setDojoPrefs({ mode: 'attente' });
  const log = [], waits = [];
  const ctx = { store, kid: () => false, go() {}, songById: () => SONG, input: { source: () => 'midi' }, playView: fakeView(log),
    later: (fn, ms) => { waits.push([ms, fn]); return 0; }, engine: { sound: { enabled: false } } };
  const root = document.createElement('div'); document.body.appendChild(root);
  const end = dojo.render(root, ctx, 'ferme');
  ok(!root.querySelector('#slower'), 'pas de vitesse en entraînement');
  root.querySelector('#dj-go').click();
  eq(log[0].started, 0); eq(waits.map((w) => w[0]), [0, 600, 1200, 1800, 2400]);
  waits.slice(0, 4).forEach((w) => w[1]()); eq(root.querySelector('#dj-count').textContent, 'Go !');
  waits[4][1](); eq(log[0].started, 1); ok(!root.querySelector('#dj-count'), 'le décompte part');
  end(); root.remove();
});

test('accueil enfant : le dojo sur le dernier morceau joué, sinon la ferme, sinon le premier de la liste', () => {
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant');
  const have = new Set(['ferme', 'lune', 'joie']); const find = (x) => (have.has(x) ? { id: x } : null);
  eq(dojoPick(store, find), 'ferme');
  store.recordDojo('joie', { points: 10 }); eq(dojoPick(store, find), 'joie');
  const s2 = createStore(fakeStorage()); s2.addProfile('Léo', 'enfant'); have.delete('ferme');
  eq(dojoPick(s2, find), s2.mine().find((x) => have.has(x)) || null);
});

/* 2.22 : l'avatar au dojo */
test('dojo : l’avatar de l’enfant dans l’en-tête du combat, pas celui de l’adulte', () => {
  const run = (kid) => {
    const store = createStore(fakeStorage()); store.addProfile(kid ? 'Léo' : 'Axel', kid ? 'enfant' : 'adulte');
    const log = [];
    const ctx = { store, kid: () => kid, go() {}, say() {}, songById: () => SONG, input: { source: () => 'ecran' }, playView: fakeView(log),
      later: (fn) => { fn(); return 0; }, engine: { sound: { enabled: false } } };
    const root = document.createElement('div'); document.body.appendChild(root);
    const end = dojo.render(root, ctx, 'ferme');
    root.querySelector('#dj-go').click();
    return { root, log, end };
  };
  const k = run(true);
  ok(k.root.querySelector('.dj-boss .boss-me [aria-label="Ton avatar"].m-calme'), 'avatar calme à côté de Kaze');
  k.log[0].opts.onDone({});
  k.end(); k.root.remove();
  const a = run(false);
  ok(a.root.querySelector('.dj-boss .boss') && !a.root.querySelector('.boss-me'), 'adulte : rien');
  a.end(); a.root.remove();
});
test('dojo : à l’écran de fin gagné, l’avatar salue à côté de Kaze', () => {
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant');
  const log = [];
  const ctx = { store, kid: () => true, go() {}, say() {}, songById: () => SONG, input: { source: () => 'ecran' }, playView: fakeView(log),
    later: (fn) => { fn(); return 0; }, engine: { sound: { enabled: false } } };
  const root = document.createElement('div'); document.body.appendChild(root);
  const end = dojo.render(root, ctx, 'ferme');
  root.querySelector('#dj-go').click();
  const v = log[0], notes = v.opts.tl.notes, st = notes.map(() => ({ hit: false }));
  notes.forEach((n, i) => { st[i] = { hit: true, grade: 'good' }; v.fall.draw(n.t + 0.1, notes, st); });
  v.opts.onDone({});
  ok(root.querySelector('.dj-end.won [aria-label="Ton avatar"].m-salut'), 'avatar qui salue');
  ok(root.querySelector('.dj-end.won svg.kaze'), 'Kaze');
  end(); root.remove();
});
test('dojo : l’avatar de l’en-tête est en miroir et immobile (vraies feuilles de style)', async () => {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:absolute;left:-9999px;width:412px;height:915px;border:0';
  document.body.appendChild(frame);
  const d = frame.contentDocument, w = frame.contentWindow;
  const css = await Promise.all(['collection.css', 'kid.css', 'dojo.css'].map((f) => fetch(new URL('../' + f, import.meta.url), { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(f + ' introuvable'); return r.text(); })));
  d.open(); d.write('<style>' + css.join('</style><style>') + '</style><body></body>'); d.close();
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant');
  d.body.innerHTML = '<div class="dj-boss">' + bossBar(10, { me: avatarFigure(store, { mood: 'salut' }) }) + '</div>';
  const svg = d.querySelector('.boss-me svg'), arm = d.querySelector('.boss-me .bras-avant');
  ok(svg && arm, 'avatar dans l’en-tête');
  eq(w.getComputedStyle(svg).transform, 'matrix(-1, 0, 0, 1, 0, 0)', 'miroir');
  eq(w.getComputedStyle(arm).animationName, 'none', 'même un salut ne bouge pas dans l’en-tête');
  frame.remove();
});
