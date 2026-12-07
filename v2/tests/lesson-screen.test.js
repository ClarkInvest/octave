import { test, eq, ok, fakeStorage } from './harness.js';
import * as lesson from '../screens/lesson.js';
import { createStore } from '../store.js';

const E = window.Engine;
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

/* une leçon de test : note, quiz, tenir (adulte) ; deux défis (enfant) */
const LT = {
  id: 'LT', n: 9, title: 'Test', notion: 'test',
  song: { title: 'Petit air', by: 'Création Octave', rh: 'C4 D4 E4', tempo: 80 },
  adulte: { minutes: 5, stages: ['attente'], parts: [
    { kind: 'decouvrir', steps: [{ text: 'Joue un Do', expect: [60], light: [60] }] },
    { kind: 'theorie', label: 'Théorie', steps: [{ type: 'quiz', question: 'Combien de temps dure une blanche ?', choices: ['Un temps', 'Deux temps'], answer: 1, explain: 'Une blanche dure deux temps.' }] },
    { kind: 'technique', label: 'Technique', steps: [{ type: 'hold', text: 'Tiens le Do', expect: [60], light: [60], ms: 1000 }] }
  ] },
  enfant: { minutes: 5, mission: 'Test', stages: ['attente', 'r85'], passes: 2, parts: [
    { kind: 'defi', label: 'Chasse aux Do', steps: [{ text: 'Trouve deux Do', expect: [48, 60, 72], light: [48, 60, 72], distinct: 2 }] },
    { kind: 'defi', label: 'Copie-moi', steps: [{ text: 'Joue Ré', expect: [62], light: [62] }] }
  ] }
};

function setup(kind = 'adulte', part = null, extra = {}) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  if (part !== null) store.setProgress('LT', { part });
  const went = [];
  let hushed = 0, t = 0;
  const ctx = {
    store, went, skipDemo: true,
    voice: { say() {}, hush: () => hushed++, enabled: () => true, setEnabled() {} },
    kid: () => kind === 'enfant', say() {}, go: (h) => went.push(h),
    lessonById: (id) => (id === 'LT' ? LT : null), now: () => t, hushed: () => hushed, cheerMs: 0, ...extra
  };
  const root = document.createElement('div');
  root.style.cssText = 'position:absolute;left:-9999px;width:412px;height:915px';
  document.body.appendChild(root);
  E.sound.enabled = false;
  const cleanup = lesson.render(root, ctx, 'LT');
  return { ctx, root, cleanup, store, clock: (ms) => { t = ms; }, end: () => { cleanup?.(); root.remove(); } };
}
const tap = (m) => { E.screen.down(m); E.screen.up(m); };

test('leçon adulte : en-tête Découvrir · Essayer · Jouer', () => {
  const s = setup();
  eq([...s.root.querySelectorAll('[data-part]')].map((x) => x.textContent), ['Découvrir', 'Essayer', 'Jouer']);
  ok(s.root.querySelector('[data-part="0"].now'), 'Découvrir en cours');
  s.end();
});

test('leçon : note, quiz, hold enchaînés puis #jeu', () => {
  const s = setup();
  tap(60);
  ok(s.root.querySelector('[data-part="1"].now'), 'Essayer en cours');
  s.root.querySelector('.choice[data-i="0"]').click();
  ok(s.root.querySelector('.choice.wrong'), 'mauvaise réponse colorée');
  s.root.querySelector('.choice[data-i="1"]').click();
  ok(/deux temps/.test(s.root.querySelector('.explain').textContent), 'explication');
  s.root.querySelector('#cont').click();
  ok(s.root.querySelector('.hold'), 'jauge');
  s.clock(0); E.screen.down(60); s.clock(400); E.screen.up(60);
  eq(s.ctx.went.length, 0);
  s.clock(1000); E.screen.down(60); s.clock(2100); E.screen.up(60);
  eq(s.ctx.went, ['#jeu-LT']); eq(s.store.lesson('LT').part, 3);
  s.end();
});

test('leçon : la partie est mémorisée et reprise', () => {
  const s = setup();
  tap(60); eq(s.store.lesson('LT').part, 1); s.cleanup();
  const r = document.createElement('div'); document.body.appendChild(r);
  const c2 = lesson.render(r, s.ctx, 'LT');
  ok(r.querySelector('.choice'), 'reprise au quiz');
  c2(); r.remove(); s.root.remove();
});

test('leçon enfant : pastilles des défis + Boss, pas de son d’erreur', () => {
  const s = setup('enfant');
  eq([...s.root.querySelectorAll('.defis span')].map((x) => x.textContent), ['Chasse aux Do', 'Copie-moi', 'Boss']);
  const saved = E.sound.blip; let bad = 0;
  E.sound.blip = (good) => { if (good === false) bad++; };
  tap(65);
  E.sound.blip = saved;
  eq(bad, 0);
  s.end();
});

test('leçon enfant : pièce par défi', async () => {
  const s = setup('enfant');
  tap(48); tap(60);
  eq(s.store.current().coins, 1);
  await tick(10);
  ok(s.root.querySelector('.defis span.now')?.textContent === 'Copie-moi', 'défi suivant');
  tap(62);
  eq(s.store.current().coins, 2); eq(s.ctx.went, ['#jeu-LT']);
  s.end();
});

test('leçon enfant : intermède entre deux défis', async () => {
  const s = setup('enfant');
  tap(48); tap(60);
  ok(s.root.querySelector('#stage .cheer .boule.m-contente'), 'Boule contente');
  ok(/Défi réussi !/.test(s.root.querySelector('#stage').textContent), 'texte');
  tap(62); eq(s.ctx.went.length, 0, 'pas de touche pendant l’intermède');
  await tick(10);
  ok(!s.root.querySelector('.cheer'), 'intermède fini');
  eq(s.root.querySelector('.defis span.now')?.textContent, 'Copie-moi');
  s.end();
});

test('leçon enfant : quitter pendant l’intermède', async () => {
  const s = setup('enfant', null, { cheerMs: 50 });
  tap(48); tap(60);
  s.cleanup();
  await tick(80);
  ok(!/Joue Ré/.test(s.root.querySelector('#stage').textContent), 'pas de défi suivant après la sortie');
  s.root.remove();
});

test('leçon enfant : Boule « oups » si l’exercice est à refaire', async () => {
  const LQ = { ...LT, id: 'LQ', enfant: { minutes: 5, mission: 'Test', stages: ['attente'], passes: 1, parts: [
    { kind: 'defi', label: 'Joue', steps: [{ type: 'play', rh: 'C4 D4', mode: 'attente', tempo: 70 }] }
  ] } };
  let view = null;
  const s = setup('enfant', null, { lessonById: () => LQ, playView: (el, opts) => (view = { opts, start() {}, stop() {} }) });
  await tick(10);
  view.opts.onDone({ accuracy: 0.5 });
  ok(s.root.querySelector('.retry .boule.m-oups'), 'Boule oups');
  s.end();
});

/* un exercice joué en rythme, avec une vue factice qu'on peut mettre en pause */
const LP = { ...LT, id: 'LP', adulte: { minutes: 5, stages: ['attente'], parts: [
  { kind: 'technique', label: 'Technique', steps: [{ type: 'play', rh: 'C4 D4 E4 F4', mode: 'rythme', tempo: 70 }] }
] } };
function fakeView(list) {
  return (el, opts) => {
    const v = { opts, started: 0, resumed: 0, run: false, pz: false,
      start() { v.started++; v.run = true; }, stop() { v.run = false; }, running: () => v.run, paused: () => v.pz,
      pause() { if (!v.run) return false; v.run = false; v.pz = true; return true; }, resume() { v.resumed++; v.pz = false; v.run = true; } };
    list.push(v); return v;
  };
}
const pauseSheet = () => document.querySelector('.sheet.pause');

test('leçon : un exercice à trois temps, avec levée, arrive tel quel à la vue', async () => {
  const views = [];
  const L3T = { ...LP, adulte: { minutes: 5, stages: ['attente'], parts: [
    { kind: 'rythme', label: 'Rythme', steps: [{ type: 'play', rh: 'G4 C4:3', bar: 3, pickup: 1, mode: 'rythme', tempo: 70 }] }] } };
  const s = setup('adulte', null, { lessonById: () => L3T, playView: fakeView(views) });
  await tick(10);
  eq([views[0].opts.tl.bar, views[0].opts.tl.pickup, views[0].opts.tl.bars], [3, 1, 1]);
  s.end();
});

test('leçon : pause pendant un exercice joué, reprendre ou recommencer', async () => {
  const views = [];
  const s = setup('adulte', null, { lessonById: () => LP, playView: fakeView(views) });
  await tick(10);
  s.root.querySelector('#retry').click(); eq(views[0].started, 1);
  s.root.querySelector('#pause').click(); ok(views[0].paused(), 'exercice figé');
  ok(pauseSheet().querySelector('#p-resume') && !pauseSheet().querySelector('#p-speed'), 'reprendre, sans réglages de vitesse');
  pauseSheet().querySelector('#p-resume').click(); eq(views[0].resumed, 1);
  s.root.querySelector('#pause').click(); pauseSheet().querySelector('#p-restart').click(); eq(views[0].started, 2, 'l’exercice repart');
  s.end();
});
test('leçon : appli en arrière-plan pendant un exercice = pause', async () => {
  const views = [];
  const s = setup('adulte', null, { lessonById: () => LP, playView: fakeView(views) });
  await tick(10);
  s.root.querySelector('#retry').click(); views[0].pause(); views[0].opts.onPause('hidden');
  ok(pauseSheet()?.querySelector('#p-resume'), 'la pause s’ouvre'); s.end();
});
test('leçon : hors exercice, les réglages ; quitter ramène à l’accueil', () => {
  const s = setup();
  s.root.querySelector('#pause').click();
  ok(/Réglages/.test(pauseSheet().querySelector('h3').textContent), 'réglages');
  pauseSheet().querySelector('[data-pref="fall"]').click(); eq(s.store.data.input.fall, false);
  pauseSheet().querySelector('#p-quit').click(); eq(s.ctx.went, ['#accueil']); s.end();
});
test('leçon : l’exercice joué suit les réglages gardés', async () => {
  const views = [];
  const s = setup('adulte', null, { lessonById: () => LP, playView: fakeView(views) });
  s.store.setInput({ fall: false, metro: false });
  s.cleanup(); s.root.innerHTML = '';
  const c = lesson.render(s.root, s.ctx, 'LP'); await tick(10);
  eq(views.at(-1).opts.fall, false); eq(views.at(-1).opts.metroOn(), false); c(); s.root.remove();
});

test('leçon adulte : pas de personnage', () => {
  const s = setup();
  tap(60);
  ok(!s.root.querySelector('.char'), 'aucun personnage');
  s.end();
});

test('leçon : parties finies → directement au jeu', () => {
  const s = setup('adulte', 3);
  eq(s.ctx.went[0], '#jeu-LT');
  s.end();
});

test('leçon : la note qui finit un pas ne compte pas dans l’exercice suivant', async () => {
  const LP = { ...LT, id: 'LP', adulte: { minutes: 5, stages: ['attente'], parts: [
    { kind: 'decouvrir', steps: [{ text: 'Joue un Do', expect: [60], light: [60] }] },
    { kind: 'technique', label: 'Technique', steps: [{ type: 'play', rh: 'C4 D4', mode: 'attente', tempo: 70 }] }
  ] } };
  const store = createStore(fakeStorage()); store.addProfile('Axel', 'adulte');
  const went = [];
  const ctx = { store, voice: { hush() {}, enabled: () => true, setEnabled() {} }, kid: () => false, say() {}, go: (h) => went.push(h),
    lessonById: () => LP, input: { source: () => 'ecran' } };
  const root = document.createElement('div'); root.style.cssText = 'position:absolute;left:-9999px;width:412px;height:915px';
  document.body.appendChild(root);
  const cleanup = lesson.render(root, ctx, 'LP');
  tap(60); await tick(20);
  tap(60); tap(62); await tick(20);
  eq(went, ['#jeu-LP']);
  cleanup?.(); root.remove();
});

test('leçon : quitter éteint tout', async () => {
  const s = setup();
  const saved = E.midi.allOff; let off = 0;
  E.midi.allOff = () => { off++; };
  s.cleanup();
  E.midi.allOff = saved;
  ok(off >= 1, 'allOff appelé'); ok(s.ctx.hushed() >= 1, 'voix coupée');
  tap(60); await tick();
  eq(s.ctx.went.length, 0); eq(s.store.lesson('LT').part, 0);
  s.root.remove();
});
