/* Affichage d'un pas de leçon, selon son type : note (avec portée éventuelle), tenir (la fusée), quiz, exercice joué.
   Ces fonctions dessinent ; la logique (juste, faux, suivant) reste dans le runner et l'écran de leçon. */
import { esc } from './dom.js';
import { buildTimeline } from '../play/timeline.js';
import { mountPlayView } from '../play/view.js';

const sayLine = (s) => (s.say ? '<p class="say">' + esc(s.say) + '</p>' : '');
const HEAD = ['Découvrir', 'Essayer', 'Jouer'];

/** Le squelette de l'écran de leçon : barre du haut (adulte : Découvrir · Essayer · Jouer ; enfant : place des défis), scène, clavier. */
export function lessonFrame({ kid, voiceOn, icons }) {
  return '<header class="lbar' + (kid ? ' kid' : '') + '">' +
      '<button class="icon-btn" id="close" aria-label="Quitter la leçon">' + icons.close + '</button>' +
      (kid ? '<div class="ph" id="ph"></div>' : '<div class="parts" aria-hidden="true">' + HEAD.map((t, i) => '<span data-part="' + i + '">' + t + '</span>').join('') + '</div>') +
      '<button class="icon-btn" id="pause" aria-label="Réglages">' + icons.tune + '</button>' +
      '<button class="icon-btn" id="vt" aria-label="Voix" aria-pressed="' + voiceOn + '">' + (voiceOn ? icons.voiceOn : icons.voiceOff) + '</button>' +
    '</header><section class="stage" id="stage" aria-live="polite"></section><div class="kbd-wrap" id="kw"></div>';
}

/** En-tête adulte : technique, lecture, rythme et théorie comptent pour « Essayer ». */
export function markParts(root, kind) {
  const at = kind === 'decouvrir' ? 0 : 1;
  root.querySelectorAll('[data-part]').forEach((el, i) => { el.classList.toggle('now', i === at); el.classList.toggle('past', i < at); });
}

/** Une ou plusieurs notes sur la portée (lecture). */
export function staffSvg(notes, { clef = 'sol', name = false } = {}) {
  const M = window.Music, g = 12;
  const list = notes.map((m, i) => ({ m, d: 1, x: 70 + i * 46, label: name ? M.natName(m) : undefined }));
  const W = Math.max(170, 70 + notes.length * 46 + 10);
  return '<div class="lesson-staff">' + M.staff({ notes: list, clef, width: W, gap: g, top: 3 * g, height: 3 * g + 4 * g + 4 * g, label: 'Note sur la portée' }) + '</div>';
}

/** @returns {string} */
export function renderNote(stage, step, s, { intro = '' } = {}) {
  const found = step.distinct ? '<div class="found" aria-hidden="true">' + Array.from({ length: step.distinct }, (_, i) => '<i class="' + (i < s.hit.length ? 'on' : '') + '"></i>').join('') + '</div>' : '';
  const staff = step.staff ? staffSvg(step.staff.notes || [step.expect[0]], step.staff) : '';
  stage.innerHTML = intro + sayLine(step) + staff + (step.text ? '<div class="display instr">' + esc(step.text) + '</div>' : '') + found;
}

/** La jauge qui monte tant que la touche est tenue.
 *  @returns {{down:()=>void, elapsed:()=>number, up:()=>void, reset:()=>void, stop:()=>void}} */
export function renderHold(stage, step, { intro = '', now = () => performance.now() } = {}) {
  stage.innerHTML = intro + sayLine(step) + '<div class="display instr">' + esc(step.text || '') + '</div>' +
    '<div class="hold" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>';
  const bar = stage.querySelector('.hold'), fill = bar.querySelector('i');
  let t0 = 0, held = false, frame = null;
  const set = (f) => { const p = Math.max(0, Math.min(1, f)); fill.style.height = (p * 100).toFixed(1) + '%'; bar.setAttribute('aria-valuenow', String(Math.round(p * 100))); bar.classList.toggle('full', p >= 1); };
  const stop = () => { if (frame !== null) cancelAnimationFrame(frame); frame = null; };
  const loop = () => { set((now() - t0) / step.ms); frame = requestAnimationFrame(loop); };
  return {
    down() { t0 = now(); held = true; stop(); frame = requestAnimationFrame(loop); },
    elapsed: () => (held ? now() - t0 : 0),
    up() { held = false; stop(); },
    reset() { held = false; stop(); set(0); },
    stop
  };
}

/** Quiz : un bouton par réponse. onAnswer(i) renvoie 'ok' ou 'wrong'. */
export function renderQuiz(stage, step, onAnswer, { intro = '' } = {}) {
  stage.innerHTML = intro + sayLine(step) + '<div class="display instr q">' + esc(step.question) + '</div>' +
    '<div class="choices">' + step.choices.map((c, i) => '<button class="choice" data-i="' + i + '">' + esc(c) + '</button>').join('') + '</div>' +
    '<p class="explain" hidden></p>';
  stage.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.i;
    if (i === step.answer) {
      b.classList.add('right');
      stage.querySelectorAll('.choice').forEach((x) => { x.disabled = true; });
      const ex = stage.querySelector('.explain'); ex.textContent = step.explain || ''; ex.hidden = !step.explain;
    } else b.classList.add('wrong');
    onAnswer(i);
  }));
}

/** Bouton « Continuer » sous une réponse juste : l'élève lit l'explication à son rythme. */
export function askContinue(stage, onNext) {
  stage.insertAdjacentHTML('beforeend', '<button class="btn" id="cont">Continuer</button>');
  stage.querySelector('#cont').addEventListener('click', onNext);
}

/** Bandeau au-dessus d'un exercice : avant le départ (en rythme), ou après un essai raté ou interrompu. */
export function retryBanner(stage, msg, onRetry, label = 'Encore une fois', art = '') {
  stage.querySelector('.retry')?.remove();
  stage.insertAdjacentHTML('afterbegin', '<div class="retry">' + art + (msg ? '<p class="say">' + esc(msg) + '</p>' : '') + '<button class="btn" id="retry">' + esc(label) + '</button></div>');
  stage.querySelector('#retry').addEventListener('click', () => { stage.querySelector('.retry')?.remove(); onRetry(); });
}

/** L'appli joue le modèle, touches allumées, à 500 ms d'intervalle. @returns durée totale en ms */
export function playDemo(notes, { sound, lights, later }) {
  lights.show([]);
  notes.forEach((m, i) => later(() => { sound.play(m, 80); lights.show([m]); later(() => sound.stop(m), 420); }, 300 + 500 * i));
  return 400 + 500 * notes.length;
}

/** Exercice joué dans la vue de jeu (technique, rythme frappé). @returns la vue (stop() à l'arrêt) */
export function renderPlay(stage, step, opts) {
  stage.innerHTML = (opts.intro || '') + sayLine(step) + (step.text ? '<div class="display instr small">' + esc(step.text) + '</div>' : '') + '<div class="play-in"></div>';
  const tl = buildTimeline({ rh: step.rh, lh: step.lh, tempo: step.tempo || 70, fingers: step.fingers, lfingers: step.lfingers,
    bar: step.bar, pickup: step.pickup });
  const view = (opts.mount || mountPlayView)(stage.querySelector('.play-in'), {
    tl, mode: step.mode || 'rythme', factor: step.factor || 1, names: true, fingers: true, kid: opts.kid,
    src: opts.src, lightsOn: opts.lightsOn, onDone: opts.onDone, onPause: opts.onPause, onNote: opts.onNote,
    fall: opts.fall !== false, metroOn: opts.metroOn, latency: opts.latency, span: opts.span
  });
  return view;
}
