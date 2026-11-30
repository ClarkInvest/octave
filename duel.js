/* Le duel : deux joueurs sur le même appareil, 3 manches, chacun à son niveau (palier).
   Et les défis lancés : battre le score de l'autre sur un morceau, quand on veut. */
(function () {
  'use strict';
  const A = window.App, MU = window.Music, E = window.Engine, M = window.Mascots;
  const T = (kid, adult) => (A.isKid() ? kid : adult);
  const prof = (id) => A.DB.profiles.find((x) => x.id === id);
  const tierOf = (p) => (window.Tiers ? window.Tiers.level(p).n : 1);
  const NAMES = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const ROUNDS = [
    { id: 'lecture', name: 'Lecture éclair', help: ['Nomme 10 notes le plus vite possible.', 'Nommer 10 notes le plus vite possible.'] },
    { id: 'echo', name: 'Écho', help: ['Écoute une petite mélodie et rejoue-la.', 'Écouter une mélodie et la rejouer.'] },
    { id: 'morceau', name: 'Morceau', help: ['8 mesures d\'un morceau de ton niveau.', '8 mesures d\'un morceau de votre palier.'] }
  ];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- niveau de chaque manche selon le palier ---------- */
  function lecturePool(t) {
    const nat = (lo, hi) => { const r = []; for (let m = lo; m <= hi; m++) if (!E.isBlack(m)) r.push(m); return r; };
    if (t <= 1) return nat(60, 79).map((m) => [m, 'sol']);
    if (t === 2) return nat(60, 81).map((m) => [m, 'sol']).concat(nat(48, 59).map((m) => [m, 'fa']));
    return nat(57, 84).map((m) => [m, 'sol']).concat(nat(40, 60).map((m) => [m, 'fa']));
  }
  function echoPool(t) {
    const base = [60, 62, 64, 65, 67];
    return t <= 1 ? base : t === 2 ? base.concat([69, 71, 72]) : t === 3 ? base.concat([57, 59, 69, 71, 72, 74]) : base.concat([57, 59, 61, 66, 69, 70, 71, 72, 74]);
  }
  const echoLen = (t) => [3, 4, 5, 6][Math.min(3, t - 1)];
  function songFor(p) {
    const t = tierOf(p), TI = window.Tiers;
    const L = MU.SONGS.filter((s) => !s.perso && !s.gen && !s.avent && !/^lv/.test(s.id) && s.kind !== 'exercice' && (!TI || TI.songOpen(p, s)));
    const at = L.filter((s) => s.level === t), below = L.filter((s) => s.level < t).sort((a, b) => b.level - a.level);
    return pick(at.length ? at : below.length ? below.slice(0, 4) : L.slice(0, 3));
  }

  /* ---------- état ---------- */
  const D = () => A.DB.duel;
  const tally = () => (A.DB.duels = A.DB.duels || { wins: {}, played: 0, draws: 0 });
  const chal = () => (A.DB.challenges = A.DB.challenges || []);
  function start(a, b) {
    A.DB.duel = { a, b, round: 0, turn: 0, phase: 'pass', res: [[null, null], [null, null], [null, null]], times: [[0, 0], [0, 0], [0, 0]], from: A.DB.current };
    A.save(); if (location.hash === '#duel') A.route(); else location.hash = '#duel';
  }
  const player = () => { const d = D(); return prof(d.turn === 0 ? d.a : d.b); };
  function record(score, time) {
    const d = D(); d.res[d.round][d.turn] = Math.max(0, Math.min(100, Math.round(score))); d.times[d.round][d.turn] = time || 0;
    if (d.turn === 0) d.turn = 1; else { d.turn = 0; d.round++; }
    d.phase = d.round >= 3 ? 'done' : 'pass';
    if (d.phase === 'done') finish();
    A.save();
  }
  /* gagnant d'une manche : 0, 1 ou -1 (égalité) ; en lecture, le plus rapide départage */
  function winner(k) {
    const d = D(), r = d.res[k];
    if (r[0] === null || r[1] === null) return null;
    if (r[0] !== r[1]) return r[0] > r[1] ? 0 : 1;
    if (k === 0 && d.times[0][0] !== d.times[0][1]) return d.times[0][0] < d.times[0][1] ? 0 : 1;
    return -1;
  }
  function points() { const pt = [0, 0]; [0, 1, 2].forEach((k) => { const w = winner(k); if (w === 0 || w === 1) pt[w]++; }); return pt; }
  function finish() {
    const d = D(), pt = points(), tl = tally(), pa = prof(d.a), pb = prof(d.b);
    tl.played++;
    if (pt[0] === pt[1]) { tl.draws++; A.addCoins(pa, 10); A.addCoins(pb, 10); d.win = -1; }
    else { const w = pt[0] > pt[1] ? 0 : 1, wp = w ? pb : pa, lp = w ? pa : pb; tl.wins[wp.id] = (tl.wins[wp.id] || 0) + 1; A.addCoins(wp, 20); A.addCoins(lp, 10); d.win = w; wp.stats = wp.stats || {}; wp.stats.duelWin = true; }
    d.pts = pt;
  }

  /* ---------- écran ---------- */
  function Screen() {
    const d = D();
    if (!d) return setup();
    /* la manche « morceau » s'est jouée dans l'écran de jeu : on la récupère ici */
    if (d.phase === 'pass') return pass();
    if (d.phase === 'play') return play();
    return results();
  }
  function head(sub) {
    return A.header() + '<div class="row"><a href="#accueil" class="icon-btn" aria-label="Retour à l\'accueil">' + A.ICON.back + '</a><div style="min-width:0"><div class="eyebrow">' + sub + '</div><div class="h2">Duel</div></div></div>';
  }
  function setup() {
    const ps = A.DB.profiles; if (ps.length < 2) { A.toast('Il faut deux joueurs pour un duel.'); A.go('accueil'); return; }
    const me = A.prof(), other = ps.find((x) => x.id !== me.id), tl = tally();
    const opt = (sel) => ps.map((x) => '<option value="' + x.id + '"' + (x.id === sel ? ' selected' : '') + '>' + A.esc(x.name) + '</option>').join('');
    A.shell('accueil', head(T('Chacun son tour', 'Deux joueurs, un appareil')) +
      '<div class="card du-setup"><div class="du-vs"><label><span class="label">Joueur 1</span><select id="dua">' + opt(me.id) + '</select></label><span class="du-x" aria-hidden="true">VS</span><label><span class="label">Joueur 2</span><select id="dub">' + opt(other.id) + '</select></label></div>' +
        '<ol class="du-rules">' + ROUNDS.map((r, k) => '<li><span class="du-n">' + (k + 1) + '</span><span><span class="label">' + r.name + '</span><span class="help">' + (A.isKid() ? r.help[0] : r.help[1]) + '</span></span></li>').join('') + '</ol>' +
        '<div class="help">' + T('Chacun joue à son niveau : c\'est juste ! La meilleure note gagne la manche.', 'Chacun joue à son palier : un débutant peut battre un joueur avancé. Le meilleur pourcentage remporte la manche.') + '</div>' +
        '<button class="btn" id="dugo">' + A.ICON.play + ' ' + T('Lancer le duel', 'Lancer le duel') + '</button></div>' +
      (tl.played ? '<div class="card"><div class="label">' + T('Les duels', 'Bilan des duels') + '</div><div class="du-tally">' + ps.map((x) => '<span><b>' + (tl.wins[x.id] || 0) + '</b> ' + A.esc(x.name) + '</span>').join('') + (tl.draws ? '<span><b>' + tl.draws + '</b> égalité' + (tl.draws > 1 ? 's' : '') + '</span>' : '') + '</div></div>' : ''));
    document.getElementById('dugo').onclick = () => { const a = document.getElementById('dua').value, b = document.getElementById('dub').value; if (a === b) { A.toast('Choisissez deux joueurs différents.'); return; } start(a, b); };
  }
  function scoreboard() {
    const d = D(), pa = prof(d.a), pb = prof(d.b), pt = points();
    return '<div class="du-board"><span class="du-p">' + A.esc(pa.name) + ' <b>' + pt[0] + '</b></span><span class="du-r">' + ROUNDS.map((r, k) => '<i class="' + (k < d.round ? 'done' : k === d.round ? 'now' : '') + '" title="' + r.name + '"></i>').join('') + '</span><span class="du-p"><b>' + pt[1] + '</b> ' + A.esc(pb.name) + '</span></div>';
  }
  function pass() {
    const d = D(), pl = player(), r = ROUNDS[d.round];
    /* on passe sur le profil du joueur dont c'est le tour (ses réglages, son thème, son niveau) */
    if (A.DB.current !== pl.id) { A.DB.current = pl.id; A.save(); A.route(); return; }
    A.shell('accueil', head('Manche ' + (d.round + 1) + ' sur 3 · ' + r.name) + scoreboard() +
      '<div class="card du-pass"><span class="du-face" style="color:var(--text)">' + M.svg(pl.mascot, 'happy', pl.wear || null) + '</span><div class="h1 du-name">' + A.esc(pl.name) + '</div>' +
        '<div class="help">' + (d.round === 0 && d.turn === 0 ? 'À toi de commencer, ' : 'Passe l\'appareil à ') + A.esc(pl.name) + ' · ' + (pl.mode === 'enfant' ? r.help[0] : r.help[1]) + '</div>' +
        '<div class="help">Niveau : ' + (window.Tiers ? window.Tiers.level(pl).name : '') + '</div>' +
        '<button class="btn" id="dumine">' + A.ICON.play + ' C\'est à moi !</button></div>' +
      '<button class="btn small ghost" id="duquit">Arrêter le duel</button>');
    document.getElementById('dumine').onclick = () => { E.audio(); if (r.id === 'morceau') launchSong(); else { d.phase = 'play'; A.save(); A.route(); } };
    document.getElementById('duquit').onclick = quit;
  }
  function quit() { const d = D(); if (d && d.from) A.DB.current = d.from; A.DB.duel = null; A.save(); A.go('accueil'); }
  function play() {
    const d = D(), r = ROUNDS[d.round];
    if (r.id === 'lecture') return lecture();
    if (r.id === 'echo') return echo();
    d.phase = 'pass'; A.save(); A.route();
  }

  /* ---------- manche 1 : lecture éclair ---------- */
  function lecture() {
    const pl = player(), t = tierOf(pl), pool = lecturePool(t);
    let prev = null; const qs = Array.from({ length: 10 }, () => { let q; do { q = pick(pool); } while (prev && q[0] === prev[0]); prev = q; return q; });
    let i = 0, ok = 0, t0 = 0, lock = false;
    A.shell('accueil', head('Manche 1 sur 3 · Lecture éclair') + scoreboard() +
      '<div class="card du-play"><div class="between"><span class="eyebrow" id="duc">Note 1 sur 10</span><span class="chip" id="dut">0,0 s</span></div><div class="staff-box du-staff" id="dus"></div>' +
      '<div class="du-names">' + NAMES.map((n) => '<button class="q-opt" data-n="' + n + '">' + n + '</button>').join('') + '</div>' +
      (['midi', 'micro'].includes(A.DB.input.source) ? '<div class="q-play">' + T('Tu peux aussi jouer la note sur ton piano', 'Vous pouvez aussi jouer la note sur le piano') + '</div>' : '') + '</div>');
    const st = document.getElementById('dus'), tick = setInterval(() => { if (t0) document.getElementById('dut').textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100);
    const show = () => { const [m, clef] = qs[i]; st.dataset.m = m; st.innerHTML = MU.staff({ notes: [{ m, d: 1 }], clef, width: 260, height: 140, gap: 12, top: 42, startX: 150, label: 'Note à nommer' }); document.getElementById('duc').textContent = 'Note ' + (i + 1) + ' sur 10'; lock = false; };
    const answer = (name) => {
      if (lock) return; lock = true;
      if (!t0) t0 = performance.now();
      const good = MU.natName(qs[i][0]), yes = name === good;
      if (yes) ok++;
      E.sound.blip(yes);
      const b = document.querySelector('.du-names [data-n="' + good + '"]'); if (b) { b.classList.add('good'); setTimeout(() => b.classList.remove('good'), 280); }
      if (!yes) { const w = document.querySelector('.du-names [data-n="' + name + '"]'); if (w) { w.classList.add('bad'); setTimeout(() => w.classList.remove('bad'), 280); } }
      i++;
      if (i >= qs.length) { clearInterval(tick); const time = Math.round((performance.now() - t0) / 100) / 10; setTimeout(() => { done(ok * 10, time, ok + ' / 10 en ' + String(time).replace('.', ',') + ' s'); }, 350); }
      else setTimeout(show, 300);
    };
    document.querySelectorAll('.du-names [data-n]').forEach((b) => b.onclick = () => { if (!t0) t0 = performance.now(); answer(b.dataset.n); });
    const canPlay = ['midi', 'micro'].includes(A.DB.input.source);
    if (canPlay) A.startInput();
    const off = canPlay ? E.on((ev) => { if (ev.type === 'on' && i < qs.length) { if (!t0) t0 = performance.now(); answer(E.isBlack(ev.midi) ? '?' : MU.natName(ev.midi)); } }) : () => {};
    A.onLeave(() => { clearInterval(tick); off(); if (canPlay) A.stopInput(); });
    t0 = performance.now(); show();
  }

  /* ---------- manche 2 : écho ---------- */
  function echo() {
    const pl = player(), t = tierOf(pl), pool = echoPool(t), len = echoLen(t);
    const mels = [0, 1, 2].map(() => { const r = []; let last = pick(pool); r.push(last); while (r.length < len) { const near = pool.filter((m) => m !== last && Math.abs(m - last) <= (t <= 1 ? 4 : 7)); last = pick(near.length ? near : pool); r.push(last); } return r; });
    let lo = Math.min.apply(null, pool) - 1, hi = Math.max.apply(null, pool) + 1;
    if (E.isBlack(lo)) lo--; if (E.isBlack(hi)) hi++;
    let k = 0, got = [], total = 0, ok = 0, listening = false, timers = [];
    A.shell('accueil', head('Manche 2 sur 3 · Écho') + scoreboard() +
      '<div class="card du-play"><div class="between"><span class="eyebrow" id="duc">Mélodie 1 sur 3</span><span class="chip" id="dup">' + len + ' notes</span></div>' +
      '<div class="du-dots" id="dud"></div><div class="help du-msg" id="dum">' + T('Écoute bien…', 'Écoutez…') + '</div>' +
      '<div class="row" style="justify-content:center"><button class="btn small ghost" id="durep">' + T('Réécouter', 'Réécouter') + '</button></div></div>' +
      '<div class="kbd-wrap"><div class="kbd exo-kbd" id="duk" aria-label="Clavier"></div></div>');
    const keys = window.Path.keyboard(document.getElementById('duk'), lo, hi, false);
    const dots = () => { document.getElementById('dud').dataset.m = mels[k].join(','); document.getElementById('dud').innerHTML = mels[k].map((_, j) => '<i class="' + (j < got.length ? (got[j] ? 'ok' : 'ko') : '') + '"></i>').join(''); };
    const playMel = () => {
      timers.forEach(clearTimeout); timers = []; listening = false; got = []; dots();
      document.getElementById('dum').textContent = T('Écoute bien…', 'Écoutez…');
      mels[k].forEach((m, j) => timers.push(setTimeout(() => { E.sound.play(m, 90); if (keys[m]) keys[m].classList.add('on'); timers.push(setTimeout(() => { E.sound.stop(m); if (keys[m]) keys[m].classList.remove('on'); }, 420)); }, 300 + j * 560)));
      /* avec le micro, on attend que le son de l'appareil se soit éteint avant d'écouter */
      const extra = A.DB.input.source === 'micro' ? 900 : 0;
      timers.push(setTimeout(() => { listening = true; document.getElementById('dum').textContent = T('À toi ! Rejoue la mélodie.', 'À vous : rejouez la mélodie.'); }, 300 + mels[k].length * 560 + extra));
    };
    let replays = 0;
    document.getElementById('durep').onclick = () => { if (replays >= 2) { A.toast('Deux réécoutes maximum'); return; } replays++; playMel(); };
    if (['midi', 'micro'].includes(A.DB.input.source)) A.startInput();
    const off = E.on((ev) => {
      if (ev.type !== 'on' || !listening) return;
      const want = mels[k][got.length]; got.push(ev.midi % 12 === want % 12); dots();
      if (got.length >= mels[k].length) {
        listening = false; const g = got.filter(Boolean).length; ok += g; total += mels[k].length;
        document.getElementById('dum').textContent = g === mels[k].length ? T('Parfait !', 'Parfait.') : g + ' / ' + mels[k].length;
        k++;
        if (k >= mels.length) timers.push(setTimeout(() => done(ok / total * 100, 0, ok + ' / ' + total + ' notes'), 900));
        else timers.push(setTimeout(() => { document.getElementById('duc').textContent = 'Mélodie ' + (k + 1) + ' sur 3'; replays = 0; playMel(); }, 1100));
      }
    });
    A.onLeave(() => { timers.forEach(clearTimeout); off(); A.stopInput(); });
    playMel();
  }

  /* fin d'un tour (manches 1 et 2) */
  function done(score, time, detail) {
    const d = D(), pl = player(), round = d.round;
    record(score, time);
    A.shell('accueil', head('Manche ' + (round + 1) + ' sur 3 · ' + ROUNDS[round].name) +
      '<div class="card du-pass"><span class="du-face" style="color:var(--text)">' + M.svg(pl.mascot, score >= 70 ? 'happy' : 'idle', pl.wear || null) + '</span><div class="h1">' + Math.round(score) + ' %</div><div class="help">' + A.esc(pl.name) + ' · ' + detail + '</div>' +
      '<button class="btn" id="dunext">' + (D().phase === 'done' ? 'Voir le résultat' : 'Suite') + '</button></div>');
    document.getElementById('dunext').onclick = () => A.route();
  }

  /* ---------- manche 3 : le morceau, dans l'écran de jeu ---------- */
  function launchSong() {
    const d = D(), pl = player(), s = songFor(pl); if (!s) { record(0, 0); A.route(); return; }
    const bars = Math.ceil(s.length / (s.bar || 4));
    pl.practice = pl.practice || {};
    d.await = { player: pl.id, song: s.id, old: pl.practice[s.id] || null, mode: A.DB.input.gameMode, speed: A.DB.input.gameSpeed };
    pl.practice[s.id] = Object.assign({}, pl.practice[s.id] || {}, { hand: 'tout', from: 1, to: Math.min(8, bars), loop: false, ramp: false });
    A.DB.input.gameMode = tierOf(pl) <= 1 ? 'tranquille' : 'defi'; A.DB.input.gameSpeed = 1;
    A.save(); location.hash = '#jeu-' + s.id;
  }
  function restore(aw) {
    const pl = prof(aw.player); if (!pl) return;
    if (aw.old) pl.practice[aw.song] = aw.old; else if (pl.practice) delete pl.practice[aw.song];
    A.DB.input.gameMode = aw.mode || 'tranquille'; A.DB.input.gameSpeed = aw.speed || 1;
  }
  window.addEventListener('octave:done', (e) => {
    const d = D(), ev = e.detail || {};
    if (d && d.await && ev.kind === 'song' && ev.song === d.await.song && A.DB.current === d.await.player) {
      const aw = d.await; d.await = null; restore(aw); d.back = { acc: ev.acc, song: aw.song };
      record(ev.acc, 0);
      return;
    }
    /* défis lancés : on relève un défi en jouant le morceau (pas en s'entraînant sur un passage) */
    if (ev.kind === 'song' && !ev.work) {
      const p = A.prof(); if (!p) return;
      chal().filter((c) => c.to === p.id && c.song === ev.song && !c.res).forEach((c) => {
        c.best = Math.max(c.best || 0, ev.acc);
        if (ev.acc > c.acc) { c.res = { acc: ev.acc, at: Date.now() }; A.addCoins(p, 15); p.stats = p.stats || {}; p.stats.chalWin = true; setTimeout(() => A.toast(T('Défi relevé ! ' + ev.acc + ' % contre ' + c.acc + ' %. +15 pièces', 'Défi relevé : ' + ev.acc + ' % contre ' + c.acc + ' % · +15 pièces')), 1200); }
        else setTimeout(() => A.toast(T('Pas encore : ' + ev.acc + ' % contre ' + c.acc + ' %. Réessaie !', 'Pas encore : ' + ev.acc + ' % contre ' + c.acc + ' %')), 1200);
      });
      A.save();
    }
  });
  /* bouton sur la carte de résultat du morceau */
  function resultBtn() {
    const d = D(); if (!d || !d.back) return '';
    return '<a class="btn du-back" href="#duel">' + (d.phase === 'done' ? 'Résultat du duel' : 'Retour au duel') + '</a>';
  }

  /* ---------- résultat ---------- */
  function results() {
    const d = D(), pa = prof(d.a), pb = prof(d.b), pt = d.pts || points();
    d.back = null;
    const w = d.win, wp = w === 0 ? pa : w === 1 ? pb : null;
    A.shell('accueil', head('Résultat') +
      '<div class="card du-final"><div class="du-faces"><span class="du-face' + (w === 0 ? ' win' : '') + '" style="color:var(--text)">' + M.svg(pa.mascot, w !== 1 ? 'happy' : 'idle', pa.wear || null) + '</span><span class="du-score">' + pt[0] + ' – ' + pt[1] + '</span><span class="du-face' + (w === 1 ? ' win' : '') + '" style="color:var(--text)">' + M.svg(pb.mascot, w !== 0 ? 'happy' : 'idle', pb.wear || null) + '</span></div>' +
        '<div class="h1 du-title">' + (wp ? A.esc(wp.name) + ' gagne !' : 'Égalité !') + '</div>' +
        '<table class="du-table"><thead><tr><th>Manche</th><th>' + A.esc(pa.name) + '</th><th>' + A.esc(pb.name) + '</th></tr></thead><tbody>' + ROUNDS.map((r, k) => { const x = winner(k); return '<tr><td>' + r.name + '</td><td' + (x === 0 ? ' class="w"' : '') + '>' + d.res[k][0] + ' %' + (k === 0 ? ' <span class="help">' + String(d.times[0][0]).replace('.', ',') + ' s</span>' : '') + '</td><td' + (x === 1 ? ' class="w"' : '') + '>' + d.res[k][1] + ' %' + (k === 0 ? ' <span class="help">' + String(d.times[0][1]).replace('.', ',') + ' s</span>' : '') + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<div class="help">' + (wp ? '+20 pièces pour ' + A.esc(wp.name) + ', +10 pour ' + A.esc((w === 0 ? pb : pa).name) + '.' : '+10 pièces chacun.') + '</div>' +
        '<div class="row" style="justify-content:center;flex-wrap:wrap"><button class="btn" id="duagain">Revanche</button><button class="btn ghost" id="duend">Terminer</button></div></div>');
    if (wp && window.Trophies) { window.Trophies.celebrate('confetti', 1800); setTimeout(() => window.Trophies.check(), 1000); }
    document.getElementById('duagain').onclick = () => { const a = d.b, b = d.a, from = d.from; A.DB.duel = null; start(a, b); A.DB.duel.from = from; A.save(); };
    document.getElementById('duend').onclick = quit;
  }
  A.screens.duel = Screen;

  /* ---------- défis lancés ---------- */
  function sendHtml(song, acc, stars) {
    const p = A.prof(), others = A.DB.profiles.filter((x) => x.id !== p.id && (!window.Tiers || window.Tiers.songOpen(x, MU.song(song)))); if (!others.length || !MU.song(song) || MU.song(song).gen) return '';
    return '<div class="du-send">' + others.map((x) => '<button class="btn small ghost" data-chal="' + x.id + '" data-song="' + song + '" data-acc="' + acc + '" data-stars="' + stars + '">' + T('Défier ', 'Lancer le défi à ') + A.esc(x.name) + '</button>').join('') + '</div>';
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chal]');
    if (b) {
      const p = A.prof(), to = prof(b.dataset.chal), list = chal();
      list.filter((c) => c.from === p.id && c.to === to.id && c.song === b.dataset.song && !c.res).forEach((c) => { c.res = { replaced: true, at: Date.now() }; c.seen = true; });
      list.push({ id: Date.now().toString(36), from: p.id, to: to.id, song: b.dataset.song, acc: +b.dataset.acc, stars: +b.dataset.stars, at: Date.now(), res: null });
      if (list.length > 40) list.splice(0, list.length - 40);
      A.save(); b.disabled = true; b.textContent = T('Défi envoyé à ', 'Défi lancé à ') + to.name;
      return;
    }
    const x = e.target.closest('[data-chalx]');
    if (x) { const c = chal().find((y) => y.id === x.dataset.chalx); if (c) { if (!c.res) c.res = { gaveUp: true, at: Date.now() }; c.seen = true; A.save(); } const card = x.closest('.du-chal'); if (card) card.remove(); }
  });
  /* cartes de l'accueil : défis à relever, défis relevés, et le bilan des duels */
  function homeCards(p) {
    p = p || A.prof(); if (!p || A.DB.profiles.length < 2) return '';
    const kid = A.isKid(), mine = chal().filter((c) => c.to === p.id && !c.res && MU.song(c.song)), beaten = chal().filter((c) => c.from === p.id && c.res && c.res.acc !== undefined && !c.seen && MU.song(c.song));
    const tl = tally(), others = A.DB.profiles.filter((x) => x.id !== p.id), o = others[0];
    let h = mine.slice(-3).map((c) => { const f = prof(c.from) || { name: '?' }; return '<div class="card du-chal"><div class="du-chal-ic" aria-hidden="true">VS</div><div style="min-width:0;flex:1"><div class="label">' + A.esc(f.name) + (kid ? ' te défie !' : ' vous défie') + '</div><div class="help">' + A.esc(MU.song(c.song).title) + ' : ' + c.acc + ' %' + (c.best ? ' · ' + (kid ? 'ton meilleur : ' : 'votre meilleur : ') + c.best + ' %' : '') + '</div></div><a class="btn small" href="#jeu-' + c.song + '">' + (kid ? 'Relever' : 'Relever') + '</a><button class="icon-btn small" data-chalx="' + c.id + '" aria-label="Abandonner ce défi">×</button></div>'; }).join('');
    h += beaten.slice(-2).map((c) => { const t2 = prof(c.to) || { name: '?' }; return '<div class="card du-chal done"><div class="du-chal-ic" aria-hidden="true">★</div><div style="min-width:0;flex:1"><div class="label">' + A.esc(t2.name) + (kid ? ' a battu ton score !' : ' a battu votre score') + '</div><div class="help">' + A.esc(MU.song(c.song).title) + ' : ' + c.res.acc + ' % contre ' + c.acc + ' %</div></div><a class="btn small ghost" href="#jeu-' + c.song + '">' + (kid ? 'Revanche' : 'Rejouer') + '</a><button class="icon-btn small" data-chalx="' + c.id + '" aria-label="Fermer">×</button></div>'; }).join('');
    h += '<a class="card du-home" href="#duel"><div class="row" style="gap:4px"><span class="icon-btn du-i">' + A.esc(p.name[0]) + '</span><span class="du-x" aria-hidden="true">VS</span><span class="icon-btn du-i">' + A.esc(o.name[0]) + '</span></div><div style="flex:1;min-width:0"><div class="label">' + (kid ? 'Duel contre ' + A.esc(o.name) : 'Duel') + '</div><div class="help">' +
      (tl.played ? A.esc(p.name) + ' ' + (tl.wins[p.id] || 0) + ' – ' + (tl.wins[o.id] || 0) + ' ' + A.esc(o.name) : (kid ? '3 manches, chacun à son niveau. Qui va gagner ?' : '3 manches, chacun à son palier')) + '</div></div><span class="tb-go" aria-hidden="true">›</span></a>';
    return h;
  }

  if (window.Trophies) window.Trophies.TROPHIES.push(
    { id: 'duel', name: 'Champion du duel', kid: 'Champion du duel', desc: 'Gagner un duel', shape: 'cup', tier: 'argent', glyph: 'VS', coins: 30, test: (p) => !!(p.stats && p.stats.duelWin) },
    { id: 'defi-releve', name: 'Défi relevé', kid: 'Défi relevé', desc: 'Battre le score d\'un autre joueur sur un défi', shape: 'flame', tier: 'bronze', glyph: '!', coins: 20, test: (p) => !!(p.stats && p.stats.chalWin) });

  window.Duel = { start, resultBtn, sendHtml, homeCards, songFor, lecturePool, echoPool, echoLen, state: D };
})();
