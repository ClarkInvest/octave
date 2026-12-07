import { test, eq, ok, fakeStorage } from './harness.js';
import * as songPlay from '../screens/song-play.js';
import * as result from '../screens/result.js';
import { createStore } from '../store.js';
import { buildTimeline } from '../play/timeline.js';

const ST = { id: 'ST', title: 'Petit chant', by: 'Traditionnel', rh: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 D4 E4 F4', tempo: 80, level: 2 };
const TL = buildTimeline(ST);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function res(mode, accuracy, patch = {}) {
  const notes = TL.notes.map((n) => mode === 'rythme'
    ? { i: n.i, m: n.m, bar: n.bar, hit: true, wrong: [], delta: 0, grade: 'good', held: null }
    : { i: n.i, m: n.m, bar: n.bar, hit: true, wrong: [], firstTry: true });
  Object.entries(patch).forEach(([i, p]) => Object.assign(notes[i], p));
  return { mode, notes, extras: 0, accuracy };
}

function setup(kind = 'adulte', progress = null, { bonus = false, id = 'ST', prep } = {}) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  prep?.(store);
  if (progress) store.setSongProgress('ST', progress);
  if (bonus) sessionStorage.setItem('octave2.bonus', '1');
  const views = [], went = [];
  const playView = (el, opts) => {
    let f = opts.factor;
    const v = { opts, started: 0, stopped: 0, kb: {},
      start() { v.started++; }, stop() { v.stopped++; },
      slower() { f = Math.max(0.5, Math.round((f - 0.1) * 100) / 100); return f; }, factor: () => f,
      finish(r) { opts.onDone(r); } };
    views.push(v); return v;
  };
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush() {} }, go: (h) => went.push(h),
    input: { source: () => 'ecran' }, songById: (x) => (x === 'ST' ? ST : x === 'LG' ? LG : null), playView, refresh: () => refreshed.push(1) };
  const refreshed = [];
  const root = document.createElement('div');
  document.body.appendChild(root);
  const cleanup = songPlay.render(root, ctx, id);
  const click = (x) => root.querySelector('#' + x).click();
  const last = () => views[views.length - 1];
  return { store, views, went, root, click, last, ctx, refreshed, end: () => { cleanup?.(); root.remove(); } };
}

/* un morceau de 16 mesures : 4 parties */
const LG = { id: 'LG', title: 'Long chant', by: 'Traditionnel', tempo: 80, level: 2,
  rh: Array.from({ length: 64 }, (_, i) => ['C4', 'D4', 'E4', 'F4', 'G4'][i % 5]).join(' ') };
/* résultat d'un essai sur la timeline donnée à la vue (toutes justes, ou une mesure ratée) */
function resOf(v, mode, accuracy, missBar) {
  const notes = v.opts.tl.notes.map((n) => {
    const miss = n.bar === missBar;
    return mode === 'rythme' ? { i: n.i, m: n.m, bar: n.bar, hit: !miss, wrong: miss ? [61] : [], delta: 0, grade: miss ? 'miss' : 'good', held: null }
      : { i: n.i, m: n.m, bar: n.bar, hit: true, wrong: miss ? [61] : [], firstTry: !miss };
  });
  return { mode, notes, extras: 0, accuracy };
}
const sub = (s) => s.root.querySelector('#sub').textContent;

test('parties : un morceau long commence par la partie 1, 4 mesures', () => {
  const s = setup('adulte', null, { id: 'LG' });
  ok(/Partie 1 sur 4 · lent, en attente/.test(sub(s)), sub(s));
  eq(s.last().opts.tl.bars, 4); eq(s.last().opts.mode, 'attente');
  eq(s.root.querySelectorAll('#dots i').length, 7, '4 parties + 3 étapes');
  ok(s.root.querySelector('#skip-parts'), 'passer les parties');
  s.click('go'); s.last().finish(resOf(s.last(), 'attente', 0.95));
  eq(s.store.song('LG').part, 1); eq(s.store.song('LG').stage, 0);
  s.click('next'); ok(/Partie 1 sur 4 · en rythme, 85 %/.test(sub(s)), sub(s)); s.end();
});
test('parties : enchaînement, puis le morceau entier (adulte : sans l’attente)', () => {
  const s = setup('adulte', null, { id: 'LG', prep: (st) => st.setSongProgress('LG', { part: 4 }) });
  ok(/Parties 1 à 2 · en rythme, 85 %/.test(sub(s)), sub(s)); eq(s.last().opts.tl.bars, 8);
  s.end();
  const t = setup('adulte', null, { id: 'LG', prep: (st) => st.setSongProgress('LG', { part: 9 }) });
  ok(/Partie 4 sur 4 · en rythme, 85 %/.test(sub(t)), sub(t));
  t.click('go'); t.last().finish(resOf(t.last(), 'rythme', 0.95));
  eq(t.store.song('LG').part, 10); eq(t.store.song('LG').stage, 1);
  t.click('next'); ok(/Étape 1 sur 3 · en rythme, 85 %/.test(sub(t)), sub(t)); eq(t.last().opts.tl.bars, 16);
  ok(!t.root.querySelector('#skip-parts'), 'plus de lien'); t.end();
});
test('parties : un morceau déjà commencé ne refait pas ses parties', () => {
  const s = setup('adulte', null, { id: 'LG', prep: (st) => st.setSongProgress('LG', { part: 99, stage: 2 }) });
  ok(/Étape 2 sur 3 · en rythme, une lumière par mesure/.test(sub(s)), sub(s)); s.end();
});
test('parties : « Passer les parties » va au morceau entier', () => {
  const s = setup('enfant', null, { id: 'LG' });
  ok(/Partie 1 sur 4/.test(sub(s)), 'enfant aussi');
  s.click('skip-parts');
  eq(s.store.song('LG').part, 4); eq(s.store.song('LG').stage, 0); eq(s.refreshed.length, 1); s.end();
});
test('parties : la mesure ratée garde son vrai numéro', () => {
  const s = setup('adulte', null, { id: 'LG', prep: (st) => st.setSongProgress('LG', { part: 2 }) });
  eq(s.last().opts.tl.barBase, 4);
  s.click('go'); s.last().finish(resOf(s.last(), 'attente', 0.6, 6));
  eq(s.store.current().weak[0].bar, 6); eq(s.store.current().weak[0].lesson, 'morceau:LG');
  ok(/mesure 6/i.test(s.root.querySelector('#drill')?.textContent || ''), 'Travailler la mesure 6'); s.end();
});

test('morceau : étape validée dans songs, pas dans lessons, essai noté', () => {
  const s = setup();
  eq(s.last().opts.mode, 'attente');
  ok(/Étape 1 sur 4/.test(s.root.querySelector('#sub').textContent), 'quatre étapes pour l’adulte');
  s.click('go'); s.last().finish(res('attente', 0.9));
  eq(s.store.song('ST').stage, 1); eq(s.store.current().lessons.ST, undefined, 'aucune leçon touchée');
  eq(s.store.song('ST').tries.length, 1); eq(s.store.song('ST').tries[0].acc, 0.9); eq(s.store.song('ST').tries[0].stage, 0);
  eq(typeof s.store.song('ST').tries[0].f, 'number', 'la vitesse de l’essai');
  s.end();
});
test('morceau : les lumières s’éteignent petit à petit', () => {
  const a = setup('adulte', { stage: 2 });
  eq(a.last().opts.lightsMode, 'first'); ok(a.last().opts.fall !== false, 'notes qui tombent');
  a.end();
  const b = setup('adulte', { stage: 3 });
  eq(b.last().opts.lightsMode, 'none'); ok(b.last().opts.fall !== false, 'les notes tombent encore'); eq(b.last().opts.names, true);
  ok(/Étape 4 sur 4 · en rythme, sans lumières/.test(b.root.querySelector('#sub').textContent), 'en-tête');
  b.end();
});
test('morceau : « partition seule » est un réglage, à toutes les étapes', () => {
  const a = setup('adulte', { stage: 0 }, { prep: (store) => store.setInput({ fall: false }) });
  eq(a.last().opts.fall, false); a.end();
});
test('morceau : la croix ramène à la page du morceau', () => {
  const s = setup(); s.click('close'); eq(s.went, ['#morceau-ST']); s.end();
});
test('morceau : inconnu = retour aux morceaux', () => {
  const s = setup('adulte', null, { id: 'zzz' }); eq(s.went, ['#morceaux']); s.end();
});
test('morceau : dernière étape réussie → record et résultat', async () => {
  const s = setup('adulte', { stage: 3 });
  s.click('go'); s.last().finish(res('rythme', 0.96));
  await wait(700);
  ok(s.went.includes('#resultat-ST'), 'résultat');
  eq(s.store.song('ST').stars, 3); eq(s.store.song('ST').best, 0.96);
  eq(JSON.parse(sessionStorage.getItem('octave2.last')), { id: 'ST', song: true, stars: 3, accuracy: 0.96 });
  eq(s.store.current().lessons.ST, undefined); s.end();
});
test('morceau : le retravail ne compte pas comme un essai', () => {
  const s = setup('adulte', { stage: 1 });
  s.click('go'); s.last().finish(res('rythme', 0.5, { 8: { grade: 'late' }, 9: { wrong: [65] } }));
  eq(s.store.song('ST').tries.length, 1); eq(s.store.current().weak[0].lesson, 'morceau:ST');
  s.click('drill'); s.click('go'); s.last().finish(res('attente', 1));
  eq(s.store.song('ST').tries.length, 1); s.end();
});
test('morceau enfant : deux étapes, puis le boss deux fois', () => {
  const s = setup('enfant');
  ok(/Étape 1 sur 2/.test(s.root.querySelector('#sub').textContent), 'deux étapes'); s.end();
});
test('morceau enfant : le boss vit pendant le duel (barre de vie de Kaze)', () => {
  const s = setup('enfant', { stage: 1 });
  s.click('go');
  const boss = s.root.querySelector('.play-head .boss');
  ok(boss, 'bandeau de Kaze en haut'); eq(boss.querySelector('.boss-life i').style.width, '100%');
  s.last().opts.onNote('hit'); s.last().opts.onNote('hit'); s.last().opts.onNote('wrong');
  eq(boss.querySelector('.boss-life i').style.width, (100 - 200 / 12).toFixed(2).replace(/\.?0+$/, '') + '%', 'deux crans, la fausse note ne compte pas');
  s.last().finish(res('rythme', 0.9));
  ok(/Touché/.test(s.root.querySelector('.tcard').textContent), 'manche gagnée');
  s.click('again');
  eq(s.root.querySelectorAll('.play-head .boss-wins i.on').length, 1, 'une manche cochée');
  eq(s.root.querySelector('.play-head .boss-life i').style.width, '100%', 'barre pleine pour la manche suivante');
  s.end();
});
test('morceau enfant : manche perdue = « Pas encore… »', () => {
  const s = setup('enfant', { stage: 1 });
  s.click('go'); s.last().finish(res('rythme', 0.5, { 3: { hit: false, grade: 'miss' } }));
  ok(/Pas encore/.test(s.root.querySelector('.tcard').textContent)); s.end();
});
test('morceau adulte : pas de boss', () => {
  const s = setup('adulte', { stage: 1 }); s.click('go');
  ok(!s.root.querySelector('.boss'), 'aucun bandeau'); s.end();
});
test('morceau enfant : défi bonus, une lumière par mesure, étoiles inchangées', () => {
  const s = setup('enfant', { stage: 2, passes: 2 }, { bonus: true });
  s.store.recordSong('ST', { stars: 2, best: 0.85 });
  eq(s.last().opts.lightsMode, 'first'); eq(s.last().opts.factor, 0.85);
  eq(s.root.querySelectorAll('#dots i').length, 1);
  s.click('go'); s.last().finish(res('rythme', 0.97));
  eq(s.store.current().coins, 5); eq(s.store.song('ST').stars, 2); eq(s.store.song('ST').stage, 2);
  eq(s.store.song('ST').tries.length, 0);
  ok(/Bravo, retour au morceau/.test(s.root.querySelector('#home').textContent), 'retour');
  s.click('home'); eq(s.went, ['#morceau-ST']); s.end();
});
test('résultat d’un morceau : adulte', () => {
  sessionStorage.setItem('octave2.last', JSON.stringify({ id: 'ST', song: true, stars: 2, accuracy: 0.88 }));
  const s = setup();
  const root = document.createElement('div');
  result.render(root, { ...s.ctx, lessonById: () => null }, 'ST');
  ok(/Morceau réussi/.test(root.querySelector('h1').textContent), 'titre');
  ok(root.querySelector('a.btn[href="#morceaux"]'), 'retour aux morceaux'); ok(root.querySelector('a[href="#apprendre-ST"]'), 'rejouer');
  ok(!root.querySelector('#bonus'), 'pas de bonus pour l’adulte'); s.end();
});
test('résultat d’un morceau : enfant, défi bonus', () => {
  sessionStorage.setItem('octave2.last', JSON.stringify({ id: 'ST', song: true, stars: 3, accuracy: 0.97 }));
  const s = setup('enfant');
  const root = document.createElement('div'), went = [];
  result.render(root, { ...s.ctx, lessonById: () => null, go: (h) => went.push(h) }, 'ST');
  ok(/Parfait/.test(root.querySelector('h1').textContent), 'titre'); ok(root.querySelector('.party'), 'la fête');
  ok(/lumières éteintes/.test(root.querySelector('#bonus').textContent), 'défi bonus');
  root.querySelector('#bonus').click(); eq(sessionStorage.getItem('octave2.bonus'), '1'); eq(went, ['#apprendre-ST']);
  sessionStorage.removeItem('octave2.bonus'); s.end();
});
test('résultat : un résultat de leçon ne s’affiche pas comme un morceau', () => {
  sessionStorage.setItem('octave2.last', JSON.stringify({ id: 'ST', stars: 2, accuracy: 0.88 }));
  const s = setup();
  const root = document.createElement('div'), went = [];
  result.render(root, { ...s.ctx, lessonById: () => null, go: (h) => went.push(h) }, 'ST');
  eq(went, ['#accueil']); s.end();
});
