/* La vue de jeu : partition, notes qui tombent, clavier et lumières du Casio, pour un essai.
   « attente » : la chute s'arrête sur la note attendue. « rythme » : une mesure de décompte, puis le temps avance.
   Horloge (now), images (raf/caf) et document sont injectables pour les tests. */
import { renderKeyboard } from '../ui/keyboard.js';
import { createLights } from '../ui/lights.js';
import { createRhythmJudge, createWaitJudge } from './judge.js';
import { beatMs } from './timeline.js';
import { createMetronome } from './metronome.js';
import { createFall } from './fall.js';
import { createScoreView } from './score-view.js';
import { firstOfBars } from '../lessons/stages.js';

const LEAD = 2;      /* en attente, les notes partent 2 temps au-dessus de la ligne */
const FLOOR = 0.5;   /* « Plus lent » ne descend pas sous 50 % */

function rangeFor(tl) {
  let [from, to] = window.innerWidth >= 700 ? [36, 84] : [48, 72];
  const ms = tl.notes.map((n) => n.m);
  if (ms.length) { while (Math.min(...ms) < from) from -= 12; while (Math.max(...ms) > to) to += 12; }
  return [from, to];
}

function layout(el, tl, mode, withFall) {
  const beats = Array.from({ length: tl.bar }, (_, i) => '<i>' + (i + 1) + '</i>').join('');
  el.innerHTML = '<div class="play ' + mode + (withFall ? '' : ' no-fall') + '">' +
    (mode === 'rythme' ? '<div class="beats" aria-hidden="true">' + beats + '</div>' : '') +
    '<div class="score-box"></div>' + (withFall ? '<div class="fall-box"><canvas></canvas></div>' : '') + '<div class="kbd-wrap"></div></div>';
  return { beats: [...el.querySelectorAll('.beats i')], canvas: el.querySelector('canvas'), score: el.querySelector('.score-box'), kw: el.querySelector('.kbd-wrap') };
}
/* sans notes qui tombent (partition seule) */
const NO_FALL = { resize() {}, draw() {} };

export function mountPlayView(el, opts) {
  const { tl, mode, names = true, fingers = true, engine: E = window.Engine, now = () => performance.now(),
    raf = (f) => requestAnimationFrame(f), caf = (id) => cancelAnimationFrame(id), doc = document,
    hidden = () => doc.hidden, onDone = () => {}, onAbort = () => {}, onNote = () => {}, src = () => 'ecran', lightsOn = () => true,
    lightsMode = 'all', fall: withFall = true } = opts;
  const tempo = opts.tempo || tl.tempo;
  let factor = opts.factor ?? 1;
  const firsts = lightsMode === 'first' ? firstOfBars(tl) : null;
  const ui = layout(el, tl, mode, withFall);
  const [from, to] = rangeFor(tl);
  const kb = renderKeyboard(ui.kw, { from, to, onDown: (m) => E.screen.down(m), onUp: (m) => E.screen.up(m) });
  const lights = opts.lights || createLights({ midi: E.midi, kb, enabled: lightsOn });
  const score = createScoreView(ui.score, tl, { names, fingers, slide: !withFall });
  score.show(0);   /* la partition se lit avant de jouer */
  const fall = withFall ? createFall(ui.canvas, { lane: kb.lane, bar: tl.bar, names }) : NO_FALL;
  const metro = opts.metronome || createMetronome({ engine: E, now });
  let judge = null, running = false, frameId = null, t0 = 0, last = 0, tBeats = 0, beat = 1000, litKey = '';
  const marked = new Set();

  function halt() {
    running = false;
    metro.stop();
    if (frameId !== null) caf(frameId);
    frameId = null;
    litKey = ''; lights.clear(); kb.setFingers({});
  }

  function start() {
    halt();
    beat = beatMs(tempo, factor);
    judge = mode === 'rythme' ? createRhythmJudge(tl, { beatMs: beat, src: src() }) : createWaitJudge(tl);
    marked.clear();
    running = true;
    if (mode === 'rythme') { t0 = now() + tl.bar * beat; tBeats = -tl.bar; metro.start(t0, beat, tl.bar); }
    else { tBeats = -LEAD; last = now(); }
    fall.resize(); score.show(0);
    frameId = raf(frame);
  }

  function finish() {
    const res = judge.result();
    paint(res);
    halt();
    onDone(res);
  }

  /* lumières (écran et Casio) : en rythme, un temps avant la note ; en attente, les notes attendues */
  function lightUp(states) {
    let group = [];
    if (mode === 'rythme') {
      const open = tl.notes.filter((n) => !states[n.i].hit && states[n.i].grade !== 'miss' && n.t - 1 <= tBeats);
      if (open.length) group = open.filter((n) => Math.abs(n.t - open[0].t) < 1e-6);
    } else group = judge.expected();
    /* les lumières s'éteignent petit à petit : la première note de chaque mesure, puis plus rien */
    if (lightsMode === 'none') group = [];
    else if (firsts) group = group.filter((n) => firsts.has(n.i));
    const key = group.map((n) => n.i).join(',');
    if (key === litKey) return;
    litKey = key;
    lights.show(group.map((n) => n.m), group[0]?.h === 'g' ? 'g' : 'd');
    kb.setFingers(fingers ? Object.fromEntries(group.filter((n) => n.f).map((n) => [n.m, n.f])) : {});
  }

  function paint(res) {
    const states = res.notes;
    states.forEach((s) => {
      if (marked.has(s.i) || (!s.hit && s.grade !== 'miss')) return;
      marked.add(s.i);
      score.mark(s.i, s.hit && (mode === 'attente' ? s.firstTry : s.grade === 'good') ? 'ok' : 'bad');
    });
    fall.draw(tBeats, tl.notes, states);
    score.show(Math.max(0, tBeats));
    if (ui.beats.length) {
      const inBar = ((Math.floor(tBeats) % tl.bar) + tl.bar) % tl.bar;
      ui.beats.forEach((b, i) => b.classList.toggle('now', i === inBar));
      el.querySelector('.play')?.classList.toggle('count', tBeats < 0);
    }
    if (running) lightUp(states);
  }

  function frame() {
    frameId = null;
    if (!running) return;
    const t = now();
    if (mode === 'rythme') {
      const ms = t - t0;
      tBeats = ms / beat; judge.close(ms);
      if (judge.done(ms)) return finish();
    } else {
      const exp = judge.expected();
      tBeats = Math.min(exp.length ? exp[0].t : tl.beats, tBeats + (t - last) / beat); last = t;
    }
    paint(judge.result());
    frameId = raf(frame);
  }

  function onInput(ev) {
    if (!running || !judge) return;
    if (mode === 'rythme') {
      const ms = now() - t0;
      if (ev.type === 'off') return judge.release(ev.midi, ms);
      react(ev.midi, judge.press(ev.midi, ms));
    } else if (ev.type === 'on') {
      const v = judge.press(ev.midi);
      react(ev.midi, v === 'ok' ? 'hit' : v === 'wrong' ? 'wrong' : 'extra');
      if (judge.done()) finish();
    }
  }

  function react(midi, v) {
    if (v === 'hit') kb.played(midi);
    else if (v === 'wrong') { kb.flash(midi); if (mode === 'attente') { kb.el.classList.remove('nudge'); void kb.el.offsetWidth; kb.el.classList.add('nudge'); } }
    onNote(v);
  }

  const off = E.on(onInput);
  const onVis = () => { if (running && mode === 'rythme' && hidden()) { halt(); onAbort('hidden'); } };
  const onResize = () => fall.resize();
  doc.addEventListener('visibilitychange', onVis);
  window.addEventListener('resize', onResize);

  return {
    kb, start,
    factor: () => factor,
    running: () => running,
    /** −10 % de tempo (50 % au plus bas) ; l'essai en cours repart du début, sans résultat */
    slower() {
      if (factor <= FLOOR + 1e-9) return factor;
      factor = Math.max(FLOOR, Math.round((factor - 0.1) * 100) / 100);
      if (running) start();
      return factor;
    },
    stop() {
      halt();
      off();
      doc.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    }
  };
}
