/* Écran de jeu (#jeu-ID) : le morceau de la leçon, étape par étape. L'appli choisit le mode et la vitesse ;
   un seul bouton pendant l'essai, « Plus lent ». Après chaque essai, le professeur fait une remarque précise
   et propose, si besoin, de retravailler la mesure la plus ratée. */
import { h, esc, ICON, confirmSheet } from '../ui/dom.js';
import { lessonById as lookup } from '../lessons/index.js';
import { buildTimeline, slice, beatMs } from '../play/timeline.js';
import { mountPlayView } from '../play/view.js';
import { createLights } from '../ui/lights.js';
import { analyse, weakBars, drillSteps, stalledBars } from '../teacher.js';
import { STAGES, stagesFor, validates, stallAllowed, helped as moreHelp } from '../lessons/stages.js';
import { openPause } from '../ui/pause.js';
import { starsFor } from '../lessons/score.js';
import { streakBadge } from '../ui/kid.js';
import { kaze, KAZE } from '../ui/characters.js';
import { bossBar, setLife } from '../ui/boss.js';
import { createRecorder } from '../play/recorder.js';

/** Décision après un essai d'étape (logique pure). */
export function afterTry({ stage, index, count, kind, passes = 0, need = 2, helped = false }, accuracy, factor) {
  const stars = starsFor(accuracy);
  const validated = !helped && validates(stage, { stars, factor });
  const slowed = stage.mode !== 'attente' && factor < stage.factor - 1e-9;
  const last = index === count - 1;
  let p = passes, coins = 0, done = false;
  if (validated && kind === 'enfant' && last) { p = passes + 1; coins = 5; done = p >= need; }
  else if (validated) done = last;
  return { stars, validated, slowed, passes: p, coins, done, again: validated && kind === 'enfant' && last && !done, ...(helped ? { helped } : {}) };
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
 *  piece = { id, song, stages, bonus, need, progress(), setProgress(p), weakKey, onTry(acc, index, factor), finish(stars, acc), exit, backTo,
 *            tools? : { open(), record(rec), replay() } (onglet Morceaux : « Travailler », enregistrement des essais en rythme) } */
export function renderPiece(root, ctx, piece) {
  const { id, song, stages, bonus } = piece;
  const kid = ctx.kid(), kind = kid ? 'enfant' : 'adulte', store = ctx.store;
  const tl = buildTimeline(song);
  const mount = ctx.playView || mountPlayView;
  const S = { idx: bonus ? 0 : Math.min(piece.progress().stage, stages.length - 1), factor: 1, view: null, prev: null,
    fails: 0, drill: null, streak: 0, touched: false, timers: new Set(), rec: null, hits: 0, over: null };
  /* duel contre Kaze : enfant, dernière étape, ni retravail ni défi bonus */
  const isDuel = () => kid && !S.drill && !bonus && S.idx === stages.length - 1;
  const later = (fn, ms) => { const t = setTimeout(() => { S.timers.delete(t); fn(); }, ms); S.timers.add(t); };

  h(root, '<header class="lbar play-head"><button class="icon-btn" id="close" aria-label="Quitter">' + ICON.close + '</button>' +
    '<div class="ph-text"><b class="display">' + esc(song.title) + '</b><span id="sub"></span></div><div class="ph-dots" id="dots"></div>' +
    '<button class="icon-btn" id="pause"></button></header>' +
    '<section class="play-host" id="host"></section><footer class="play-foot" id="foot"></footer>');
  const host = root.querySelector('#host'), foot = root.querySelector('#foot'), pauseBtn = root.querySelector('#pause');
  const stage = () => stages[S.idx];
  /* apprendre par parties : une étape peut porter une partie (ses mesures, avec leurs vrais numéros) */
  /* main droite seule, main gauche seule (chapitre 3) : l'étape porte hands, la timeline ne garde que cette main */
  const byHand = new Map();
  const base = () => { const k = stage().hands; if (!k) return tl; if (!byHand.has(k)) byHand.set(k, buildTimeline(song, { hands: k })); return byHand.get(k); };
  const cur = () => (stage().part ? slice(base(), stage().from, stage().to, { keep: true }) : base());
  const wholeStart = stages.filter((s) => s.part).length;
  const groups = [...new Set(stages.map((s) => s.group || s.id))];
  S.factor = stage().factor; /* tempo de l'étape ; « Plus lent » le baisse */
  /* aides de l'essai : celles de l'étape, sauf si on en a choisi d'autres (feuille de pause) */
  const aids = () => ({ lights: S.over?.lights ?? stage().lights ?? 'all', names: S.over?.names ?? !!stage().names });
  const input = () => store.data.input;
  /* le même bouton : « Pause » pendant l'essai, « Réglages » entre deux essais */
  const mark = (on) => { pauseBtn.setAttribute('aria-label', on ? 'Pause' : 'Réglages'); pauseBtn.innerHTML = on ? ICON.pause : ICON.tune; };

  function header() {
    const st = stage();
    root.querySelector('#sub').textContent = S.drill
      ? 'Mesure ' + S.drill.bar + ' · ' + S.drill.streak + ' réussite' + (S.drill.streak > 1 ? 's' : '') + ' sur ' + S.drill.step.goal
      : bonus ? 'Défi bonus · ' + st.label : st.part ? st.label
        : 'Étape ' + (S.idx - wholeStart + 1) + ' sur ' + (stages.length - wholeStart) + ' · ' + st.label;
    /* une pastille par partie, puis une par étape */
    const g = groups.indexOf(st.group || st.id);
    root.querySelector('#dots').innerHTML = groups.map((_, i) => '<i class="' + (i < g ? 'done' : i === g ? 'now' : '') + '"></i>').join('');
  }

  function mountView() {
    S.view?.stop(); unstall();
    const st = stage(), d = S.drill, a = aids();
    const seg = d ? slice(base(), d.step.from, d.step.to) : cur();
    S.view = mount(host, {
      tl: seg, span: tl, mode: st.mode, tempo: tl.tempo, factor: d ? d.step.factor : S.factor, names: a.names, fingers: st.fingers, kid,
      lightsMode: a.lights, fall: st.fall !== false && input().fall !== false, metroOn: () => input().metro !== false,
      src: () => ctx.input?.source?.() || 'ecran', latency: (x) => ctx.store.latency?.(x) || 0, kid, lightsOn: () => input().lights !== false,
      onDone: (res) => (S.drill ? afterDrill(res) : card(res)), onPause: () => showPause(true), onNote,
      /* 2.23 : le morceau attend l'élève (en rythme sous 100 %, hors retravail ; l'enfant toujours) */
      waitOn: () => stallAllowed(stage()) && !S.drill && (kid || input().wait !== false), onStall, onStallEnd: unstall
    });
    header();
  }

  /* 2.23 : l'essai est figé sur la note attendue ; il n'est pas enregistré */
  function onStall({ names }) {
    S.rec?.stop(); S.rec = null;
    unstall();
    host.insertAdjacentHTML('beforeend', '<div class="tcard stall" role="status"><p class="remark">Je t’attends : joue ' + esc(names.join(' + ')) + '</p></div>');
  }
  function unstall() { host.querySelectorAll('.tcard.stall').forEach((c) => c.remove()); }

  /* la feuille « Pause » (essai figé) ou « Réglages » (entre deux essais) */
  function showPause(playing) {
    const v = S.view;
    const on = playing && (v.paused?.() || (v.running?.() && v.pause()));
    if (on) { S.rec?.stop(); S.rec = null; } /* un essai mis en pause n'est pas enregistré */
    const st = stage(), a = aids();
    let redo = false;
    const apply = (t) => {
      if (!t) return false;
      const changed = t.factor !== S.factor || t.lights !== a.lights || t.names !== a.names;
      S.factor = t.factor; S.over = { lights: t.lights, names: t.names };
      return changed;
    };
    openPause({
      kid, playing: !!on, quitLabel: 'Quitter',
      trial: S.drill ? null : { factor: S.factor, ...a },
      prefs: { lights: input().lights !== false, fall: input().fall !== false, metro: input().metro !== false, ...(kid ? {} : { wait: input().wait !== false }) },
      helped: bonus || S.drill ? null : (t) => moreHelp(st, t),
      onResume: () => S.view.resume(),
      onRestart: (t) => { apply(t); mountView(); play(); },
      onClose: (t) => { if (apply(t) || redo) intro(); },
      onQuit: () => ctx.go(piece.exit),
      onPref: (k, val) => {
        store.setInput({ [k]: val });
        if (k === 'lights' && !val) try { window.Engine?.midi?.allOff(); } catch (e) { /* câble débranché */ }
        if (k !== 'lights' && k !== 'wait') redo = true;
      }
    });
  }

  function onNote(v) {
    S.touched = true;
    if (!kid) return;
    if (v === 'hit') setLife(root.querySelector('.play-head .boss'), ++S.hits, tl.notes.length);
    S.streak = v === 'hit' ? S.streak + 1 : v === 'wrong' ? 0 : S.streak;
    streakBadge(root.querySelector('.play-head'), S.streak);
  }

  function buttons(list) {
    foot.innerHTML = list.map((b) => '<button class="' + (b.cls || 'btn') + '" id="' + b.id + '"' + (b.off ? ' disabled' : '') + '>' + b.html + '</button>').join('');
    list.forEach((b) => foot.querySelector('#' + b.id)?.addEventListener('click', b.on));
  }

  const clearCards = () => host.querySelectorAll('.tcard').forEach((c) => c.remove());

  function intro() {
    mountView(); mark(false);
    const st = stage();
    /* enfant, dernière étape : le boss est un duel contre Kaze (la carte part dès qu'on joue) */
    const duel = isDuel();
    clearCards(); root.querySelector('.play-head .boss')?.remove();
    if (duel) host.insertAdjacentHTML('beforeend', '<div class="tcard duel" role="status">' + kaze('defi') +
      '<p class="remark">' + KAZE + ' te défie : joue le morceau deux fois sans faute !</p></div>');
    ctx.say(S.drill ? (kid ? 'Défi : la mesure ' + S.drill.bar + ' !' : 'On travaille la mesure ' + S.drill.bar + ', plus lentement.')
      : (kid ? (duel ? KAZE + ' te défie ! ' : '') : 'Étape ' + (S.idx + 1) + ' : ') + st.label + '.');
    const listenFirst = !kid && !S.drill && st.mode === 'attente';
    buttons([
      ...(listenFirst ? [{ id: 'listen', cls: 'btn quiet', html: 'Écouter d’abord', on: listen }] : []),
      { id: 'go', html: ICON.play + 'Jouer', on: play },
      ...(!listenFirst && !S.drill ? [{ id: 'listen', cls: 'link', html: 'Écouter', on: listen }] : []),
      ...(piece.tools && !S.drill && !bonus ? [{ id: 'tools', cls: 'link', html: 'Travailler', on: piece.tools.open }] : []),
      ...(piece.skipParts && st.part && !S.drill ? [{ id: 'skip-parts', cls: 'link', html: 'Passer les parties', on: piece.skipParts }] : [])
    ]);
  }

  /* enregistre l'essai en rythme du morceau entier (onglet Morceaux), depuis le premier temps */
  function record() {
    S.rec?.stop(); S.rec = null;
    if (!piece.tools || S.drill || stage().part || stage().mode !== 'rythme' || !S.view.t0) return;
    S.rec = createRecorder({ engine: window.Engine });
    S.rec.start(S.view.t0());
  }

  function play() {
    clearCards();
    S.view.start(); mark(true);
    record();
    S.hits = 0;
    root.querySelector('.play-head .boss')?.remove();
    if (isDuel()) pauseBtn.insertAdjacentHTML('beforebegin', bossBar(tl.notes.length, { wins: piece.progress().passes, need: piece.need }));
    buttons([{ id: 'slower', cls: 'btn quiet', html: 'Plus lent', off: S.drill || S.view.factor() <= 0.5 + 1e-9, on: slower }]);
  }

  function slower() {
    S.factor = S.view.slower();
    if (S.view.running?.()) { record(); S.hits = 0; setLife(root.querySelector('.play-head .boss'), 0, tl.notes.length); }
    const b = foot.querySelector('#slower'); if (b && S.factor <= 0.5 + 1e-9) b.disabled = true;
  }

  /* écoute : le morceau joué au tempo de l'étape, touches allumées (écran et Casio) */
  function listen() {
    const E = window.Engine, beat = beatMs(tl.tempo, stage().mode === 'attente' ? 0.85 : S.factor), seg = cur();
    const lights = createLights({ midi: E.midi, kb: S.view.kb, enabled: () => store.data.input.lights !== false });
    buttons([{ id: 'skip', cls: 'btn quiet', html: 'Passer', on: () => { S.timers.forEach(clearTimeout); S.timers.clear(); lights.clear(); intro(); } }]);
    seg.notes.forEach((n) => later(() => { E.sound.play(n.m, 80); lights.show([n.m], n.h); later(() => E.sound.stop(n.m), n.d * beat * 0.9); }, 400 + n.t * beat));
    later(() => { lights.clear(); intro(); }, 400 + seg.beats * beat + 300);
  }

  function card(res) {
    mark(false);
    const st = stage(), prog = piece.progress();
    const help = !bonus && moreHelp(st, aids());
    const r = afterTry({ stage: st, index: S.idx, count: stages.length, kind, passes: prog.passes, need: piece.need, helped: help }, res.accuracy, S.factor);
    const seg = cur(), t = analyse(seg, res, S.prev, { kid });
    S.prev = res;
    const notes = S.rec ? S.rec.stop() : null; S.rec = null;
    const recorded = !!(notes?.length && res.mode === 'rythme');
    if (recorded) piece.tools.record({ acc: res.accuracy, at: Date.now(), f: S.factor, tempo: tl.tempo, notes });
    if (!bonus) {
      const weak = weakBars(seg, res);
      weak.forEach((w) => store.addWeak({ lesson: piece.weakKey, bar: w.bar, misses: w.misses }));
      /* 2.23 : une mesure où le morceau a attendu deux fois est une mesure faible */
      stalledBars(res).forEach((bar) => store.addWeak({ lesson: piece.weakKey, bar,
        misses: Math.max(weak.find((w) => w.bar === bar)?.misses || 0, 2 * res.stalls.filter((s) => s.bar === bar).length) }));
      piece.onTry(res.accuracy, S.idx, S.factor);
    }
    S.fails = r.validated ? 0 : S.fails + 1;
    const n = res.stalls?.length || 0;
    const extra = (r.helped ? '<p class="muted">Essai d’entraînement : tu avais ajouté des aides.</p>'
      : r.slowed && r.stars >= 2 ? '<p class="muted">Réussi à ' + pct(S.factor) + ' du tempo. Prochain essai un peu plus vite.</p>' : '') +
      (n ? '<p class="muted">Je t’ai attendu ' + (n === 1 ? 'une fois' : n + ' fois') + '.</p>' : '');
    /* duel : Kaze à côté du bilan (en dessous, la carte déborderait sur le clavier du téléphone) */
    const duel = isDuel();
    const boss = duel ? '<p class="muted">' + (!r.validated ? 'Pas encore…' : r.done ? KAZE + ' s’incline. Bravo !' : 'Touché ! Encore une manche.') + '</p>'
      : r.again ? '<p class="muted">Encore une fois.</p>' : '';
    const body = '<div class="t-stars">' + starRow(r.stars) + '</div>' +
      '<b class="t-acc">Précision ' + pct(res.accuracy) + '</b><p class="remark">' + esc(t.text) + '</p>' + extra + boss;
    host.querySelector('.tcard')?.remove();
    host.insertAdjacentHTML('beforeend', duel ? '<div class="tcard duel" role="status">' + kaze(r.done ? 'salut' : 'defi') + '<div class="t-body">' + body + '</div></div>'
      : '<div class="tcard" role="status">' + body + '</div>');
    ctx.say(t.text);
    if (bonus) return bonusEnd(r);
    if (r.validated) piece.setProgress({ stage: S.idx + 1, passes: r.passes });
    if (r.coins) store.addCoins(r.coins);
    if (r.done) return finish(r.stars, res.accuracy);
    cardButtons(r, t);
    if (piece.tools && stalledBars(res).length) {
      foot.insertAdjacentHTML('beforeend', '<button class="link" id="loop">Travailler en boucle</button>');
      foot.querySelector('#loop').addEventListener('click', () => ctx.go('#boucle-' + id));
    }
    if (recorded) {
      foot.insertAdjacentHTML('beforeend', '<button class="link" id="replay">Réécouter mon essai</button>');
      foot.querySelector('#replay').addEventListener('click', piece.tools.replay);
    }
  }

  function cardButtons(r, t) {
    if (r.validated && !r.again) return buttons([{ id: 'next', html: 'Étape suivante', on: () => { S.idx++; S.prev = null; S.over = null; S.factor = stage().factor; intro(); } }]);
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
    S.drill = { bar, steps: drillSteps(base(), bar), si: 0, streak: 0, tries: 0 };
    S.drill.step = S.drill.steps[0];
    host.querySelector('.tcard')?.remove();
    intro();
  }

  function afterDrill(res) {
    mark(false);
    const d = S.drill, ok = starsFor(res.accuracy) >= 2;
    const msg = ok ? (kid ? 'Bien joué !' : 'Réussi.') : analyse(slice(base(), d.step.from, d.step.to), res, null, { kid }).text;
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

  pauseBtn.addEventListener('click', () => showPause(true));
  root.querySelector('#close').addEventListener('click', async () => {
    if (S.touched && !(await confirmSheet({ title: 'Quitter le morceau ?', text: 'Les étapes réussies sont gardées.', yes: 'Quitter', no: 'Continuer' }))) return;
    ctx.go(piece.exit);
  });
  intro();

  return function cleanup() {
    S.view?.stop(); S.rec?.stop(); S.timers.forEach(clearTimeout); S.timers.clear();
    try { window.Engine?.midi?.allOff(); } catch (e) { /* câble débranché */ }
    ctx.voice.hush();
    document.querySelector('.sheet')?.remove();
  };
}
