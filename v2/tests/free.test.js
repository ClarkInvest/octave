import { test, eq, ok, fakeStorage } from './harness.js';
import * as free from '../screens/free.js';
import { createStore } from '../store.js';

const ST = { id: 'ST', title: 'Petit chant', by: 'Traditionnel', rh: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 D4 E4 F4', tempo: 80, level: 2 };
const ST2 = { ...ST, id: 'ST2', lh: 'C3:4 G3:4 C3:4' };
const SONGS = { ST, ST2 };

/* un résultat qui couvre toutes les notes de la vue */
function res(view, accuracy) {
  const rythme = view.opts.mode === 'rythme';
  const notes = view.opts.tl.notes.map((n) => rythme
    ? { i: n.i, m: n.m, bar: n.bar, hit: true, wrong: [], delta: 0, grade: 'good', held: null }
    : { i: n.i, m: n.m, bar: n.bar, hit: true, wrong: [], firstTry: true });
  return { mode: view.opts.mode, notes, extras: 0, accuracy };
}

function setup(kind = 'adulte', { id = 'ST', store } = {}) {
  if (!store) { store = createStore(fakeStorage()); store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind); }
  const views = [], went = [];
  const playView = (el, opts) => {
    let f = opts.factor, running = false, paused = false;
    const v = { opts, started: 0, kb: {},
      start() { v.started++; running = true; }, stop() { running = false; }, running: () => running,
      pause() { if (!running) return false; running = false; paused = true; return true; }, paused: () => paused, resume() { paused = false; running = true; },
      slower() { f = Math.max(0.5, Math.round((f - 0.1) * 100) / 100); return f; }, factor: () => f,
      finish(r) { running = false; opts.onDone(r); } };
    views.push(v); return v;
  };
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush() {} }, go: (h) => went.push(h),
    input: { source: () => 'ecran' }, songById: (x) => SONGS[x] || null, playView, recordings: { keep() {}, get: () => ({}) } };
  const root = document.createElement('div');
  document.body.appendChild(root);
  const cleanup = free.render(root, ctx, id);
  const click = (sel) => (root.querySelector(sel) || document.querySelector(sel)).click();
  const last = () => views[views.length - 1];
  return { store, views, went, root, click, last, end: () => { cleanup?.(); root.remove(); document.querySelector('.sheet')?.remove(); } };
}

test('jouer : les réglages, puis l’essai avec ces réglages', () => {
  const s = setup();
  eq(s.root.querySelectorAll('[data-lvl]').length, 2, 'Original et Très facile (Facile ne change rien ici)');
  ok(!s.root.querySelector('[data-hands]'), 'une seule main : pas de choix des mains');
  s.click('#go');
  const o = s.last().opts;
  eq([o.mode, o.factor, o.lightsMode, o.names], ['attente', 0.85, 'all', true]); eq(s.last().started, 1);
  eq(o.tl.notes.length, 12); s.end();
});
test('jouer : les choix sont gardés pour le profil', () => {
  const s = setup();
  s.click('[data-lvl="2"]'); s.click('[data-mode="rythme"]'); s.click('#faster'); s.click('[data-lights="none"]'); s.click('[data-names="0"]');
  s.click('#go');
  const o = s.last().opts;
  eq([o.mode, o.factor, o.lightsMode, o.names, o.tl.notes.length], ['rythme', 0.9, 'none', false, 6]);
  eq(s.store.freePrefs(), { lvl: 2, hands: 'both', mode: 'rythme', factor: 0.9, lights: 'none', names: false });
  s.end();
  const t = setup('adulte', { store: s.store });
  eq(t.root.querySelector('[data-lvl="2"]').getAttribute('aria-pressed'), 'true', 'retrouvé'); t.end();
});
test('jouer : une version simplifiée garde son record, le morceau ne change pas', () => {
  const s = setup();
  s.click('[data-lvl="2"]'); s.click('#go'); s.last().finish(res(s.last(), 0.9));
  eq(s.store.song('ST~f2').best, 0.9); eq(s.store.song('ST~f2').stars, 2);
  eq([s.store.song('ST').stage, s.store.song('ST').stars, s.store.song('ST').tries.length], [0, 0, 0]);
  ok(/Précision 90 %/.test(s.root.querySelector('.tcard').textContent), 'le bilan');
  s.click('#again'); eq(s.views.length, 2, 'rejouer'); eq(s.last().started, 1);
  s.last().finish(res(s.last(), 0.8)); s.click('#settings');
  ok(s.root.querySelector('.free-setup'), 'retour aux réglages'); s.end();
});
test('jouer : l’original en rythme, les deux mains, entre dans la courbe', () => {
  const s = setup();
  s.click('[data-mode="rythme"]'); s.click('#go'); s.last().finish(res(s.last(), 0.88));
  const p = s.store.song('ST');
  eq(p.tries.length, 1); eq(p.tries[0].stage, 'libre'); eq(p.tries[0].acc, 0.88); eq([p.stage, p.stars], [0, 0]);
  s.end();
});
test('jouer : en attente, l’essai n’entre pas dans la courbe', () => {
  const s = setup(); s.click('#go'); s.last().finish(res(s.last(), 0.95));
  eq(s.store.song('ST').tries.length, 0); s.end();
});
test('jouer : deux mains, choisir une main', () => {
  const s = setup('adulte', { id: 'ST2' });
  ok(s.root.querySelector('[data-hands="g"]'), 'le choix des mains');
  s.click('[data-hands="d"]'); s.click('[data-mode="rythme"]'); s.click('#go');
  ok(s.last().opts.tl.notes.every((n) => n.h === 'd'), 'main droite seule');
  ok(s.last().opts.span.notes.some((n) => n.h === 'g'), 'clavier cadré sur les deux mains');
  s.last().finish(res(s.last(), 0.9));
  eq(s.store.song('ST2').tries.length, 0, 'une main seule : pas dans la courbe'); s.end();
});
test('jouer enfant : la version et le mode seulement, pas de pièces', () => {
  const s = setup('enfant');
  ok(!s.root.querySelector('#faster') && !s.root.querySelector('[data-lights]') && !s.root.querySelector('[data-names]'), 'peu de choix');
  ok(/Normal/.test(s.root.querySelector('[data-lvl="0"]').textContent), 'Normal');
  s.click('#go'); eq(s.last().opts.factor, 0.7, 'en attente : 70 %');
  s.last().finish(res(s.last(), 1)); eq(s.store.current().coins || 0, 0); s.end();
});
test('jouer : la pause, plus vite, recommencer', () => {
  const s = setup();
  s.click('#go'); s.click('#pause');
  ok(document.querySelector('.sheet.pause'), 'la feuille'); ok(!document.querySelector('.p-helped'), 'pas d’avertissement');
  s.click('#p-faster'); s.click('#p-restart');
  eq(s.last().opts.factor, 0.9); eq(s.last().started, 1); eq(s.store.freePrefs().factor, 0.9); s.end();
});
test('jouer : la croix ramène à la page du morceau ; inconnu = morceaux', () => {
  const s = setup(); s.click('#close'); eq(s.went, ['#morceau-ST']); s.end();
  const t = setup('adulte', { id: 'zzz' }); eq(t.went, ['#morceaux']); t.end();
});
test('jeu libre et dojo (2.20.1) : réglages partagés, Version sur une ligne dès trois versions', async () => {
  const { seg, prow } = await import('../ui/dom.js');
  eq(seg('x', [[1, 'Un'], ['2', 'Deux']], '1'), '<div class="seg" role="group"><button data-x="1" aria-pressed="true">Un</button><button data-x="2" aria-pressed="false">Deux</button></div>');
  ok(prow('A', '', true).includes('p-row stack') && !prow('A', '').includes('stack'));
});
