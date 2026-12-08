/* Boucle sur un passage (#boucle-ID) : on choisit les mesures, puis le passage se rejoue en rythme, tout seul,
   un peu plus vite à chaque réussite (play/loop.js). Ne change ni les étoiles ni les étapes ;
   les mesures ratées vont dans les points faibles. Enfant : « Entraînement en boucle », avec quelques pièces. */
import { h, esc, ICON } from '../ui/dom.js';
import { songById as lookup, songPage } from '../songs/index.js';
import { buildTimeline, slice } from '../play/timeline.js';
import { mountPlayView } from '../play/view.js';
import { createScoreView } from '../play/score-view.js';
import { songStagesFor } from '../lessons/stages.js';
import { starsFor } from '../lessons/score.js';
import { weakBars } from '../teacher.js';
import { createLoopPace, defaultPassage, loopCoins } from '../play/loop.js';
import { openPause } from '../ui/pause.js';

const pct = (x) => Math.round(x * 100) + ' %';

export function render(root, ctx, id) {
  const song = (ctx.songById || lookup)(id);
  if (!song) { ctx.go('#morceaux'); return null; }
  const kid = ctx.kid(), store = ctx.store, key = 'morceau:' + id;
  const tl = buildTimeline(song);
  const stages = songStagesFor(kid ? 'enfant' : 'adulte');
  const st = stages[Math.min(store.song(id).stage, stages.length - 1)];
  const mount = ctx.playView || mountPlayView;
  const title = kid ? 'Entraînement en boucle' : 'Boucle sur un passage';
  let view = null, pace = null, S = null, over = null;
  const input = () => store.data.input;
  const aids = () => ({ lights: over?.lights ?? st.lights ?? 'all', names: over?.names ?? !!st.names });

  h(root, '<header class="lbar play-head"><button class="icon-btn" id="close" aria-label="Retour au morceau">' + ICON.close + '</button>' +
    '<div class="ph-text"><b class="display">' + esc(title) + '</b><span id="sub">' + esc(song.title) + '</span></div>' +
    '<button class="icon-btn" id="pause" aria-label="Pause" hidden>' + ICON.pause + '</button></header>' +
    '<section class="play-host" id="host"></section><footer class="play-foot" id="foot"></footer>');
  const host = root.querySelector('#host'), foot = root.querySelector('#foot'), sub = root.querySelector('#sub');
  const pauseBtn = root.querySelector('#pause');

  function buttons(list) {
    foot.innerHTML = list.map((b) => '<button class="' + (b.cls || 'btn') + '" id="' + b.id + '">' + b.html + '</button>').join('');
    list.forEach((b) => foot.querySelector('#' + b.id).addEventListener('click', b.on));
  }
  const select = (sid, value, label) => {
    let o = '';
    for (let b = 1; b <= Math.max(1, tl.bars); b++) o += '<option value="' + b + '"' + (b === value ? ' selected' : '') + '>' + b + '</option>';
    return '<label class="field"><span>' + label + '</span><select id="' + sid + '">' + o + '</select></label>';
  };

  function setup() {
    view?.stop(); view = null; pauseBtn.hidden = true;
    const p = S ? { from: S.from, to: S.to } : defaultPassage(tl, store.current()?.weak || [], key);
    sub.textContent = song.title;
    host.innerHTML = '<div class="loop-setup"><p>' + (kid ? 'Choisis le passage à t’entraîner. Il repart tout seul, de plus en plus vite !'
      : 'Choisis le passage à répéter. Il repart tout seul, un peu plus vite à chaque réussite.') + '</p>' +
      '<div class="fields">' + select('from', p.from, 'De la mesure') + select('to', p.to, 'à la mesure') + '</div>' +
      '<p class="muted">Le morceau a ' + tl.bars + ' mesure' + (tl.bars > 1 ? 's' : '') + '.</p><div class="score-box loop-score"></div></div>';
    const f = host.querySelector('#from'), t = host.querySelector('#to');
    /* la partition montre le passage choisi */
    const preview = () => createScoreView(host.querySelector('.loop-score'), slice(tl, +f.value, +t.value), { names: st.names, fingers: false }).show(0);
    f.addEventListener('change', () => { if (+t.value < +f.value) t.value = f.value; preview(); });
    t.addEventListener('change', () => { if (+f.value > +t.value) f.value = t.value; preview(); });
    preview();
    buttons([{ id: 'go', html: ICON.play + 'Jouer en boucle', on: go }]);
  }

  function go() {
    let from = +host.querySelector('#from').value, to = +host.querySelector('#to').value;
    if (to < from) [from, to] = [to, from];
    pace = createLoopPace();
    S = { from, to, passes: 0, wins: 0, best: 0, top: 0, last: null, seg: slice(tl, from, to) };
    pass();
  }

  function header() {
    sub.textContent = S.last ? 'Passage ' + S.passes + ' · ' + pct(S.last.acc) + ' · vitesse ' + pct(S.last.f)
      : 'Mesures ' + S.from + ' à ' + S.to + ' · vitesse ' + pct(pace.factor());
  }

  function pass() {
    view?.stop();
    const a = aids();
    view = mount(host, {
      tl: S.seg, span: tl, mode: 'rythme', tempo: tl.tempo, factor: pace.factor(), names: a.names, fingers: st.fingers, kid,
      lightsMode: a.lights, fall: st.fall !== false && input().fall !== false, metroOn: () => input().metro !== false,
      src: () => ctx.input?.source?.() || 'ecran', latency: (x) => ctx.store.latency?.(x) || 0, kid, lightsOn: () => input().lights !== false,
      onDone: done, onPause: showPause, onNote() {}
    });
    view.start();
    pauseBtn.hidden = false;
    header();
    buttons([{ id: 'slower', cls: 'btn quiet', html: 'Plus lent', on: () => { pace.slower(); pass(); } },
      { id: 'stop', html: 'Arrêter', on: stopLoop }]);
  }

  function done(res) {
    const stars = starsFor(res.accuracy), f = pace.factor();
    S.passes++;
    if (stars >= 2) { S.wins++; S.top = Math.max(S.top, f); }
    S.best = Math.max(S.best, res.accuracy);
    S.last = { acc: res.accuracy, f };
    weakBars(S.seg, res).forEach((w) => store.addWeak({ lesson: key, bar: w.bar + S.from - 1, misses: w.misses }));
    pace.after(stars);
    pass();
  }

  /* pause : le passage se fige ; un réglage changé le fait repartir du début */
  function showPause() {
    if (!view || !(view.paused?.() || view.pause?.())) return;
    openPause({
      kid, playing: true, quitLabel: 'Arrêter',
      trial: { factor: pace.factor(), ...aids() },
      prefs: { lights: input().lights !== false, fall: input().fall !== false, metro: input().metro !== false },
      helped: null,
      onResume: () => view?.resume(),
      onRestart: (t) => { pace.set(t.factor); over = { lights: t.lights, names: t.names }; pass(); },
      onClose() {},
      onQuit: stopLoop,
      onPref: (k, val) => {
        store.setInput({ [k]: val });
        if (k === 'lights' && !val) try { window.Engine?.midi?.allOff(); } catch (e) { /* câble débranché */ }
      }
    });
  }

  function stopLoop() {
    view?.stop(); view = null; pauseBtn.hidden = true;
    try { window.Engine?.midi?.allOff(); } catch (e) { /* câble débranché */ }
    const coins = kid ? loopCoins(S.wins) : 0;
    if (coins) store.addCoins(coins);
    const lines = !S.passes ? ['Aucun passage terminé.']
      : [S.passes + ' passage' + (S.passes > 1 ? 's' : '') + ' joué' + (S.passes > 1 ? 's' : '') + ', dont ' + S.wins + ' réussi' + (S.wins > 1 ? 's' : '') + '.',
        'Meilleure précision : ' + pct(S.best) + (S.top ? ', vitesse atteinte : ' + pct(S.top) + ' du tempo.' : '.')];
    if (coins) lines.push('+' + coins + ' pièce' + (coins > 1 ? 's' : '') + ' !');
    host.innerHTML = '<div class="tcard" role="status"><p class="remark">Mesures ' + S.from + ' à ' + S.to + '</p>' +
      lines.map((l) => '<p>' + esc(l) + '</p>').join('') + '</div>';
    sub.textContent = song.title;
    buttons([{ id: 'back', html: 'Retour au morceau', on: () => ctx.go(songPage(id)) },
      { id: 'again', cls: 'link', html: 'Changer de passage', on: setup }]);
  }

  pauseBtn.addEventListener('click', showPause);
  root.querySelector('#close').addEventListener('click', () => ctx.go(songPage(id)));
  setup();
  return () => { view?.stop(); document.querySelector('.sheet')?.remove(); try { window.Engine?.midi?.allOff(); } catch (e) { /* câble débranché */ } };
}
