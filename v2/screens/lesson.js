/* Écran de leçon, en plein écran : Découvrir, Essayer, Jouer. L'appli attend la bonne note. */
import { h, esc, ICON, confirmSheet } from '../ui/dom.js';
import { createRunner, noteName } from '../lessons/runner.js';
import { lessonById } from '../lessons/index.js';
import { stars, accuracy } from '../lessons/score.js';
import { renderKeyboard } from '../ui/keyboard.js';
import { createLights } from '../ui/lights.js';

const PART_LABEL = { decouvrir: 'Découvrir', essayer: 'Essayer', jouer: 'Jouer' };
const range = () => (window.innerWidth >= 700 ? [36, 84] : [48, 72]);

export function render(root, ctx, id) {
  const E = window.Engine;
  const L = lessonById(id);
  if (!L) { ctx.go('#accueil'); return null; }
  const doux = sessionStorage.getItem('octave2.doux') === '1';
  const runner = createRunner(L);
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let alive = true, touched = false, listening = false, lastPart = -1;

  h(root, '<header class="lbar">' +
      '<button class="icon-btn" id="close" aria-label="Quitter la leçon">' + ICON.close + '</button>' +
      '<div class="parts" aria-hidden="true">' + runner.parts().map((p) => '<span data-part="' + p.kind + '">' + PART_LABEL[p.kind] + '</span>').join('') + '</div>' +
      '<button class="icon-btn" id="vt" aria-label="Voix" aria-pressed="' + ctx.voice.enabled() + '">' + (ctx.voice.enabled() ? ICON.voiceOn : ICON.voiceOff) + '</button>' +
    '</header><section class="stage" id="stage" aria-live="polite"></section><div class="kbd-wrap" id="kw"></div>');
  const stage = root.querySelector('#stage');
  const [from, to] = range();
  const kb = renderKeyboard(root.querySelector('#kw'), { from, to, onDown: (m) => E.screen.down(m), onUp: (m) => E.screen.up(m) });
  const lights = createLights({ midi: E.midi, kb, enabled: () => ctx.store.data.input.lights !== false });

  function partsBar(s) {
    root.querySelectorAll('[data-part]').forEach((el, i) => {
      el.classList.toggle('now', i === s.part); el.classList.toggle('past', i < s.part || (s.done && i === s.part));
    });
  }

  function drawStep() {
    const s = runner.state(), st = s.step;
    partsBar(s);
    E.expect = (n) => st.expect.includes(n);
    if (s.kind === 'jouer') {
      const dots = Array.from({ length: s.partTotal }, (_, i) => '<i class="' + (i < s.partStep ? 'done' : i === s.partStep ? 'now' : '') + '"></i>').join('');
      const f = st.fingers && st.fingers[st.expect[0]];
      h(stage, '<div class="song-head"><span class="display">' + esc(s.song.title) + '</span><span>' + esc(s.song.by || '') + '</span></div>' +
        '<div class="dots" aria-label="Note ' + (s.partStep + 1) + ' sur ' + s.partTotal + '">' + dots + '</div>' +
        '<div class="display instr big">' + esc(st.name) + '</div>' + (f ? '<p class="finger-hint">doigt ' + f + '</p>' : ''));
      if (doux) ctx.say(st.name);
    } else {
      const found = st.distinct ? '<div class="found" aria-hidden="true">' + Array.from({ length: st.distinct }, (_, i) => '<i class="' + (i < s.hit.length ? 'on' : '') + '"></i>').join('') + '</div>' : '';
      h(stage, (st.say ? '<p class="say">' + esc(st.say) + '</p>' : '') + '<div class="display instr">' + esc(st.text) + '</div>' + found);
    }
    kb.setFingers(st.fingers || {});
    lights.show(st.distinct ? st.light.filter((n) => !s.hit.includes(n)) : st.light);
  }

  function enterPart(s) {
    if (s.kind === 'jouer' && !ctx.skipListen) return listen(s);
    const st = s.step;
    ctx.say(st.say ? st.say + ' ' + st.text : st.text);
    drawStep();
  }

  /* avant de jouer : on écoute la mélodie une fois, les touches s'allument au rythme */
  function listen(s) {
    listening = true;
    partsBar(s);
    lights.show([]); kb.setFingers({});
    h(stage, '<div class="song-head"><span class="display">' + esc(s.song.title) + '</span><span>' + esc(s.song.by || '') + '</span></div>' +
      '<div class="listen"><p class="say">' + esc(s.song.say || 'Écoute d’abord.') + '</p><button class="link" id="skip">Passer l’écoute</button></div>');
    ctx.say(s.song.say || 'Écoute d’abord.');
    const notes = window.Music.parse(s.song.rh).notes, beat = 60000 / (s.song.tempo || 80);
    const stop = () => { if (!listening) return; listening = false; lights.show([]); drawStep(); };
    stage.querySelector('#skip').addEventListener('click', stop);
    let t = 2200;
    notes.forEach((n) => {
      later(() => { if (!listening) return; E.sound.play(n.m, 80); lights.show([n.m]); later(() => E.sound.stop(n.m), n.d * beat * 0.9); }, t);
      t += n.d * beat;
    });
    later(stop, t + 500);
  }

  function finish() {
    const r = runner.result(), n = stars(r);
    ctx.store.recordLesson(L.id, { stars: n, best: accuracy(r.firstTry, r.total) });
    sessionStorage.setItem('octave2.last', JSON.stringify({ id: L.id, stars: n, firstTry: r.firstTry, total: r.total }));
    lights.clear();
    later(() => ctx.go('#resultat-' + L.id), 550);
  }

  const off = E.on((ev) => {
    if (!alive || ev.type !== 'on' || listening || runner.state().done) return;
    touched = true;
    const before = runner.state().part;
    const res = runner.press(ev.midi);
    if (res === 'wrong') {
      E.sound.blip(false); kb.flash(ev.midi);
      kb.el.classList.remove('nudge'); void kb.el.offsetWidth; kb.el.classList.add('nudge');
      return;
    }
    if (res !== 'ok') return;
    kb.played(ev.midi);
    const s = runner.state();
    if (s.done) return finish();
    if (s.part !== before) { lastPart = s.part; enterPart(s); } else drawStep();
  });

  root.querySelector('#close').addEventListener('click', async () => {
    if (touched && !(await confirmSheet({ title: 'Quitter la leçon ?', text: 'Tu pourras la reprendre depuis le début.', yes: 'Quitter', no: 'Continuer la leçon' }))) return;
    ctx.go('#accueil');
  });
  root.querySelector('#vt').addEventListener('click', (e) => {
    const on = !ctx.voice.enabled();
    ctx.voice.setEnabled(on); ctx.store.setVoice?.(on);
    e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.innerHTML = on ? ICON.voiceOn : ICON.voiceOff;
  });

  lastPart = 0;
  enterPart(runner.state());

  return function cleanup() {
    alive = false; listening = false;
    off(); timers.forEach(clearTimeout); timers.clear();
    E.expect = null;
    lights.clear(); ctx.voice.hush(); kb.destroy();
    document.querySelector('.sheet')?.remove();
  };
}
