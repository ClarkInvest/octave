import { test, eq, ok, fakeStorage } from './harness.js';
import * as play from '../screens/play.js';
import * as result from '../screens/result.js';
import { createStore } from '../store.js';
import { buildTimeline } from '../play/timeline.js';
import { STAGES } from '../lessons/stages.js';

const LT = {
  id: 'LT', n: 9, title: 'Test', notion: 'test',
  song: { title: 'Petit air', by: 'Création Octave', rh: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 D4 E4 F4', tempo: 80 },
  adulte: { stages: ['attente', 'r85', 'r100'], parts: [] }, enfant: { stages: ['attente', 'r85'], passes: 2, parts: [] }
};
const TL = buildTimeline(LT.song);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* un résultat de juge : parfait, puis abîmé note par note */
function res(mode, accuracy, patch = {}) {
  const notes = TL.notes.map((n) => mode === 'rythme'
    ? { i: n.i, m: n.m, bar: n.bar, hit: true, wrong: [], delta: 0, grade: 'good', held: null }
    : { i: n.i, m: n.m, bar: n.bar, hit: true, wrong: [], firstTry: true });
  Object.entries(patch).forEach(([i, p]) => Object.assign(notes[i], p));
  return { mode, notes, extras: 0, accuracy };
}

function setup(kind = 'adulte', progress = null) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  if (progress) store.setProgress('LT', progress);
  const views = [], went = [];
  let hushed = 0;
  const playView = (el, opts) => {
    let f = opts.factor;
    const v = { opts, started: 0, stopped: 0, resumed: 0, run: false, pz: false, kb: { setLit() {} },
      start() { v.started++; v.run = true; }, stop() { v.stopped++; v.run = false; },
      running: () => v.run, paused: () => v.pz,
      pause() { if (!v.run) return false; v.run = false; v.pz = true; return true; },
      resume() { v.resumed++; v.pz = false; v.run = true; },
      slower() { f = Math.max(0.5, Math.round((f - 0.1) * 100) / 100); return f; }, factor: () => f,
      finish(r) { v.run = false; opts.onDone(r); }, abort() { v.run = false; v.pz = true; opts.onPause('hidden'); } };
    views.push(v); return v;
  };
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush: () => hushed++ }, go: (h) => went.push(h),
    input: { source: () => 'ecran' }, lessonById: (id) => (id === 'LT' ? LT : null), nextLesson: () => null, playView };
  const root = document.createElement('div');
  document.body.appendChild(root);
  const cleanup = play.render(root, ctx, 'LT');
  const click = (id) => root.querySelector('#' + id).click();
  const last = () => views[views.length - 1];
  return { store, views, went, root, cleanup, click, last, ctx, hushed: () => hushed, end: () => { cleanup(); root.remove(); } };
}

test('jeu : décision après un essai', () => {
  eq(play.afterTry({ stage: STAGES.r100, index: 2, count: 3, kind: 'adulte' }, 0.9, 1).done, true);
  eq(play.afterTry({ stage: STAGES.r100, index: 2, count: 3, kind: 'adulte' }, 0.9, 0.9).validated, false);
  eq(play.afterTry({ stage: STAGES.r85, index: 1, count: 2, kind: 'enfant', passes: 0 }, 0.9, 0.85),
    { stars: 2, validated: true, slowed: false, passes: 1, coins: 5, done: false, again: true });
});
test('jeu : avec des aides en plus, l’essai ne valide pas l’étape', () => {
  const r = play.afterTry({ stage: STAGES.r100, index: 2, count: 3, kind: 'adulte', helped: true }, 1, 1);
  eq([r.validated, r.done, r.helped], [false, false, true]);
});
test('jeu : adulte, étape validée → étape suivante', () => {
  const s = setup();
  ok(s.root.querySelector('#listen'), 'écouter d’abord, en attente'); eq(s.last().opts.mode, 'attente');
  eq(s.last().opts.span.notes.length, TL.notes.length, 'clavier cadré sur le morceau entier');
  s.click('go'); eq(s.last().started, 1); ok(s.root.querySelector('#slower'), 'plus lent pendant l’essai');
  s.last().finish(res('attente', 0.9));
  eq(s.store.lesson('LT').stage, 1); ok(s.root.querySelector('.tcard .remark'), 'remarque du professeur');
  s.click('next'); eq(s.last().opts.mode, 'rythme'); eq(s.last().opts.factor, 0.85);
  ok(/Étape 2 sur 3/.test(s.root.querySelector('#sub').textContent), 'en-tête'); s.end();
});
test('jeu : ralenti ne valide pas', () => {
  const s = setup('adulte', { stage: 2 });
  eq(s.last().opts.factor, 1); s.click('go'); s.click('slower');
  s.last().finish(res('rythme', 1));
  eq(s.store.lesson('LT').stage, 2); ok(/Réussi à 90 % du tempo/.test(s.root.textContent), 'message ralenti');
  ok(s.root.querySelector('#again'), 'rejouer'); s.end();
});
test('jeu : échec → remarque et mesure à travailler', () => {
  const s = setup('adulte', { stage: 1 });
  s.click('go');
  s.last().finish(res('rythme', 0.5, { 8: { grade: 'late' }, 9: { wrong: [65] } }));
  ok(/Travailler la mesure 3/.test(s.root.querySelector('#drill').textContent), 'mesure 3');
  eq(s.store.current().weak[0].bar, 3); eq(s.store.lesson('LT').stage, 1);
  s.click('drill'); eq(s.last().opts.tl.notes.length, 4); eq(s.last().opts.factor, 0.7);
  ok(/Mesure 3/.test(s.root.querySelector('#sub').textContent), 'en-tête du retravail'); s.end();
});
test('jeu : enfant, boss deux fois', async () => {
  const s = setup('enfant', { stage: 1 });
  ok(!s.root.querySelector('#listen.btn'), 'pas d’écoute imposée');
  s.click('go'); s.last().finish(res('rythme', 0.9));
  eq(s.store.lesson('LT').passes, 1); ok(/Touché ! Encore une manche/.test(s.root.textContent), 'encore');
  ok(s.root.querySelector('.tcard .kaze.m-defi'), 'Kaze relance le duel');
  /* Kaze à côté du bilan, pas en dessous : sinon la carte déborde sur le clavier du téléphone */
  ok(s.root.querySelector('.tcard.duel > .kaze + .t-body .t-acc'), 'Kaze à gauche, bilan à droite');
  s.click('again'); eq(s.last().started, 1); s.last().finish(res('rythme', 0.95));
  await wait(700);
  ok(s.went.includes('#resultat-LT'), 'résultat'); eq(s.store.current().coins, 10); eq(s.store.lesson('LT').stars, 3); s.end();
});
test('jeu enfant : Kaze te défie avant le boss', () => {
  const s = setup('enfant', { stage: 1 });
  ok(s.root.querySelector('.tcard.duel .kaze.m-defi'), 'carte de duel');
  ok(/Kaze te défie : joue le morceau deux fois sans faute !/.test(s.root.textContent), 'texte');
  s.click('go');
  ok(!s.root.querySelector('.duel'), 'plus de carte pendant l’essai');
  /* seul reste le portrait fixe de Kaze, dans le bandeau du haut (loin du clavier) */
  eq([...s.root.querySelectorAll('.char')].every((c) => c.closest('.play-head .boss')), true, 'aucun personnage ailleurs'); s.end();
});
test('jeu enfant : pas de duel à la première étape', () => {
  const s = setup('enfant');
  ok(!s.root.querySelector('.duel'), 'pas de duel'); s.end();
});
test('jeu adulte : pas de personnage', () => {
  const s = setup('adulte', { stage: 2 });
  ok(!s.root.querySelector('.char'), 'aucun personnage'); s.click('go'); s.last().finish(res('rythme', 0.5));
  ok(!s.root.querySelector('.char'), 'aucun personnage après l’essai'); s.end();
});
test('jeu : quitter éteint tout', () => {
  const s = setup(); s.click('go'); s.cleanup();
  ok(s.last().stopped >= 1, 'vue arrêtée'); ok(s.hushed() >= 1, 'voix coupée'); s.root.remove();
});
const sheet = () => document.querySelector('.sheet.pause');
const tapSheet = (sel) => sheet().querySelector(sel).click();

test('jeu : appli en arrière-plan → la pause s’ouvre, on reprend', () => {
  const s = setup(); s.click('go'); s.last().abort();
  ok(sheet(), 'feuille de pause'); tapSheet('#p-resume'); eq(s.last().resumed, 1); eq(s.last().started, 1); s.end();
});
test('jeu : pause pendant l’essai, puis reprendre', () => {
  const s = setup('adulte', { stage: 1 }); s.click('go');
  ok(/Pause/.test(s.root.querySelector('#pause').getAttribute('aria-label')), 'bouton pause pendant l’essai');
  s.click('pause'); ok(s.last().paused(), 'essai figé'); ok(/Pause/.test(sheet().querySelector('h3').textContent));
  tapSheet('#p-resume'); eq(s.last().resumed, 1); ok(!sheet(), 'feuille fermée'); s.end();
});
test('jeu : pause, plus vite, recommencer avec ces réglages', () => {
  const s = setup('adulte', { stage: 1 }); s.click('go'); s.click('pause');
  tapSheet('#p-faster'); tapSheet('#p-restart');
  eq(s.last().opts.factor, 0.9, 'nouvelle vitesse'); eq(s.last().started, 1, 'l’essai repart'); s.end();
});
test('jeu : pause, quitter', () => {
  const s = setup(); s.click('go'); s.click('pause'); tapSheet('#p-quit');
  eq(s.went, ['#accueil']); s.end();
});
test('jeu : à 100 %, les noms restent ; les enlever ne bloque rien', () => {
  const s = setup('adulte', { stage: 2 }); /* r100 : les noms restent (2.13.1) */
  s.click('go'); eq(s.last().opts.names, true, 'les noms affichés');
  s.click('pause'); tapSheet('[data-names="0"]');
  ok(!sheet().querySelector('.p-helped'), 'moins d’aides : pas d’avertissement'); tapSheet('#p-restart');
  eq(s.last().opts.names, false, 'sans les noms, au choix');
  s.end();
});
test('jeu : entre deux essais, le même bouton ouvre les réglages', () => {
  const s = setup('adulte', { stage: 1 });
  ok(/Réglages/.test(s.root.querySelector('#pause').getAttribute('aria-label')), 'réglages hors essai');
  s.click('pause'); tapSheet('[data-lights="none"]'); tapSheet('#p-close');
  eq(s.last().opts.lightsMode, 'none'); ok(s.root.querySelector('#go'), 'prêt à jouer'); s.end();
});
test('jeu : les aides choisies repartent à celles de l’étape suivante', () => {
  const s = setup('adulte', { stage: 0 });
  s.click('pause'); tapSheet('[data-lights="none"]'); tapSheet('#p-close');
  s.click('go'); s.last().finish(res('attente', 0.9)); s.click('next');
  eq(s.last().opts.lightsMode, 'all'); s.end();
});
test('jeu : métronome coupé, notes qui tombent retirées : réglages gardés', () => {
  const s = setup(); s.click('pause'); tapSheet('[data-pref="metro"]'); tapSheet('[data-pref="fall"]'); tapSheet('#p-close');
  eq([s.store.data.input.metro, s.store.data.input.fall], [false, false]);
  eq(s.last().opts.fall, false); eq(s.last().opts.metroOn(), false); s.end();
});
test('résultat : précision, leçon suivante, défi bonus enfant', () => {
  sessionStorage.setItem('octave2.last', JSON.stringify({ id: 'LT', stars: 2, accuracy: 0.87 }));
  const s = setup('enfant');
  const root = document.createElement('div');
  const went = [];
  const ctx = { ...s.ctx, go: (h) => went.push(h), nextLesson: () => ({ id: 'L3', title: 'Fa et Sol' }) };
  result.render(root, ctx, 'LT');
  ok(/Précision 87 %/.test(root.textContent), 'précision'); ok(root.querySelector('a[href="#lecon-L3"]'), 'leçon suivante');
  root.querySelector('#bonus').click(); eq(sessionStorage.getItem('octave2.bonus'), '1'); eq(went, ['#jeu-LT']);
  sessionStorage.removeItem('octave2.bonus'); s.end();
});
test('résultat enfant : la fête', () => {
  sessionStorage.setItem('octave2.last', JSON.stringify({ id: 'LT', stars: 3, accuracy: 0.97 }));
  const s = setup('enfant');
  const root = document.createElement('div');
  result.render(root, { ...s.ctx, go() {} }, 'LT');
  ok(root.querySelectorAll('.party .confetti').length >= 10, 'confettis');
  ok(root.querySelector('.party .boule.m-contente'), 'Boule'); ok(root.querySelector('.party .kaze.m-salut'), 'Kaze');
  ok(/Kaze s’incline\./.test(root.textContent), 'texte'); s.end();
});
test('résultat adulte : sobre', () => {
  sessionStorage.setItem('octave2.last', JSON.stringify({ id: 'LT', stars: 2, accuracy: 0.85 }));
  const s = setup('adulte');
  const root = document.createElement('div');
  result.render(root, { ...s.ctx, go() {} }, 'LT');
  ok(!root.querySelector('.char') && !root.querySelector('.party'), 'pas de fête'); s.end();
});
test('résultat enfant : en partant, la révélation ouverte est fermée', async () => {
  sessionStorage.setItem('octave2.last', JSON.stringify({ id: 'LT', stars: 2, accuracy: 0.87 }));
  const s = setup('enfant'); s.store.grant('hurlo');
  const root = document.createElement('div');
  const ctx = { ...s.ctx, go() {} }; delete ctx.reveal;
  const cleanup = result.render(root, ctx, 'LT');
  await new Promise((r) => setTimeout(r, 5));
  eq(document.body.querySelectorAll('.reveal').length, 1, 'la vraie révélation est ouverte');
  cleanup();
  eq(document.body.querySelectorAll('.reveal').length, 0, 'fermée au départ'); s.end();
});
test('résultat enfant : l’avatar fête entre Boule et Kaze', () => {
  sessionStorage.setItem('octave2.last', JSON.stringify({ id: 'LT', stars: 3, accuracy: 0.97 }));
  const s = setup('enfant');
  const root = document.createElement('div');
  result.render(root, { ...s.ctx, go() {} }, 'LT');
  const cast = [...root.querySelector('.party-cast').children];
  eq(cast.length, 3); eq(cast[1].getAttribute('aria-label'), 'Ton avatar'); ok(cast[1].classList.contains('m-salut'), 'salut');
  ok(cast[0].classList.contains('boule') && cast[2].classList.contains('kaze'), 'ordre'); s.end();
});

/* 2.23 : le morceau t’attend */
const missed45 = { 4: { hit: false, grade: 'miss' }, 5: { hit: false, grade: 'miss' } };
test('jeu : le morceau attend seulement en rythme sous 100 %', () => {
  const a = setup('adulte', { stage: 1 }); eq(a.last().opts.waitOn(), true, 'r85'); a.end();
  const b = setup('adulte', { stage: 2 }); eq(b.last().opts.waitOn(), false, 'r100'); b.end();
  const c = setup(); eq(c.last().opts.waitOn(), false, 'attente'); c.end();
});
test('jeu : pas d’attente pendant un retravail', () => {
  const s = setup('adulte', { stage: 1 });
  s.click('go'); s.last().finish(res('rythme', 0.5, missed45));
  s.click('drill'); eq(s.last().opts.waitOn(), false); s.end();
});
test('jeu : réglage coupé, l’adulte n’est plus attendu, l’enfant toujours', () => {
  const a = setup('adulte', { stage: 1 }); a.store.setInput({ wait: false }); eq(a.last().opts.waitOn(), false); a.end();
  const k = setup('enfant', { stage: 1 }); k.store.setInput({ wait: false }); eq(k.last().opts.waitOn(), true); k.end();
});
test('jeu : le bandeau « Je t’attends »', () => {
  const s = setup('adulte', { stage: 1 }); s.click('go');
  s.last().opts.onStall({ names: ['Mi'], notes: [], bar: 1 });
  const b = s.root.querySelector('.tcard.stall');
  ok(b && /Je t’attends : joue Mi/.test(b.textContent), 'bandeau');
  s.last().opts.onStallEnd(); ok(!s.root.querySelector('.tcard.stall'), 'retiré');
  s.last().opts.onStall({ names: ['Mi', 'Sol'], notes: [], bar: 1 });
  ok(/joue Mi \+ Sol/.test(s.root.querySelector('.tcard.stall').textContent), 'accord');
  s.click('pause'); document.querySelector('#p-restart').click();
  ok(!s.root.querySelector('.tcard.stall'), 'un nouvel essai ne garde pas le bandeau'); s.end();
});
test('jeu : bilan après des gels', () => {
  const s = setup('adulte', { stage: 1 }); s.click('go');
  s.last().finish({ ...res('rythme', 0.7), stalls: [{ bar: 2 }, { bar: 2 }] });
  ok(/Je t’ai attendu 2 fois/.test(s.root.textContent), 'nombre de gels');
  ok(/Travailler la mesure 2/.test(s.root.querySelector('#drill').textContent), 'retravail');
  ok(s.store.current().weak.some((w) => w.lesson === 'LT' && w.bar === 2), 'mesure faible');
  ok(!s.root.querySelector('#loop'), 'pas de boucle pour une leçon'); s.end();
  const t = setup('adulte', { stage: 1 }); t.click('go');
  t.last().finish({ ...res('rythme', 0.7), stalls: [{ bar: 3 }] });
  ok(/Je t’ai attendu une fois/.test(t.root.textContent), 'une fois'); t.end();
});
test('jeu : le réglage d’attente agit sans recommencer', () => {
  const s = setup('adulte', { stage: 1 }); s.click('go');
  s.click('pause'); document.querySelector('[data-pref="wait"]').click();
  eq(s.store.data.input.wait, false); ok(document.querySelector('#p-resume'), 'Reprendre reste');
  document.querySelector('#p-resume').click(); eq(s.last().resumed, 1); s.end();
  const t = setup('adulte', { stage: 1 }); const n = t.views.length;
  t.click('pause'); document.querySelector('[data-pref="wait"]').click(); document.querySelector('#p-close').click();
  eq(t.views.length, n, 'entre deux essais, pas de remontage'); t.end();
});
