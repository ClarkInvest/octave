/* Écran de jeu (#jeu-ID) : le morceau de la leçon, étape par étape. L'appli choisit le mode et la vitesse ;
   un seul bouton pendant l'essai, « Plus lent ». Après chaque essai, le professeur fait une remarque précise
   et propose, si besoin, de retravailler la mesure la plus ratée. */
import { h, esc, ICON, confirmSheet } from '../ui/dom.js';
import { lessonById as lookup } from '../lessons/index.js';
import { buildTimeline, slice, beatMs } from '../play/timeline.js';
import { mountPlayView } from '../play/view.js';
import { createLights } from '../ui/lights.js';
import { analyse, weakBars, drillSteps } from '../teacher.js';
import { STAGES, stagesFor, validates } from '../lessons/stages.js';
import { starsFor } from '../lessons/score.js';
import { streakBadge } from '../ui/kid.js';
import { kaze, KAZE } from '../ui/characters.js';

/** Décision après un essai d'étape (logique pure). */
export function afterTry({ stage, index, count, kind, passes = 0, need = 2 }, accuracy, factor) {
  const stars = starsFor(accuracy);
  const validated = validates(stage, { stars, factor });
  const slowed = stage.mode !== 'attente' && factor < stage.factor - 1e-9;
  const last = index === count - 1;
  let p = passes, coins = 0, done = false;
  if (validated && kind === 'enfant' && last) { p = passes + 1; coins = 5; done = p >= need; }
  else if (validated) done = last;
  return { stars, validated, slowed, passes: p, coins, done, again: validated && kind === 'enfant' && last && !done };
}

const pct = (x) => Math.round(x * 100) + ' %';
const starRow = (n) => [1, 2, 3].map((k) => ICON.star.replace('<svg', '<svg class="' + (k <= n ? 'on' : '') + '"')).join('');

/** Le défi bonus est demandé par l'écran de résultat ; on le lit une seule fois. */
export function takeBonus() {
  const b = sessionStorage.getItem('octave2.bonus') === '1';
  sessionStorage.removeItem('octave2.bonus');
  return b;
}

/* Écran de jeu d'une leçon (#jeu-ID) : son morceau, avec les étapes de la leçon. */
export function render(root, ctx, id) {
  const L = (ctx.lessonById || lookup)(id);
  if (!L || !L.song) { ctx.go('#accueil'); return null; }
  const kind = ctx.kid() ? 'enfant' : 'adulte', store = ctx.store, bonus = takeBonus();
  return renderPiece(root, ctx, {
    id, song: L.song, bonus, stages: bonus ? [STAGES.r100] : stagesFor(L, kind), need: L.enfant?.passes || 2,
    progress: () => store.lesson(id), setProgress: (p) => store.setProgress(id, p), weakKey: id,
    onTry() {}, exit: '#accueil', backTo: 'à l’accueil',
    finish(stars, accuracy) {
      store.recordLesson(id, { stars, best: accuracy });
      store.setProgress(id, { part: 0 });
      sessionStorage.setItem('octave2.last', JSON.stringify({ id, stars, accuracy }));
    }
  });
}

/** Un morceau à jouer, étape par étape (leçon ou onglet Morceaux).
 *  piece = { id, song, stages, bonus, need, progress(), setProgress(p), weakKey, onTry(acc, index), finish(stars, acc), exit, backTo } */
export function renderPiece(root, ctx, piece) {
  const { id, song, stages, bonus } = piece;
  const kid = ctx.kid(), kind = kid ? 'enfant' : 'adulte', store = ctx.store;
  const tl = buildTimeline(song);
  const mount = ctx.playView || mountPlayView;
  const S = { idx: bonus ? 0 : Math.min(piece.progress().stage, stages.length - 1), factor: 1, view: null, prev: null,
    fails: 0, drill: null, streak: 0, touched: false, timers: new Set() };
  const later = (fn, ms) => { const t = setTimeout(() => { S.timers.delete(t); fn(); }, ms); S.timers.add(t); };

  h(root, '<header class="lbar play-head"><button class="icon-btn" id="close" aria-label="Quitter">' + ICON.close + '</button>' +
    '<div class="ph-text"><b class="display">' + esc(song.title) + '</b><span id="sub"></span></div><div class="ph-dots" id="dots"></div></header>' +
    '<section class="play-host" id="host"></section><footer class="play-foot" id="foot"></footer>');
  const host = root.querySelector('#host'), foot = root.querySelector('#foot');
  const stage = () => stages[S.idx];
  S.factor = stage().factor; /* tempo de l'étape ; « Plus lent » le baisse */

  function header() {
    const st = stage();
    root.querySelector('#sub').textContent = S.drill
      ? 'Mesure ' + S.drill.bar + ' · ' + S.drill.streak + ' réussite' + (S.drill.streak > 1 ? 's' : '') + ' sur ' + S.drill.step.goal
      : bonus ? 'Défi bonus · ' + st.label : 'Étape ' + (S.idx + 1) + ' sur ' + stages.length + ' · ' + st.label;
    root.querySelector('#dots').innerHTML = stages.map((_, i) => '<i class="' + (i < S.idx ? 'done' : i === S.idx ? 'now' : '') + '"></i>').join('');
  }

  function mountView() {
    S.view?.stop();
    const st = stage(), d = S.drill;
    const seg = d ? slice(tl, d.step.from, d.step.to) : tl;
    S.view = mount(host, {
      tl: seg, mode: st.mode, tempo: tl.tempo, factor: d ? d.step.factor : S.factor, names: st.names, fingers: st.fingers, kid,
      lightsMode: st.lights || 'all', fall: st.fall !== false,
      src: () => ctx.input?.source?.() || 'ecran', lightsOn: () => store.data.input.lights !== false,
      onDone: (res) => (S.drill ? afterDrill(res) : card(res)), onAbort: interrupted, onNote
    });
    header();
  }

  function onNote(v) {
    S.touched = true;
    if (!kid) return;
    S.streak = v === 'hit' ? S.streak + 1 : v === 'wrong' ? 0 : S.streak;
    streakBadge(root.querySelector('.play-head'), S.streak);
  }

  function buttons(list) {
    foot.innerHTML = list.map((b) => '<button class="' + (b.cls || 'btn') + '" id="' + b.id + '"' + (b.off ? ' disabled' : '') + '>' + b.html + '</button>').join('');
    list.forEach((b) => foot.querySelector('#' + b.id)?.addEventListener('click', b.on));
  }

  const clearCards = () => host.querySelectorAll('.tcard').forEach((c) => c.remove());

  function intro() {
    mountView();
    const st = stage();
    /* enfant, dernière étape : le boss est un duel contre Kaze (la carte part dès qu'on joue) */
    const duel = kid && !S.drill && !bonus && S.idx === stages.length - 1;
    clearCards();
    if (duel) host.insertAdjacentHTML('beforeend', '<div class="tcard duel" role="status">' + kaze('defi') +
      '<p class="remark">' + KAZE + ' te défie : joue le morceau deux fois sans faute !</p></div>');
    ctx.say(S.drill ? (kid ? 'Défi : la mesure ' + S.drill.bar + ' !' : 'On travaille la mesure ' + S.drill.bar + ', plus lentement.')
      : (kid ? (duel ? KAZE + ' te défie ! ' : '') : 'Étape ' + (S.idx + 1) + ' : ') + st.label + '.');
    const listenFirst = !kid && !S.drill && st.mode === 'attente';
    buttons([
      ...(listenFirst ? [{ id: 'listen', cls: 'btn quiet', html: 'Écouter d’abord', on: listen }] : []),
      { id: 'go', html: ICON.play + 'Jouer', on: play },
      ...(!listenFirst && !S.drill ? [{ id: 'listen', cls: 'link', html: 'Écouter', on: listen }] : [])
    ]);
  }

  function play() {
    clearCards();
    S.view.start();
    buttons([{ id: 'slower', cls: 'btn quiet', html: 'Plus lent', off: S.drill || S.view.factor() <= 0.5 + 1e-9, on: slower }]);
  }

  function slower() {
    S.factor = S.view.slower();
    const b = foot.querySelector('#slower'); if (b && S.factor <= 0.5 + 1e-9) b.disabled = true;
  }

  /* écoute : le morceau joué au tempo de l'étape, touches allumées (écran et Casio) */
  function listen() {
    const E = window.Engine, beat = beatMs(tl.tempo, stage().mode === 'attente' ? 0.85 : S.factor);
    const lights = createLights({ midi: E.midi, kb: S.view.kb, enabled: () => store.data.input.lights !== false });
    buttons([{ id: 'skip', cls: 'btn quiet', html: 'Passer', on: () => { S.timers.forEach(clearTimeout); S.timers.clear(); lights.clear(); intro(); } }]);
    tl.notes.forEach((n) => later(() => { E.sound.play(n.m, 80); lights.show([n.m], n.h); later(() => E.sound.stop(n.m), n.d * beat * 0.9); }, 400 + n.t * beat));
    later(() => { lights.clear(); intro(); }, 400 + tl.beats * beat + 300);
  }

  function interrupted() {
    host.querySelector('.tcard')?.remove();
    host.insertAdjacentHTML('beforeend', '<div class="tcard"><p class="remark">Essai interrompu. On reprend ?</p></div>');
    buttons([{ id: 'resume', html: 'Reprendre', on: play }]);
  }

  function card(res) {
    const st = stage(), prog = piece.progress();
    const r = afterTry({ stage: st, index: S.idx, count: stages.length, kind, passes: prog.passes, need: piece.need }, res.accuracy, S.factor);
    const t = analyse(tl, res, S.prev, { kid });
    S.prev = res;
    if (!bonus) {
      weakBars(tl, res).forEach((w) => store.addWeak({ lesson: piece.weakKey, bar: w.bar, misses: w.misses }));
      piece.onTry(res.accuracy, S.idx);
    }
    S.fails = r.validated ? 0 : S.fails + 1;
    const extra = r.slowed && r.stars >= 2 ? '<p class="muted">Réussi à ' + pct(S.factor) + ' du tempo. Prochain essai un peu plus vite.</p>' : '';
    const duel = r.again && kid; /* Kaze à côté du bilan : en dessous, la carte déborderait sur le clavier du téléphone */
    const boss = !r.again ? '' : kid ? '<p class="muted">Pas mal… Encore une fois !</p>' : '<p class="muted">Encore une fois.</p>';
    const body = '<div class="t-stars">' + starRow(r.stars) + '</div>' +
      '<b class="t-acc">Précision ' + pct(res.accuracy) + '</b><p class="remark">' + esc(t.text) + '</p>' + extra + boss;
    host.querySelector('.tcard')?.remove();
    host.insertAdjacentHTML('beforeend', duel ? '<div class="tcard duel" role="status">' + kaze('defi') + '<div class="t-body">' + body + '</div></div>'
      : '<div class="tcard" role="status">' + body + '</div>');
    ctx.say(t.text);
    if (bonus) return bonusEnd(r);
    if (r.validated) piece.setProgress({ stage: S.idx + 1, passes: r.passes });
    if (r.coins) store.addCoins(r.coins);
    if (r.done) return finish(r.stars, res.accuracy);
    cardButtons(r, t);
  }

  function cardButtons(r, t) {
    if (r.validated && !r.again) return buttons([{ id: 'next', html: 'Étape suivante', on: () => { S.idx++; S.prev = null; S.factor = stage().factor; intro(); } }]);
    if (r.again) return buttons([{ id: 'again', html: 'Rejouer', on: () => { S.factor = stage().factor; intro(); play(); } }]);
    const weak = t.bar;
    /* ralenti mais réussi : on remonte d'un cran vers le tempo prévu */
    const up = () => { if (r.slowed && r.stars >= 2) S.factor = Math.min(stage().factor, Math.round((S.factor + 0.1) * 100) / 100); };
    const list = [{ id: 'again', html: r.slowed && r.stars >= 2 ? 'Rejouer un peu plus vite' : 'Rejouer', cls: t.slower || S.fails >= 2 ? 'btn quiet' : 'btn', on: () => { up(); mountView(); play(); } },
      { id: 'slow2', html: 'Plus lent', cls: t.slower || S.fails >= 2 ? 'btn' : 'btn quiet', off: S.factor <= 0.5 + 1e-9,
        on: () => { S.factor = Math.max(0.5, Math.round((S.factor - 0.1) * 100) / 100); mountView(); play(); } }];
    if (weak) list.push({ id: 'drill', cls: 'link', html: kid ? 'Défi : la mesure ' + weak + ', deux fois sans faute !' : 'Travailler la mesure ' + weak, on: () => startDrill(weak) });
    buttons(list);
  }

  function startDrill(bar) {
    S.drill = { bar, steps: drillSteps(tl, bar), si: 0, streak: 0, tries: 0 };
    S.drill.step = S.drill.steps[0];
    host.querySelector('.tcard')?.remove();
    intro();
  }

  function afterDrill(res) {
    const d = S.drill, ok = starsFor(res.accuracy) >= 2;
    const msg = ok ? (kid ? 'Bien joué !' : 'Réussi.') : analyse(slice(tl, d.step.from, d.step.to), res, null, { kid }).text;
    d.tries++; d.streak = ok ? d.streak + 1 : 0;
    const enough = d.streak >= d.step.goal || d.tries >= d.step.max;
    if (enough) { d.si++; d.streak = 0; d.tries = 0; d.step = d.steps[d.si]; }
    if (!d.step) { S.drill = null; S.prev = null; intro(); return; }
    header();
    host.insertAdjacentHTML('beforeend', '<div class="tcard"><p class="remark">' + esc(msg) + '</p></div>');
    buttons([{ id: 'again', html: enough ? 'Continuer' : 'Encore', on: () => { mountView(); play(); } }]);
  }

  function finish(stars, accuracy) {
    piece.finish(stars, accuracy);
    foot.innerHTML = '';
    later(() => ctx.go('#resultat-' + id), 600);
  }

  function bonusEnd(r) {
    if (r.validated) store.addCoins(5);
    buttons([{ id: 'home', html: (r.validated ? 'Bravo, retour ' : 'Retour ') + piece.backTo, on: () => ctx.go(piece.exit) },
      { id: 'again', cls: 'link', html: 'Réessayer', on: () => { mountView(); play(); } }]);
  }

  root.querySelector('#close').addEventListener('click', async () => {
    if (S.touched && !(await confirmSheet({ title: 'Quitter le morceau ?', text: 'Les étapes réussies sont gardées.', yes: 'Quitter', no: 'Continuer' }))) return;
    ctx.go(piece.exit);
  });
  intro();

  return function cleanup() {
    S.view?.stop(); S.timers.forEach(clearTimeout); S.timers.clear();
    try { window.Engine?.midi?.allOff(); } catch (e) { /* câble débranché */ }
    ctx.voice.hush();
    document.querySelector('.sheet')?.remove();
  };
}
