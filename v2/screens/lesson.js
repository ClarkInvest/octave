/* Écran de leçon, en plein écran. Adulte : Découvrir, Essayer, puis Jouer (l'écran de jeu).
   Enfant : des défis, puis le boss (l'écran de jeu). La partie en cours est mémorisée : on reprend là où on s'est arrêté. */
import { h, esc, ICON, confirmSheet } from '../ui/dom.js';
import { createRunner } from '../lessons/runner.js';
import { lessonById as findLesson } from '../lessons/index.js';
import { renderKeyboard, fitRange, lessonMidis } from '../ui/keyboard.js';
import { createLights } from '../ui/lights.js';
import { lessonFrame, markParts, renderNote, renderHold, renderQuiz, renderPlay, askContinue, retryBanner, playDemo } from '../ui/step-views.js';
import { defiBar, streakBadge, coinPop } from '../ui/kid.js';
import { boule } from '../ui/characters.js';
import { openPause } from '../ui/pause.js';

/* 2.20 : le clavier de la leçon est cadré sur toutes ses notes */
const range = (ms) => fitRange(ms) || (window.innerWidth >= 700 ? [36, 84] : [48, 72]);

export function render(root, ctx, id) {
  const E = window.Engine;
  const L = (ctx.lessonById || findLesson)(id);
  if (!L) { ctx.go('#accueil'); return null; }
  const kid = ctx.kid(), parts = L[kid ? 'enfant' : 'adulte'].parts;
  const start = ctx.store.lesson(id).part || 0;
  if (start >= parts.length) { ctx.go('#jeu-' + id); return null; }
  const runner = createRunner(parts, { startPart: start });
  const now = ctx.now || (() => performance.now());
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let alive = true, touched = false, busy = false, streak = 0, view = null, gauge = null, pos = '';

  h(root, lessonFrame({ kid, voiceOn: ctx.voice.enabled(), icons: ICON }));
  const stage = root.querySelector('#stage'), kw = root.querySelector('#kw'), bar = root.querySelector('.lbar');
  const midis = lessonMidis(parts), span = { notes: midis.map((m) => ({ m })) };
  const [from, to] = range(midis);
  const kb = renderKeyboard(kw, { from, to, onDown: (m) => E.screen.down(m), onUp: (m) => E.screen.up(m) });
  if (kid) kb.el.classList.add('kid');
  const lights = createLights({ midi: E.midi, kb, enabled: () => ctx.store.data.input.lights !== false });
  const keyOf = (s) => s.part + ':' + s.partStep;
  const input = () => ctx.store.data.input;
  const pauseBtn = root.querySelector('#pause');
  /* le même bouton : « Pause » pendant un exercice joué, « Réglages » sinon */
  const mark = (on) => { pauseBtn.setAttribute('aria-label', on ? 'Pause' : 'Réglages'); pauseBtn.innerHTML = on ? ICON.pause : ICON.tune; };
  const startView = () => { view?.start(); mark(true); };

  const drawHead = (s) => (kid ? (root.querySelector('#ph').innerHTML = defiBar(runner.parts(), s.part)) : markParts(root, s.kind));

  function stopView() { view?.stop(); gauge?.stop(); view = gauge = null; mark(false); }

  function drawStep(entering) {
    const s = runner.state(), st = s.step, type = st.type || 'note';
    drawHead(s); stopView();
    kw.style.display = type === 'play' ? 'none' : '';
    stage.classList.toggle('has-play', type === 'play');
    E.expect = type === 'note' || type === 'hold' ? (n) => st.expect.includes(n) : null;
    const intro = !kid && s.label ? '<p class="part-name">' + esc(s.label) + ' <span>' + (s.partStep + 1) + '/' + s.partTotal + '</span></p>' : '';
    kb.setFingers(st.fingers || {});
    if (type === 'quiz') { lights.show([]); return renderQuiz(stage, st, onAnswer, { intro }); }
    /* monté juste après : sinon la touche qui vient de finir le pas compterait aussi dans l'exercice */
    if (type === 'play') return later(() => mountPlay(st, intro), 0);
    if (type === 'hold') gauge = renderHold(stage, st, { intro, now });
    else renderNote(stage, st, s, { intro });
    lights.show(st.distinct ? st.light.filter((n) => !s.hit.includes(n)) : (st.light || st.expect));
    if (entering && st.demo && !ctx.skipDemo) demo(st);
  }

  function enterStep() {
    const st = runner.state().step;
    ctx.say([st.say, st.question || st.text].filter(Boolean).join(' '));
    pos = keyOf(runner.state());
    drawStep(true);
  }

  /* l'appli joue le modèle, puis attend l'élève */
  function demo(st) {
    busy = true;
    later(() => { busy = false; lights.show(st.light || st.expect); }, playDemo(st.demo, { sound: E.sound, lights, later }));
  }

  function mountPlay(st, intro) {
    lights.clear();
    view = renderPlay(stage, st, { intro, kid, span, mount: ctx.playView, src: () => ctx.input?.source?.() || 'ecran', latency: (x) => ctx.store.latency?.(x) || 0,
      lightsOn: () => input().lights !== false, fall: input().fall !== false, metroOn: () => input().metro !== false,
      onNote: (v) => { if (v === 'hit') { touched = true; cheer(); } else if (v === 'wrong') streak = 0; },
      onDone: (res) => { mark(false); return runner.complete(res) === 'ok' ? progressed() : retry(res); },
      onPause: showPause });
    if (st.mode === 'attente') startView();
    else retryBanner(stage, '', startView, 'Commencer');
  }

  function retry(res) {
    const msg = 'Précision ' + Math.round(res.accuracy * 100) + ' %. ' + (kid ? 'Presque !' : 'Il faut 80 %.');
    retryBanner(stage, msg, startView, undefined, kid ? boule('oups') : '');
  }

  /* la feuille « Pause » (exercice joué figé) ou « Réglages » ; l'exercice garde son tempo */
  function showPause() {
    const on = view && (view.paused?.() || (view.running?.() && view.pause()));
    let redo = false;
    openPause({
      kid, playing: !!on, trial: null, helped: null, quitLabel: 'Quitter la leçon',
      prefs: { lights: input().lights !== false, fall: input().fall !== false, metro: input().metro !== false },
      onResume: () => view?.resume(),
      /* notes qui tombent ou métronome changés : l'exercice est remonté avec les nouveaux réglages */
      onRestart: () => { if (redo) drawStep(false); else { stage.querySelector('.retry')?.remove(); startView(); } },
      onClose: () => { if (redo && view) drawStep(false); },
      onQuit: () => ctx.go('#accueil'),
      onPref: (k, val) => {
        ctx.store.setInput({ [k]: val });
        if (k === 'lights' && !val) lights.clear();
        if (k !== 'lights') redo = true;
      }
    });
  }

  /* enfant, entre deux défis : Boule fête le défi réussi (clavier caché, touches ignorées), puis on enchaîne */
  function cheerThen(next) {
    stopView(); lights.clear(); E.expect = null; busy = true;
    kw.style.display = 'none'; stage.classList.remove('has-play');
    stage.innerHTML = '<div class="cheer" role="status">' + boule('contente') + '<p class="display">Défi réussi !</p></div>';
    later(() => { busy = false; next(); }, ctx.cheerMs ?? 1500);
  }

  function cheer() { if (kid) { streak++; streakBadge(bar, streak); } }

  /* après un pas réussi : même pas (notes à trouver), pas suivant, partie suivante, ou fin */
  function progressed() {
    const s = runner.state();
    if (s.done) return finishAll();
    if (keyOf(s) === pos) return drawStep(false);
    if (s.part !== +pos.split(':')[0]) { partDone(s.part); if (kid) return cheerThen(enterStep); }
    enterStep();
  }

  function partDone(part) {
    if (kid) { ctx.store.addCoins(1); coinPop(bar, 1); }
    ctx.store.setProgress(id, { part });
  }

  function finishAll() {
    stopView(); partDone(parts.length); lights.clear();
    alive = false;
    ctx.go('#jeu-' + id);
  }

  function onAnswer(i) {
    if (runner.answer(i) === 'wrong') { streak = 0; if (!kid) E.sound.blip(false); return; }
    touched = true; busy = true;
    askContinue(stage, () => { busy = false; progressed(); });
  }

  function wrong(m) {
    streak = 0;
    if (!kid) E.sound.blip(false);
    kb.flash(m); kb.el.classList.remove('nudge'); void kb.el.offsetWidth; kb.el.classList.add('nudge');
  }

  function onRelease(m) {
    const r = runner.release(m, gauge ? gauge.elapsed() : 0);
    if (r === 'ignored') return;
    if (r === 'short') { gauge.reset(); kb.flash(m); ctx.say(kid ? 'Plus longtemps !' : 'Tiens la note jusqu’au bout.'); return; }
    gauge.up(); kb.played(m); cheer(); progressed();
  }

  const off = E.on((ev) => {
    if (!alive || busy || view || runner.state().done) return;
    if (ev.type === 'off') return onRelease(ev.midi);
    if (ev.type !== 'on') return;
    touched = true;
    const r = runner.press(ev.midi);
    if (r === 'wrong') return wrong(ev.midi);
    if (r === 'holding') return gauge?.down();
    if (r === 'ok') { kb.played(ev.midi); cheer(); progressed(); }
  });

  pauseBtn.addEventListener('click', showPause);
  root.querySelector('#close').addEventListener('click', async () => {
    if (touched && !(await confirmSheet({ title: 'Quitter la leçon ?', text: 'Tu reprendras à cette partie.', yes: 'Quitter', no: 'Continuer la leçon' }))) return;
    ctx.go('#accueil');
  });
  root.querySelector('#vt').addEventListener('click', (e) => {
    const on = !ctx.voice.enabled();
    ctx.voice.setEnabled(on); ctx.store.setVoice?.(on);
    e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.innerHTML = on ? ICON.voiceOn : ICON.voiceOff;
  });

  enterStep();

  return function cleanup() {
    alive = false;
    off(); timers.forEach(clearTimeout); timers.clear();
    stopView(); E.expect = null;
    lights.clear(); ctx.voice.hush(); kb.destroy();
    document.querySelector('.sheet')?.remove();
  };
}
