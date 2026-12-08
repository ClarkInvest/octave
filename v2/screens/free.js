/* « Jouer » un morceau (#jouer-ID) : tout au choix (version, mains, mode, vitesse, aides), rien à débloquer.
   Ne change ni les étapes ni les étoiles du morceau. Une version simplifiée garde son record (songs['ID~fN']) ;
   l'original (ou la Complète, 2.17), les deux mains, en rythme, entre dans la courbe de sa version (stage 'libre') et peut se réécouter.
   Enfant : la version et le mode seulement, sans pièces. */
import { h, esc, ICON } from '../ui/dom.js';
import { songById as lookup } from '../songs/index.js';
import { versions, versionLabel } from '../songs/simplify.js';
import { buildTimeline } from '../play/timeline.js';
import { mountPlayView } from '../play/view.js';
import { createRecorder } from '../play/recorder.js';
import { starsFor } from '../lessons/score.js';
import { analyse, weakBars } from '../teacher.js';
import { openPause } from '../ui/pause.js';
import { recordingsOf } from './song-tools.js';

const MIN = 0.5, MAX = 1.2;
const pct = (x) => Math.round(x * 100) + ' %';
const starRow = (n) => [1, 2, 3].map((k) => ICON.star.replace('<svg', '<svg class="' + (k <= n ? 'on' : '') + '"')).join('');
const seg = (attr, list, cur) => '<div class="seg" role="group">' + list.map(([v, label]) =>
  '<button data-' + attr + '="' + v + '" aria-pressed="' + (String(cur) === String(v)) + '">' + esc(label) + '</button>').join('') + '</div>';
const row = (label, html, stack) => '<div class="p-row' + (stack ? ' stack' : '') + '"><span>' + esc(label) + '</span>' + html + '</div>';

export function render(root, ctx, id) {
  const song = (ctx.songById || lookup)(id);
  if (!song) { ctx.go('#morceaux'); return null; }
  const kid = ctx.kid(), store = ctx.store, mount = ctx.playView || mountPlayView;
  const list = versions(song);
  const P = store.freePrefs();
  if (!list.some((v) => v.lvl === P.lvl)) P.lvl = 0;
  let view = null, rec = null, prev = null, tl = null;
  const input = () => store.data.input;
  const version = () => list.find((v) => v.lvl === P.lvl).song;
  const twoHands = () => { const v = version(); return !!(v.rh && v.lh); };
  const hands = () => (twoHands() ? P.hands : 'both');
  const factor = () => (kid ? (P.mode === 'attente' ? 0.7 : 0.85) : P.factor);
  const keep = (patch) => { Object.assign(P, patch); store.setFreePrefs(patch); };
  /* l'essai qui compte pour la courbe : l'original, les deux mains, en rythme */
  const counts = () => P.lvl <= 0 && hands() === 'both' && P.mode === 'rythme';

  h(root, '<header class="lbar play-head"><button class="icon-btn" id="close" aria-label="Retour au morceau">' + ICON.close + '</button>' +
    '<div class="ph-text"><b class="display">' + esc(song.title) + '</b><span id="sub"></span></div>' +
    '<button class="icon-btn" id="pause" aria-label="Pause" hidden>' + ICON.pause + '</button></header>' +
    '<section class="play-host" id="host"></section><footer class="play-foot" id="foot"></footer>');
  const host = root.querySelector('#host'), foot = root.querySelector('#foot'), sub = root.querySelector('#sub');
  const pauseBtn = root.querySelector('#pause');

  function buttons(btns) {
    foot.innerHTML = btns.map((b) => '<button class="' + (b.cls || 'btn') + '" id="' + b.id + '">' + b.html + '</button>').join('');
    btns.forEach((b) => foot.querySelector('#' + b.id).addEventListener('click', b.on));
  }

  function setup() {
    view?.stop(); view = null; rec?.stop(); rec = null; prev = null; pauseBtn.hidden = true;
    sub.textContent = 'Jouer';
    const rows = [row('Version', seg('lvl', list.map((v) => [v.lvl, versionLabel(v.lvl, kid)]), P.lvl), !kid)];
    if (!kid && twoHands()) rows.push(row('Mains', seg('hands', [['d', 'Droite'], ['g', 'Gauche'], ['both', 'Les deux']], P.hands), true));
    rows.push(row('Mode', seg('mode', [['attente', 'En attente'], ['rythme', 'En rythme']], P.mode)));
    if (!kid) {
      rows.push(row('Vitesse', '<div class="p-speed"><button class="icon-btn" id="slower" aria-label="Plus lent"' + (P.factor <= MIN + 1e-9 ? ' disabled' : '') + '>−</button>' +
        '<b>' + pct(P.factor) + '</b><button class="icon-btn" id="faster" aria-label="Plus vite"' + (P.factor >= MAX - 1e-9 ? ' disabled' : '') + '>+</button></div>'));
      rows.push(row('Lumières', seg('lights', [['all', 'Toutes'], ['first', 'Une par mesure'], ['none', 'Aucune']], P.lights), true));
      rows.push(row('Noms des notes', seg('names', [['1', 'Oui'], ['0', 'Non']], P.names ? '1' : '0')));
    }
    host.innerHTML = '<div class="free-setup' + (kid ? ' kid' : '') + '">' + rows.join('') + '</div>';
    buttons([{ id: 'go', html: ICON.play + 'Jouer', on: play }]);
  }

  host.addEventListener('click', (e) => {
    const b = e.target.closest('.free-setup button');
    if (!b) return;
    const d = b.dataset;
    if (d.lvl !== undefined) keep({ lvl: +d.lvl });
    else if (d.hands) keep({ hands: d.hands });
    else if (d.mode) keep({ mode: d.mode });
    else if (d.lights) keep({ lights: d.lights });
    else if (d.names) keep({ names: d.names === '1' });
    else if (b.id === 'slower' || b.id === 'faster') keep({ factor: Math.min(MAX, Math.max(MIN, Math.round((P.factor + (b.id === 'faster' ? 0.05 : -0.05)) * 100) / 100)) });
    else return;
    setup();
  });

  function mountView() {
    view?.stop();
    tl = buildTimeline(version(), { hands: hands() === 'both' ? 'both' : hands() });
    const names = kid ? true : P.names;
    view = mount(host, {
      tl, span: buildTimeline(version()), mode: P.mode, tempo: tl.tempo, factor: factor(), names, fingers: names, kid,
      lightsMode: kid ? 'all' : P.lights, fall: input().fall !== false, metroOn: () => input().metro !== false,
      src: () => ctx.input?.source?.() || 'ecran', latency: (x) => ctx.store.latency?.(x) || 0, kid, lightsOn: () => input().lights !== false,
      onDone: card, onPause: showPause, onNote() {}
    });
    sub.textContent = versionLabel(P.lvl, kid) + ' · ' + (P.mode === 'attente' ? 'en attente' : 'en rythme') + (kid ? '' : ' · ' + pct(factor()));
  }

  function play() {
    mountView();
    view.start();
    pauseBtn.hidden = false;
    rec?.stop(); rec = null;
    if (counts() && view.t0) { rec = createRecorder({ engine: window.Engine }); rec.start(view.t0()); }
    buttons(kid ? [{ id: 'stop', cls: 'btn quiet', html: 'Arrêter', on: setup }]
      : [{ id: 'slow', cls: 'btn quiet', html: 'Plus lent', on: () => { keep({ factor: Math.max(MIN, Math.round((P.factor - 0.05) * 100) / 100) }); play(); } },
        { id: 'stop', cls: 'link', html: 'Arrêter', on: setup }]);
  }

  function card(res) {
    pauseBtn.hidden = true;
    const stars = starsFor(res.accuracy), t = analyse(tl, res, prev, { kid });
    prev = res;
    const notes = rec ? rec.stop() : null; rec = null;
    let recorded = false;
    const vid = version().id;
    if (P.lvl > 0) store.recordSong(vid, { stars, best: res.accuracy });
    else if (counts()) {
      store.addTry(vid, { acc: res.accuracy, stage: 'libre', f: factor() });
      weakBars(tl, res).forEach((w) => store.addWeak({ lesson: 'morceau:' + vid, bar: w.bar, misses: w.misses }));
      if (notes?.length) { recordingsOf(ctx).keep(store.current()?.id || '', vid, { acc: res.accuracy, at: Date.now(), f: factor(), tempo: tl.tempo, notes }); recorded = true; }
    }
    host.querySelector('.tcard')?.remove();
    host.insertAdjacentHTML('beforeend', '<div class="tcard" role="status"><div class="t-stars">' + starRow(stars) + '</div>' +
      '<b class="t-acc">Précision ' + pct(res.accuracy) + '</b><p class="remark">' + esc(t.text) + '</p></div>');
    ctx.say(t.text);
    buttons([{ id: 'again', html: 'Rejouer', on: play }, { id: 'settings', cls: 'btn quiet', html: 'Réglages', on: setup },
      ...(recorded ? [{ id: 'replay', cls: 'link', html: 'Réécouter mon essai', on: () => ctx.go('#ecoute-' + vid) }] : [])]);
  }

  /* pause : on change la vitesse ou les aides et on recommence, ou on arrête (retour aux réglages) */
  function showPause() {
    if (!view || !(view.paused?.() || view.pause?.())) return;
    rec?.stop(); rec = null;
    openPause({
      kid, playing: true, quitLabel: 'Arrêter',
      trial: kid ? null : { factor: P.factor, lights: P.lights, names: P.names },
      prefs: { lights: input().lights !== false, fall: input().fall !== false, metro: input().metro !== false },
      helped: null,
      onResume: () => view?.resume(),
      onRestart: (t) => { if (t) keep({ factor: t.factor, lights: t.lights, names: t.names }); play(); },
      onClose() {},
      onQuit: setup,
      onPref: (k, val) => {
        store.setInput({ [k]: val });
        if (k === 'lights' && !val) try { window.Engine?.midi?.allOff(); } catch (e) { /* câble débranché */ }
      }
    });
  }

  pauseBtn.addEventListener('click', showPause);
  root.querySelector('#close').addEventListener('click', () => ctx.go('#morceau-' + id));
  setup();
  return () => {
    view?.stop(); rec?.stop(); ctx.voice?.hush?.();
    document.querySelector('.sheet')?.remove();
    try { window.Engine?.midi?.allOff(); } catch (e) { /* câble débranché */ }
  };
}
