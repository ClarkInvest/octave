import { test, eq, ok, fakeStorage } from './harness.js';
import * as songPlay from '../screens/song-play.js';
import * as loop from '../screens/loop.js';
import * as tools from '../screens/song-tools.js';
import { createStore } from '../store.js';
import { createRecordings } from '../play/recorder.js';
import { buildTimeline } from '../play/timeline.js';

const ST = { id: 'ST', title: 'Petit chant', by: 'Traditionnel', rh: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 D4 E4 F4', tempo: 80, level: 2 }; /* 3 mesures */
const TL = buildTimeline(ST);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const res = (accuracy, miss = []) => ({ mode: 'rythme', extras: 0, accuracy,
  notes: TL.notes.map((n) => ({ i: n.i, m: n.m, bar: n.bar, hit: !miss.includes(n.i), wrong: [], grade: miss.includes(n.i) ? 'miss' : 'good', delta: 0, held: null })) });

function context(kind = 'adulte') {
  const store = createStore(fakeStorage()); store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  const views = [], went = [], played = [];
  const playView = (el, opts) => {
    const v = { opts, started: 0, stopped: 0, resumed: 0, run: false, pz: false, kb: { setLit() {} }, t0: () => 0,
      start() { v.started++; v.run = true; }, stop() { v.stopped++; v.run = false; },
      running: () => v.run, paused: () => v.pz,
      pause() { if (!v.run) return false; v.run = false; v.pz = true; return true; }, resume() { v.resumed++; v.pz = false; v.run = true; },
      slower: () => opts.factor, factor: () => opts.factor, finish(r) { v.run = false; opts.onDone(r); },
      hide() { v.run = false; v.pz = true; opts.onPause('hidden'); } };
    views.push(v); return v;
  };
  const recordings = createRecordings(fakeStorage());
  const sound = { play: (m) => played.push(m), stop() {} };
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush() {} }, go: (h) => went.push(h), input: { source: () => 'ecran' },
    songById: (x) => (x === 'ST' ? ST : null), playView, recordings, sound };
  return { store, views, went, played, recordings, ctx, last: () => views[views.length - 1] };
}
function mount(screen, c, id = 'ST') {
  const root = document.createElement('div'); document.body.appendChild(root);
  const cleanup = screen.render(root, c.ctx, id);
  return { root, click: (x) => root.querySelector('#' + x).click(), end: () => { cleanup?.(); root.remove(); } };
}

test('morceau : « Travailler » ouvre trois choix', async () => {
  const c = context(); const m = mount(songPlay, c);
  m.click('tools');
  const sheet = document.querySelector('.sheet');
  ok(sheet, 'feuille'); eq(sheet.querySelectorAll('button[data-go]').length, 3);
  ok(sheet.querySelector('[data-go="ecoute"]').disabled, 'réécouter grisé sans enregistrement');
  sheet.querySelector('[data-go="boucle"]').click();
  eq(c.went, ['#boucle-ST']); ok(!document.querySelector('.sheet'), 'feuille fermée'); m.end();
});
test('morceau : un essai en rythme est enregistré, pas un essai en attente', () => {
  const c = context(); c.store.setSongProgress('ST', { stage: 1 });
  const m = mount(songPlay, c);
  m.click('go'); window.Engine.screen.down(60); window.Engine.screen.up(60);
  c.last().finish(res(0.9));
  const r = c.recordings.get(c.store.current().id, 'ST').last;
  ok(r && r.notes.length === 1 && r.acc === 0.9, 'enregistré'); eq(r.notes[0][0], 60);
  ok(m.root.querySelector('#replay'), 'lien « Réécouter » sur le bilan'); m.end();
  const a = context(); const n = mount(songPlay, a);
  n.click('go'); window.Engine.screen.down(60); window.Engine.screen.up(60);
  a.last().finish({ ...res(0.9), mode: 'attente' });
  eq(a.recordings.get(a.store.current().id, 'ST').last, null, 'pas en attente'); n.end();
});
test('boucle : passage par défaut, puis passages en rythme de plus en plus vite', () => {
  const c = context(); c.store.addWeak({ lesson: 'morceau:ST', bar: 2, misses: 3 });
  const m = mount(loop, c);
  eq([m.root.querySelector('#from').value, m.root.querySelector('#to').value], ['2', '3']);
  m.click('go');
  eq(c.last().opts.mode, 'rythme'); eq(c.last().opts.factor, 0.7); eq(c.last().opts.tl.bars, 2); eq(c.last().started, 1);
  c.last().finish(res(0.9));
  eq(c.views.length, 2, 'le passage suivant part tout seul'); eq(c.last().opts.factor, 0.75); eq(c.last().started, 1);
  ok(/Passage 1 · 90 % · vitesse 70 %/.test(m.root.textContent), m.root.textContent);
  m.click('stop');
  ok(/1 passage/.test(m.root.textContent) && /vitesse atteinte : 70 %/.test(m.root.textContent), 'bilan');
  eq(c.store.song('ST').tries.length, 0, 'la boucle ne compte pas dans la courbe'); eq(c.store.song('ST').stars, 0);
  m.click('back'); eq(c.went.at(-1), '#morceau-ST'); m.end();
});
test('boucle : les mesures ratées vont dans les points faibles, à leur vrai numéro', () => {
  const c = context(); const m = mount(loop, c);
  m.root.querySelector('#from').value = '2'; m.root.querySelector('#to').value = '3';
  m.click('go');
  /* note 8 = première note de la mesure 3 du morceau, 2e mesure du passage */
  const bad = (n) => n.i === 4 || n.i === 5;
  c.last().finish({ ...res(0.5), notes: c.last().opts.tl.notes.map((n) => ({ i: n.i, m: n.m, bar: n.bar, hit: !bad(n), wrong: [], grade: bad(n) ? 'miss' : 'good', delta: 0, held: null })) });
  ok(c.store.current().weak.some((w) => w.lesson === 'morceau:ST' && w.bar === 3), JSON.stringify(c.store.current().weak));
  m.end();
});
test('boucle enfant : des pièces pour les passages réussis', () => {
  const c = context('enfant'); const m = mount(loop, c);
  m.click('go'); for (let i = 0; i < 3; i++) c.last().finish(res(0.95));
  m.click('stop'); eq(c.store.current().coins, 1); ok(/Entraînement/.test(m.root.textContent)); m.end();
});
const sheet = () => document.querySelector('.sheet.pause');
test('boucle : pause, plus vite, le passage repart avec ces réglages', () => {
  const c = context(); const m = mount(loop, c);
  m.click('go'); m.click('pause'); ok(c.last().paused(), 'passage figé');
  sheet().querySelector('#p-faster').click(); sheet().querySelector('[data-lights="none"]').click(); sheet().querySelector('#p-restart').click();
  eq(c.last().opts.factor, 0.75); eq(c.last().opts.lightsMode, 'none'); eq(c.last().started, 1);
  c.last().finish(res(0.9));
  eq(c.last().opts.lightsMode, 'none', 'le passage suivant garde les réglages'); m.end();
});
test('boucle : pause, puis « Arrêter » affiche le bilan', () => {
  const c = context(); const m = mount(loop, c);
  m.click('go'); c.last().finish(res(0.9)); c.last().hide();
  ok(sheet(), 'appli en arrière-plan : la pause s’ouvre');
  eq(sheet().querySelector('#p-quit').textContent, 'Arrêter'); sheet().querySelector('#p-quit').click();
  ok(/1 passage/.test(m.root.textContent), 'bilan'); m.end();
});
test('boucle : pause, reprendre', () => {
  const c = context(); const m = mount(loop, c);
  m.click('go'); m.click('pause'); sheet().querySelector('#p-resume').click();
  eq(c.last().resumed, 1); m.end();
});
test('écoute : sans enregistrement, on invite à jouer', () => {
  const c = context(); const m = mount(tools.ecoute, c, 'ST');
  ok(/joue le morceau en rythme/i.test(m.root.textContent)); ok(m.root.querySelector('#last').disabled); m.end();
});
test('écoute : réécouter son dernier essai', async () => {
  const c = context(); c.recordings.keep(c.store.current().id, 'ST', { acc: 0.8, at: 1, f: 1, tempo: 80, notes: [[60, 0, 5], [62, 10, 15]] });
  const m = mount(tools.ecoute, c, 'ST');
  m.click('last'); await wait(60);
  eq(c.played, [60, 62]); m.end();
});
test('progression : résumé et courbe des essais', () => {
  const c = context();
  [0.6, 0.7, 0.8].forEach((acc) => c.store.addTry('ST', { acc, stage: 1, f: 0.85 }));
  const m = mount(tools.progres, c, 'ST');
  eq(m.root.querySelectorAll('svg circle').length, 3); ok(/Ton record : 80 %/.test(m.root.textContent)); m.end();
});

/* 2.23 */
test('morceau : un essai figé n’est pas enregistré, la boucle est proposée', () => {
  const c = context(); c.store.setSongProgress('ST', { stage: 1 });
  const m = mount(songPlay, c);
  m.click('go'); window.Engine.screen.down(60); window.Engine.screen.up(60);
  c.last().opts.onStall({ names: ['Mi'], notes: [], bar: 2 }); c.last().opts.onStallEnd();
  c.last().finish({ ...res(0.6), stalls: [{ bar: 2 }, { bar: 2 }] });
  eq(c.recordings.get(c.store.current().id, 'ST').last, null, 'pas enregistré');
  m.click('loop'); eq(c.went.at(-1), '#boucle-ST'); m.end();
});
