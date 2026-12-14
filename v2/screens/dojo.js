/* Le dojo de Kaze (2.19, route #dojo-ID) : un morceau joué comme un jeu. Les notes sont des cibles, une bonne note
   lance un shuriken ; score, série, tirs dorés, et Kaze à vaincre (60 % des cibles). Une note ratée laisse passer
   la cible : pas de pourcentage, pas d'étoiles, rien ne change dans la progression du morceau.
   Réglages gardés par profil (store.dojoPrefs) ; record par morceau (store.recordDojo). Ici, ça bouge exprès. */
import { h, esc, ICON, seg, prow as row } from '../ui/dom.js';
import { songById as lookup, songPage } from '../songs/index.js';
import { versions, versionLabel } from '../songs/simplify.js';
import { buildTimeline } from '../play/timeline.js';
import { mountPlayView } from '../play/view.js';
import { createDojoFall } from '../play/dojo-fall.js';
import { createTally } from '../play/dojo-score.js';
import { bossBar, setLife } from '../ui/boss.js';
import { kaze } from '../ui/characters.js';
import { avatarFigure } from '../ui/avatar.js';
import { dojoReward } from '../rewards/shop.js';

const MIN = 0.5, MAX = 1.2, STEP = 0.1, COUNT_MS = 600;
const pct = (x) => Math.round(x * 100) + ' %';
const fmt = (n) => n.toLocaleString('fr-FR');

/** les annonces d'un morceau ({ bar, text }) en temps de la timeline */
export const cuesOf = (song, tl) => (Array.isArray(song.cues) ? song.cues : [])
  .filter((c) => Number.isInteger(c.bar) && c.bar >= 1 && typeof c.text === 'string')
  .map((c) => ({ t: (tl.pickup || 0) + (c.bar - 1) * tl.bar, text: c.text }));

export function render(root, ctx, id) {
  const song = (ctx.songById || lookup)(id);
  if (!song) { ctx.go('#morceaux'); return null; }
  const kid = ctx.kid(), store = ctx.store, mount = ctx.playView || mountPlayView;
  const E = ctx.engine || window.Engine, later = ctx.later || ((fn, ms) => setTimeout(fn, ms));
  const list = versions(song);
  const P = store.dojoPrefs();
  if (!list.some((v) => v.lvl === P.lvl)) P.lvl = 0;
  let view = null, tally = null, timers = [], alive = true;
  const input = () => store.data.input;
  const version = () => list.find((v) => v.lvl === P.lvl).song;
  const twoHands = () => { const v = version(); return !!(v.rh && v.lh); };
  const keep = (patch) => { Object.assign(P, patch); store.setDojoPrefs(patch); };
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const back = () => ctx.go(songPage(id));

  h(root, '<div class="dojo"><header class="lbar play-head dj-head"><button class="icon-btn" id="close" aria-label="Quitter le dojo">' + ICON.close + '</button>' +
    '<div class="ph-text"><b class="display">' + esc(song.title) + '</b><span id="sub">Le dojo de Kaze</span></div>' +
    '<div class="dj-score" id="dj-score" hidden><b id="dj-points">0</b><small id="dj-combo"></small></div>' +
    '<button class="icon-btn" id="pause" aria-label="Pause" hidden>' + ICON.pause + '</button></header>' +
    '<div class="dj-boss" id="dj-boss"></div>' +
    '<section class="play-host" id="host"></section><footer class="play-foot" id="foot"></footer></div>');
  const $ = (s) => root.querySelector(s);
  const host = $('#host'), foot = $('#foot'), pauseBtn = $('#pause'), scoreBox = $('#dj-score'), bossBox = $('#dj-boss');

  function buttons(btns) {
    foot.innerHTML = btns.map((b) => '<button class="' + (b.cls || 'btn') + '" id="' + b.id + '">' + b.html + '</button>').join('');
    btns.forEach((b) => foot.querySelector('#' + b.id).addEventListener('click', b.on));
  }

  function stopAll() { clear(); view?.stop(); view = null; pauseBtn.hidden = true; }

  function setup() {
    stopAll();
    scoreBox.hidden = true; bossBox.innerHTML = '';
    const best = store.dojoBest(id);
    const rows = [row('Version', seg('lvl', list.map((v) => [v.lvl, versionLabel(v.lvl, kid)]), P.lvl), list.length > 2)];
    if (twoHands()) rows.push(row('Mains', seg('hands', [['d', 'Droite'], ['both', 'Les deux']], P.hands)));
    rows.push(row('Mode', seg('mode', [['attente', 'Entraînement'], ['rythme', 'Combat']], P.mode)));
    if (P.mode === 'rythme') {
      rows.push(row('Vitesse', '<div class="p-speed"><button class="icon-btn" id="slower" aria-label="Plus lent"' + (P.factor <= MIN + 1e-9 ? ' disabled' : '') + '>−</button>' +
        '<b>' + pct(P.factor) + '</b><button class="icon-btn" id="faster" aria-label="Plus vite"' + (P.factor >= MAX - 1e-9 ? ' disabled' : '') + '>+</button></div>'));
    }
    host.innerHTML = '<div class="dj-setup"><div class="dj-intro">' + kaze('defi') +
      '<p>' + (P.mode === 'rythme' ? 'Combat : les cibles arrivent en rythme. Touche-les sur la ligne !' : 'Entraînement : chaque cible t’attend sur la ligne.') + '</p></div>' +
      (best.points ? '<p class="dj-best">Record : <b>' + fmt(best.points) + '</b> · meilleure série ' + best.combo + (best.won ? ' · Kaze vaincu' : '') + '</p>' : '') +
      '<div class="free-setup">' + rows.join('') + '</div></div>';
    buttons([{ id: 'dj-go', html: ICON.play + 'Entrer dans le dojo', on: play }]);
  }

  host.addEventListener('click', (e) => {
    const b = e.target.closest('.dj-setup button');
    if (!b) return;
    const d = b.dataset;
    if (d.lvl !== undefined) keep({ lvl: +d.lvl });
    else if (d.hands) keep({ hands: d.hands });
    else if (d.mode) keep({ mode: d.mode });
    else if (b.id === 'slower' || b.id === 'faster') keep({ factor: Math.min(MAX, Math.max(MIN, Math.round((P.factor + (b.id === 'faster' ? STEP : -STEP)) * 100) / 100)) });
    else return;
    setup();
  });

  /* petit son d'éclat, plus brillant pour un tir doré */
  function pop(gold) {
    if (E.sound && E.sound.enabled === false) return;
    const c = E.audio && E.audio(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(gold ? 1760 : 1320, t); o.frequency.exponentialRampToValueAtTime(gold ? 2640 : 1760, t + 0.06);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.14);
  }

  function showScore() {
    $('#dj-points').textContent = fmt(tally.points);
    const m = tally.combo >= 30 ? 4 : tally.combo >= 20 ? 3 : tally.combo >= 10 ? 2 : 1;
    $('#dj-combo').textContent = tally.combo >= 2 ? 'Série ' + tally.combo + (m > 1 ? ' · ×' + m : '') : '';
    setLife(bossBox, tally.hits, tally.need);
  }

  function play() {
    stopAll();
    const v = version();
    const tl = buildTimeline(v, { hands: twoHands() && P.hands === 'd' ? 'd' : undefined });
    tally = createTally(tl.notes.length);
    scoreBox.hidden = false; bossBox.innerHTML = bossBar(tally.need, { wins: 0, need: 1, me: kid ? avatarFigure(store) : '' }); showScore();
    const cues = cuesOf(v, tl);
    const makeFall = (canvas, o) => createDojoFall(canvas, { ...o, cues,
      onHit: (n, gold) => { tally.hit(gold); pop(gold); showScore(); },
      onMiss: () => { tally.miss(); showScore(); },
      onCue: (text) => ctx.say?.(text) });
    view = mount(host, {
      tl, span: buildTimeline(v), mode: P.mode, factor: P.mode === 'rythme' ? P.factor : 1, kid, names: true, fingers: false, makeFall,
      src: () => ctx.input?.source?.() || 'ecran', latency: (x) => store.latency?.(x) || 0,
      lightsOn: () => input().lights !== false, metroOn: () => input().metro !== false, lightsMode: 'all', fall: true,
      onDone: (res) => later(() => alive && finish(res), 400), onPause: () => paused()
    });
    pauseBtn.hidden = false;
    foot.innerHTML = '';
    if (P.mode === 'rythme') { view.start(); return; }
    /* entraînement : « 3, 2, 1, Go ! » avant le départ */
    const box = document.createElement('div');
    box.className = 'dj-count'; box.id = 'dj-count'; host.appendChild(box);
    ['3', '2', '1', 'Go !'].forEach((label, i) => timers.push(later(() => { box.textContent = label; }, i * COUNT_MS)));
    timers.push(later(() => { box.remove(); if (alive && view) view.start(); }, 4 * COUNT_MS));
  }

  function paused() {
    if (!view) return;
    buttons([{ id: 'dj-resume', html: ICON.play + 'Reprendre', on: () => { foot.innerHTML = ''; view.resume(); } },
      { id: 'dj-quit', cls: 'btn quiet', html: 'Réglages', on: setup }]);
  }

  function finish() {
    pauseBtn.hidden = true;
    const s = tally.summary();
    const coins = dojoReward(store, id, s, kid, P.mode); // avant recordDojo : la prime lit « déjà gagné en Combat »
    const record = store.recordDojo(id, { points: s.points, combo: s.combo, won: s.won, mode: P.mode });
    view?.stop(); view = null;
    host.innerHTML = '<div class="dj-end' + (s.won ? ' won' : '') + '">' + (kid && s.won ? '<div class="dj-duo">' + avatarFigure(store, { mood: 'salut' }) + kaze('salut') + '</div>' : kaze(s.won ? 'salut' : 'defi')) +
      '<h2 class="display" id="dj-verdict">' + (s.won ? 'Kaze est vaincu !' : 'Kaze t’attend : reviens t’entraîner !') + '</h2>' +
      (record ? '<p class="dj-record">Nouveau record !</p>' : '') +
      (coins ? '<p class="dj-coins">+' + coins + (coins === 1 ? ' pièce' : ' pièces') + '</p>' : '') +
      '<div class="dj-stats"><div><b>' + fmt(s.points) + '</b><small>points</small></div><div><b>' + s.combo + '</b><small>meilleure série</small></div>' +
      '<div><b>' + s.golden + '</b><small>tirs dorés</small></div><div><b>' + s.hits + '/' + s.total + '</b><small>cibles</small></div></div></div>';
    if (s.won) ctx.say?.(kid ? 'Bravo, tu as vaincu Kaze !' : 'Kaze est vaincu.');
    buttons([{ id: 'dj-again', html: ICON.restart + 'Rejouer', on: play }, { id: 'dj-setup', cls: 'btn quiet', html: 'Réglages', on: setup }]);
  }

  pauseBtn.innerHTML = ICON.pause;
  pauseBtn.addEventListener('click', () => { if (view?.pause()) paused(); });
  $('#close').addEventListener('click', back);
  setup();
  return () => { alive = false; stopAll(); };
}
