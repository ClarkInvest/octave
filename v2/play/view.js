/* La vue de jeu : partition, notes qui tombent, clavier et lumières du Casio, pour un essai.
   « attente » : la chute s'arrête sur la note attendue. « rythme » : une mesure de décompte, puis le temps avance.
   pause() fige l'essai ; resume() le reprend (en rythme, une mesure avant, en guise de décompte).
   2.23 : en rythme, si waitOn() est vrai, deux groupes de notes ratés de suite figent l'essai (onStall) ;
   la bonne note (ou resume()) le relance au début de la mesure (onStallEnd).
   Horloge (now), images (raf/caf) et document sont injectables pour les tests. */
import { renderKeyboard, fitRange } from '../ui/keyboard.js';
import { createLights } from '../ui/lights.js';
import { createRhythmJudge, createWaitJudge } from './judge.js';
import { beatMs } from './timeline.js';
import { createMetronome } from './metronome.js';
import { createFall } from './fall.js';
import { createScoreView } from './score-view.js';
import { firstOfBars } from '../lessons/stages.js';

const LEAD = 2;      /* en attente, les notes partent 2 temps au-dessus de la ligne */
const FLOOR = 0.5;   /* « Plus lent » ne descend pas sous 50 % */
const EARLY = 0.25;  /* en rythme, la touche s'allume un quart de temps avant la note, le temps de réagir */
const SOON = 2;      /* en rythme, la note suivante clignote au plus 2 temps avant */
const BLINK = 300;   /* demi-période du clignotement sur le Casio (ms) */

/* le premier accord (notes qui partent ensemble) d'une liste */
function firstGroup(list) {
  if (!list.length) return [];
  const t = Math.min(...list.map((n) => n.t));
  return list.filter((n) => Math.abs(n.t - t) < 1e-6);
}

/* 2.20 : le clavier se cadre sur les notes du morceau entier (span), sinon sur celles qu'on joue */
function rangeFor(span) {
  return fitRange((span?.notes || []).map((n) => n.m)) || (window.innerWidth >= 700 ? [36, 84] : [48, 72]);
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
    hidden = () => doc.hidden, onDone = () => {}, onPause = () => {}, onNote = () => {}, src = () => 'ecran', lightsOn = () => true,
    metroOn = () => true, lightsMode = 'all', fall: withFall = true, latency = () => 0, kid = false, makeFall = createFall,
    waitOn = () => false, onStall = () => {}, onStallEnd = () => {} } = opts;
  const tempo = opts.tempo || tl.tempo;
  let factor = opts.factor ?? 1;
  const firsts = lightsMode === 'first' ? firstOfBars(tl) : null;
  const ui = layout(el, tl, mode, withFall);
  const [from, to] = rangeFor(opts.span || tl);
  const kb = renderKeyboard(ui.kw, { from, to, onDown: (m) => E.screen.down(m), onUp: (m) => E.screen.up(m) });
  const lights = opts.lights || createLights({ midi: E.midi, kb, enabled: lightsOn });
  const score = createScoreView(ui.score, tl, { names, fingers, slide: !withFall });
  score.show(0);   /* la partition se lit avant de jouer */
  const fall = withFall ? makeFall(ui.canvas, { lane: kb.lane, bar: tl.bar, names, mode }) : NO_FALL;
  /* décalage du jeu (2.18.1) : le juge reçoit l'instant corrigé ; la chute et le métronome ne bougent pas */
  const lat = () => { const v = latency(src()); return Number.isFinite(v) ? v : 0; };
  const metro = opts.metronome || createMetronome({ engine: E, now });
  let judge = null, running = false, paused = false, frameId = null, t0 = 0, last = 0, tBeats = 0, beat = 1000, litKey = '';
  const marked = new Set();
  const judged = new Set(); /* notes déjà jouées (ou ratées) avant une pause : elles ne se rallument pas à la reprise */
  /* 2.23 : gel (`waiting` = notes attendues et déjà jouées), dernier temps raté déjà traité, gels de l'essai */
  let waiting = null, since = -1, stalls = [];
  /* le métronome compte une mesure avant le temps `k` (début de l'essai, ou point de reprise) */
  const count = (k) => { if (metroOn()) metro.start(t0 + (k + tl.bar) * beat, beat, tl.bar); };

  function halt() {
    running = false;
    metro.stop();
    if (frameId !== null) caf(frameId);
    frameId = null;
    litKey = ''; lights.clear(); kb.setFingers({});
  }

  function start() {
    halt();
    if (waiting) { waiting = null; onStallEnd(); }
    since = -1; stalls = [];
    beat = beatMs(tempo, factor);
    judge = mode === 'rythme' ? createRhythmJudge(tl, { beatMs: beat, src: src(), kid }) : createWaitJudge(tl);
    marked.clear(); judged.clear();
    running = true; paused = false;
    if (mode === 'rythme') { t0 = now() + tl.bar * beat; tBeats = -tl.bar; count(-tl.bar); }
    else { tBeats = -LEAD; last = now(); }
    fall.resize(); score.show(0);
    frameId = raf(frame);
  }

  /** fige l'essai (le juge garde ses notes) ; @returns false s'il n'y a pas d'essai en cours */
  function pause() {
    if (!running) return false;
    if (mode === 'rythme') tBeats = (now() - t0) / beat;
    judge.result().notes.forEach((s) => { if (s.hit || s.grade === 'miss') judged.add(s.i); });
    halt();
    paused = true;
    return true;
  }

  /* en rythme, on repart au début de la mesure qui précède la pause : elle sert de décompte */
  function resume() {
    if (!paused) return;
    if (waiting) { waiting = null; onStallEnd(); }
    paused = false; running = true;
    if (mode === 'rythme') {
      const k = Math.floor(tBeats / tl.bar) * tl.bar - tl.bar;
      t0 = now() - k * beat; tBeats = k;
      count(k);
    } else last = now();
    frameId = raf(frame);
  }

  function finish() {
    const res = judge.result();
    paint(res);
    halt();
    onDone({ ...res, stalls: stalls.slice() });
  }

  /* lumières (écran et Casio), comme les leçons du Casio : [à jouer maintenant (allumées), la suivante (clignote)].
     En rythme, une touche s'allume au moment de sa note et le reste tant que la note dure.
     En attente, la note clignote en tombant et s'allume quand elle atteint la ligne. */
  function guide(states) {
    if (mode === 'rythme') {
      const live = tl.notes.filter((n) => states[n.i].grade !== 'miss' && !judged.has(n.i));
      const cur = live.filter((n) => n.t - EARLY <= tBeats && tBeats < n.t + n.d);
      return [cur, firstGroup(live.filter((n) => !states[n.i].hit && n.t - EARLY > tBeats && n.t - tBeats <= SOON))];
    }
    const exp = judge.expected();
    if (!exp.length) return [[], []];
    if (tBeats < exp[0].t - 1e-6) return [[], exp];
    return [exp, firstGroup(tl.notes.filter((n) => n.t > exp[0].t + 1e-6))];
  }
  function lightUp(states) {
    let [cur, next] = guide(states);
    /* les lumières s'éteignent petit à petit : la première note de chaque mesure, puis plus rien */
    if (lightsMode === 'none') cur = next = [];
    else if (firsts) { cur = cur.filter((n) => firsts.has(n.i)); next = next.filter((n) => firsts.has(n.i)); }
    const blink = Math.floor(now() / BLINK) % 2 === 0;
    const key = cur.map((n) => n.i).join(',') + '|' + next.map((n) => n.i).join(',') + (next.length && blink ? '*' : '');
    if (key === litKey) return;
    litKey = key;
    const shown = cur.length ? cur : next;
    lights.show(cur.map((n) => n.m), shown[0]?.h === 'g' ? 'g' : 'd', next.map((n) => n.m), blink);
    kb.setFingers(fingers ? Object.fromEntries(shown.filter((n) => n.f).map((n) => [n.m, n.f])) : {});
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
      const ms = t - t0, j = ms - lat();
      tBeats = ms / beat; judge.close(j);
      if (judge.done(j)) return finish();
      if (!waiting && waitOn() && stall()) return;
    } else {
      const exp = judge.expected();
      tBeats = Math.min(exp.length ? exp[0].t : tl.beats, tBeats + (t - last) / beat); last = t;
    }
    paint(judge.result());
    frameId = raf(frame);
  }

  /* 2.23 : deux groupes ratés de suite et une note à venir : l'essai se fige sur la note attendue */
  function stall() {
    const m = judge.missRun(since), next = judge.upcoming();
    if (m.n < 2 || !next.length) return false;
    paint(judge.result());
    since = m.t;
    stalls.push({ bar: m.bar });
    pause();
    waiting = { notes: next, got: new Set() };
    lights.show(next.map((n) => n.m), next[0].h === 'g' ? 'g' : 'd', [], false);
    if (fingers) kb.setFingers(Object.fromEntries(next.filter((n) => n.f).map((n) => [n.m, n.f])));
    onStall({ notes: next, names: next.map((n) => n.name), bar: m.bar });
    return true;
  }

  function onInput(ev) {
    if (waiting && ev.type === 'on') {
      if (waiting.notes.some((n) => n.m === ev.midi)) { kb.played(ev.midi); waiting.got.add(ev.midi); }
      else kb.flash(ev.midi);
      if (waiting.notes.every((n) => waiting.got.has(n.m))) resume();
      return;
    }
    if (!running || !judge) return;
    if (mode === 'rythme') {
      const ms = now() - t0 - lat();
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
  /* appli en arrière-plan (écran éteint, autre appli) : l'essai en rythme se met en pause */
  const onVis = () => { if (running && mode === 'rythme' && hidden() && pause()) onPause('hidden'); };
  const onResize = () => fall.resize();
  doc.addEventListener('visibilitychange', onVis);
  window.addEventListener('resize', onResize);

  return {
    kb, start, pause, resume,
    /** instant (horloge now) du premier temps de l'essai en rythme */
    t0: () => t0,
    /** temps actuel de l'essai, en temps (négatif pendant le décompte) */
    beats: () => tBeats,
    fall: () => fall,
    factor: () => factor,
    running: () => running,
    paused: () => paused,
    /** −10 % de tempo (50 % au plus bas) ; l'essai en cours repart du début, sans résultat */
    slower() {
      if (factor <= FLOOR + 1e-9) return factor;
      factor = Math.max(FLOOR, Math.round((factor - 0.1) * 100) / 100);
      if (running || waiting) start();   /* 2.23 : pendant un gel aussi, l'essai repart plus lentement */
      return factor;
    },
    stop() {
      halt(); paused = false; waiting = null;
      off();
      doc.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    }
  };
}
