/* Test de niveau : quatre petites épreuves pour placer un joueur qui sait déjà un peu jouer.
   Clavier → Monde 1, clé de sol → Monde 2, clé de fa → Monde 3, deux mains → Monde 4.
   On s'arrête à la première épreuve manquée ; les mondes réussis sont marqués comme faits (sans pièces). */
(function () {
  'use strict';
  const A = window.App, E = window.Engine, M = window.Mascots, MU = window.Music;
  const T = (kid, adult) => (A.isKid() ? kid : adult);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const WHITE = (lo, hi) => { const o = []; for (let m = lo; m <= hi; m++) if ([0, 2, 4, 5, 7, 9, 11].includes(m % 12)) o.push(m); return o; };
  /* tirage sans deux fois la même note de suite */
  const draw = (pool, n) => { const out = []; while (out.length < n) { const s = shuffle(pool); s.forEach((m) => { if (out.length < n && out[out.length - 1] !== m) out.push(m); }); } return out; };

  const STAGES = [
    { id: 'clavier', world: 'm1', kid: 'Les notes du clavier', adult: 'Repérage sur le clavier', ask: ['Trouve la note', 'Jouez la note'], need: 5,
      sum: ['Octave dit un nom de note, tu trouves la touche (n\'importe quel Do, Ré…).', 'Un nom de note s\'affiche : jouez-la, dans n\'importe quelle octave.'],
      make: () => draw(WHITE(60, 71), 6).map((m) => ({ ms: [m], name: true })) },
    { id: 'sol', world: 'm2', kid: 'La clé de sol', adult: 'Lecture en clé de sol', ask: ['Joue cette note', 'Jouez cette note'], need: 5,
      sum: ['Une note sur la portée de la main droite : joue-la.', 'Une note en clé de sol, de Do3 à Do4 : jouez-la.'],
      make: () => draw(WHITE(60, 72), 6).map((m) => ({ ms: [m], clef: 'sol' })) },
    { id: 'fa', world: 'm3', kid: 'La clé de fa', adult: 'Lecture en clé de fa', ask: ['Joue cette note', 'Jouez cette note'], need: 5,
      sum: ['Une note sur la portée de la main gauche : joue-la.', 'Une note en clé de fa, de Sol1 à Do3 : jouez-la.'],
      make: () => draw(WHITE(43, 60), 6).map((m) => ({ ms: [m], clef: 'fa' })) },
    { id: 'deux', world: 'm4', kid: 'Les deux mains', adult: 'Les deux mains', ask: ['Joue les deux notes', 'Jouez les deux notes'], need: 3,
      sum: ['Une note pour chaque main : joue-les ensemble, ou l\'une après l\'autre.', 'Une note par portée : jouez-les ensemble ou l\'une après l\'autre.'],
      make: () => shuffle([[48, 64], [53, 69], [55, 67], [50, 65], [52, 72], [45, 60]]).slice(0, 4).map((ms) => ({ ms, grand: true })) }
  ];

  /* applique le résultat : chaque monde réussi est marqué comme fait */
  function place(p, k) {
    const PA = window.Path; p.path = p.path || {}; p.pathV = 2;
    let n = 0;
    STAGES.slice(0, k).forEach((sg) => { const w = PA.WORLDS.find((x) => x.id === sg.world); if (w) w.steps.forEach((s) => { if (!s.bonus && !p.path[s.id]) { p.path[s.id] = { at: Date.now(), test: true }; n++; } }); });
    p.placed = { at: Date.now(), level: k };
    A.save();
    return n;
  }

  function Niveau() {
    const p = A.prof(), kid = A.isKid(), DB = A.DB, PA = window.Path;
    const S = { si: -1, qi: 0, qs: [], ok: 0, tries: 0, got: new Set(), t0: 0, passed: 0, wait: false, timers: [] };
    A.shell('parcours', A.header() +
      '<div class="row"><a href="#parcours" class="icon-btn" aria-label="Retour">' + A.ICON.back + '</a><div style="min-width:0"><div class="eyebrow">' + T('Tu sais déjà jouer un peu ?', 'Placement') + '</div><div class="h2">' + T('Le test de niveau', 'Test de niveau') + '</div></div></div>' +
      '<div class="card lt-card" id="lcard"></div>' +
      '<div class="kbd-wrap"><div class="kbd exo-kbd" id="lkbd" aria-label="Clavier"></div></div>');
    const card = document.getElementById('lcard');
    const keys = PA.keyboard(document.getElementById('lkbd'), 41, 76, false);
    const later = (fn, ms) => { S.timers.push(setTimeout(fn, ms)); };
    const stage = () => STAGES[S.si], q = () => S.qs[S.qi];
    const steps = () => '<div class="lt-steps">' + STAGES.map((sg, i) => '<span class="' + (i < S.si || (i === S.si && S.done) ? (i < S.passed ? 'ok' : 'ko') : i === S.si ? 'now' : '') + '">' + (i + 1) + '</span>').join('<i></i>') + '</div>';

    function intro() {
      card.innerHTML = steps() + '<div class="challenge"><div class="mascot" style="color:var(--text)">' + M.svg(p.mascot, 'happy') + '</div><div>' +
        '<div class="label">' + T('Quatre petites épreuves pour savoir où commencer ta tournée.', 'Quatre épreuves courtes pour vous placer au bon endroit du parcours.') + '</div>' +
        '<div class="help">' + T('Environ 3 minutes. Si une épreuve est trop dure, on s\'arrête là : pas de souci, c\'est fait pour ça !', 'Environ 3 minutes. Le test s\'arrête à la première épreuve manquée. Les mondes réussis sont validés, sans pièces.') + '</div></div></div>' +
        '<ol class="lt-list">' + STAGES.map((sg) => '<li><span class="label">' + (kid ? sg.kid : sg.adult) + '</span><span class="help">' + sg.sum[kid ? 0 : 1] + '</span></li>').join('') + '</ol>' +
        (p.placed ? '<div class="help step-rule">' + T('Tu as déjà passé le test. Tu peux le refaire : il ne retire jamais rien.', 'Test déjà passé. Le refaire ne retire aucune étape validée.') + '</div>' : '') +
        '<button class="btn" id="lgo">' + A.ICON.play + T(' Commencer le test', ' Commencer') + '</button>';
      document.getElementById('lgo').onclick = async () => { await A.startInput(); nextStage(); };
    }
    function nextStage() {
      S.si++; S.done = false;
      if (S.si >= STAGES.length) { finish(); return; }
      S.qs = stage().make(); S.qi = 0; S.ok = 0;
      card.innerHTML = steps() + '<div class="challenge"><div class="mascot" style="color:var(--text)">' + M.svg(p.mascot, 'idle') + '</div><div><div class="eyebrow">' + T('Épreuve ', 'Épreuve ') + (S.si + 1) + ' sur ' + STAGES.length + '</div>' +
        '<div class="label">' + (kid ? stage().kid : stage().adult) + '</div><div class="help">' + stage().sum[kid ? 0 : 1] + '</div></div></div>' +
        '<button class="btn" id="lgo">' + T('J\'y vais !', 'Commencer l\'épreuve') + '</button>';
      document.getElementById('lgo').onclick = ask;
    }
    function clearKeys() { Object.values(keys).forEach((k) => k.classList.remove('target', 'found', 'wrong')); }
    function ask() {
      const Q = q(); S.tries = 0; S.got = new Set(); S.t0 = performance.now(); S.wait = false; clearKeys();
      let vis;
      if (Q.name) vis = '<div class="lt-name">' + MU.natName(Q.ms[0]) + '</div>';
      else if (Q.grand) vis = '<div class="lt-staff grand">' + MU.staff({ grand: true, notes: [{ m: Q.ms[0], d: 1, h: 'g', x: 120 }, { m: Q.ms[1], d: 1, h: 'd', x: 120 }], width: 190, height: 190, gap: 10, top: 34, sep: 52, label: 'Deux notes à jouer' }) + '</div>';
      else vis = '<div class="lt-staff">' + MU.staff({ notes: [{ m: Q.ms[0], d: 1, x: 110 }], clef: Q.clef, width: 170, height: 128, gap: 11, top: 34, label: 'Note à jouer' }) + '</div>';
      card.innerHTML = steps() + '<div class="between"><span class="eyebrow">' + (kid ? stage().kid : stage().adult) + '</span><div class="pips">' + S.qs.map((_, k) => '<i class="' + (k < S.qi ? (S.qs[k].ok ? 'ok' : 'ko') : k === S.qi ? 'now' : '') + '"></i>').join('') + '</div></div>' +
        '<div class="lt-ask"><div class="label">' + stage().ask[kid ? 0 : 1] + '</div>' + vis + '<div class="help" id="lmsg">&nbsp;</div></div>';
    }
    function answer(ok) {
      S.wait = true; const Q = q(); Q.ok = ok; if (ok) S.ok++;
      const msg = document.getElementById('lmsg');
      if (msg) { msg.textContent = ok ? T('Bravo !', 'Juste') : T('C\'était ' + Q.ms.map((m) => MU.natName(m)).join(' et ') + '. On continue !', 'C\'était ' + Q.ms.map((m) => MU.natName(m)).join(' et ') + '.'); msg.className = 'help ' + (ok ? 'lt-ok' : 'lt-ko'); }
      if (!ok) Q.ms.forEach((m) => { const near = Object.keys(keys).map(Number).filter((k) => (Q.name ? k % 12 === m % 12 && k >= 60 && k < 72 : k === m)); near.forEach((k) => keys[k].classList.add('target')); });
      later(() => {
        S.qi++;
        const left = S.qs.length - S.qi, sg = stage();
        if (S.ok + left < sg.need || S.qi >= S.qs.length) { S.done = true; if (S.ok >= sg.need) { S.passed = S.si + 1; stageWon(); } else finish(); return; }
        ask();
      }, ok ? 650 : 1500);
    }
    function stageWon() {
      clearKeys();
      card.innerHTML = steps() + '<div class="challenge"><div class="mascot" style="color:var(--text)">' + M.svg(p.mascot, 'happy') + '</div><div><div class="label">' + T('Épreuve réussie !', 'Épreuve réussie') + ' (' + S.ok + '/' + S.qs.length + ')</div>' +
        '<div class="help">' + (S.si + 1 < STAGES.length ? T('Prêt pour la suivante ?', 'Épreuve suivante : ') + (kid ? '' : STAGES[S.si + 1].adult.toLowerCase()) : '') + '</div></div></div>' +
        '<div class="row" style="flex-wrap:wrap"><button class="btn" id="lgo">' + (S.si + 1 < STAGES.length ? T('Continuer', 'Continuer') : T('Voir le résultat', 'Voir le résultat')) + '</button>' +
        (S.si + 1 < STAGES.length ? '<button class="btn ghost" id="lstop">' + T('M\'arrêter là', 'Arrêter ici') + '</button>' : '') + '</div>';
      document.getElementById('lgo').onclick = nextStage;
      const st = document.getElementById('lstop'); if (st) st.onclick = finish;
    }
    function finish() {
      S.si = STAGES.length; clearKeys();
      const k = S.passed, before = PA.current(p);
      const n = place(p, k), cur = PA.current(p), w = cur ? cur.world : null;
      if (window.Trophies) setTimeout(() => window.Trophies.check(), 800);
      card.innerHTML = '<div class="lt-steps">' + STAGES.map((sg, i) => '<span class="' + (i < k ? 'ok' : 'ko') + '">' + (i + 1) + '</span>').join('<i></i>') + '</div>' +
        '<div class="challenge"><div class="mascot" style="color:var(--text)">' + M.svg(p.mascot, 'happy') + '</div><div>' +
        '<div class="label">' + (k === 0 ? T('On commence au tout début : c\'est parfait pour bien apprendre !', 'Le parcours commence au début : il ira vite sur ce que vous connaissez.')
          : T('Tu as réussi ' + k + ' épreuve' + (k > 1 ? 's' : '') + ' sur 4 !', k + ' épreuve' + (k > 1 ? 's' : '') + ' sur 4 réussie' + (k > 1 ? 's' : '') + '.')) + '</div>' +
        '<div class="help">' + (w ? T('Ta tournée reprend ', 'Le parcours reprend ') + (kid ? (/^Le /.test(w.kid) ? 'au ' + w.kid.slice(3) : /^La /.test(w.kid) ? 'à la ' + w.kid.slice(3) : 'à ' + w.kid) : 'au monde ' + w.n + ' · ' + w.title) + '.' : T('Toute la tournée est validée !', 'Tout le parcours est validé.')) +
        (n ? ' ' + n + T(' étapes validées d\'un coup.', ' étapes validées.') : (k && before === cur ? T(' Tu y étais déjà !', ' Vous y étiez déjà.') : '')) + '</div></div></div>' +
        '<div class="row" style="flex-wrap:wrap"><a class="btn" href="' + (cur ? PA.href(cur) : '#parcours') + '">' + A.ICON.play + T(' Continuer ma tournée', ' Reprendre le parcours') + '</a><a class="btn ghost" href="#parcours">' + T('Voir la carte', 'Voir le parcours') + '</a></div>';
    }

    E.expect = (m) => { const Q = S.si >= 0 && S.si < STAGES.length && !S.wait ? q() : null; return !!Q && Q.ms.some((x) => (Q.name ? x % 12 === m % 12 : x % 12 === m % 12)); };
    const off = E.on((ev) => {
      const kk = keys[ev.midi]; if (kk) kk.classList.toggle('on', ev.type === 'on');
      if (ev.type !== 'on' || S.wait || S.si < 0 || S.si >= STAGES.length || !document.getElementById('lmsg')) return;
      const Q = q();
      /* hauteur : la bonne note dans n'importe quelle octave (le micro se trompe parfois d'octave) */
      const hit = Q.ms.find((x) => x % 12 === ev.midi % 12 && !S.got.has(x));
      if (hit !== undefined) {
        S.got.add(hit); if (kk) kk.classList.add('found');
        if (S.got.size === Q.ms.length) answer(S.tries === 0 && performance.now() - S.t0 < 12000);
        return;
      }
      if (Q.ms.some((x) => x % 12 === ev.midi % 12)) return; /* note déjà trouvée, rejouée */
      S.tries++; if (kk) { kk.classList.add('wrong'); setTimeout(() => kk.classList.remove('wrong'), 400); }
      if (S.tries >= 2) answer(false);
      else { const msg = document.getElementById('lmsg'); if (msg) { msg.textContent = T('Essaie encore une fois', 'Encore un essai'); msg.className = 'help lt-ko'; } }
    });
    A.onLeave(() => { off(); E.expect = null; S.timers.forEach(clearTimeout); A.stopInput(); });
    intro();
  }

  A.screens.niveau = Niveau;
  window.Niveau = { STAGES, place };
})();
