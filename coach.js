/* Le coach : il observe le jeu (sans internet), repère les points faibles et propose l'exercice utile.
   Il peut changer l'échauffement de la séance du jour ; « Pas cet exercice » lui dit pourquoi
   (pas envie, trop dur, trop facile) et il propose autre chose, plus simple ou plus difficile. */
(function () {
  'use strict';
  const A = window.App, M = window.Mascots, MU = window.Music;
  const T = (kid, adult) => (A.isKid() ? kid : adult);
  const DAY = 864e5;
  const st = (p) => { p = p || A.prof(); p.coach = p.coach || { log: [], refuse: {}, hard: {}, easy: {} }; ['log', 'refuse', 'hard', 'easy'].forEach((k) => { if (!p.coach[k]) p.coach[k] = k === 'log' ? [] : {}; }); return p.coach; };
  const NAME = (m) => MU.natName(m);

  /* ---------- journal : chaque activité terminée laisse une trace ---------- */
  window.addEventListener('octave:done', (e) => {
    const p = A.prof(); if (!p) return;
    const d = e.detail || {}, c = st(p);
    if (!['song', 'exo', 'quiz', 'passage', 'impro', 'ear'].includes(d.kind)) return;
    const entry = { k: d.kind, at: Date.now(), h: new Date().getHours() };
    ['song', 'acc', 'stars', 'mode', 'speed', 'hands', 'off', 'both', 'lecture', 'id', 'score', 'total', 'libre', 'work'].forEach((x) => { if (d[x] !== undefined) entry[x] = d[x]; });
    if (d.conf && d.conf.length) entry.conf = d.conf.slice(0, 60);
    if (typeof d.acc === 'number' && d.acc <= 1 && d.kind === 'exo') entry.acc = Math.round(d.acc * 100);
    c.log.push(entry); if (c.log.length > 80) c.log.splice(0, c.log.length - 80);
    A.save();
  });

  /* ---------- les règles : chacune regarde le journal et propose (ou non) quelque chose ---------- */
  const recent = (c, n, f) => c.log.filter(f || (() => true)).slice(-n);
  /* les étapes du morceau : le coach parle en étapes quand le morceau en a */
  const LAD = (p, song) => (window.Ladder && song ? window.Ladder.info(p, song) : null);
  const stepTip = (p, song, sid, kidTxt, adTxt, o) => {
    const L = LAD(p, song); if (!L || L.idx(sid) < 0) return null;
    const nm = window.Ladder.name(L, sid), base = L.base;
    return Object.assign({ song: base, href: '#jeu-' + base, prep: Object.assign({ song: base, ladder: sid }, (o && o.prep) || {}),
      text: T('Reprends ' + nm + '. ' + kidTxt, 'Reprendre ' + nm + '. ' + adTxt), label: T('Étape ' + (L.idx(sid) + 1), 'Étape ' + (L.idx(sid) + 1)) }, o || {}, { prep: Object.assign({ song: base, ladder: sid }, (o && o.prep) || {}) });
  };
  const RULES = [
    /* main gauche (ou droite) beaucoup plus fautive */
    (p, c) => {
      const s = recent(c, 4, (x) => x.k === 'song' && x.hands && x.hands.d && x.hands.g);
      if (s.length < 2) return null;
      const rate = (h) => s.reduce((a, x) => a + x.hands[h].bad, 0) / Math.max(1, s.reduce((a, x) => a + x.hands[h].n, 0));
      const rd = rate('d'), rg = rate('g'), weak = rg > rd ? 'g' : 'd', hi = Math.max(rd, rg), lo = Math.min(rd, rg);
      if (hi < 0.15 || hi < lo * 1.8) return null;
      const song = s[s.length - 1].song, ratio = lo > 0.01 ? Math.round(hi / lo) : null, side = weak === 'g' ? 'gauche' : 'droite';
      const why = T('Ta main ' + side + ' fait ' + (ratio && ratio < 10 ? ratio + ' fois ' : 'beaucoup ') + 'plus d\'erreurs que l\'autre.', 'La main ' + side + ' fait ' + (ratio && ratio < 10 ? ratio + ' fois ' : 'nettement ') + 'plus d\'erreurs.');
      const viaStep = stepTip(p, song, weak === 'g' ? 'lh' : 'rh', '', '', { id: 'main-' + weak, skill: 'mains', w: 9 });
      if (viaStep) { viaStep.text = why + ' ' + viaStep.text.replace(/\s+$/, ''); return viaStep; }
      return { id: 'main-' + weak, skill: 'mains', w: 9, song,
        text: T('Ta main ' + side + ' fait ' + (ratio && ratio < 10 ? ratio + ' fois ' : 'beaucoup ') + 'plus d\'erreurs que l\'autre. 5 minutes main ' + side + ' toute seule ?', 'La main ' + side + ' fait ' + (ratio && ratio < 10 ? ratio + ' fois ' : 'nettement ') + 'plus d\'erreurs. Quelques tours main ' + side + ' seule, plus lentement ?'),
        label: T('Main ' + side + ' seule', 'Main ' + side + ' seule'), href: '#jeu-' + song, prep: { song, hand: side, speed: 0.75 } };
    },
    /* deux notes souvent confondues */
    (p, c) => {
      const pairs = {};
      recent(c, 8, (x) => x.conf).forEach((x) => x.conf.forEach(([a, b]) => { if (a % 12 === b % 12) return; const k = MU.natName(a) + '|' + MU.natName(b); pairs[k] = (pairs[k] || 0) + 1; }));
      const top = Object.entries(pairs).sort((a, b) => b[1] - a[1])[0];
      if (!top || top[1] < 3) return null;
      const [a, b] = top[0].split('|');
      return { id: 'conf-' + top[0], skill: 'lecture', w: 8,
        text: T('Tu confonds souvent ' + a + ' et ' + b + '. Un petit jeu de lecture pour les distinguer ?', a + ' et ' + b + ' sont souvent confondus. Un quiz de lecture ciblé ?'),
        label: T('Lire les notes', 'Quiz de lecture'), href: '#quiz-lecture-sol' };
    },
    /* tendance à accélérer (ou à traîner) en Défi */
    (p, c) => {
      const s = recent(c, 3, (x) => x.k === 'song' && x.mode === 'defi' && typeof x.off === 'number');
      if (s.length < 2) return null;
      const avg = s.reduce((a, x) => a + x.off, 0) / s.length;
      if (Math.abs(avg) < 55) return null;
      const song = s[s.length - 1].song, early = avg < 0;
      const L = LAD(p, song), sid = L ? (L.both ? 'both-defi' : 'defi') : null;
      if (L && L.idx(sid) >= 0) {
        const st0 = stepTip(p, song, sid, '', '', { id: early ? 'tempo-vite' : 'tempo-lent', skill: 'rythme', w: 7, prep: { metro: true } });
        st0.text = (early ? T('Tu vas un peu trop vite !', 'Vous avez tendance à accélérer.') : T('Tu traînes un petit peu.', 'Vous jouez légèrement en retard.')) + ' ' + st0.text.trim() + ' ' + T('Suis bien le métronome.', 'Avec le métronome.');
        return st0;
      }
      return { id: early ? 'tempo-vite' : 'tempo-lent', skill: 'rythme', w: 7, song,
        text: early ? T('Tu vas un peu trop vite ! Rejoue-le avec le métronome, à 80 %.', 'Vous avez tendance à accélérer. Rejouer avec le métronome à 80 % ?') : T('Tu traînes un petit peu. Écoute bien le métronome et suis-le.', 'Vous jouez légèrement en retard. Rejouer en suivant le métronome ?'),
        label: T('Avec le métronome', 'Avec le métronome'), href: '#jeu-' + song, prep: { song, speed: 0.8, metro: true, mode: 'defi' } };
    },
    /* un morceau qui résiste */
    (p, c) => {
      const by = {};
      recent(c, 20, (x) => x.k === 'song' && !x.work && !x.lecture).forEach((x) => { (by[x.song] = by[x.song] || []).push(x.acc); });
      const hard = Object.keys(by).find((id) => by[id].length >= 3 && Math.max.apply(null, by[id].slice(-3)) < 70 && MU.song(id) && !MU.song(id).perso);
      if (!hard) return null;
      const L = LAD(p, hard);
      if (L && L.next && L.next.id !== 'final') {
        const k = Math.max(0, L.idx(L.next.id)), back = L.steps[k].id;
        const st1 = stepTip(p, hard, back, 'Une étape après l\'autre, ça va venir.', 'Une étape à la fois.', { id: 'resiste-' + hard, skill: 'morceau', w: 6 });
        if (st1) { st1.text = T(MU.song(L.base).title + ' résiste ? ', MU.song(L.base).title + ' résiste. ') + st1.text; return st1; }
      }
      return { id: 'resiste-' + hard, skill: 'morceau', w: 6, song: hard,
        text: T(MU.song(hard).title + ' résiste ? On le reprend pas à pas, avec le cours.', MU.song(hard).title + ' résiste. Le reprendre pas à pas avec le cours guidé ?'),
        label: T('Le cours pas à pas', 'Cours guidé'), href: '#apprendre-' + hard };
    },
    /* lecture à vue difficile */
    (p, c) => {
      const s = recent(c, 3, (x) => x.lecture);
      if (s.length < 2 || s.reduce((a, x) => a + x.acc, 0) / s.length >= 65) return null;
      return { id: 'lecture', skill: 'lecture', w: 5, text: T('La lecture à vue, ça s\'entraîne : 10 questions pour lire plus vite ?', 'Pour progresser en déchiffrage : un quiz de lecture rapide ?'), label: T('Lire les notes', 'Quiz de lecture'), href: '#quiz-lecture-sol' };
    },
    /* trop facile : 3 étoiles plusieurs fois → plus difficile */
    (p, c) => {
      const s = recent(c, 6, (x) => x.k === 'song' && x.stars === 3 && !x.work);
      if (s.length < 2) return null;
      const last = MU.song(s[s.length - 1].song); if (!last) return null;
      const L = LAD(p, last.id);
      if (L && !L.mastered && L.next) {
        const nm = window.Ladder.name(L, L.next.id);
        return { id: 'etape-' + L.base + '-' + L.next.id, skill: 'morceau', w: 4, song: L.base, href: '#jeu-' + L.base, prep: { song: L.base, ladder: L.next.id },
          text: T('Bravo ! Prêt pour ' + nm + ' ?', 'Bien joué. Passer à ' + nm + ' ?'), label: T('Étape ' + (L.idx(L.next.id) + 1), 'Étape ' + (L.idx(L.next.id) + 1)) };
      }
      const next = MU.SONGS.filter((x) => !x.perso && !x.avent && !x.mod && x.level === Math.min(4, last.level + 1) && !((p.songs || {})[x.id]) && (!window.Tiers || window.Tiers.songOpen(p, x))).sort((a, b) => a.level - b.level)[0];
      if (!next) return null;
      return { id: 'monter-' + next.id, skill: 'morceau', w: 4, song: next.id, text: T('Bravo, c\'est facile pour toi maintenant ! Essaie ' + next.title + '.', 'Ces morceaux sont acquis. Essayer ' + next.title + ', un cran au-dessus ?'), label: T('Essayer', 'Essayer'), href: '#jeu-' + next.id };
    },
    /* retour après une pause */
    (p, c) => {
      const last = c.log[c.log.length - 1]; if (!last || Date.now() - last.at < 3 * DAY) return null;
      return { id: 'retour', skill: 'echauffement', w: 3, text: T('Content de te revoir ! On se dégourdit les doigts avec un échauffement.', 'Bon retour ! Un échauffement court pour reprendre en douceur.'), label: T('Échauffement', 'Échauffement'), href: '#exo-libre' };
    }
  ];
  /* propositions du moment, sans celles refusées récemment */
  function suggest(p) {
    p = p || A.prof(); if (!p) return [];
    const c = st(p), now = Date.now();
    const out = [];
    RULES.forEach((r) => { let s = null; try { s = r(p, c); } catch (e) { s = null; } if (s && !(c.refuse[s.id] > now)) out.push(s); });
    return out.sort((a, b) => b.w - a.w);
  }

  /* ---------- versions plus simples ou plus difficiles d'une proposition ---------- */
  function easier(s, p) {
    const LD = s.prep && s.prep.ladder ? LAD(p, s.song) : null;
    if (LD) { const L = LD;
      const k = L.idx(s.prep.ladder);
      if (k > 0) { const prev = L.steps[k - 1]; return Object.assign({}, s, { id: s.id + '-facile', prep: { song: L.base, ladder: prev.id }, text: T('On revient à ' + window.Ladder.name(L, prev.id) + '.', 'Revenir à ' + window.Ladder.name(L, prev.id) + '.'), label: T('Étape ' + k, 'Étape ' + k) }); }
      const V = window.Simplify ? window.Simplify.versions(L.base) : [], v1 = V.find((x) => x.lvl === 1);
      if (v1) return { id: s.id + '-facile', skill: s.skill, w: s.w, song: v1.id, text: T('On essaie la version facile : ' + v1.n + ' notes au lieu de ' + V[0].n + '.', 'Version facile d\'abord : ' + v1.n + ' notes au lieu de ' + V[0].n + '.'), label: T('Version facile', 'Version facile'), href: '#jeu-' + v1.id, prep: { song: v1.id, ladder: 'libre', speed: 0.85 } };
    }
    if (s.song && MU.song(s.song)) {
      const song = MU.song(s.song), both = MU.hasBoth(song);
      const ps = (p.practice || {})[s.song] || {};
      const V = window.Simplify ? window.Simplify.versions(s.song) : [], v1 = V.find((x) => x.lvl === 1);
      if (v1 && !/~f/.test(s.song) && !/-facile$/.test(s.id)) return { id: s.id + '-facile', skill: s.skill, w: s.w, song: v1.id, text: T('On essaie la version facile : ' + v1.n + ' notes au lieu de ' + V[0].n + '.', 'Version facile d\'abord : ' + v1.n + ' notes au lieu de ' + V[0].n + '.'), label: T('Version facile', 'Version facile'), href: '#jeu-' + v1.id };
      if (both && !s.prep?.hand) return Object.assign({}, s, { id: s.id + '-facile', text: T('On commence avec une seule main, en mode Tranquille.', 'Une main à la fois, en mode Tranquille.'), label: T('Main droite seule', 'Main droite seule'), prep: { song: s.song, hand: 'droite', speed: 0.7, mode: 'tranquille' } });
      if ((ps.to || 99) - (ps.from || 1) > 2 || !ps.to) return Object.assign({}, s, { id: s.id + '-facile', text: T('On découpe : juste les 2 premières mesures, lentement, en boucle.', 'Découper : les 2 premières mesures, lentement, en boucle.'), label: T('2 mesures en boucle', '2 mesures en boucle'), prep: { song: s.song, from: 1, to: 2, loop: true, speed: 0.6, mode: 'tranquille' } });
    }
    /* revoir une leçon d'avant */
    const L = window.Learn && window.Learn.LESSONS, PA = window.Path, cur = PA && PA.current(p);
    const lesson = cur && cur.type === 'lire' ? cur.ref : (L && L[Math.max(0, Math.min(L.length - 1, 2))].id);
    return { id: s.id + '-revoir', skill: s.skill, w: s.w, text: T('On relit la leçon tranquillement, puis on réessaiera.', 'Relire la leçon, puis réessayer à tête reposée.'), label: T('Relire la leçon', 'Relire la leçon'), href: '#cours-' + lesson };
  }
  function harder(s) {
    const TI = window.Tiers, p = A.prof(), fast = !TI || TI.feat(p, 'vite');
    const L = s.prep && s.prep.ladder ? LAD(p, s.song) : null;
    if (L) {
      const k = L.idx(s.prep.ladder), nx = L.steps.slice(k + 1).find((x) => x.id !== 'libre');
      if (nx) return Object.assign({}, s, { id: s.id + '-dur', prep: { song: L.base, ladder: nx.id }, text: T('On passe à ' + window.Ladder.name(L, nx.id) + ' !', 'Passer à ' + window.Ladder.name(L, nx.id) + '.'), label: T('Étape ' + (L.idx(nx.id) + 1), 'Étape ' + (L.idx(nx.id) + 1)) });
    }
    if (s.song && MU.song(s.song)) return Object.assign({}, s, { id: s.id + '-dur', text: fast ? T('En mode Défi, un peu plus vite !', 'En Défi, à 110 % de la vitesse.') : T('En mode Défi, à pleine vitesse !', 'En Défi, à la vitesse réelle.'), label: fast ? T('Défi plus rapide', 'Défi à 110 %') : T('Mode Défi', 'Défi à 100 %'), prep: { song: s.song, speed: fast ? 1.1 : 1, mode: 'defi', hand: 'tout' } });
    if (window.Lecture && (!TI || TI.feat(p, 'lecture'))) return { id: s.id + '-dur', skill: s.skill, w: s.w, text: T('Un défi : la lecture à vue du jour, sans aide.', 'Plus exigeant : la lecture à vue du jour.'), label: T('Lecture à vue', 'Lecture à vue'), href: window.Lecture.href() };
    return { id: s.id + '-dur', skill: s.skill, w: s.w, text: T('Un défi : lis les notes en clé de fa.', 'Plus exigeant : le quiz de lecture en clé de fa.'), label: T('Quiz clé de fa', 'Quiz clé de fa'), href: '#quiz-lecture-fa' };
  }
  /* autre chose qui travaille la même compétence, autrement */
  function other(s, p) {
    const alt = suggest(p).find((x) => x.id !== s.id);
    if (alt) return alt;
    const imp = !window.Tiers || window.Tiers.feat(p, 'impro');
    const ALT = { lecture: ['#ecoute-aigu', T('Jeu d\'oreille', 'Jeu d\'oreille'), T('Et si on jouait d\'oreille à la place ?', 'Autre approche : un jeu d\'oreille.')], rythme: ['#tape', T('Tape le rythme', 'Taper le rythme'), T('On tape le rythme dans les mains, sans piano.', 'Travailler le rythme sans piano : taper la mesure.')], mains: imp ? ['#impro', T('Improviser', 'Improviser'), T('On improvise avec le groupe, pour le plaisir !', 'Improviser librement avec le groupe.')] : ['#exo-libre', T('Entraînement express', 'Entraînement adapté'), T('3 minutes avec tes notes, sans pression.', 'Trois minutes avec vos notes, sans pression.')] };
    const a = ALT[s.skill] || (imp ? ['#impro', T('Improviser', 'Improviser'), T('On joue pour le plaisir avec le groupe !', 'Jouer librement avec le groupe.')] : ['#oreille-jeu', T('Joue d\'oreille', 'Jouer d\'oreille'), T('Retrouve un air rien qu\'en l\'écoutant.', 'Retrouver un air à l\'oreille.')]);
    return { id: 'alt-' + s.id, skill: s.skill, w: 1, text: a[2], label: a[1], href: a[0] };
  }

  /* ---------- appliquer une proposition (réglages préparés pour le morceau) ---------- */
  function go(s) {
    const p = A.prof(), DB = A.DB;
    if (s.prep && s.prep.song && window.Ladder) {
      /* un conseil réglé à la main passe le morceau en « Libre » ; un conseil d'étape choisit l'étape */
      window.Ladder.set(p, s.prep.song, s.prep.ladder || 'libre');
      if (s.prep.metro) DB.input.metro = true;
      if (s.prep.ladder && s.prep.ladder !== 'libre') { A.save(); location.hash = s.href; return; }
    }
    if (s.prep && s.prep.song) {
      p.practice = p.practice || {};
      const pr = Object.assign({}, p.practice[s.prep.song] || {});
      if (s.prep.hand) pr.hand = s.prep.hand;
      if (s.prep.from) { pr.from = s.prep.from; pr.to = s.prep.to; pr.loop = !!s.prep.loop; pr.ramp = !!s.prep.loop; } else if (s.prep.hand) { pr.from = 1; pr.to = 999; pr.loop = false; }
      p.practice[s.prep.song] = pr;
      pr.speed = s.prep.speed || 1; /* chaque conseil fixe sa vitesse (100 % sinon) */
      if (s.prep.mode) DB.input.gameMode = s.prep.mode;
      if (s.prep.metro) DB.input.metro = true;
      A.save();
    }
    location.hash = s.href;
  }

  /* ---------- l'interface : une bulle du coach avec son bouton et « Pas cet exercice » ---------- */
  const shown = {};
  function bubble(s, ctx) {
    if (!s) return '';
    shown[s.id] = s;
    const p = A.prof();
    return '<div class="coach-tip" data-cid="' + A.esc(s.id) + '" data-ctx="' + (ctx || '') + '"><span class="coach-face" style="color:var(--text)">' + M.svg(p.mascot, 'happy', p.wear || null) + '</span><div class="coach-body">' +
      '<div class="coach-who">' + T('Le conseil de ' + A.esc(M.list[p.mascot].name), 'Le coach') + '</div><div class="coach-text">' + A.esc(s.text) + '</div>' +
      '<div class="coach-act"><button class="btn small" data-cgo="' + A.esc(s.id) + '">' + A.esc(s.label) + '</button><button class="coach-no" data-cno="' + A.esc(s.id) + '">' + T('Pas cet exercice', 'Pas cet exercice') + '</button></div></div></div>';
  }
  /* branche les boutons des bulles présentes dans « root » */
  function bind(root) {
    (root || document).querySelectorAll('[data-cgo]').forEach((b) => b.onclick = () => { const s = shown[b.dataset.cgo]; if (s) go(s); });
    (root || document).querySelectorAll('[data-cno]').forEach((b) => b.onclick = () => ask(b.closest('.coach-tip')));
  }
  function ask(tip) {
    const s = shown[tip.dataset.cid]; if (!s) return;
    tip.querySelector('.coach-act').innerHTML = '<span class="coach-q">' + T('Pourquoi ?', 'Pourquoi ?') + '</span>' +
      '<button class="chip small" data-why="envie">' + T('Pas envie', 'Pas envie') + '</button><button class="chip small" data-why="dur">' + T('Trop dur pour moi', 'Trop difficile') + '</button><button class="chip small" data-why="facile">' + T('Trop facile', 'Trop facile') + '</button>';
    tip.querySelectorAll('[data-why]').forEach((b) => b.onclick = () => {
      const p = A.prof(), c = st(p), why = b.dataset.why;
      let next;
      if (why === 'envie') { c.refuse[s.id] = Date.now() + 3 * DAY; next = other(s, p); }
      else if (why === 'dur') { c.hard[s.skill] = (c.hard[s.skill] || 0) + 1; next = easier(s, p); }
      else { c.easy[s.skill] = (c.easy[s.skill] || 0) + 1; c.refuse[s.id] = Date.now() + DAY; next = harder(s); }
      A.save();
      /* dans la séance du jour, la proposition remplace l'échauffement */
      if (tip.dataset.ctx === 'daily' && p.daily) { p.daily.coach = pack(next); A.save(); }
      const msg = why === 'envie' ? T('D\'accord ! Autre chose :', 'Entendu. Autre proposition :') : why === 'dur' ? T('Pas de souci, on simplifie :', 'On simplifie :') : T('Alors on corse un peu :', 'On augmente la difficulté :');
      const html = bubble(next, tip.dataset.ctx);
      const tmp = document.createElement('div'); tmp.innerHTML = html; const nt = tmp.firstChild;
      nt.querySelector('.coach-who').textContent = msg;
      tip.replaceWith(nt); bind(nt.parentNode);
      if (tip.dataset.ctx === 'daily' && window.Daily) setTimeout(() => A.route(), 1400);
    });
  }
  const pack = (s) => (s ? { id: s.id, skill: s.skill, song: s.song || null, text: s.text, label: s.label, href: s.href, prep: s.prep || null, w: s.w } : null);

  /* le conseil à afficher après une activité (résultat d'un morceau) */
  function afterSong(detail) {
    const list = suggest();
    const s = list.find((x) => x.song === detail.song) || list[0];
    if (s) return bubble(s, 'result');
    /* rien à signaler : un mot précis plutôt qu'un « bravo » générique */
    const acc = detail.acc;
    if (acc >= 95) return '';
    return '';
  }

  /* ---------- bilan de la semaine (dimanche, et dans l'espace parent) ---------- */
  function week(p) {
    p = p || A.prof(); const c = st(p), now = Date.now();
    const cur = c.log.filter((x) => now - x.at < 7 * DAY), prev = c.log.filter((x) => now - x.at >= 7 * DAY && now - x.at < 14 * DAY);
    const mins = window.Parent ? window.Parent.week(p).reduce((a, x) => a + x.min, 0) : null;
    const best = {};
    cur.filter((x) => x.k === 'song' && !x.work).forEach((x) => { best[x.song] = Math.max(best[x.song] || 0, x.acc); });
    const before = {};
    prev.filter((x) => x.k === 'song' && !x.work).forEach((x) => { before[x.song] = Math.max(before[x.song] || 0, x.acc); });
    const gains = Object.keys(best).filter((id) => before[id] !== undefined && best[id] > before[id]).map((id) => ({ id, d: best[id] - before[id] })).sort((a, b) => b.d - a.d);
    const sug = suggest(p)[0];
    return { sessions: cur.length, songs: Object.keys(best).length, mins, gain: gains[0] ? { title: (MU.song(gains[0].id) || {}).title, d: gains[0].d } : null, weak: sug ? sug.text : null, sug };
  }
  function weekCard(p, force) {
    p = p || A.prof(); if (!p) return '';
    const sunday = (window.Avent ? window.Avent.today() : new Date()).getDay() === 0;
    if (!sunday && !force) return '';
    const w = week(p);
    if (!w.sessions && !force) return '';
    return '<div class="card coach-week"><div class="label">' + T('Le bilan de ta semaine', 'Bilan de la semaine') + '</div>' +
      '<div class="cw-row"><div><b>' + (w.mins !== null ? w.mins : '—') + '</b><span class="help">min au clavier</span></div><div><b>' + w.sessions + '</b><span class="help">activités</span></div><div><b>' + w.songs + '</b><span class="help">morceaux</span></div></div>' +
      (w.gain ? '<div class="help">' + T('Ton plus beau progrès : ', 'Plus beau progrès : ') + A.esc(w.gain.title) + ' (+' + w.gain.d + ' %)</div>' : '') +
      '<div class="help">' + (w.sug ? T('À travailler : ', 'À travailler : ') + A.esc(w.sug.text) : T('Rien à corriger cette semaine : continue comme ça !', 'Aucun point faible marqué cette semaine.')) + '</div></div>';
  }

  /* la proposition du coach pour la séance du jour (remplace l'échauffement) */
  function dailyPick(p) { const s = suggest(p)[0]; return pack(s); }

  window.Coach = { suggest, bubble, bind, afterSong, week, weekCard, dailyPick, go, easier, harder, other, state: st, RULES };
})();
