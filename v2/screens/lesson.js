/* Écran de leçon, en plein écran. Adulte : Découvrir, Essayer, puis Jouer (l'écran de jeu).
   Enfant : des défis, puis le boss (l'écran de jeu). La partie en cours est mémorisée : on reprend là où on s'est arrêté. */
import { h, esc, ICON, confirmSheet } from '../ui/dom.js';
import { createRunner } from '../lessons/runner.js';
import { lessonById as findLesson } from '../lessons/index.js';
import { renderKeyboard } from '../ui/keyboard.js';
import { createLights } from '../ui/lights.js';
import { lessonFrame, markParts, renderNote, renderHold, renderQuiz, renderPlay, askContinue, retryBanner, playDemo } from '../ui/step-views.js';
import { defiBar, streakBadge, coinPop } from '../ui/kid.js';
import { boule } from '../ui/characters.js';

const range = () => (window.innerWidth >= 700 ? [36, 84] : [48, 72]);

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
  const [from, to] = range();
  const kb = renderKeyboard(kw, { from, to, onDown: (m) => E.screen.down(m), onUp: (m) => E.screen.up(m) });
  if (kid) kb.el.classList.add('kid');
  const lights = createLights({ midi: E.midi, kb, enabled: () => ctx.store.data.input.lights !== false });
  const keyOf = (s) => s.part + ':' + s.partStep;

  const drawHead = (s) => (kid ? (root.querySelector('#ph').innerHTML = defiBar(runner.parts(), s.part)) : markParts(root, s.kind));

  function stopView() { view?.stop(); gauge?.stop(); view = gauge = null; }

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
    view = renderPlay(stage, st, { intro, kid, mount: ctx.playView, src: () => ctx.input?.source?.() || 'ecran',
      lightsOn: () => ctx.store.data.input.lights !== false,
      onNote: (v) => { if (v === 'hit') { touched = true; cheer(); } else if (v === 'wrong') streak = 0; },
      onDone: (res) => (runner.complete(res) === 'ok' ? progressed() : retry(res)),
      onAbort: () => retry(null) });
    if (st.mode === 'attente') view.start();
    else retryBanner(stage, '', () => view?.start(), 'Commencer');
  }

  function retry(res) {
    const msg = res ? 'Précision ' + Math.round(res.accuracy * 100) + ' %. ' + (kid ? 'Presque !' : 'Il faut 80 %.') : 'Exercice interrompu.';
    retryBanner(stage, msg, () => view?.start(), undefined, kid ? boule('oups') : '');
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
