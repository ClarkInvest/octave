/* Écran de jeu : notes qui tombent + partition, modes Tranquille et Défi. */
(function () {
  'use strict';
  const A = window.App, E = window.Engine, M = window.Mascots, MU = window.Music;

  /* les étapes d'un morceau, adaptées à ce qu'il contient */
  function ladderFor(base) {
    const both = MU.hasBoth(base), S = window.Simplify, V = S ? S.versions(base.id) : [], v1 = V.find((x) => x.lvl === 1);
    const st = (id, title, sub, o) => Object.assign({ id, title, sub, aides: 'toutes', mode: 'tranquille', speed: 0.7 }, o);
    const L = both ? [
      st('rh', 'Main droite, lente', 'Tranquille · 70\u00a0%', { hand: 'droite' }),
      st('lh', 'Main gauche, lente', 'Tranquille · 70\u00a0%', { hand: 'gauche' }),
      st('both-slow', 'Deux mains, lentes', 'Tranquille · 70\u00a0%', { hand: 'tout' }),
      st('both-defi', 'Deux mains en rythme', 'Défi · 85\u00a0%', { hand: 'tout', mode: 'defi', speed: 0.85, aides: 'quelques' }),
      st('final', 'Défi final', 'Défi · 100\u00a0% · sans aides', { hand: 'tout', mode: 'defi', speed: 1, aides: 'aucune' })
    ] : [].concat(
      v1 ? [st('facile', 'Version facile', 'Tranquille · 85 % · ' + v1.n + ' notes', { version: v1.id, speed: 0.85 })] : [],
      [st('slow', 'Lent, avec les aides', 'Tranquille · 70\u00a0%'),
        st('defi', 'En rythme', 'Défi · 85\u00a0%', { mode: 'defi', speed: 0.85, aides: 'quelques' }),
        st('final', 'Défi final', 'Défi · 100\u00a0% · sans aides', { mode: 'defi', speed: 1, aides: 'aucune' })]);
    return L.concat([st('libre', 'Libre', 'Vos réglages', { aides: null })]);
  }

  /* pour le coach : les étapes d'un morceau et où en est le joueur */
  window.Ladder = {
    base: (id) => (window.Simplify ? window.Simplify.baseOf(id) : id),
    info(p, id) {
      const base = this.base(id), s = MU.song(base);
      if (!s || s.gen || s.mod || s.avent) return null;
      const steps = ladderFor(MU.hands(s)), ls = ((p || A.prof()).ladder || {})[base] || { done: {} };
      const idx = (sid) => steps.findIndex((x) => x.id === sid);
      const next = steps.find((x) => x.id !== 'libre' && !(ls.done || {})[x.id]) || null;
      return { base, steps, ls, idx, next, mastered: !!ls.mastered, both: MU.hasBoth(MU.hands(s)) };
    },
    /* « l'étape 2 : main gauche, lente » */
    name(info, sid) { const k = info.idx(sid); return k < 0 ? '' : 'l\'étape ' + (k + 1) + ' : ' + info.steps[k].title.toLowerCase(); },
    set(p, id, sid) { const b = this.base(id); p.ladder = p.ladder || {}; const L = p.ladder[b] = p.ladder[b] || { done: {}, cur: null }; L.open = L.open || {}; if (sid !== 'libre') L.open[sid] = 1; L.cur = sid; }
  };

  function Game(param) {
    /* l'id d'un morceau peut contenir des tirets (md-valse1…) : on prend le plus long début qui existe */
    const raw = String(param || '').split('-');
    let cut = raw.length; while (cut > 1 && !MU.song(raw.slice(0, cut).join('-'))) cut--;
    const parts = [raw.slice(0, cut).join('-')].concat(raw.slice(cut)), concert = parts[1] === 'concert';
    const song = MU.fingers(MU.hands(MU.song(parts[0]) || MU.SONGS[0]));
    /* étape d'un cours « Apprendre ce morceau » : réglages imposés par le cours */
    const course = parts[1] === 'cours' && window.Course ? window.Course.stepOf(song, +parts[2]) : null;
    /* révision espacée d'un passage (#jeu-id-passage-de-à) ou lecture à vue du jour (#jeu-lv…-lecture) */
    const RV = window.Review, passage = parts[1] === 'passage' && RV ? { from: +parts[2] || 1, to: +parts[3] || +parts[2] || 1 } : null;
    const lecture = !!song.lecture || parts[1] === 'lecture';
    /* ouvert depuis un objectif (parcours, calendrier de l'Avent) : le morceau original, en « Libre », sans toucher aux étapes */
    const goalLibre = parts[1] === 'libre';
    const p = A.prof(), kid = A.isKid(), DB = A.DB;
    const rvItem = passage ? (RV.list(p).find((x) => x.s === song.id && x.from === passage.from && x.to === passage.to) || null) : null;
    /* vitesse : toujours un multiple de 5 %, et propre à chaque morceau */
    const snap5 = (v) => Math.round((+v || 1) * 20) / 20;
    const st = { mode: concert ? 'defi' : course ? course.mode : (DB.input.gameMode || 'tranquille'), speed: snap5(course ? course.speed : ((p.practice || {})[parts[0]] || {}).speed || 1), metro: DB.input.metro !== false, fingers: DB.input.fingers !== false, accomp: !!DB.input.accomp, names: !!DB.input.staffNames, zones: DB.input.zones !== false, hands: DB.input.hands !== undefined ? DB.input.hands : DB.input.source !== 'ecran', skin: DB.input.skin || 'clair', view: DB.input.gview || 'both', accStyle: DB.input.accStyle || 'piano' };
    /* paliers : morceau ou mode pas encore débloqué → page du palier qui l'ouvre */
    const TI = window.Tiers;
    if (TI && !lecture && !TI.songOpen(p, song)) { const n = TI.tierOfSong(song); A.toast(TI.lockMsg(n)); location.replace('#palier-' + n + '-morceaux'); return; }
    if (TI && lecture && !TI.feat(p, 'lecture')) { A.toast(TI.lockMsg(2)); location.replace('#palier-2-modes'); return; }
    if (TI && st.accStyle !== 'piano' && !TI.feat(p, st.accStyle)) st.accStyle = 'piano';
    const canFast = !TI || TI.feat(p, 'vite');
    if (!canFast && st.speed > 1) st.speed = 1;
    const back = course ? '#apprendre-' + song.id : A.prevHash && A.prevHash.indexOf('jeu') !== 0 ? '#' + A.prevHash : '#morceaux';
    const micro = () => DB.input.source === 'micro';

    /* mesures */
    const both = MU.hasBoth(song), bar = song.bar || 4, pickup = song.pickup || 0;
    const measureOf = (t) => (t < pickup - 1e-6 ? 0 : Math.floor((t - pickup) / bar + 1e-6) + 1);
    const totalBars = Math.max(1, measureOf(Math.max(0, song.length - 0.001)));
    const barStart = (k) => (k <= 1 ? 0 : pickup + (k - 1) * bar);

    /* réglages de travail, gardés par joueur et par morceau */
    p.practice = p.practice || {};
    const pr = Object.assign({ hand: 'tout', from: 1, to: totalBars, loop: false, ramp: false }, concert ? {} : course ? course.pr : p.practice[song.id] || {});
    const others = DB.profiles.filter((x) => x.id !== p.id);
    if (passage) Object.assign(pr, { hand: 'tout', from: passage.from, to: passage.to, loop: true, ramp: true });
    if (lecture) Object.assign(pr, { hand: 'tout', from: 1, to: totalBars, loop: false, ramp: false });
    if (passage) st.speed = snap5(RV.speedFor(rvItem));
    if (lecture) Object.assign(st, { view: 'score', names: false, fingers: false, zones: false, hands: false, accomp: false });
    if (!both || (pr.hand === 'duo' && !others.length)) pr.hand = 'tout';
    if (!pr.duo || !DB.profiles.find((x) => x.id === pr.duo.d) || !DB.profiles.find((x) => x.id === pr.duo.g)) {
      const kidP = DB.profiles.find((x) => x.mode === 'enfant'), adultP = DB.profiles.find((x) => x.mode !== 'enfant' && x !== kidP);
      pr.duo = { d: (kidP || p).id, g: (adultP && adultP.id !== (kidP || p).id ? adultP : others[0] || p).id };
    }
    const duo = () => pr.hand === 'duo';
    const prof = (id) => DB.profiles.find((x) => x.id === id) || p;
    pr.from = Math.max(1, Math.min(totalBars, pr.from)); pr.to = Math.max(pr.from, Math.min(totalBars, pr.to || totalBars));
    /* ---------- étapes du morceau : de la main droite lente jusqu'au défi final ---------- */
    const SIMP = window.Simplify, baseId = SIMP ? SIMP.baseOf(song.id) : song.id, baseSong = MU.hands(MU.song(baseId) || song);
    const LAD = !course && !passage && !lecture && !concert && !song.gen && !baseSong.mod && !baseSong.avent && !(DB.duel && DB.duel.await) ? ladderFor(baseSong) : [];
    p.ladder = p.ladder || {};
    const LS = LAD.length ? (p.ladder[baseId] = p.ladder[baseId] || { done: {}, cur: null }) : null;
    if (LS && !LS.open) LS.open = {};
    const stepOpen = (k) => k === 0 || LAD[k].id === 'libre' || !!LS.done[LAD[k - 1].id] || !!LS.open[LAD[k].id] || !!LS.done[LAD[k].id];
    let step = null;
    if (LS) {
      let k = goalLibre ? LAD.length - 1 : LAD.findIndex((x) => x.id === LS.cur);
      if (k < 0 || !stepOpen(k)) { k = LAD.findIndex((x, i) => x.id !== 'libre' && !LS.done[x.id] && stepOpen(i)); if (k < 0) k = LAD.findIndex((x) => x.id === 'final'); }
      step = LAD[k]; if (!goalLibre) LS.cur = step.id;
      const want = step.version || baseId;
      if (step.id !== 'libre' && want !== song.id) { A.save(); location.replace('#jeu-' + want); return; }
      if (step.id !== 'libre') {
        pr.hand = both ? step.hand || 'tout' : 'tout'; pr.from = 1; pr.to = totalBars; pr.loop = false; pr.ramp = false;
        st.mode = step.mode; st.speed = Math.min(canFast ? 1.5 : 1, step.speed); st.aides = step.aides;
      }
    }
    /* aides visuelles : Toutes (doigtés, repères des mains), Quelques-unes (noms des notes), Aucune (rien ne s'allume) */
    if (!st.aides) st.aides = DB.input.aides || 'toutes';
    let handsPref = st.hands;
    function applyAides() {
      if (lecture) return;
      const a = st.aides; st.fingers = a === 'toutes'; st.zones = a === 'toutes'; st.names = kid && a === 'toutes'; st.nuit = a === 'aucune';
      st.hands = a === 'aucune' ? false : handsPref;
    }
    applyAides();
    /* les réglages actuels correspondent-ils à l'étape ? */
    const stepMatch = () => !step || step.id === 'libre' || (pr.from === 1 && pr.to === totalBars && !pr.loop && (!both || pr.hand === (step.hand || 'tout')) && st.mode === step.mode && st.speed >= step.speed - 0.001 && (step.aides !== 'aucune' || st.aides === 'aucune') && song.id === (step.version || baseId));
    const practicing = () => pr.from > 1 || pr.to < totalBars || pr.hand !== 'tout';
    const savePr = () => { if (course || passage || lecture || (step && step.id !== 'libre')) return; p.practice[song.id] = { hand: pr.hand, from: pr.from, to: pr.to, loop: pr.loop, ramp: pr.ramp, duo: pr.duo, speed: st.speed }; A.save(); };

    /* tessiture du clavier : octaves entières autour du morceau */
    const ms = song.notes.map((n) => n.m);
    /* clavier resserré autour du morceau (touches plus larges, notes plus lisibles) :
       on commence sur un Do ou un Fa, on finit sur un Mi ou un Si, avec un minimum de touches */
    let lo = Math.min(...ms) - 1, hi = Math.max(...ms) + 1;
    while (lo % 12 !== 0 && lo % 12 !== 5) lo--;
    while (hi % 12 !== 4 && hi % 12 !== 11) hi++;
    const minW = window.innerWidth < 640 ? 10 : Math.max(15, Math.ceil((window.innerWidth - 150) / 56)), wc = () => { let n = 0; for (let m = lo; m <= hi; m++) if (!E.isBlack(m)) n++; return n; };
    let side = 0; while (wc() < minW) { if (side++ % 2) { lo--; while (E.isBlack(lo)) lo--; } else { hi++; while (E.isBlack(hi)) hi++; } }
    const whites = []; for (let m = lo; m <= hi; m++) if (!E.isBlack(m)) whites.push(m);
    const ww = 100 / whites.length;
    const geo = {};
    whites.forEach((m, i) => { geo[m] = { x: i * ww, w: ww, black: false }; });
    for (let m = lo; m <= hi; m++) if (E.isBlack(m)) { const i = whites.indexOf(m - 1); geo[m] = { x: (i + 1) * ww - ww * 0.32, w: ww * 0.64, black: true }; }

    /* passage joué : notes du passage, celles de l'autre main sont jouées par l'appli (auto) */
    let view = [], groups = [], sgroups = [], vlen = 0, t0 = 0;
    function build() {
      t0 = barStart(pr.from); const t1 = pickup + pr.to * bar;
      const mine = pr.hand === 'droite' ? 'd' : pr.hand === 'gauche' ? 'g' : null;
      view = song.notes.filter((n) => n.t >= t0 - 1e-6 && n.t < t1 - 1e-6).map((n) => ({ m: n.m, t: +(n.t - t0).toFixed(4), d: n.d, h: n.h, f: n.f, fl: n.fl, auto: !!mine && n.h !== mine }));
      /* accompagnement en fond (morceaux à une main) : joué par l'appli, ni affiché ni noté */
      if (st.accomp && !both) MU.accomp(song).forEach((n) => { if (n.t >= t0 - 1e-6 && n.t < t1 - 1e-6) view.push({ m: n.m, t: +(n.t - t0).toFixed(4), d: Math.min(n.d, t1 - n.t), h: 'g', vel: n.vel, auto: true, acc: true, bass: !!n.bass }); });
      view.sort((a, b) => a.t - b.t || a.m - b.m);
      vlen = view.reduce((a, n) => Math.max(a, n.t + n.d), 0);
      const group = (list) => { const out = []; list.forEach((n) => { const g = out.length && Math.abs(out[out.length - 1].t - n.t) < 1e-6 ? out[out.length - 1] : null; if (g) g.notes.push(n); else out.push({ t: n.t, notes: [n] }); }); return out; };
      groups = group(view.filter((n) => !n.auto)); sgroups = group(view.filter((n) => !n.acc));
      /* positions de la main : touche blanche sous le pouce (main droite) ou sous le petit doigt (main gauche) ;
         une note qui oblige à déplacer la main est marquée, pour prévenir avant qu'elle arrive */
      ['d', 'g'].forEach((h) => {
        let prev = null;
        view.filter((n) => !n.acc && n.h === h && n.f).sort((a, b) => a.t - b.t || a.m - b.m).forEach((n) => {
          n.base = h === 'd' ? MU.diat(n.m) - (n.f - 1) : MU.diat(n.m) - (5 - n.f);
          n.move = !!prev && prev.base !== n.base && n.t > prev.t + 1e-6;
          if (n.move) n.moveDir = n.base > prev.base ? 1 : -1;
          prev = n;
        });
      });
    }
    build();

    A.shell('morceaux',
      '<div class="game">' +
      '<div class="g-top"><a href="' + back + '" class="icon-btn" aria-label="Retour">' + A.ICON.back + '</a>' +
        '<div class="g-title"><div class="eyebrow">' + (concert ? (kid ? 'Concert de fin de monde' : 'Concert · fin du monde') : course ? 'Cours · étape ' + (course.n + 1) + ' : ' + A.esc(course.title) : passage ? (kid ? 'Passage à revoir · mesures ' : 'Révision · mesures ') + passage.from + ' à ' + passage.to : lecture ? (kid ? 'Lis et joue, sans écouter avant' : 'Lecture à vue · ' + new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })) : A.esc(song.by) + ' · Niveau ' + song.level) + '</div><div class="h2">' + A.esc(song.title) + '</div><div class="g-work" id="gwork" hidden></div></div>' +
        '<div class="g-ctrl"><div class="seg" role="group" aria-label="Mode de jeu"><button data-gm="tranquille">Tranquille</button><button data-gm="defi">Défi</button></div>' +
        '<div class="chip g-speed"><button class="icon-btn" id="slower" aria-label="Ralentir">−</button><span id="speed"></span><button class="icon-btn" id="faster" aria-label="Accélérer">+</button></div>' +
        '<button class="btn small ghost" id="listen">Écouter</button><button class="icon-btn g-viewbtn" id="gview"></button><button class="icon-btn" id="grot" aria-label="Tourner l\'écran (portrait ou paysage)">' + A.ICON.rotate + '</button></div></div>' +
      '<div class="g-staff' + (both ? ' grand' : '') + '" id="gstaff"></div>' +
      '<div class="g-area" id="garea"><canvas id="gcv"></canvas>' +
        '<div class="g-hud"><div class="g-prog"><i id="gprog"></i></div><div class="g-stats"><div><span class="eyebrow">Précision</span><b id="gacc">—</b></div><div><span class="eyebrow">Série</span><b id="gcombo" class="accent-text">0</b></div></div></div>' +
        '<div class="g-mascot" id="gmascot" style="color:var(--text)">' + M.svg(p.mascot) + '</div>' +
        '<div class="g-bubble" id="gbubble" hidden></div>' +
        '<button class="icon-btn g-pause" id="gpause" aria-label="Pause" hidden><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button>' +
        '<div class="g-overlay" id="gover"></div></div>' +
      '<div class="kbd-wrap g-kbd"><div class="kbd" id="gkbd" aria-label="Clavier"></div></div>' +
      '</div>');
    document.querySelector('.main').classList.add('main-game');
    /* affichage : notes qui tombent et partition, ou l'un des deux seulement */
    const VIEWS = { both: 'Notes et partition', notes: 'Notes qui tombent seules', score: 'Partition seule' };
    const svgI = (b) => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' + b + '</svg>';
    const VIEW_ICON = { both: svgI('<rect x="3" y="3" width="18" height="6" rx="1.5"/><path d="M7 13v8M12 15v6M17 12v9"/>'), notes: svgI('<path d="M6 3v12M12 7v12M18 4v10"/><path d="M3 21h18"/>'), score: svgI('<path d="M3 7h18M3 10.5h18M3 14h18M3 17.5h18"/><circle cx="9" cy="14" r="2" fill="currentColor"/><path d="M11 14V6"/>') };
    function setView(v) {
      st.view = VIEWS[v] ? v : 'both';
      const gm = document.querySelector('.game'); gm.classList.remove('v-both', 'v-notes', 'v-score'); gm.classList.add('v-' + st.view);
      const b = document.getElementById('gview');
      b.innerHTML = VIEW_ICON[st.view]; b.setAttribute('aria-label', 'Affichage : ' + VIEWS[st.view] + '. Toucher pour changer'); b.title = VIEWS[st.view];
    }
    setView(st.view);
    if (lecture) { document.getElementById('listen').style.display = 'none'; document.getElementById('gview').style.display = 'none'; document.querySelector('.game').classList.add('lecture'); }
    document.getElementById('gview').onclick = () => { const order = ['both', 'notes', 'score']; setView(order[(order.indexOf(st.view) + 1) % 3]); DB.input.gview = st.view; A.save(); A.toast(VIEWS[st.view]); requestAnimationFrame(() => fit()); };

    /* clavier */
    const kbd = document.getElementById('gkbd'), keyEls = {};
    kbd.innerHTML = Object.keys(geo).map((m) => {
      const g = geo[m];
      return '<div class="' + (g.black ? 'b' : 'w') + '" data-m="' + m + '" style="left:calc(' + g.x + '% + ' + (g.black ? 0 : 1) + 'px);width:calc(' + g.w + '% - ' + (g.black ? 0 : 2) + 'px)">' + (!g.black && m % 12 === 0 ? E.name(m) : '') + '</div>';
    }).join('');
    kbd.querySelectorAll('[data-m]').forEach((el) => { keyEls[el.dataset.m] = el; });
    const ptr = new Map();
    kbd.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('[data-m]'); if (!el) return;
      e.preventDefault(); try { kbd.setPointerCapture(e.pointerId); } catch (x) { /* ignoré */ }
      const m = +el.dataset.m; ptr.set(e.pointerId, m); E.sound.enabled = !micro(); E.screen.down(m);
    });
    const up = (e) => { const m = ptr.get(e.pointerId); if (m !== undefined) { E.screen.up(m); ptr.delete(e.pointerId); } };
    kbd.addEventListener('pointerup', up); kbd.addEventListener('pointercancel', up);

    /* état du jeu */
    const cv = document.getElementById('gcv'), area = document.getElementById('garea'), ctx2 = cv.getContext('2d');
    const over = document.getElementById('gover');
    /* les cartes (départ, pause, résultat) couvrent le jeu, mais laissent visibles le titre, le mode, la vitesse et « Écouter » */
    function placeOver() {
      const top = document.querySelector('.g-top'), game = document.querySelector('.game'); if (!top || !game) return;
      const r = top.getBoundingClientRect(), g = game.getBoundingClientRect();
      over.style.top = Math.max(0, Math.round(r.bottom + 8)) + 'px'; over.style.left = Math.round(g.left) + 'px'; over.style.right = Math.max(0, Math.round(window.innerWidth - g.right)) + 'px';
      /* sur téléphone, la barre de navigation du bas passe au-dessus du jeu : la fenêtre s'arrête juste au-dessus d'elle */
      const nav = document.querySelector('.nav'), nr = nav ? nav.getBoundingClientRect() : null;
      over.style.bottom = nr && nr.top > window.innerHeight / 2 && nr.width > window.innerWidth / 2 ? Math.max(0, Math.round(window.innerHeight - nr.top)) + 'px' : '0px';
    }
    window.addEventListener('resize', placeOver); A.onLeave(() => window.removeEventListener('resize', placeOver));
    let run = null; /* { kind:'play'|'demo', beat, gi, ... } */
    let raf = 0, last = 0;
    const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    const COL = { accent: css('--accent'), text: css('--text'), muted: css('--muted'), line: css('--line'), surf: css('--surf'), surf2: css('--surf2'), alt: css('--alt'), good: css('--good'), bad: css('--bad'), bg: css('--bg') };
    const spb = () => 60 / (song.tempo * st.speed);
    /* Défi : fenêtres de justesse rythmique (secondes) et retard propre à chaque entrée.
       Le micro entend la note un peu après qu'on l'a jouée (analyse du son) : on le compense,
       et ce retard se règle tout seul d'une partie à l'autre. */
    const WIN = { perfect: 0.075, good: 0.15, ok: kid ? 0.32 : 0.27, late: 0.5 };
    const LAT0 = { micro: 0.13, midi: 0.02, ecran: 0.04 };
    const lat = () => { const l = DB.input.lat || {}; return typeof l[DB.input.source] === 'number' ? l[DB.input.source] : LAT0[DB.input.source] || 0; };

    function fit() {
      setupHands();
      const r = area.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
      ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStaff(); drawStaff(staffCur, run ? run.beat : staffCur); draw(); placeOver();
    }
    const ro = new ResizeObserver(fit); ro.observe(area); ro.observe(document.getElementById('gstaff'));
    A.onLeave(() => { ro.disconnect(); cancelAnimationFrame(raf); lightsOff(); autoOff(); A.stopInput(); E.sound.enabled = true; for (const m in keyEls) keyEls[m].classList.remove('on', 'target', 'demo'); });

    function setControls() {
      document.querySelectorAll('[data-gm]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.gm === st.mode));
      document.getElementById('speed').textContent = Math.round(st.speed * 100) + ' %';
      const w = document.getElementById('gwork');
      const bits = [];
      if (duo()) bits.push('Duo : ' + prof(pr.duo.d).name + ' à droite, ' + prof(pr.duo.g).name + ' à gauche');
      else if (pr.hand !== 'tout') bits.push(pr.hand === 'droite' ? 'Main droite' : 'Main gauche');
      if (pr.from > 1 || pr.to < totalBars) bits.push(pr.from === pr.to ? 'mesure ' + pr.from : 'mesures ' + pr.from + ' à ' + pr.to);
      if (pr.loop) bits.push(pr.ramp ? 'en boucle, vitesse qui monte' : 'en boucle');
      w.hidden = !bits.length; w.textContent = bits.join(' · ');
    }
    const setSpeed = (v) => { if (!canFast && v > 1.001) { A.toast(TI.lockMsg(3)); v = 1; } st.speed = Math.max(0.4, Math.min(canFast ? 1.5 : 1, snap5(v))); savePr(); setControls(); };
    document.querySelectorAll('[data-gm]').forEach((b) => b.onclick = () => { if (run && run.kind === 'play') return; st.mode = b.dataset.gm; if (!course && (!step || step.id === 'libre')) { DB.input.gameMode = st.mode; A.save(); } setControls(); ready(); });
    document.getElementById('slower').onclick = () => setSpeed(st.speed - 0.05);
    document.getElementById('faster').onclick = () => setSpeed(st.speed + 0.05);
    document.getElementById('grot').onclick = () => A.toggleOrient();
    document.getElementById('listen').onclick = () => { if (run && run.kind === 'demo') { stop(); ready(); } else startDemo(); };
    document.getElementById('gpause').onclick = () => { if (!run) return; run.paused = !run.paused; if (!run.paused) { last = performance.now(); over.innerHTML = ''; over.hidden = true; } else { autoOff(); overlayPause(); } };
    setControls();

    /* lumières du Casio */
    const lit = new Set();
    function lights(set) {
      if (!DB.input.lights || st.nuit) return;
      lit.forEach((m) => { if (!set.has(m)) { E.midi.light(m, false); lit.delete(m); } });
      set.forEach((m) => { if (!lit.has(m)) { const n = view.find((x) => x.m === m && !x.auto && !x.hit); E.midi.light(m, true, n ? n.h : (m < 60 ? 'g' : 'd')); lit.add(m); } });
    }
    function lightsOff() { lit.forEach((m) => E.midi.light(m, false)); lit.clear(); }

    /* l'autre main, jouée par l'appli (muette avec le micro, pour ne pas fausser l'écoute) */
    const sounding = new Set();
    function autoPlay(from, to) {
      if (to <= from) return;
      view.forEach((n) => {
        if (!n.auto) return;
        /* accompagnement Groupe ou Orchestre : instruments du groupe d'Octave */
        if (n.acc && st.accStyle !== 'piano' && window.Band) { if (n.t >= from && n.t < to && !micro()) { const orch = st.accStyle === 'orchestre'; window.Band.note(n.bass ? n.m - (orch ? 0 : 12) : n.m, n.d * spb() * 0.95, n.bass ? 100 : 75, n.bass ? (orch ? 'cello' : 'bass') : (orch ? 'strings' : 'keys')); } return; }
        if (n.t >= from && n.t < to) { if (!micro()) { E.sound.enabled = true; E.sound.play(n.m, n.vel || 70); sounding.add(n.m); } if (!n.acc && keyEls[n.m]) keyEls[n.m].classList.add('demo'); }
        const end = n.t + n.d * 0.92;
        if (end >= from && end < to) { if (sounding.has(n.m)) { E.sound.stop(n.m); sounding.delete(n.m); } if (keyEls[n.m]) keyEls[n.m].classList.remove('demo'); }
      });
    }
    function autoOff() { sounding.forEach((m) => E.sound.stop(m)); sounding.clear(); for (const m in keyEls) keyEls[m].classList.remove('demo'); }

    /* partition défilante : tout le passage sur une seule bande qui glisse sous un repère fixe,
       la clé reste visible à gauche ; les notes jouées pâlissent, la note attendue prend la couleur de sa main */
    const SG = { ppb: 60, X0: 30, scale: 1, head: 0, cur: -1, els: [], mv: null };
    let staffCur = 0;
    function buildStaff() {
      const box = document.getElementById('gstaff'); if (!box) return;
      const H0 = both ? 196 : 128, gap = both ? 10 : 11, top = both ? 30 : 34, clef = MU.clefFor(song.notes);
      let dt = 1e9; for (let i = 1; i < sgroups.length; i++) { const d = sgroups[i].t - sgroups[i - 1].t; if (d > 0.05) dt = Math.min(dt, d); }
      if (dt > 1e8) dt = 1;
      const ppb = Math.max(54, Math.min(150, 40 / dt)), X0 = 30, Wt = Math.ceil(X0 + (vlen + 1.5) * ppb + 60);
      const notes = [], bars = [];
      sgroups.forEach((g, gi) => {
        const x = X0 + g.t * ppb;
        g.notes.forEach((n) => notes.push({ m: n.m, d: n.d, h: n.h, fl: n.fl, x, gi, cls: n.auto ? 'oh' : n.h === 'g' ? 'lh' : 'rh', finger: st.fingers && !n.auto ? n.f : 0, label: !n.auto && !lecture && (kid || st.names) ? MU.natName(n.m, n.fl) : '' }));
      });
      for (let k = pr.from + 1; k <= pr.to; k++) bars.push({ x: X0 + (barStart(k) - t0) * ppb - Math.min(16, ppb * 0.3), n: k });
      const base = { notes, width: Wt, height: H0, gap, top, bars, clefShown: false, label: both ? 'Partition à deux mains' : 'Partition' };
      const long = both ? MU.staff(Object.assign(base, { grand: true, sep: 52, noBrace: true })) : MU.staff(Object.assign(base, { clef }));
      const clefW = both ? 78 : 62;
      const clefSvg = both ? MU.staff({ notes: [], grand: true, width: clefW, height: H0, gap, top, sep: 52, label: 'Clés' }) : MU.staff({ notes: [], clef, width: clefW, height: H0, gap, top, label: 'Clé' });
      box.innerHTML = '<div class="gs-move" id="gsmove">' + long + '</div><div class="gs-clef">' + clefSvg + '</div><div class="gs-head" id="gshead"></div>';
      const h = box.clientHeight, w = box.clientWidth;
      SG.scale = h / H0; SG.ppb = ppb; SG.X0 = X0; SG.cur = -1;
      SG.mv = document.getElementById('gsmove'); SG.mv.style.width = Math.round(Wt * SG.scale) + 'px';
      box.querySelector('.gs-clef').style.width = Math.round(clefW * SG.scale) + 'px';
      SG.head = Math.round(lecture ? clefW * SG.scale + 40 : Math.max(clefW * SG.scale + 36, Math.min(w * 0.3, 260)));
      document.getElementById('gshead').style.left = SG.head + 'px';
      SG.els = []; box.querySelectorAll('.sn').forEach((el) => { const gi = +el.dataset.gi; (SG.els[gi] = SG.els[gi] || []).push(el); });
    }
    function drawStaff(curT, beat) {
      if (!SG.mv || !document.body.contains(SG.mv)) buildStaff();
      if (!SG.mv) return;
      staffCur = curT;
      const ci = sgroups.findIndex((g) => g.t >= curT - 1e-6), cur = ci < 0 ? sgroups.length : ci;
      if (cur !== SG.cur) {
        const a = SG.cur < 0 ? 0 : Math.max(0, Math.min(SG.cur, cur) - 1), b = SG.cur < 0 ? SG.els.length : Math.max(SG.cur, cur) + 2;
        for (let gi = a; gi < b; gi++) (SG.els[gi] || []).forEach((el) => { el.classList.toggle('past', gi < cur); el.classList.toggle('cur', gi === cur); });
        SG.cur = cur;
      }
      const bt = beat === undefined ? curT : beat;
      SG.mv.style.transform = 'translate3d(' + (SG.head - (SG.X0 + bt * SG.ppb) * SG.scale).toFixed(1) + 'px,0,0)';
    }

    /* ---------- la fosse : notes qui tombent ----------
       couleurs par main (droite ambre, gauche lagon), couloirs sombres sous les touches noires,
       faisceau de lumière sur les touches jouées, étincelles quand c'est juste, zones des mains en bas */
    const HC = { d: { a: '#FFD27A', b: '#FF8A3D', glow: '#FF9F45', ink: '#3A1D00' }, g: { a: '#6FF0DA', b: '#2E8FE8', glow: '#3FC7E6', ink: '#03263A' } };
    const sparks = [];
    const whiteOfDiat = {}; whites.forEach((m, i) => { whiteOfDiat[MU.diat(m)] = i; });
    /* ---------- mains animées ---------- */
    let HD = null; const HS = { d: { xs: null, press: [0, 0, 0, 0, 0] }, g: { xs: null, press: [0, 0, 0, 0, 0] } };
    function setupHands() {
      const gm = document.querySelector('.game'); if (!gm) return;
      gm.classList.toggle('with-hands', !!(st.hands && window.Hands));
      if (!st.hands || !window.Hands) { if (HD) { HD.dispose && HD.dispose(); HD.svg.parentNode.remove(); HD = null; } return; }
      if (!HD) { const host = document.createElement('div'); host.className = 'hands-host'; kbd.appendChild(host); HD = window.Hands.create(host, { skin: st.skin }); const hd = HD; A.onLeave(() => { if (hd.dispose) hd.dispose(); }); }
      HD.setSkin(st.skin);
    }
    function drawHands(beat) {
      if (!HD) return;
      const W = kbd.clientWidth, H = kbd.clientHeight; if (!W || !H) return;
      const kw = W / whites.length, SH = Math.round(H * 1.62);
      HD.svg.parentNode.style.height = SH + 'px';
      const out = { W, H, SH, kw, hands: {} };
      const xOf = (m) => { const g = geo[m]; return g ? (g.x + g.w / 2) / 100 * W : null; };
      ['d', 'g'].forEach((h) => {
        const ns = view.filter((n) => !n.acc && n.h === h && n.base !== undefined);
        if (!ns.length) { out.hands[h] = { visible: false }; return; }
        /* position de la main : celle de la note en cours ; on glisse vers la suivante juste avant qu'elle arrive */
        let i = ns.findIndex((n) => n.t + n.d > beat + 0.02); if (i < 0) i = ns.length - 1;
        let cur = ns[i];
        if (cur.move && cur.t - beat > 0.55 && i > 0) cur = ns[i - 1];
        const base = cur.base, S = HS[h];
        const target = [], black = [0, 0, 0, 0, 0], press = [0, 0, 0, 0, 0];
        for (let k = 1; k <= 5; k++) {
          const wi = whiteOfDiat[h === 'd' ? base + k - 1 : base + 5 - k];
          target[k - 1] = wi !== undefined ? wi * kw + kw / 2 : (h === 'd' ? (k - 1) : (5 - k)) * kw + kw / 2;
        }
        /* les doigts vont chercher leurs touches à venir (touches noires comprises) */
        ns.forEach((n) => {
          if (!n.f || n.base !== base) return;
          if (n.t > beat + 1.1 || n.t + n.d < beat - 0.05) return;
          const x = xOf(n.m); if (x === null) return;
          if (n.t <= beat + 0.6 || target[n.f - 1] === undefined) { target[n.f - 1] = x; black[n.f - 1] = E.isBlack(n.m) ? 1 : 0; }
          const playing = beat >= n.t - 0.02 && beat <= n.t + n.d * 0.9 && (n.hit || n.auto || (run && run.kind === 'demo') || st.mode === 'defi');
          if (playing) press[n.f - 1] = 1;
          else if (st.mode === 'tranquille' && run && run.kind === 'play' && !n.hit && !n.auto && n.t <= beat + 0.02) press[n.f - 1] = Math.max(press[n.f - 1], 0.25);
        });
        /* touche enfoncée sous un doigt */
        E.held.forEach((m) => { const x = xOf(m); if (x === null) return; target.forEach((tx, k) => { if (Math.abs(tx - x) < kw * 0.4) press[k] = 1; }); });
        if (!S.xs) S.xs = target.slice();
        S.xs = S.xs.map((x, k) => x + (target[k] - x) * 0.22);
        S.black = (S.black || black).map((b, k) => b + (black[k] - b) * 0.3);
        S.press = S.press.map((pv, k) => pv + (press[k] - pv) * 0.4);
        const nx = ns.find((n) => !n.hit && !n.auto && n.t >= beat - 0.05 && n.t - beat < 2);
        out.hands[h] = { visible: true, keys: S.xs, black: S.black.map((b) => b > 0.5), press: S.press, next: nx ? nx.f : 0 };
      });
      HD.draw(out);
    }
    function burst(m, h) {
      const g = geo[m]; if (!g || !cv.clientWidth) return;
      const W = cv.clientWidth, x = (g.x + g.w / 2) / 100 * W, y = cv.clientHeight - 6, col = (HC[h] || HC.d).a;
      for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, v = 1.6 + Math.random() * 3.2; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col: i % 3 ? col : '#FFFFFF', r: 1.2 + Math.random() * 2 }); }
      if (sparks.length > 220) sparks.splice(0, sparks.length - 220);
    }
    const handFor = (m) => { const n = view.find((x) => x.m === m && !x.auto && !x.acc && !x.hit && !x.miss); return n ? n.h : (m < 60 ? 'g' : 'd'); };
    let lastDraw = 0;
    function draw() {
      const W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
      const now = performance.now(), dts = Math.min(50, now - (lastDraw || now)) / 16.7; lastDraw = now;
      const bg = ctx2.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#120E24'); bg.addColorStop(1, '#221A3E');
      ctx2.fillStyle = bg; ctx2.fillRect(0, 0, W, H);
      const kw = W / whites.length;
      /* couloirs des touches noires et séparations Mi-Fa / Si-Do */
      ctx2.fillStyle = 'rgba(4,2,12,.42)';
      for (const k in geo) { const g = geo[k]; if (g.black) ctx2.fillRect(g.x / 100 * W, 0, g.w / 100 * W, H); }
      whites.forEach((m, i) => { const pc = m % 12; ctx2.fillStyle = pc === 4 || pc === 11 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.025)'; ctx2.fillRect(Math.round((i + 1) * kw), 0, 1, H); });
      const hitY = H - 4, ppb = Math.max(70, H / 4.2), beat = run ? run.beat : -1.5;
      /* débuts de mesure */
      ctx2.font = '600 10px Inter, sans-serif'; ctx2.textAlign = 'left';
      for (let k = pr.from; k <= pr.to + 1; k++) {
        const y = hitY - (barStart(k) - t0 - beat) * ppb; if (y < 0 || y > hitY - 4) continue;
        ctx2.fillStyle = 'rgba(255,255,255,.09)'; ctx2.fillRect(0, Math.round(y), W, 1);
        if (k <= pr.to) { ctx2.fillStyle = 'rgba(214,206,240,.55)'; ctx2.fillText(String(k), 5, y - 4); }
      }
      /* zones des mains : où poser chaque main maintenant, et le prochain déplacement */
      if (st.zones !== false) ['d', 'g'].forEach((h) => {
        const next = view.find((n) => !n.acc && !n.auto && n.h === h && !n.hit && !n.miss && n.base !== undefined);
        if (!next) return;
        const curN = next.move && next.t - beat > 0.05 ? view.slice().reverse().find((n) => !n.acc && !n.auto && n.h === h && n.base !== undefined && n.t < next.t - 1e-6) : next;
        const zone = (b2, dashed, alpha) => {
          const i0 = whiteOfDiat[b2]; if (i0 === undefined) return null;
          const x = i0 * kw, w = Math.min(5, whites.length - i0) * kw, y = H - 46;
          const gr = ctx2.createLinearGradient(0, y, 0, hitY); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, HC[h].glow + (alpha || '44'));
          ctx2.fillStyle = gr; ctx2.fillRect(x + 2, y, w - 4, hitY - y);
          if (dashed) { ctx2.setLineDash([5, 4]); ctx2.strokeStyle = HC[h].a; ctx2.lineWidth = 1.5; roundRect(ctx2, x + 2, y, w - 4, hitY - y, 8); ctx2.stroke(); ctx2.setLineDash([]); }
          return { x, w, y };
        };
        if (curN && curN.base !== undefined) zone(curN.base, true, '5A');
        if (next.move && next.t - beat < 2.5 && next.t - beat > -0.2) {
          const z = zone(next.base, true, '55');
          if (z) {
            const txt = (next.moveDir > 0 ? '→ ' : '← ') + (kid ? 'Déplace ta main ' : 'Main ') + (h === 'd' ? 'droite' : 'gauche');
            ctx2.font = '700 12px ' + (kid ? 'Rubik' : 'Inter') + ', sans-serif'; ctx2.textAlign = 'center';
            const tw = ctx2.measureText(txt).width + 16, cx = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, z.x + z.w / 2)), cy = z.y - 14;
            ctx2.fillStyle = 'rgba(18,14,36,.85)'; roundRect(ctx2, cx - tw / 2, cy - 11, tw, 22, 11); ctx2.fill();
            ctx2.strokeStyle = HC[h].a; ctx2.lineWidth = 1.2; ctx2.stroke();
            ctx2.fillStyle = HC[h].a; ctx2.fillText(txt, cx, cy + 4);
          }
        }
      });
      /* faisceaux de lumière sur les touches enfoncées */
      E.held.forEach((m) => {
        const g = geo[m]; if (!g) return;
        const x = g.x / 100 * W, w = g.w / 100 * W, c = HC[handFor(m)];
        const gr = ctx2.createLinearGradient(0, hitY, 0, hitY - H * 0.55); gr.addColorStop(0, c.glow + '88'); gr.addColorStop(1, c.glow + '00');
        ctx2.fillStyle = gr; ctx2.fillRect(x, hitY - H * 0.55, w, H * 0.55);
      });
      const cur = run && run.kind === 'play' && st.mode === 'tranquille' ? run.gi : -1;
      const curT = cur >= 0 && groups[cur] ? groups[cur].t : null;
      const style = (p.wear || {}).notes;
      view.forEach((n) => {
        if (n.acc) return;
        const sit = curT !== null && !n.auto && !n.hit && n.t <= beat && Math.abs(curT - n.t) < 1e-6; /* note attendue : posée sur la ligne */
        const yBottom = sit ? hitY : hitY - (n.t - beat) * ppb, h = Math.max(16, n.d * ppb - 6), y = yBottom - h;
        if (yBottom < -10 || y > H) return;
        const g = geo[n.m]; if (!g) return;
        const x = g.x / 100 * W + (g.black ? 1 : 3), w = g.w / 100 * W - (g.black ? 2 : 6), r = Math.min(10, w / 2.4);
        if (n.auto) {
          ctx2.globalAlpha = 0.5; ctx2.strokeStyle = 'rgba(220,212,245,.7)'; ctx2.lineWidth = 1.5; ctx2.setLineDash([4, 3]);
          roundRect(ctx2, x, y, w, h, r); ctx2.stroke(); ctx2.setLineDash([]); ctx2.globalAlpha = 1;
          return;
        }
        if (n.hit) {
          /* note jouée : elle s'illumine puis s'efface */
          if (!n.hitAt) n.hitAt = now;
          const k = (now - n.hitAt) / 380; if (k >= 1) return;
          ctx2.globalAlpha = 1 - k; ctx2.fillStyle = '#FFFFFF'; ctx2.shadowColor = HC[n.h].glow; ctx2.shadowBlur = 24;
          roundRect(ctx2, x - k * 4, y, w + k * 8, h, r); ctx2.fill(); ctx2.shadowBlur = 0; ctx2.globalAlpha = 1;
          return;
        }
        const c = HC[n.h] || HC.d;
        let fill, ink = c.ink;
        const gr = ctx2.createLinearGradient(0, y, 0, yBottom); gr.addColorStop(0, c.a); gr.addColorStop(1, c.b); fill = gr;
        /* couleurs achetées dans la boutique */
        if (style === 'notes-rainbow') { fill = 'hsl(' + Math.round((n.m % 12) * 30) + ',90%,62%)'; ink = '#1B1030'; }
        else if (style === 'notes-gold') { const g2 = ctx2.createLinearGradient(0, y, 0, yBottom); g2.addColorStop(0, '#FFF0B0'); g2.addColorStop(1, '#D99A00'); fill = g2; ink = '#3A2800'; }
        else if (style === 'notes-neon') { fill = n.m % 2 ? '#3DF5D2' : '#C86BFF'; ink = '#120C2C'; }
        else if (style === 'notes-candy') { const sp = ctx2.createLinearGradient(0, y, 14, y + 14); [0, 0.25, 0.5, 0.75].forEach((o) => { sp.addColorStop(o, '#E8283C'); sp.addColorStop(o + 0.125, '#E8283C'); sp.addColorStop(o + 0.125, '#FFF7EE'); sp.addColorStop(Math.min(1, o + 0.25), '#FFF7EE'); }); fill = sp; ink = '#7A0F1C'; }
        const active = (curT !== null && Math.abs(curT - n.t) < 1e-6) || (st.mode === 'defi' && run && Math.abs(n.t - beat) < 0.5);
        if (n.miss) { ctx2.globalAlpha = 0.45; fill = '#5A3A55'; ink = '#F3D9E6'; }
        if (active) { ctx2.shadowColor = c.glow; ctx2.shadowBlur = 18; }
        ctx2.fillStyle = fill; roundRect(ctx2, x, y, w, h, r); ctx2.fill();
        ctx2.shadowBlur = 0;
        /* reflet en haut de la note */
        ctx2.fillStyle = 'rgba(255,255,255,.28)'; roundRect(ctx2, x + 2, y + 2, w - 4, Math.min(8, h / 3), Math.min(r, 4)); ctx2.fill();
        if (active) { ctx2.strokeStyle = '#FFFFFF'; ctx2.lineWidth = 2; roundRect(ctx2, x, y, w, h, r); ctx2.stroke(); }
        ctx2.globalAlpha = 1;
        if (h > 24 && w > 18 && st.aides !== 'aucune') { ctx2.fillStyle = ink; ctx2.font = '700 ' + (w > 34 ? 12 : 10) + 'px ' + (kid ? 'Rubik' : 'Inter') + ', sans-serif'; ctx2.textAlign = 'center'; ctx2.fillText(MU.natName(n.m, n.fl), x + w / 2, yBottom - 8); }
        /* doigté : pastille en haut de la note */
        if (st.fingers && n.f && h > 42 && w > 16 && !n.miss) {
          const rr = Math.min(10, w / 2.6), cx = x + w / 2, cy = y + rr + 5;
          ctx2.fillStyle = 'rgba(18,14,36,.82)'; ctx2.beginPath(); ctx2.arc(cx, cy, rr, 0, 7); ctx2.fill();
          ctx2.fillStyle = '#FFFFFF'; ctx2.font = '700 ' + Math.round(rr * 1.2) + 'px Inter, sans-serif'; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle'; ctx2.fillText(String(n.f), cx, cy + 0.5); ctx2.textBaseline = 'alphabetic';
        }
        /* changement de position : petite flèche au-dessus de la note */
        if (n.move && st.zones !== false && !n.miss && y > 12) {
          const cx = x + w / 2, cy = y - 9;
          ctx2.fillStyle = c.a; ctx2.beginPath();
          if (n.moveDir > 0) { ctx2.moveTo(cx - 6, cy - 5); ctx2.lineTo(cx + 6, cy); ctx2.lineTo(cx - 6, cy + 5); } else { ctx2.moveTo(cx + 6, cy - 5); ctx2.lineTo(cx - 6, cy); ctx2.lineTo(cx + 6, cy + 5); }
          ctx2.closePath(); ctx2.fill();
        }
      });
      /* ligne de jeu lumineuse */
      const lg = ctx2.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, 'rgba(255,230,170,.35)'); lg.addColorStop(0.5, 'rgba(255,240,200,.95)'); lg.addColorStop(1, 'rgba(255,230,170,.35)');
      ctx2.shadowColor = '#FFD27A'; ctx2.shadowBlur = 12; ctx2.fillStyle = lg; ctx2.fillRect(0, hitY - 1, W, 3); ctx2.shadowBlur = 0;
      /* étincelles */
      for (let i = sparks.length - 1; i >= 0; i--) {
        const q = sparks[i]; q.x += q.vx * dts; q.y += q.vy * dts; q.vy += 0.12 * dts; q.life -= 0.028 * dts;
        if (q.life <= 0) { sparks.splice(i, 1); continue; }
        ctx2.globalAlpha = q.life; ctx2.fillStyle = q.col; ctx2.beginPath(); ctx2.arc(q.x, q.y, q.r, 0, 7); ctx2.fill();
      }
      ctx2.globalAlpha = 1;
      /* petits mots : Parfait, Bien, Un peu tôt… */
      if (run && run.fxs) {
        run.fxs = run.fxs.filter((f) => now - f.t < 800);
        ctx2.textAlign = 'center'; ctx2.font = '800 14px ' + (kid ? 'Rubik' : 'Inter') + ', sans-serif';
        run.fxs.forEach((f) => {
          const g = geo[f.m]; if (!g) return;
          const k = (now - f.t) / 800, x = Math.max(44, Math.min(W - 44, (g.x + g.w / 2) / 100 * W)), y = hitY - 30 - k * 26;
          ctx2.globalAlpha = 1 - k * k; ctx2.lineWidth = 4; ctx2.strokeStyle = 'rgba(18,14,36,.9)'; ctx2.strokeText(f.text, x, y);
          ctx2.fillStyle = f.kind === 'good' ? '#7CF0A8' : f.kind === 'bad' ? '#FF8A9A' : '#E6DEFF'; ctx2.fillText(f.text, x, y);
        });
        ctx2.globalAlpha = 1;
      }
      drawHands(beat);
    }
    function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

    /* HUD et mascotte */
    function hud() {
      if (!run) return;
      document.getElementById('gprog').style.width = Math.min(100, Math.max(0, run.beat / Math.max(0.1, vlen) * 100)) + '%';
      const acc = accuracy(); document.getElementById('gacc').textContent = acc === null ? '—' : Math.round(acc * 100) + ' %';
      const c = document.getElementById('gcombo'); c.textContent = kid ? '×' + run.combo : run.combo;
    }
    let mascotT = 0;
    function react(mood, text) {
      const el = document.getElementById('gmascot'), b = document.getElementById('gbubble');
      if (!el) return;
      el.innerHTML = M.svg(p.mascot, mood); el.classList.remove('bounce', 'shake'); void el.offsetWidth; el.classList.add(mood === 'oops' ? 'shake' : 'bounce');
      if (text) { b.textContent = text; b.hidden = false; }
      clearTimeout(mascotT); mascotT = setTimeout(() => { el.innerHTML = M.svg(p.mascot); b.hidden = true; }, text && text.length > 18 ? 2400 : 1400);
    }
    const CHEERS = kid ? ['Énorme !', 'Trop fort !', 'Ça groove !', 'En feu !'] : ['Très bien', 'Bien joué', 'Régulier, continue', 'Joli'];

    const own = () => view.filter((n) => !n.auto);
    function passAcc(r) {
      if (st.mode === 'tranquille') { const t = r.good + r.wrong; return t ? r.good / t : 0; }
      const ns = own(); return ns.length ? ns.reduce((s, n) => s + (n.q || 0), 0) / ns.length : 0;
    }
    function accuracy() {
      if (!run) return null;
      if (st.mode === 'tranquille') { const t = run.good + run.wrong; return t ? run.good / t : null; }
      const judged = own().filter((n) => n.hit || n.miss); return judged.length ? judged.reduce((s, n) => s + (n.q || 0), 0) / judged.length : null;
    }

    /* panneau « Travailler » : main, passage, boucle */
    /* versions plus simples du morceau (moins de notes) */
    const VERS = window.Simplify && !passage && !lecture && !concert && !course && !(DB.duel && DB.duel.await) ? window.Simplify.versions(song.id) : [];
    const VNAME = ['Originale', 'Facile', 'Très facile'];
    function versionSeg() {
      if (!VERS.length) return '';
      return '<div class="g-vers"><div class="label">' + (kid ? 'Version' : 'Version') + '</div><div class="seg" role="group" aria-label="Version du morceau">' +
        VERS.map((v) => '<button type="button" data-ver="' + v.id + '" aria-pressed="' + (v.id === song.id) + '">' + VNAME[v.lvl] + '<span class="g-vn">' + v.n + ' notes</span></button>').join('') + '</div></div>';
    }
    document.addEventListener('click', verClick);
    A.onLeave(() => document.removeEventListener('click', verClick));
    /* choisir soi-même une autre version, c'est passer en « Libre » */
    function verClick(e) {
      const b = e.target.closest('[data-ver],a[data-ease="ver"]'); if (!b) return;
      if (LS && step && step.id !== 'libre') { LS.cur = 'libre'; A.save(); }
      if (b.dataset.ver && b.dataset.ver !== song.id) location.replace('#jeu-' + b.dataset.ver);
    }
    /* l'échelle des étapes, en haut de la feuille avant de jouer */
    function ladderHtml() {
      if (!LAD.length) return '';
      const real = LAD.filter((x) => x.id !== 'libre'), n = real.length, k = LAD.indexOf(step), libre = step.id === 'libre';
      const dot = (x, i) => {
        const open = stepOpen(i), done = !!LS.done[x.id], cur = x.id === step.id, isL = x.id === 'libre';
        return '<button type="button" class="lad' + (cur ? ' cur' : '') + (done ? ' done' : '') + (isL ? ' libre' : '') + '" data-lad="' + x.id + '"' + (open ? '' : ' disabled') + (cur ? ' aria-current="step"' : '') +
          ' aria-label="' + (isL ? 'Libre' : 'Étape ' + (i + 1) + ' : ' + x.title + (done ? ', réussie' : open ? '' : ', fermée')) + '">' +
          (isL ? (kid ? 'Libre' : 'Libre') : done && !cur ? '✓' : !open ? (TI ? TI.LOCK : '·') : (i + 1)) + '</button>';
      };
      const track = '<div class="g-ladder" role="group" aria-label="' + (kid ? 'Les étapes' : 'Étapes du morceau') + '">' + real.map((x) => dot(x, LAD.indexOf(x))).join('<i aria-hidden="true"></i>') + dot(LAD[LAD.length - 1], LAD.length - 1) + '</div>';
      const card = libre
        ? '<div class="lad-card libre"><b>' + (kid ? 'Libre : tu choisis tout' : 'Libre : vos réglages') + '</b><span class="help">' + (kid ? 'Ici, rien ne compte pour les étapes.' : 'Ne compte pas pour les étapes.') + '</span></div>'
        : '<div class="lad-card' + (LS.done[step.id] ? ' done' : '') + '"><b>' + (kid ? 'Étape ' : 'Étape ') + (k + 1) + ' sur ' + n + ' · ' + step.title + (step.id === 'final' && LS.mastered ? ' · Maîtrisé' : '') + '</b><span class="help">' + step.sub + ' · ' + (step.id === 'final' ? (kid ? '3 étoiles pour maîtriser' : '3 étoiles pour « Maîtrisé »') : (kid ? '2 étoiles pour passer' : '2 étoiles pour valider')) + (LS.done[step.id] ? ' · ' + (kid ? 'réussie' : 'réussie') + ' (' + LS.done[step.id] + ' %)' : '') + '</span></div>';
      return track + card;
    }
    const reopen = () => (goalLibre || song.id !== baseId ? location.replace('#jeu-' + baseId) : A.route());
    /* fin d'un morceau joué dans une étape */
    function stepResult(acc, nStars) {
      if (!step || step.id === 'libre') return null;
      const k = LAD.indexOf(step), need = step.id === 'final' ? 3 : 2, match = stepMatch();
      const nextS = LAD.slice(k + 1).find((x) => x.id !== 'libre') || null;
      const ok = match && nStars >= need;
      if (ok) {
        LS.done[step.id] = Math.max(LS.done[step.id] || 0, acc);
        if (step.id === 'final' && !LS.mastered) { LS.mastered = Date.now(); const sts = p.stats = p.stats || {}; sts.mastered = (sts.mastered || 0) + 1; }
        if (nextS) LS.cur = nextS.id;
        A.save();
      }
      return { ok, match, need, next: nextS, prev: k > 0 ? LAD[k - 1] : null, mastered: ok && step.id === 'final' };
    }
    function stepResHtml(sr, acc) {
      if (!sr) return '';
      if (!sr.match) return '<div class="g-ease"><div class="label">' + (kid ? 'Tu as changé les réglages : l\'étape ne compte pas.' : 'Réglages modifiés : l\'étape n\'est pas comptée.') + '</div></div>';
      if (sr.mastered) return '<div class="g-step-ok master"><div class="label">' + (kid ? 'Morceau maîtrisé !' : 'Morceau maîtrisé') + '</div><div class="help">' + (kid ? 'Défi final réussi, sans aucune aide. Bravo !' : 'Défi final réussi, sans aides.') + '</div></div>';
      if (sr.ok) return '<div class="g-step-ok"><div class="label">' + (kid ? 'Étape réussie !' : 'Étape réussie') + '</div><div class="help">' + (sr.next ? (kid ? 'Prochaine étape : ' : 'Étape suivante : ') + sr.next.title.toLowerCase() + ' (' + sr.next.sub + ').' : '') + '</div></div>';
      const btns = [];
      if (acc < 70 && sr.prev) btns.push('<button class="btn small ghost" data-lad-go="' + sr.prev.id + '">' + (kid ? 'Revenir à : ' : 'Revenir à l\'étape ') + sr.prev.title.toLowerCase() + '</button>');
      const v1 = VERS.find((v) => v.lvl === 1);
      if (acc < 70 && v1 && both && song.id !== v1.id) btns.push('<a class="btn small ghost" href="#jeu-' + v1.id + '" data-ease="ver">' + (kid ? 'Version facile' : 'Version facile') + ' · ' + v1.n + ' notes</a>');
      return '<div class="g-ease"><div class="label">' + (sr.need === 3 ? (kid ? 'Encore un effort : il faut 3 étoiles (95 %).' : 'Il faut 3 étoiles (95 %) pour maîtriser le morceau.') : (kid ? 'Il faut 2 étoiles (80 %) pour passer l\'étape.' : 'Il faut 2 étoiles (80 %) pour valider l\'étape.')) + '</div>' + (btns.length ? '<div class="row g-ease-btns">' + btns.join('') + '</div>' : '') + '</div>';
    }
    /* après un morceau difficile : des façons de le rendre plus facile ; après une réussite en version simple : la suivante */
    function easeHtml(acc, nStars, work) {
      if (work || lecture || passage || concert || course || duo() || (DB.duel && DB.duel.back)) return '';
      const cur = VERS.find((v) => v.id === song.id), easier = cur ? VERS.find((v) => v.lvl > cur.lvl) : null, harder = cur ? VERS.slice().reverse().find((v) => v.lvl < cur.lvl) : null;
      if (nStars >= 2 && harder && cur.lvl > 0) return '<div class="g-ease up"><div class="label">' + (kid ? 'Bravo ! Prêt pour la version ' + VNAME[harder.lvl].toLowerCase() + ' ?' : 'Réussi. Passer à la version ' + VNAME[harder.lvl].toLowerCase() + ' ?') + '</div><div class="row g-ease-btns"><a class="btn small" href="#jeu-' + harder.id + '" data-ease="ver">' + VNAME[harder.lvl] + ' · ' + harder.n + ' notes</a></div></div>';
      if (acc >= 70) return '';
      const btns = [];
      if (easier) btns.push('<a class="btn small" href="#jeu-' + easier.id + '" data-ease="ver">' + (kid ? 'Version ' : 'Version ') + VNAME[easier.lvl].toLowerCase() + ' · ' + easier.n + ' notes</a>');
      if (st.speed > 0.75) btns.push('<button class="btn small ghost" data-ease="slow">' + (kid ? 'Plus lent (70 %)' : 'Ralentir à 70 %') + '</button>');
      if (both && pr.hand === 'tout') btns.push('<button class="btn small ghost" data-ease="hand">' + (kid ? 'Une main à la fois' : 'Main droite seule') + '</button>');
      if (st.mode === 'defi') btns.push('<button class="btn small ghost" data-ease="tranq">' + (kid ? 'Mode Tranquille' : 'Mode Tranquille') + '</button>');
      if (!btns.length) return '';
      return '<div class="g-ease"><div class="label">' + (kid ? 'C\'est encore difficile ? On simplifie :' : 'Trop difficile pour l\'instant ? Simplifier :') + '</div>' + (easier ? '<div class="help">' + (kid ? 'La version ' + VNAME[easier.lvl].toLowerCase() + ' a ' + easier.n + ' notes au lieu de ' + (cur ? cur.n : song.notes.length) + '.' : 'La version ' + VNAME[easier.lvl].toLowerCase() + ' garde l\'air avec ' + easier.n + ' notes au lieu de ' + (cur ? cur.n : song.notes.length) + '.') + '</div>' : '') + '<div class="row g-ease-btns">' + btns.join('') + '</div></div>';
    }
    function workPanel() {
      const open = practicing() || pr.loop;
      const seg = (key, val, label) => '<button data-' + key + '="' + val + '" aria-pressed="' + (pr[key === 'ph' ? 'hand' : key] === val) + '">' + label + '</button>';
      return '<details class="g-workbox"' + (open ? ' open' : '') + '><summary><span class="label">' + (kid ? 'S\'entraîner sur un bout' : 'Travailler') + '</span><span class="help">' + (both ? 'main par main, ' : '') + 'un passage, en boucle</span></summary>' +
        (both ? '<div class="label">Main</div><div class="seg" role="group" aria-label="Main à jouer">' + seg('ph', 'tout', 'Les deux') + seg('ph', 'droite', 'Droite') + seg('ph', 'gauche', 'Gauche') + (others.length ? seg('ph', 'duo', 'Duo') : '') + '</div>' +
          (duo() ? '<div class="duo-pick"><label>Main droite <select id="gduod">' + DB.profiles.map((x) => '<option value="' + x.id + '"' + (x.id === pr.duo.d ? ' selected' : '') + '>' + A.esc(x.name) + '</option>').join('') + '</select></label>' +
            '<label>Main gauche <select id="gduog">' + DB.profiles.map((x) => '<option value="' + x.id + '"' + (x.id === pr.duo.g ? ' selected' : '') + '>' + A.esc(x.name) + '</option>').join('') + '</select></label>' +
            '<div class="help">' + (micro() ? 'Le micro n\'entend qu\'une note à la fois : pour jouer à deux, utilisez le câble ou le clavier à l\'écran.' : 'Chacun joue sa main sur le même clavier. Chacun a son score à la fin !') + '</div></div>' : '') +
          (pr.hand !== 'tout' && !kid ? '<div class="help">' + (micro() ? 'L\'autre main s\'affiche en pointillés. Avec le micro, l\'appli ne la joue pas, pour ne pas fausser l\'écoute.' : 'L\'appli joue l\'autre main pour vous (en pointillés).') + '</div>' : '') : '') +
        '<div class="label">Passage</div><div class="row g-bars"><span class="help">Mesures</span><button class="icon-btn" data-bar="from:-1" aria-label="Commencer une mesure plus tôt">−</button><b id="gfrom">' + pr.from + '</b><button class="icon-btn" data-bar="from:1" aria-label="Commencer une mesure plus tard">+</button>' +
          '<span class="help">à</span><button class="icon-btn" data-bar="to:-1" aria-label="Finir une mesure plus tôt">−</button><b id="gto">' + pr.to + '</b><button class="icon-btn" data-bar="to:1" aria-label="Finir une mesure plus tard">+</button><span class="help">sur ' + totalBars + '</span></div>' +
        '<div class="between"><div><div class="label">En boucle</div>' + (kid ? '' : '<div class="help">Le passage recommence tout seul. Pause, puis « Terminer » pour arrêter.</div>') + '</div><button class="switch" role="switch" id="gloop" aria-label="En boucle" aria-checked="' + pr.loop + '"></button></div>' +
        (pr.loop ? '<div class="between"><div><div class="label">Vitesse qui monte</div>' + (kid ? '' : '<div class="help">+5 % à chaque tour réussi à 90 %, jusqu\'à 100 %. Pensez à baisser la vitesse avant de commencer.</div>') + '</div><button class="switch" role="switch" id="gramp" aria-label="Vitesse qui monte" aria-checked="' + pr.ramp + '"></button></div>' : '') +
        (practicing() || pr.loop ? '<button class="btn small ghost" id="gall" style="align-self:flex-start">Revenir au morceau entier</button>' : '') +
        (practicing() && !kid ? '<div class="help">En mode travail, les records et le parcours ne sont pas mis à jour : jouez le morceau entier pour ça.</div>' : '') +
        '</details>';
    }
    function bindWork() {
      const changed = () => { savePr(); build(); setControls(); ready(true); };
      over.querySelectorAll('[data-ph]').forEach((b) => b.onclick = () => { pr.hand = b.dataset.ph; changed(); });
      const dd = document.getElementById('gduod'), dg = document.getElementById('gduog');
      if (dd) dd.onchange = () => { pr.duo.d = dd.value; savePr(); setControls(); };
      if (dg) dg.onchange = () => { pr.duo.g = dg.value; savePr(); setControls(); };
      over.querySelectorAll('[data-bar]').forEach((b) => b.onclick = () => {
        const [k, d] = b.dataset.bar.split(':'); pr[k] = Math.max(1, Math.min(totalBars, pr[k] + +d));
        if (k === 'from' && pr.to < pr.from) pr.to = pr.from; if (k === 'to' && pr.from > pr.to) pr.from = pr.to;
        changed();
      });
      const lp = document.getElementById('gloop'); if (lp) lp.onclick = () => { pr.loop = !pr.loop; changed(); };
      const rp = document.getElementById('gramp'); if (rp) rp.onclick = () => { pr.ramp = !pr.ramp; if (pr.ramp && st.speed >= 1) setSpeed(0.7); changed(); };
      const all = document.getElementById('gall'); if (all) all.onclick = () => { pr.hand = 'tout'; pr.from = 1; pr.to = totalBars; pr.loop = false; pr.ramp = false; changed(); };
    }

    /* déroulement */
    let saidReady = false;
    function reset() { view.forEach((n) => { n.hit = false; n.miss = false; n.q = 0; n.hitAt = 0; }); sparks.length = 0; }
    let moreOpen = false; /* « Plus de réglages » reste ouvert d'un affichage à l'autre */
    function ready(keepScroll) {
      const sc = keepScroll ? over.scrollTop : 0;
      stop(); reset(); buildStaff(); drawStaff(0, 0); draw();
      document.getElementById('gpause').hidden = true;
      const best = (p.songs || {})[song.id];
      const empty = !groups.length;
      over.hidden = false; placeOver();
      const sayTxt = (st.mode === 'tranquille' ? 'Mode tranquille : la musique attend la bonne note. ' : 'Mode défi : joue en rythme, avec le métronome. ') + song.title + '. ' + song.desc;
      over.innerHTML = '<div class="g-card">' + (LAD.length
        ? '<div class="say-row g-lad-head"><div class="eyebrow">' + (kid ? 'Tes étapes' : 'Étapes') + (best ? ' · record ' + stars(best.stars) + ' ' + best.acc + ' %' : '') + '</div>' + A.sayBtn(sayTxt) + '</div>'
        : '<div class="eyebrow">' + (st.mode === 'tranquille' ? 'Mode Tranquille' : 'Mode Défi') + '</div>' +
        '<div class="say-row" style="justify-content:center;margin:4px 0 8px"><div class="h2">' + (st.mode === 'tranquille' ? 'La musique attend la bonne note' : 'Joue en rythme, avec le métronome') + '</div>' + A.sayBtn(sayTxt) + '</div>' +
        '<div class="help">' + A.esc(song.desc) + (best ? ' Record : ' + stars(best.stars) + ' ' + best.acc + ' %.' : '') + '</div>') +
        ladderHtml() +
        (passage ? '<div class="course-tip"><div class="label">' + (kid ? 'On révise ces mesures' : 'Révision espacée') + '</div><div class="help">' + (kid ? 'Joue-les en boucle : la vitesse monte quand c\'est réussi. Deux tours à 85 % et c\'est gagné.' : 'Le passage tourne en boucle et accélère à chaque tour réussi. Deux tours à 85 % valident la révision.') + '</div></div>' : '') +
        (lecture ? '<div class="course-tip"><div class="label">' + (kid ? 'Regarde bien la portée' : 'Déchiffrage') + '</div><div class="help">' + (kid ? 'Prends le temps de lire les notes avant de commencer. Pas de notes qui tombent, pas d\'écoute : c\'est toi qui lis !' : 'Prenez quelques secondes pour repérer la première note et les sauts. Ni écoute, ni notes qui tombent.') + '</div></div>' : '') +
        (concert ? '<div class="help step-rule">Pour valider le concert : au moins 1 étoile en mode Défi. Tu peux ralentir le tempo avec − .</div>' : '') +
        (course ? '<div class="course-tip"><div class="label">' + A.esc(course.title) + '</div><div class="help">' + (kid ? course.tip[0] : course.tip[1]) + '</div><div class="help step-rule">' + (course.untilFull ? (kid ? 'L\'étape est gagnée quand tu arrives à 100 % de la vitesse.' : 'Validée à 100 % de la vitesse, avec au moins ' + course.pass + ' %.') : (kid ? 'Pour réussir : ' : 'Pour valider : ') + course.pass + ' %' + (course.mode === 'defi' ? ', en mode Défi' : '')) + '</div></div>' : '') +
        (lecture ? '' : '<div class="g-opts">' +
          '<div class="g-aides"><div class="label">' + (kid ? 'Les aides' : 'Aides') + '</div><div class="seg" role="group" aria-label="Aides visuelles">' +
            [['toutes', 'Toutes'], ['quelques', 'Quelques-unes'], ['aucune', 'Aucune']].map(([k, l]) => '<button type="button" data-aid="' + k + '" aria-pressed="' + (st.aides === k) + '">' + l + '</button>').join('') + '</div>' +
            '<div class="help">' + ({ toutes: kid ? 'Les numéros des doigts et la place de tes mains sur le clavier.' : 'Doigtés et repères de position des mains.', quelques: kid ? 'Seulement le nom des notes.' : 'Le nom des notes seulement.', aucune: kid ? 'Rien ne s\'allume : tu lis tout seul !' : 'Ni noms, ni doigtés, ni touches guidées, ni lumières du Casio.' })[st.aides] + '</div></div>' +
          (st.aides !== 'aucune' ? '<label class="row"><input type="checkbox" id="ghands"' + (st.hands ? ' checked' : '') + '> Mains animées</label>' +
            (st.hands ? '<div class="skin-pick" role="group" aria-label="Couleur des mains">' + [['clair', '#F2C3A0'], ['dore', '#E2AC7E'], ['mat', '#C08558'], ['fonce', '#83552F']].map(([k, c]) => '<button type="button" data-skin="' + k + '" aria-pressed="' + (st.skin === k) + '" aria-label="Peau ' + k + '" style="background:' + c + '"></button>').join('') + '</div>' : '') : '') +
        '</div>') +
        (step && !stepMatch() ? '<div class="g-step warn"><span class="help">' + (kid ? 'Tu as changé les réglages : cette étape ne comptera pas.' : 'Réglages modifiés : l\'étape ne sera pas comptée.') + '</span><button class="btn small ghost" id="gstepreset">' + (kid ? 'Remettre' : 'Revenir à l\'étape') + '</button></div>' : '') +
        (empty ? '<div class="help step-rule">Rien à jouer pour cette main dans ce passage : choisissez l\'autre main ou d\'autres mesures.</div>' : '') +
        '<button class="btn" id="ggo" style="margin-top:14px"' + (empty ? ' disabled' : '') + '>' + A.ICON.play + (kid ? ' C\'est parti' : ' Jouer') + '</button>' +
        (DB.input.source !== 'ecran' && !A.inputOn() ? '<div class="help" style="margin-top:10px">Votre clavier n\'est pas connecté : <a href="#clavier">le connecter</a>, ou touchez le clavier à l\'écran.</div>' : '') +
        (lecture ? '' : '<details class="g-more"' + (moreOpen ? ' open' : '') + '><summary>' + (kid ? 'Plus de réglages' : 'Plus de réglages') + '</summary><div class="g-more-in">' +
          versionSeg() +
          (st.mode === 'defi' ? '<label class="row g-tog"><input type="checkbox" id="gmetro"' + (st.metro ? ' checked' : '') + '> Métronome</label>' : '') +
          (!both ? '<label class="row g-tog"><input type="checkbox" id="gaccomp"' + (st.accomp ? ' checked' : '') + '> Accompagnement' + (micro() ? ' <span class="help">(pas au micro)</span>' : '') + '</label>' : '') +
          (!both && st.accomp && window.Band ? '<div class="seg acc-style" role="group" aria-label="Style d\'accompagnement">' + [['piano', 'Piano'], ['groupe', 'Groupe'], ['orchestre', 'Orchestre']].map(([k, l]) => { const lk = TI && k !== 'piano' && !TI.feat(p, k); return '<button type="button" data-acc="' + k + '" aria-pressed="' + (st.accStyle === k) + '"' + (lk ? ' data-lock="' + (k === 'groupe' ? 2 : 3) + '" class="locked"' : '') + '>' + (lk ? TI.LOCK : '') + l + '</button>'; }).join('') + '</div>' : '') +
          (concert || course || passage ? '' : workPanel()) + '</div></details>') + '</div>';
      const mt = document.getElementById('gmetro'); if (mt) mt.onchange = () => { st.metro = mt.checked; DB.input.metro = st.metro; A.save(); };
      const gh = document.getElementById('ghands'); if (gh) gh.onchange = () => { st.hands = handsPref = gh.checked; DB.input.hands = st.hands; A.save(); fit(); ready(true); };
      over.querySelectorAll('[data-aid]').forEach((b) => b.onclick = () => { st.aides = b.dataset.aid; if (!step || step.id === 'libre') { DB.input.aides = st.aides; A.save(); } applyAides(); fit(); buildStaff(); drawStaff(0, 0); draw(); ready(true); });
      over.querySelectorAll('[data-lad]').forEach((b) => b.onclick = () => { if (b.disabled) return; LS.cur = b.dataset.lad; A.save(); reopen(); });
      const gmo = over.querySelector('details.g-more'); if (gmo) gmo.ontoggle = () => { moreOpen = gmo.open; };
      const gsr = document.getElementById('gstepreset'); if (gsr) gsr.onclick = () => A.route();
      over.querySelectorAll('[data-skin]').forEach((b) => b.onclick = () => { st.skin = b.dataset.skin; DB.input.skin = st.skin; A.save(); setupHands(); draw(); over.querySelectorAll('[data-skin]').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
      const ga = document.getElementById('gaccomp'); if (ga) ga.onchange = () => { st.accomp = ga.checked; DB.input.accomp = st.accomp; A.save(); build(); buildStaff(); drawStaff(0, 0); draw(); ready(true); };
      over.querySelectorAll('[data-acc]').forEach((b) => b.onclick = () => { if (b.dataset.lock) { A.toast(TI.lockMsg(+b.dataset.lock)); return; } st.accStyle = b.dataset.acc; DB.input.accStyle = st.accStyle; A.save(); over.querySelectorAll('[data-acc]').forEach((x) => x.setAttribute('aria-pressed', x === b)); if (window.Band && st.accStyle !== 'piano') { const orch = st.accStyle === 'orchestre'; window.Band.note(36, 0.8, 100, orch ? 'cello' : 'bass'); [60, 64, 67].forEach((m) => window.Band.note(m, 0.8, 75, orch ? 'strings' : 'keys')); if (!orch) window.Band.drum('kick'); } });
      document.getElementById('ggo').onclick = () => { A.hush(); start(); };
      bindWork();
      if (!keepScroll && !saidReady && A.sayAuto() && !E.mic.running) { saidReady = true; setTimeout(() => A.say(song.title + '. ' + (st.mode === 'tranquille' ? 'La musique attend la bonne note.' : 'Joue en rythme.')), 350); }
      if (sc) over.scrollTop = sc;
    }
    function stop() { cancelAnimationFrame(raf); run = null; lightsOff(); autoOff(); for (const m in keyEls) keyEls[m].classList.remove('target', 'demo'); }
    const startBeat = () => (st.mode === 'defi' ? -Math.max(4, bar) : -1.5);
    async function start() {
      document.getElementById('ggo').disabled = true; await A.startInput(); if (!document.getElementById('gover')) return;
      reset(); over.hidden = true; over.innerHTML = '';
      await new Promise((res) => A.countdown(res));
      if (!document.getElementById('gover')) return;
      run = { kind: 'play', beat: startBeat(), autoBeat: startBeat(), gi: 0, good: 0, wrong: 0, combo: 0, best: 0, perfect: 0, okay: 0, close: 0, lateN: 0, missN: 0, offs: [], fxs: [], hg: {}, hw: { d: 0, g: 0 }, paused: false, pressed: new Set(), lastTick: -99, pass: 1, passes: [], rec: [] };
      document.getElementById('gpause').hidden = false;
      last = performance.now(); loop(last);
    }
    function startDemo() {
      stop(); reset(); over.hidden = true; over.innerHTML = '';
      run = { kind: 'demo', beat: -1, gi: 0, combo: 0, good: 0, wrong: 0, paused: false };
      document.getElementById('listen').textContent = 'Arrêter';
      last = performance.now(); loop(last);
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!run || run.paused) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const db = dt / spb();
      if (run.kind === 'demo') stepDemo(db);
      else if (st.mode === 'tranquille') stepWait(db); else stepDefi(db);
      if (run) { draw(); hud(); }
    }
    function stepDemo(db) {
      const prev = run.beat; run.beat += db;
      view.forEach((n) => {
        if (n.t >= prev && n.t < run.beat) { E.sound.enabled = true; E.sound.play(n.m, n.vel || (n.auto ? 70 : 90)); if (!n.acc && keyEls[n.m]) keyEls[n.m].classList.add('demo'); }
        const end = n.t + n.d * 0.9;
        if (end >= prev && end < run.beat) { E.sound.stop(n.m); if (keyEls[n.m]) keyEls[n.m].classList.remove('demo'); }
      });
      drawStaff(run.beat, run.beat);
      if (run.beat > vlen + 1) { stop(); document.getElementById('listen').textContent = 'Écouter'; ready(); }
    }
    /* tolérance : la note peut dépasser un peu la ligne avant que la musique s'arrête,
       pour qu'une note jouée pile à temps (ou captée avec le léger retard du micro) ne casse pas le tempo */
    function grace(gi) {
      const g = groups[gi], nx = groups[gi + 1];
      const sec = micro() ? 0.35 : 0.2;
      return Math.min(sec / spb(), 0.5, nx ? (nx.t - g.t) * 0.5 : 0.5);
    }
    function stepWait(db) {
      const g = groups[run.gi];
      if (!g) {
        run.beat += db; autoPlay(run.autoBeat, run.beat); run.autoBeat = run.beat;
        if (run.beat > vlen + 0.5) endPass();
        return;
      }
      run.beat = Math.min(g.t + grace(run.gi), run.beat + db);
      /* l'autre main avance avec la musique, mais attend elle aussi la note à jouer */
      const upto = Math.min(run.beat, g.t - 1e-4); autoPlay(run.autoBeat, upto); run.autoBeat = Math.max(run.autoBeat, upto);
      /* lecture à vue : la touche ne s'allume qu'après deux erreurs sur la même note */
      const near = !st.nuit && g.t - run.beat < 0.6 && (!lecture || (run.gw && run.gw[run.gi] >= 2));
      lights(near ? new Set(g.notes.map((n) => n.m)) : new Set());
      for (const m in keyEls) { const n = near && g.notes.find((x) => x.m === +m); keyEls[m].classList.toggle('target', !!n); if (n) keyEls[m].dataset.h = n.h; }
      drawStaff(g.t, run.beat);
    }
    function stepDefi(db) {
      const prev = run.beat; run.beat += db;
      autoPlay(prev, run.beat);
      /* batterie du style Groupe (en Défi : la musique avance toute seule) */
      if (st.accomp && !both && st.accStyle === 'groupe' && window.Band && !micro()) { const tk = Math.floor(run.beat + 0.03); if (tk > (run.lastDrum ?? -99) && tk >= 0 && run.beat < vlen) { run.lastDrum = tk; window.Band.beat('pop', ((tk - (pickup && pr.from <= 1 ? pickup : 0)) % bar + bar) % bar, 0, spb(), true); } }
      if (st.metro) { const tick = Math.floor(run.beat); if (tick > run.lastTick) { run.lastTick = tick; if (run.beat < vlen) click(((tick - (pickup && pr.from <= 1 ? pickup : 0)) % bar + bar) % bar === 0); } }
      const win = WIN.ok / spb(), wait = (WIN.ok + lat()) / spb();
      view.forEach((n) => { if (!n.auto && !n.hit && !n.miss && run.beat > n.t + wait) { n.miss = true; n.missAt = run.beat; n.q = 0; run.missN++; if (run.combo >= 5) react('oops'); run.combo = 0; } });
      const soon = lecture || st.nuit ? new Set() : new Set(view.filter((n) => !n.auto && !n.hit && !n.miss && n.t - run.beat < 1 && n.t - run.beat > -win).map((n) => n.m));
      lights(soon);
      for (const m in keyEls) { const on = soon.has(+m); keyEls[m].classList.toggle('target', on); if (on) keyEls[m].dataset.h = handFor(+m); }
      const g = groups.find((gg) => gg.notes.some((n) => !n.hit && !n.miss)); drawStaff(g ? g.t : vlen + 1, run.beat);
      if (run.beat > vlen + 1 && prev <= vlen + 1) endPass();
    }
    function click(strong) {
      const c = E.audio(); if (!c) return;
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.frequency.value = strong ? 1600 : 1100; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(strong ? 0.12 : 0.07, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.06);
    }

    /* fin d'un passage : en boucle on repart (et on accélère si c'est réussi), sinon résultat */
    /* en duo : à quelle main attribuer une fausse note ? celle dont les notes attendues sont du même côté */
    function handOf(m, near) {
      const L = near.filter((n) => n.h === 'g').map((n) => n.m), R = near.filter((n) => n.h === 'd').map((n) => n.m);
      const split = L.length && R.length ? (Math.max.apply(null, L) + Math.min.apply(null, R)) / 2 : 60;
      return m < split ? 'g' : 'd';
    }
    /* passages difficiles : erreurs comptées par mesure */
    function markWeak(t) { if (!run) return; run.weak = run.weak || {}; const k = measureOf(t + t0); run.weak[k] = (run.weak[k] || 0) + 1; }
    function stuckSpot(r) {
      if (pr.to - pr.from < 2) return null;
      const weak = Object.assign({}, r.weak || {}), count = {};
      own().forEach((n) => { const k = measureOf(n.t + t0); count[k] = (count[k] || 0) + 1; if (n.miss || n.late) weak[k] = (weak[k] || 0) + 1; });
      let best = null;
      for (let k = pr.from; k < pr.to; k++) {
        const w = (weak[k] || 0) + (weak[k + 1] || 0), c = (count[k] || 0) + (count[k + 1] || 0);
        if (w >= 3 && c && w / c >= 0.25 && (!best || w > best.w)) best = { from: k, to: k + 1, w };
      }
      return best;
    }
    /* petits mots au-dessus de la touche : Parfait, Bien, Un peu tôt… */
    function fx(m, text, kind) { if (run && run.fxs) { run.fxs.push({ m, text, kind, t: performance.now() }); if (run.fxs.length > 12) run.fxs.shift(); } }
    /* retard de l'entrée ajusté d'après les notes jouées (médiane des écarts) */
    function tune(r) {
      if (st.mode !== 'defi' || !r || !r.offs || r.offs.length < 6) return 0;
      const o = r.offs.slice().sort((a, b) => a - b), med = o[Math.floor(o.length / 2)];
      if (Math.abs(med) < 0.025) return 0;
      const now = lat(), next = Math.max(0, Math.min(0.35, now + med * 0.6));
      DB.input.lat = DB.input.lat || {}; DB.input.lat[DB.input.source] = Math.round(next * 1000) / 1000; A.save();
      return Math.round((next - now) * 1000);
    }
    function endPass() {
      if (!pr.loop) { finish(); return; }
      const acc = passAcc(run), pct = Math.round(acc * 100);
      run.passes.push(pct);
      /* cours : le tempo qui monte est gagné à la vraie vitesse */
      if (course && course.untilFull && st.speed >= 0.999 && pct >= course.pass) { finish(true); return; }
      /* révision : deux tours réussis, ou cinq tours au plus */
      if (passage && (run.passes.filter((x) => x >= 85).length >= 2 || run.passes.length >= 5)) { finish(true); return; }
      let msg = (kid ? 'Tour ' : 'Tour ') + run.pass + ' : ' + pct + ' %';
      if (pr.ramp && acc >= 0.9 && st.speed < 1) { setSpeed(Math.min(1, st.speed + (course ? 0.1 : 0.05))); msg += ' · vitesse ' + Math.round(st.speed * 100) + ' %'; }
      else if (pr.ramp && acc >= 0.9 && st.speed >= 1) msg += kid ? ' · à fond !' : ' · vitesse normale atteinte';
      react(acc >= 0.9 ? 'happy' : 'idle', msg);
      autoOff(); reset();
      tune(run); Object.assign(run, { beat: startBeat(), autoBeat: startBeat(), gi: 0, good: 0, wrong: 0, perfect: 0, okay: 0, close: 0, lateN: 0, missN: 0, offs: [], hg: {}, hw: { d: 0, g: 0 }, pressed: new Set(), lastTick: -99, pass: run.pass + 1, rec: [] });
    }

    /* entrée des notes */
    /* notes attendues (pour le filtre anti-voix du micro) */
    E.expect = (m) => {
      if (!run || run.kind !== 'play') return false;
      if (st.mode === 'tranquille') { const g = groups[run.gi]; return !!g && g.notes.some((n) => n.m === m); }
      const b = run.beat - lat() / spb(), win = 0.6 / spb();
      return view.some((n) => !n.auto && !n.hit && n.m === m && Math.abs(n.t - b) <= win);
    };
    A.onLeave(() => { E.expect = null; });
    window.OctaveGame = { get beat() { return run ? run.beat : null; }, get view() { return view; }, get spb() { return spb(); } }; /* pour le diagnostic et les tests */
    A.onLeave(() => { window.OctaveGame = null; });
    /* note longue tenue : si l'entrée la « rejoue » pendant qu'elle sonne encore, ce n'est pas une fausse note */
    const sustained = (m, b) => view.some((n) => !n.auto && n.hit && n.m === m && b >= n.t - 0.05 && b <= n.t + n.d + 0.25);
    const offInput = E.on((ev) => {
      if (ev.type === 'pedal') return;
      const el = keyEls[ev.midi]; if (el) { el.classList.toggle('on', ev.type === 'on'); if (ev.type === 'on') el.dataset.h = handFor(ev.midi); }
      /* enregistrement du jeu en Défi, pour le réécouter et le comparer au modèle */
      if (run && run.kind === 'play' && !run.paused && st.mode === 'defi' && run.rec && run.rec.length < 4000) run.rec.push({ m: ev.midi, on: ev.type === 'on', t: run.beat - lat() / spb(), v: ev.vel || 90 });
      if (ev.type !== 'on' || !run || run.kind !== 'play' || run.paused) return;
      if (st.mode === 'tranquille') {
        const g = groups[run.gi]; if (!g) return;
        if (g.t - run.beat > 0.6) return;
        if (g.notes.some((n) => n.m === ev.midi)) {
          run.pressed.add(ev.midi);
          if (g.notes.every((n) => run.pressed.has(n.m) || E.held.has(n.m))) {
            g.notes.forEach((n) => { n.hit = true; n.q = 1; run.hg[n.h] = (run.hg[n.h] || 0) + 1; burst(n.m, n.h); });
            run.good += g.notes.length; run.combo++; run.best = Math.max(run.best, run.combo);
            run.gi++; run.pressed = new Set();
            if (run.combo % (kid ? 5 : 10) === 0) react('happy', CHEERS[Math.floor(Math.random() * CHEERS.length)]);
          }
        } else if (!sustained(ev.midi, run.beat) && !view.some((n) => n.auto && n.m === ev.midi && Math.abs(n.t - run.beat) < 1)) { run.wrong++; run.conf = run.conf || []; { const ex = g.notes.reduce((a, n) => (Math.abs(n.m - ev.midi) < Math.abs(a.m - ev.midi) ? n : a), g.notes[0]); if (run.conf.length < 200) run.conf.push([ex.m, ev.midi]); } run.gw = run.gw || {}; run.gw[run.gi] = (run.gw[run.gi] || 0) + 1; run.hw[handOf(ev.midi, g.notes)]++; run.combo = 0; markWeak(g.t); react('oops', kid ? (lecture ? (run.gw[run.gi] >= 2 ? 'Regarde la touche qui brille' : 'Presque ! Relis la note sur la portée') : 'Presque ! Regarde la touche qui brille') : null); }
      } else {
        /* moment où la touche a vraiment été jouée, retard de l'entrée déduit */
        const b = run.beat - lat() / spb(), S = spb();
        let best = null, bd = 1e9;
        view.forEach((n) => { if (!n.auto && !n.hit && !n.miss && n.m === ev.midi) { const d = Math.abs(n.t - b); if (d < bd) { bd = d; best = n; } } });
        if (best && bd * S <= WIN.ok) {
          const off = (b - best.t) * S, a = Math.abs(off); /* négatif : en avance */
          best.hit = true; best.off = off; run.offs.push(off); burst(best.m, best.h);
          if (a <= WIN.perfect) { best.q = 1; run.perfect++; fx(best.m, kid ? 'Parfait !' : 'Parfait', 'good'); }
          else if (a <= WIN.good) { best.q = 0.9; run.okay++; fx(best.m, 'Bien', 'good'); }
          else { best.q = 0.7; run.close++; fx(best.m, off < 0 ? 'Un peu tôt' : 'Un peu tard', 'soft'); }
          run.combo++; run.best = Math.max(run.best, run.combo);
          if (run.combo % (kid ? 5 : 10) === 0) react('happy', CHEERS[Math.floor(Math.random() * CHEERS.length)]);
          return;
        }
        /* la bonne note, mais jouée trop tard : elle compte quand même (un peu), jamais comme une fausse note */
        const late = view.filter((n) => !n.auto && n.miss && !n.late && n.m === ev.midi && (b - n.t) * S <= WIN.late + 0.15).sort((x, y) => y.t - x.t)[0];
        if (late) { late.miss = false; late.hit = true; late.late = true; late.q = 0.4; run.missN--; run.lateN++; fx(late.m, 'En retard', 'soft'); return; }
        /* même touche qu'une note toute proche (doublon du micro, touche rejouée) : on ignore */
        if (view.some((n) => n.m === ev.midi && Math.abs(n.t - b) * S < 0.7) || sustained(ev.midi, b)) return;
        { const near = view.filter((n) => !n.auto && !n.hit && Math.abs(n.t - b) * S < 0.5); if (near.length) { const ex = near.reduce((a, n) => (Math.abs(n.m - ev.midi) < Math.abs(a.m - ev.midi) ? n : a)); run.conf = run.conf || []; if (run.conf.length < 200) run.conf.push([ex.m, ev.midi]); } }
        run.wrong++; run.hw[handOf(ev.midi, view.filter((n) => !n.auto && Math.abs(n.t - b) * S < 1))]++; run.combo = 0; markWeak(b); fx(ev.midi, 'Fausse note', 'bad');
      }
    });
    A.onLeave(offInput);

    const stars = (n) => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
    function overlayPause() {
      over.hidden = false; placeOver();
      const looping = pr.loop && run && run.passes.length;
      over.innerHTML = '<div class="g-card"><div class="h2">Pause</div>' +
        (looping ? '<div class="help">' + run.passes.length + ' tour' + (run.passes.length > 1 ? 's' : '') + ' : ' + run.passes.map((x) => x + ' %').join(' · ') + '</div>' : '') +
        '<div class="row" style="margin-top:14px;flex-wrap:wrap;justify-content:center"><button class="btn" id="gres">' + A.ICON.play + ' Reprendre</button>' +
        (pr.loop ? '<button class="btn ghost" id="gend">Terminer</button>' : '') + '<button class="btn ghost" id="grst">Recommencer</button></div></div>';
      document.getElementById('gres').onclick = () => { run.paused = false; last = performance.now(); over.hidden = true; over.innerHTML = ''; };
      document.getElementById('grst').onclick = () => ready();
      const ge = document.getElementById('gend'); if (ge) ge.onclick = () => finish(true);
    }
    /* graphique du rythme : précision et avance/retard moyens par mesure */
    /* le résumé détaillé de la partie : mains, record, tempo, série, mesure par mesure */
    function summary(r, perHand, offAvg, prev, acc, record, work) {
      const tiles = [], HN = { d: 'Main droite', g: 'Main gauche' }, hs = Object.keys(perHand);
      if (hs.length) tiles.push(['mains', hs.length > 1 ? (kid ? 'Tes deux mains' : 'Les deux mains') : HN[hs[0]], hs.map((h) => {
        const v = Math.max(0, Math.round((1 - perHand[h].bad / perHand[h].n) * 100));
        return '<div class="rs-bar">' + (hs.length > 1 ? '<span>' + (h === 'd' ? 'Droite' : 'Gauche') + '</span>' : '') + '<i><b style="--w:' + v + '%"></b></i><em>' + v + ' %</em></div>';
      }).join('')]);
      if (!work && !song.gen) {
        const pv = prev ? prev.acc : null;
        tiles.push(['record', kid ? 'Ton record' : 'Record', pv === null ? '<div class="rs-v">' + (kid ? 'Premier essai !' : 'Premier essai') + '</div>'
          : record ? '<div class="rs-v up">+' + Math.max(0, acc - pv) + ' pts</div><div class="rs-s">' + (kid ? 'avant : ' : 'précédent : ') + pv + ' %</div>'
          : '<div class="rs-v">' + pv + ' %</div><div class="rs-s">' + (pv - acc > 0 ? (kid ? 'encore ' + (pv - acc) + ' pts pour le battre' : 'à ' + (pv - acc) + ' pts') : (kid ? 'égalé !' : 'égalé')) + '</div>']);
      }
      if (st.mode === 'defi' && offAvg !== null) {
        const a = Math.abs(offAvg), early = offAvg < 0;
        tiles.push(['tempo', kid ? 'Ton rythme' : 'Tempo', '<div class="rs-v">' + (a < 25 ? (kid ? 'Pile à l\'heure !' : 'Bien en place') : early ? (kid ? 'Un peu pressé' : 'En avance') : (kid ? 'Un peu lent' : 'En retard')) + '</div><div class="rs-s">' + (a < 25 ? (kid ? 'bravo' : 'écart moyen ' + a + ' ms') : (early ? '−' : '+') + a + ' ms ' + (kid ? 'en moyenne' : 'en moyenne')) + '</div>']);
      }
      tiles.push(['serie', kid ? 'Meilleure série' : 'Meilleure série', '<div class="rs-v">' + (r.best || 0) + '</div><div class="rs-s">' + (kid ? 'notes d\'affilée' : 'notes justes d\'affilée') + '</div>']);
      /* mesure par mesure (en Défi, le graphique du rythme le montre déjà) */
      let strip = '';
      if (st.mode !== 'defi') {
        const cnt = {}, weak = Object.assign({}, r.weak || {});
        own().forEach((n) => { const k = measureOf(n.t + t0); cnt[k] = (cnt[k] || 0) + 1; });
        const ks = Object.keys(cnt).map(Number).sort((a, b) => a - b);
        if (ks.length >= 2) strip = '<div class="rs-measures-w"><div class="rs-k">' + (kid ? 'Mesure par mesure' : 'Mesure par mesure') + '</div><div class="rs-measures" role="img" aria-label="' + ks.filter((k) => (weak[k] || 0) / cnt[k] > 0.25).length + ' mesures difficiles sur ' + ks.length + '">' +
          ks.map((k) => { const w = (weak[k] || 0) / cnt[k]; return '<span class="rs-m ' + (w === 0 ? 'ok' : w <= 0.25 ? 'mid' : 'bad') + '">' + k + '</span>'; }).join('') + '</div>' +
          '<div class="rs-legend"><span class="rs-m ok"></span>' + (kid ? 'sans faute' : 'sans faute') + '<span class="rs-m mid"></span>' + (kid ? 'une hésitation' : 'hésitations') + '<span class="rs-m bad"></span>' + (kid ? 'à revoir' : 'à retravailler') + '</div></div>';
      }
      const small = tiles.filter((x) => x[0] !== 'mains').length;
      return '<div class="res-sum"><div class="rs-grid">' + tiles.map((x, i) => '<div class="rs-tile' + (small % 2 && i === tiles.length - 1 ? ' wide' : '') + '" data-k="' + x[0] + '"><div class="rs-k">' + x[1] + '</div>' + x[2] + '</div>').join('') + '</div>' + strip + '</div>';
    }
    /* le pourcentage monte de 0 à sa valeur (sauf si l'appareil demande moins d'animations) */
    function countUp(el) {
      if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const to = +el.dataset.acc, t0c = performance.now() + 350, dur = 750;
      el.textContent = '0 %';
      const f = (t) => { const k = Math.max(0, Math.min(1, (t - t0c) / dur)), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + ' %'; if (k < 1 && el.isConnected) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }
    function rhythmChart() {
      const bars = {};
      own().forEach((n) => { const k = measureOf(n.t + t0); const b = bars[k] = bars[k] || { q: 0, n: 0, off: 0, h: 0 }; b.n++; b.q += n.q || 0; if (n.hit && typeof n.off === 'number') { b.off += n.off; b.h++; } });
      const ks = Object.keys(bars).map(Number).sort((a, b) => a - b); if (ks.length < 2) return '';
      const cw = 30, W = Math.max(300, ks.length * cw + 20), H = kid ? 104 : 132, top = kid ? 10 : 38, ch = 64;
      let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Précision et rythme par mesure">';
      if (!kid) svg += '<line x1="10" x2="' + (W - 10) + '" y1="18" y2="18" stroke="currentColor" stroke-opacity=".18"/><text x="10" y="10" font-size="9" fill="currentColor" fill-opacity=".6">◀ en avance</text><text x="' + (W - 10) + '" y="10" font-size="9" text-anchor="end" fill="currentColor" fill-opacity=".6">en retard ▶</text>';
      ks.forEach((k, i) => {
        const b = bars[k], acc = b.q / b.n, x = 10 + i * cw + cw / 2, h = Math.max(3, acc * ch);
        const col = acc >= 0.9 ? '#2FBF7A' : acc >= 0.7 ? '#F5B82E' : '#EE7350';
        svg += '<rect x="' + (x - 10) + '" y="' + top + '" width="20" height="' + ch + '" rx="5" fill="currentColor" fill-opacity=".08"/><rect x="' + (x - 10) + '" y="' + (top + ch - h) + '" width="20" height="' + h + '" rx="5" fill="' + col + '"><title>Mesure ' + k + ' : ' + Math.round(acc * 100) + ' %</title></rect>' +
          '<text x="' + x + '" y="' + (top + ch + 14) + '" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity=".7">' + k + '</text>';
        if (!kid && b.h) { const ms = b.off / b.h * 1000, dx = Math.max(-1, Math.min(1, ms / 120)) * (cw / 2 - 3); svg += '<circle cx="' + (x + dx).toFixed(1) + '" cy="18" r="4" fill="' + (Math.abs(ms) < 45 ? '#2FBF7A' : '#EE7350') + '"><title>Mesure ' + k + ' : ' + (ms < 0 ? 'en avance' : 'en retard') + ' de ' + Math.abs(Math.round(ms)) + ' ms</title></circle>'; }
      });
      return '<div class="rg"><div class="label">' + (kid ? 'Ton morceau, mesure par mesure' : 'Mesure par mesure') + '</div><div class="rg-scroll">' + svg + '</svg></div>' +
        '<div class="help">' + (kid ? 'Vert : super. Jaune : presque. Orange : à retravailler.' : 'Hauteur : précision. Point : avance ou retard moyen (vert à moins de 45 ms).') + '</div></div>';
    }
    /* réécoute : mon jeu enregistré, ou le modèle */
    let replayT = [];
    const stopReplay = () => { replayT.forEach(clearTimeout); replayT = []; sounding.forEach((m) => E.sound.stop(m)); sounding.clear(); for (const m in keyEls) keyEls[m].classList.remove('demo'); };
    A.onLeave(stopReplay);
    function replay(list, btn) {
      stopReplay(); E.audio(); E.sound.enabled = true;
      const S = spb() * 1000, base = Math.min(0, ...list.map((n) => n.t)) - 0.25;
      list.forEach((n) => {
        replayT.push(setTimeout(() => { E.sound.play(n.m, n.v || 85); sounding.add(n.m); if (keyEls[n.m]) keyEls[n.m].classList.add('demo'); }, (n.t - base) * S));
        replayT.push(setTimeout(() => { E.sound.stop(n.m); sounding.delete(n.m); if (keyEls[n.m]) keyEls[n.m].classList.remove('demo'); }, (n.t + n.d - base) * S));
      });
      const end = Math.max(...list.map((n) => n.t + n.d));
      if (btn) { document.querySelectorAll('.rg-play').forEach((b) => b.classList.remove('on')); btn.classList.add('on'); replayT.push(setTimeout(() => { btn.classList.remove('on'); E.sound.enabled = !micro(); }, (end - base) * S + 200)); }
    }
    const recNotes = (rec) => {
      const out = [], open = {};
      rec.forEach((e) => { if (e.on) { if (open[e.m]) open[e.m].d = Math.max(0.1, e.t - open[e.m].t); open[e.m] = { m: e.m, t: e.t, d: 0.5, v: e.v }; out.push(open[e.m]); } else if (open[e.m]) { open[e.m].d = Math.max(0.1, e.t - open[e.m].t); delete open[e.m]; } });
      return out;
    };
    function finish(fromLoop) {
      const r = run; stop();
      const tuned = tune(r);
      document.getElementById('gpause').hidden = true;
      /* en boucle : on garde le meilleur tour terminé */
      let acc = Math.round(passAcc(r) * 100);
      if (fromLoop && r.passes.length) acc = Math.max.apply(null, r.passes);
      else if (fromLoop && st.mode === 'defi') { /* arrêté avant la fin du premier tour : seules les notes déjà passées comptent */
        const judged = own().filter((n) => n.hit || n.miss); acc = judged.length ? Math.round(judged.reduce((t, n) => t + (n.q || 0), 0) / judged.length * 100) : 0;
      }
      const nStars = acc >= 95 ? 3 : acc >= 80 ? 2 : acc >= 60 ? 1 : 0;
      const work = practicing();
      /* statistiques pour les trophées */
      const T = window.Trophies, sts = p.stats = p.stats || {};
      sts.bestCombo = Math.max(sts.bestCombo || 0, r.best || 0);
      if (!work && st.mode === 'defi' && nStars >= 2) sts.defi2 = true;
      if (!work && st.mode === 'defi' && acc === 100) sts.perfect = true;
      if (!work && both && nStars >= 1) sts.twoHands = true;
      if (nStars >= 1 && (song.hand === 'gauche' || pr.hand === 'gauche')) sts.leftHand = true;
      if (fromLoop) sts.loops = Math.max(sts.loops || 0, r.passes.length);
      if (T) T.markDay(p);
      if (duo()) { finishDuo(r); return; }
      const spot = !fromLoop && !concert && !song.gen ? stuckSpot(r) : null;
      /* passage difficile : il rejoint les révisions espacées */
      if (spot && RV) RV.add(p, song.id, spot.from, spot.to);
      p.songs = p.songs || {};
      const prev = p.songs[song.id];
      const record = !work && !song.gen && (!prev || nStars > prev.stars || (nStars === prev.stars && acc > prev.acc));
      if (record) p.songs[song.id] = { stars: nStars, acc, mode: st.mode, at: Date.now() };
      else if (prev) prev.at = Date.now();
      const rres = passage ? RV.result(p, song.id, passage.from, passage.to, acc) : null;
      if (lecture) { sts.lecture = (sts.lecture || 0) + 1; if (nStars >= 2) sts.lecture2 = (sts.lecture2 || 0) + 1; }
      const perHand = {}; ['d', 'g'].forEach((h) => { const ns = own().filter((n) => n.h === h); if (!ns.length) return; const bad = st.mode === 'defi' ? ns.filter((n) => n.miss || (n.q || 0) < 0.7).length + (r.hw[h] || 0) : (r.hw[h] || 0); perHand[h] = { n: ns.length, bad }; });
      const sr = !fromLoop ? stepResult(acc, nStars) : null;
      const offs = (r.offs || []).slice(), offAvg = offs.length >= 6 ? Math.round(offs.reduce((a, b) => a + b, 0) / offs.length * 1000) : null;
      if (!passage) window.dispatchEvent(new CustomEvent('octave:done', { detail: { kind: 'song', song: song.id, acc, stars: nStars, work, mode: st.mode, speed: st.speed, hands: perHand, conf: r.conf || [], off: offAvg, both, lecture, nuit: !!st.nuit, step: step ? step.id : null, base: baseId, stepOk: !!(sr && sr.ok) } }));
      if (passage) window.dispatchEvent(new CustomEvent('octave:done', { detail: { kind: 'passage', song: song.id, acc, ok: !!(rres && rres.ok) } }));
      let coins = 0;
      if (lecture) coins = 5 + nStars * 5;
      else if (passage && rres && rres.ok) coins = 10;
      else if (!work) coins = nStars * 10 + (st.mode === 'defi' ? 5 : 0);
      if (coins) A.addCoins(p, coins);
      A.save();
      const res = !work && !song.gen && window.Path ? window.Path.report('morceau', song.id, { stars: nStars, mode: st.mode, concert, acc }) : null;
      const detail = fromLoop && r.passes.length ? r.passes.length + ' tour' + (r.passes.length > 1 ? 's' : '') + ' : ' + r.passes.map((x) => x + ' %').join(' · ') + ' · vitesse ' + Math.round(st.speed * 100) + ' %'
        : st.mode === 'tranquille' ? r.good + ' notes justes · ' + r.wrong + ' fausses · meilleure série ' + r.best
        : r.perfect + ' parfaites · ' + r.okay + ' bien' + (r.close ? ' · ' + r.close + ' un peu tôt ou tard' : '') + (r.lateN ? ' · ' + r.lateN + ' en retard' : '') + ' · ' + r.missN + ' ratées · meilleure série ' + r.best;
      over.hidden = false; placeOver();
      over.innerHTML = '<div class="g-card res' + (nStars >= 2 ? ' win' : '') + '"><div class="g-res-mascot" style="color:var(--text)">' + M.svg(p.mascot, nStars >= 2 ? 'happy' : 'idle') + '</div>' +
        '<div class="g-stars" aria-label="' + nStars + ' étoiles sur 3">' + [0, 1, 2].map((i) => '<span class="st' + (i < nStars ? ' on' : '') + '" style="--d:' + (480 + i * 170) + 'ms" aria-hidden="true">' + (i < nStars ? '★' : '☆') + '</span>').join('') + '</div>' +
        '<div class="h1 res-acc" style="font-size:44px" data-acc="' + acc + '">' + acc + ' %</div><div class="help">' + (!passage && !fromLoop ? detail.replace(/ · meilleure série \d+/, '') : detail) + (coins ? ' · +' + coins + ' pièces' : '') + (record ? ' · nouveau record' : '') + '</div>' +
        (!passage && !fromLoop ? summary(r, perHand, offAvg, prev, acc, record, work) : '') +
        (tuned ? '<div class="help step-rule">' + (kid ? 'Octave s\'est réglé sur ton jeu (' + (tuned > 0 ? '+' : '') + tuned + ' ms) pour mieux suivre ton rythme.' : 'Octave a ajusté le délai de ' + (DB.input.source === 'micro' ? 'votre micro' : 'votre clavier') + ' (' + (tuned > 0 ? '+' : '') + tuned + ' ms) pour mieux suivre votre rythme.') + '</div>' : '') +
        (!fromLoop && st.mode === 'defi' ? rhythmChart() : '') +
        (sr || (step && step.id !== 'libre') ? stepResHtml(sr, acc) : easeHtml(acc, nStars, work)) +
        (window.Coach && !concert && !course && !lecture && !spot && !passage && acc >= 70 ? window.Coach.afterSong({ song: song.id, acc }) : '') +
        (!fromLoop && st.mode === 'defi' && r.rec && r.rec.some((e) => e.on) && (!TI || TI.feat(p, 'reecoute')) ? '<div class="row rg-btns"><button class="btn small ghost rg-play" id="gmine">' + A.ICON.play + (kid ? ' Écouter mon jeu' : ' Mon interprétation') + '</button><button class="btn small ghost rg-play" id="gmodel">' + A.ICON.play + (kid ? ' Écouter le modèle' : ' Le modèle') + '</button></div>' : '') +
        (rres ? '<div class="rv-res' + (rres.ok ? ' ok' : '') + '"><div class="label">' + (rres.mastered ? (kid ? 'Passage maîtrisé ! Il ne reviendra plus.' : 'Passage maîtrisé : il sort des révisions.') : rres.ok ? (kid ? 'Bravo, ce passage devient facile !' : 'Révision réussie') : (kid ? 'Encore un peu d\'entraînement' : 'Pas encore tout à fait au point')) + '</div>' +
          (rres.mastered ? '' : '<div class="help">' + (kid ? 'On le revoit ' : 'Prochaine révision ') + RV.whenTxt(rres.days) + '.</div>') + '</div>'
          : passage || (step && step.id !== 'libre') ? '' : work ? '<div class="help step-rule">' + A.esc(document.getElementById('gwork').textContent) + '. Quand c\'est au point, jouez le morceau entier pour le record.</div>' : '') +
        (lecture ? '<div class="help step-rule">' + (kid ? 'Demain, une nouvelle mélodie t\'attend.' : 'Une nouvelle mélodie à déchiffrer chaque jour.') + '</div>' : '') +
        (spot ? '<div class="stuck"><div class="label">' + (kid ? 'Les mesures ' + spot.from + ' et ' + spot.to + ' sont difficiles ?' : 'Les mesures ' + spot.from + ' et ' + spot.to + ' vous ont posé problème.') + '</div><div class="help">' + (kid ? 'Elles reviendront demain dans ta séance, pour les réviser.' : 'Elles reviendront demain dans vos révisions.') + '</div><button class="btn small" id="gstuck">' + (kid ? 'On les travaille !' : 'Les travailler en boucle, plus lentement') + '</button></div>' : '') +
        (res ? '<div class="g-next">' + window.Path.resultHtml(res) + '</div>' : '') +
        (window.Duel ? window.Duel.resultBtn() : '') +
        (window.Duel && !work && !lecture && !passage && !song.gen && !concert && !course && acc >= 40 ? window.Duel.sendHtml(song.id, acc, nStars) : '') +
        '<div class="row g-actions">' + (sr && sr.ok && sr.next ? '<button class="btn" data-lad-go="' + sr.next.id + '">' + (kid ? 'Étape suivante' : 'Étape suivante') + '</button>' : '') + '<button class="btn' + ((res && res.passed) || (sr && sr.ok && sr.next) ? ' ghost' : '') + '" id="gagain">Rejouer</button><a class="btn ghost" href="' + back + '">' + (back === '#morceaux' ? 'Autres morceaux' : 'Retour') + '</a></div></div>';
      document.getElementById('gagain').onclick = () => { stopReplay(); if (LS && step && LS.cur !== step.id) { LS.cur = step.id; A.save(); } ready(); };
      over.querySelectorAll('[data-lad-go]').forEach((b) => b.onclick = () => { stopReplay(); LS.cur = b.dataset.ladGo; A.save(); reopen(); });
      over.querySelectorAll('[data-ease]').forEach((b) => { if (b.tagName === 'BUTTON') b.onclick = () => {
        stopReplay();
        if (b.dataset.ease === 'slow') setSpeed(0.7);
        if (b.dataset.ease === 'hand') { pr.hand = 'droite'; savePr(); build(); }
        if (b.dataset.ease === 'tranq') { st.mode = 'tranquille'; DB.input.gameMode = 'tranquille'; A.save(); }
        setControls(); ready();
      }; });
      over.scrollTop = 0;
      countUp(over.querySelector('.res-acc'));
      if (window.Coach) window.Coach.bind(over);
      const gmine = document.getElementById('gmine'), gmodel = document.getElementById('gmodel');
      if (gmine) gmine.onclick = () => replay(recNotes(r.rec), gmine);
      if (gmodel) gmodel.onclick = () => replay(view.filter((n) => !n.acc).map((n) => ({ m: n.m, t: n.t, d: n.d, v: n.vel || 85 })), gmodel);
      const gs = document.getElementById('gstuck');
      if (gs) gs.onclick = () => { Object.assign(pr, { from: spot.from, to: spot.to, loop: true, ramp: true }); savePr(); setSpeed(Math.max(0.4, Math.min(0.8, st.speed * 0.8))); build(); setControls(); ready(); };
      if (nStars >= 2) react('happy', kid ? 'Quelle star !' : 'Belle interprétation');
      const fxw = (p.wear || {}).fx; if (T && fxw && nStars >= 2) T.celebrate({ 'fx-confetti': 'confetti', 'fx-stars': 'stars', 'fx-fireworks': 'fireworks', 'fx-snow': 'snow' }[fxw]);
      if (concert && window.Concert) window.Concert.finale({ song, stars: nStars, acc, mode: st.mode, res }, (ok) => { if (T) T.check(); if (!ok) ready(); });
      else if (T) setTimeout(() => T.check(), 1300);
      if (course && window.Course) window.Course.after(song, course, { acc, stars: nStars, mode: st.mode, speed: st.speed, passes: r.passes || [], fromLoop: !!fromLoop }, over);
      /* séance du jour en cours : un bouton mène à l'activité suivante */
      if (window.Daily) { const P = window.Daily.plan(); const nx = P && P.started && !P.complete && P.items.find((x) => !x.done); const cd = over.querySelector('.g-card'); if (nx && cd) { const b = document.createElement('a'); b.className = 'btn ghost dj-next'; b.href = nx.href; b.setAttribute('data-dj', '1'); b.textContent = 'Séance du jour : ' + nx.title; (cd.querySelector('.g-actions') || cd).appendChild(b); } }
    }

    /* résultat d'un duo : un score par joueur, des pièces pour chacun */
    function finishDuo(r) {
      const T = window.Trophies;
      const side = (h) => {
        const ns = own().filter((n) => n.h === h);
        let a;
        if (st.mode === 'tranquille') { const g = r.hg[h] || 0, w = r.hw[h] || 0; a = g + w ? g / (g + w) : 0; }
        else a = ns.length ? ns.reduce((t, n) => t + (n.q || 0), 0) / ns.length : 0;
        const pct = Math.round(a * 100), sN = pct >= 95 ? 3 : pct >= 80 ? 2 : pct >= 60 ? 1 : 0;
        const who = prof(h === 'd' ? pr.duo.d : pr.duo.g), coins = sN * 5 + 5;
        A.addCoins(who, coins); who.stats = who.stats || {}; who.stats.duo = true; if (T) T.markDay(who);
        return { who, pct, sN, coins, h };
      };
      const R = side('d'), L = side('g');
      A.save();
      [R.who, L.who].forEach((w) => { if (T && w !== p) T.check(w, true); });
      const team = Math.round((R.pct + L.pct) / 2);
      const col = (x) => '<div class="duo-col"><div class="g-res-mascot" style="color:var(--text)">' + M.svg(x.who.mascot, x.sN >= 2 ? 'happy' : 'idle', x.who.wear || null) + '</div><div class="label">' + A.esc(x.who.name) + '</div><div class="help">' + (x.h === 'd' ? 'Main droite' : 'Main gauche') + '</div>' +
        '<div class="g-stars" style="font-size:22px">' + stars(x.sN) + '</div><div class="h2">' + x.pct + ' %</div><div class="help">+' + x.coins + ' pièces</div></div>';
      over.hidden = false; placeOver();
      over.innerHTML = '<div class="g-card"><div class="eyebrow">Duo</div><div class="h2" style="margin-bottom:8px">' + (team >= 80 ? 'Bravo l\'équipe !' : team >= 60 ? 'Joli duo !' : 'On recommence ensemble ?') + '</div>' +
        '<div class="duo-res">' + col(R) + col(L) + '</div>' +
        '<div class="row" style="margin-top:12px;justify-content:center;flex-wrap:wrap"><button class="btn" id="gagain">Rejouer</button><a class="btn ghost" href="' + back + '">' + (back === '#morceaux' ? 'Autres morceaux' : 'Retour') + '</a></div></div>';
      document.getElementById('gagain').onclick = () => ready();
      react('happy', team >= 80 ? 'Quelle équipe !' : 'Bien joué tous les deux');
      if (T) { T.celebrate(team >= 60 ? 'confetti' : null); setTimeout(() => T.check(), 1300); }
    }

    ready();
    if (concert && window.Concert) window.Concert.intro(song);
  }

  /* ---------- Écran : morceaux ---------- */
  const LEVELS = {
    1: ['Premiers morceaux', 'Une main, peu de notes, des rythmes simples'],
    2: ['Un pas de plus', 'Plus de notes, des croches, les premières basses'],
    3: ['Les deux mains', 'Mélodie et basse ensemble, rythmes variés'],
    4: ['Plus loin', 'Dièses, rythmes pointés, morceaux plus longs']
  };
  function Songs() {
    const p = A.prof(), kid = A.isKid(), mine = p.songs || {}, C = window.Course;
    const perso = MU.SONGS.filter((s) => s.perso).reverse();
    const kinds = { exercice: 'Exercice', chanson: 'Chanson', classique: 'Classique', groove: 'Groove', perso: 'Perso', noel: 'Noël' };
    const stars = (b) => (b ? '★★★'.slice(0, b.stars) + '☆☆☆'.slice(0, 3 - b.stars) : '☆☆☆');
    const card = (s, extra) => {
      const b = mine[s.id], pg = C && !s.perso ? C.progress(p, s) : null, lad = (p.ladder || {})[s.id];
      const stepTxt = lad && lad.mastered ? '<span class="mastered">' + (kid ? 'Maîtrisé' : 'Maîtrisé') + '</span>' : lad && lad.done && Object.keys(lad.done).length ? '<span class="lad-prog">' + (kid ? 'Étape ' : 'Étape ') + Math.min(Object.keys(lad.done).length + 1, ladderFor(MU.hands(s)).length - 1) + '/' + (ladderFor(MU.hands(s)).length - 1) + '</span>' : '';
      return '<div class="song-wrap"><a class="song' + (s.perso ? ' perso' : '') + '" href="#jeu-' + s.id + '"><div class="song-art" data-kind="' + s.kind + '">' + MU.preview(s, { x0: 50, dx: 28, width: 220, height: 92, gap: 7, top: 30, gapG: 5.4, topG: 14, label: 'Début de ' + s.title }) + '</div>' +
        '<div class="song-body"><div class="between"><span class="eyebrow">' + kinds[s.kind] + ' · Niv. ' + s.level + '</span><span class="song-stars" aria-label="' + (b ? b.stars : 0) + ' étoiles">' + stars(b) + '</span></div>' +
        '<div class="label" style="font-size:16px">' + A.esc(s.title) + '</div><div class="help">' + A.esc(s.by) + stepTxt + '</div></div></a>' +
        (s.perso ? '<a class="song-edit" href="#importer-' + s.id + '" aria-label="Modifier ' + A.esc(s.title) + '">Modifier</a>'
          : '<a class="song-learn' + (pg && pg.done ? ' done' : '') + '" href="#apprendre-' + s.id + '">' + (pg && pg.done ? '✓ Appris' : pg && pg.n ? 'Cours ' + pg.n + '/' + pg.total : (kid ? 'Apprendre' : 'Apprendre')) + '</a>') +
        (extra || '') + '</div>';
    };
    const base = MU.SONGS.filter((s) => !s.perso && !s.mod && (!window.Avent || window.Avent.visible(s)));
    const TI = window.Tiers, sOpen = (s) => !TI || TI.songOpen(p, s);
    /* morceau conseillé : le plus facile qui n'est pas encore bien joué (2 étoiles), en commençant par un cours entamé */
    const started = C ? base.filter((s) => { const g = C.progress(p, s); return g.n > 0 && !g.done; }) : [];
    const todo = base.filter((s) => sOpen(s) && (!mine[s.id] || mine[s.id].stars < 2)).sort((a, b) => b.level - a.level === 0 ? 0 : a.level - b.level);
    /* morceau conseillé : de préférence dans le palier en cours */
    if (TI) { const lv = TI.level(p).n; todo.sort((a, b) => (a.level === lv ? 0 : 1) - (b.level === lv ? 0 : 1) || a.level - b.level); }
    const pick = started[0] || todo[0] || null;
    const xmas = new Date().getMonth() === 11 || new Date().getMonth() === 0;
    const noel = base.filter((s) => s.pack === 'noel');
    const section = (title, help, list) => list.length ? '<div class="song-sec"><div class="h2">' + title + '</div>' + (help ? '<div class="help">' + help + '</div>' : '') + '</div><div class="songs">' + list.map((s) => card(s)).join('') + '</div>' : '';
    const noelHtml = section(kid ? 'Noël ✶' : 'Pack de Noël', kid ? 'Des chants de Noël, en version facile et à deux mains.' : 'Chants du domaine public, en version facile et à deux mains.', noel.filter(sOpen)) + (noel.some((s) => !sOpen(s)) ? '<div class="help">' + noel.filter((s) => !sOpen(s)).length + (kid ? ' autres chants de Noël s\'ouvrent avec les niveaux suivants.' : ' autres chants s\'ouvrent avec les paliers suivants.') + '</div>' : '');
    /* une section par palier ; un palier fermé se résume à une ligne (et aux morceaux déjà ouverts) */
    const levels = [1, 2, 3, 4].map((lv) => {
      const L = base.filter((s) => s.level === lv && s.pack !== 'noel'), name = TI ? TI.TIERS[lv - 1].name : 'Niveau ' + lv;
      if (!TI || TI.open(p, lv)) return section(name + ' · ' + LEVELS[lv][0], LEVELS[lv][1], L);
      const op = L.filter(sOpen);
      return '<a class="card tier-teaser" href="#palier-' + lv + '"><span class="tier-lock">' + TI.LOCK + '</span><span style="min-width:0;flex:1"><span class="label">' + name + ' · ' + LEVELS[lv][0] + '</span><span class="help">' + (L.length - op.length) + (kid ? ' morceaux t\'attendent. Voir comment ouvrir ce niveau.' : ' morceaux à débloquer. Voir comment ouvrir ce palier.') + '</span></span><span class="tb-go" aria-hidden="true">›</span></a>' +
        (op.length ? '<div class="songs">' + op.map((s) => card(s)).join('') + '</div>' : '');
    }).join('');
    const pg = pick && C ? C.progress(p, pick) : null;
    function lockedCard(id) {
      const f = TI.FEATS.find((x) => x.id === id);
      return '<a class="card lv-card locked" href="#palier-' + f.tier + '-modes"><span class="tier-lock">' + TI.LOCK + '</span><div style="min-width:0"><div class="label">' + TI.featName(f) + '</div><div class="help">' + TI.lockMsg(f.tier) + '</div></div></a>';
    }
    A.shell('morceaux', A.header() + '<h1 class="h1">Morceaux</h1>' +
      '<div class="help">' + (kid ? 'Choisis un morceau. « Apprendre » te guide pas à pas ; « Jouer », c\'est direct !' : 'Touchez un morceau pour le jouer, ou « Apprendre » pour un cours guidé, pas à pas.') + '</div>' +
      (pick ? '<div class="hero next-hero pick-hero"><div class="nh-top"><span class="eyebrow accent-text">' + (started[0] ? (kid ? 'Ton cours en cours' : 'Votre cours en cours') : (kid ? 'Ton prochain morceau' : 'Morceau conseillé')) + '</span><span class="eyebrow">Niveau ' + pick.level + '</span></div><div class="body">' +
        '<div class="h2">' + A.esc(pick.title) + '</div><div class="help">' + A.esc(pick.desc) + '</div>' +
        '<div class="row" style="flex-wrap:wrap"><a class="btn" href="' + (C ? C.hrefOf(pick, C.nextStep(p, pick) || C.plan(pick)[0]) : '#jeu-' + pick.id) + '">' + A.ICON.play + ' ' + (pg && pg.n ? 'Continuer le cours (' + pg.n + '/' + pg.total + ')' : (kid ? 'L\'apprendre pas à pas' : 'L\'apprendre pas à pas')) + '</a><a class="btn ghost" href="#jeu-' + pick.id + '">Jouer directement</a></div></div></div>' : '') +
      '<div class="rv-row">' + (window.Review ? window.Review.block() : '') +
      (window.Lecture && TI && !TI.feat(p, 'lecture') ? lockedCard('lecture') : '') +
      (window.Lecture && (!TI || TI.feat(p, 'lecture')) ? '<a class="card lv-card" href="' + window.Lecture.href(p) + '"><div class="lv-art">' + MU.preview(MU.song(window.Lecture.todayId(p)), { x0: 50, dx: 28, width: 220, height: 92, gap: 7, top: 30, gapG: 5.4, topG: 14, label: 'Début de la mélodie du jour' }) + '</div><div class="lv-txt"><div class="label">' + (kid ? 'La lecture du jour' : 'Lecture à vue du jour') + '</div><div class="help">' + (kid ? 'Une petite mélodie toute neuve, à lire sur la portée.' : 'Une mélodie inédite chaque jour, avec les notes que vous connaissez.') + '</div></div>' + A.ICON.play + '</a>' : '') +
      (window.Band && TI && !TI.feat(p, 'impro') ? lockedCard('impro') : '') +
      (window.Band && (!TI || TI.feat(p, 'impro')) ? '<a class="card lv-card im-link" href="#impro"><div class="im-art" aria-hidden="true">' + [0.5, 0.9, 0.65, 1, 0.75, 0.45, 0.85].map((h, i) => '<i style="height:' + Math.round(h * 100) + '%;animation-delay:' + (i * 0.12) + 's"></i>').join('') + '</div><div class="lv-txt"><div class="label">' + (kid ? 'Improvise avec le groupe' : 'Improviser avec le groupe') + '</div><div class="help">' + (kid ? 'Batterie, basse et claviers jouent avec toi : invente ta musique !' : 'Batterie, basse et accords : pop, ballade ou blues, les bonnes notes sont colorées.') + '</div></div>' + A.ICON.play + '</a>' : '') + '</div>' +
      (xmas ? noelHtml : '') +
      '<div class="between song-sec"><div class="h2">' + (kid ? 'Tes morceaux à toi' : 'Mes morceaux') + '</div><a class="btn small" href="#importer">+ Importer un fichier MIDI</a></div>' +
      (perso.length ? '<div class="songs">' + perso.map((s) => card(s)).join('') + '</div>'
        : '<div class="soon">' + (kid ? 'Ajoute la musique que tu aimes depuis un fichier MIDI : elle tombera sur l\'écran comme les autres morceaux.' : 'Ajoutez vos propres morceaux depuis un fichier MIDI (.mid) : choisissez les pistes, la main et le passage à travailler. Ils restent sur cet appareil, utilisables sans internet.') + '</div>') +
      levels + (xmas ? '' : noelHtml) +
      '<div class="song-sec"><div class="h2">Outils</div></div><div class="drills">' +
        '<a class="drill" href="#metronome"><span class="label">Métronome</span><span class="help">Tempo, mesure, croches</span></a>' +
        '<a class="drill" href="#oreille-jeu"><span class="label">' + (kid ? 'Joue d\'oreille' : 'Jouer d\'oreille') + '</span><span class="help">Retrouve un air rien qu\'en l\'écoutant</span></a>' +
        '<a class="drill" href="#partition-' + (pick ? pick.id : 'lune') + '"><span class="label">Partition entière</span><span class="help">Lire un morceau en pleine page</span></a></div>');
  }

  A.screens.jeu = Game;
  A.screens.morceaux = Songs;
})();
