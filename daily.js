/* Entraînement du jour : une séance de 10 minutes, préparée chaque jour pour chaque joueur.
   Échauffement sur les notes à revoir, étape du parcours, cours du morceau en cours, révision d'un morceau. */
(function () {
  'use strict';
  const A = window.App, MU = window.Music;
  const T = (kid, adult) => (A.isKid() ? kid : adult);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  /* la séance du jour, recalculée une fois par jour (les liens, eux, restent à jour) */
  function plan(p) {
    p = p || A.prof(); if (!p) return null;
    const PA = window.Path, C = window.Course;
    if (!p.daily || p.daily.date !== today()) {
      const mine = p.songs || {};
      /* révision : un morceau déjà joué, pas encore à 3 étoiles, le plus anciennement travaillé */
      const played = MU.SONGS.filter((s) => mine[s.id] && mine[s.id].stars < 3).sort((a, b) => (mine[a.id].at || 0) - (mine[b.id].at || 0));
      const review = played[0] || MU.SONGS.filter((s) => !s.perso && !s.avent && !s.mod && s.level <= 2 && !mine[s.id] && (!window.Tiers || window.Tiers.songOpen(p, s)))[0] || MU.SONGS[0];
      /* cours : celui qui est entamé, sinon le morceau conseillé */
      let course = null;
      if (C) {
        const started = MU.SONGS.filter((s) => !s.perso && (p.courses || {})[s.id] && !p.courses[s.id].done);
        course = started[0] || MU.SONGS.filter((s) => !s.perso && !s.avent && !s.mod && (!mine[s.id] || mine[s.id].stars < 2) && s.id !== review.id && (!window.Tiers || window.Tiers.songOpen(p, s))).sort((a, b) => a.level - b.level)[0] || null;
      }
      /* un passage à revoir remplace l'échauffement */
      const RV = window.Review, dp = RV ? RV.due(p)[0] : null;
      p.daily = { date: today(), review: review.id, course: course ? course.id : null, passage: dp ? { s: dp.s, from: dp.from, to: dp.to } : null, coach: !dp && window.Coach ? window.Coach.dailyPick(p) : null, qrev: window.Lexique ? window.Lexique.due(p).length >= 3 : false, done: {}, started: false };
      A.save();
    }
    const D = p.daily, cur = PA.current(p);
    const ps = D.passage && MU.song(D.passage.s);
    const items = [
      ps ? { id: 'passage', title: ps.title, help: T('Passage à revoir · mesures ', 'Révision · mesures ') + D.passage.from + ' à ' + D.passage.to, href: window.Review.href(D.passage), min: 3 }
        : D.coach ? { id: 'coach', title: D.coach.label, help: T('Le conseil de ton coach', 'Conseil du coach'), href: D.coach.href, min: 3, coach: D.coach }
        : { id: 'warm', title: T('Échauffe tes doigts', 'Échauffement'), help: T('3 minutes avec tes notes', 'Entraînement adapté, 3 min'), href: '#exo-libre', min: 3 },
      cur ? { id: 'step', title: PA.stepTitle(cur), help: T('Ta tournée · monde ', 'Parcours · monde ') + cur.world.n, href: PA.href(cur), min: 3 }
        : { id: 'step', title: T('Lis les notes', 'Lecture de notes'), help: T('10 questions, sans piano', 'Quiz de lecture'), href: '#quiz-lecture-sol', min: 2 }
    ];
    if (window.Lecture && (!window.Tiers || window.Tiers.feat(p, 'lecture'))) items.push({ id: 'lecture', title: T('La lecture du jour', 'Lecture à vue'), help: T('Une mélodie toute nouvelle à lire', 'Une mélodie inédite à déchiffrer'), href: window.Lecture.href(p), min: 2 });
    /* un cours entamé, sinon un morceau à réviser (en alternance un jour sur deux quand il y a les deux) */
    const cs = D.course && MU.song(D.course), rv = MU.song(D.review);
    const odd = +String(D.date).split('-').pop() % 2 === 1;
    if (cs && C && (!rv || !odd || D.done.course)) { const nx = C.nextStep(p, cs) || C.plan(cs)[C.plan(cs).length - 1]; items.push({ id: 'course', title: cs.title, help: T('Ton cours · ', 'Cours · ') + nx.title, href: C.hrefOf(cs, nx), min: 3 }); }
    else if (rv) items.push({ id: 'review', title: rv.title, help: T('Révision : bats ton record !', 'Morceau à réviser'), href: '#jeu-' + rv.id + '-libre', min: 2 });
    if (D.qrev) items.push({ id: 'qrev', title: T('Révise ton solfège', 'Révision de solfège'), help: T('Les questions que tu avais ratées', 'Les questions ratées des quiz'), href: '#quiz-revision', min: 2 });
    items.forEach((it) => { it.done = !!D.done[it.id]; });
    return { items, done: items.filter((x) => x.done).length, total: items.length, complete: items.every((x) => x.done), started: D.started };
  }

  /* une activité vient de se terminer : on coche l'élément de la séance qui lui correspond */
  function mark(kind, detail) {
    const p = A.prof(); if (!p) return;
    const P = plan(p); if (!P) return;
    const D = p.daily, before = P.done;
    const tick = (id) => { if (!D.done[id] && P.items.some((x) => x.id === id)) { D.done[id] = Date.now(); return true; } return false; };
    let changed = false;
    if (kind === 'exo' && detail && detail.libre) changed = tick('warm') || changed;
    if (D.coach && !D.done.coach) {
      const h = D.coach.href || '', d = detail || {};
      const hit = /^#jeu-/.test(h) ? kind === 'song' && ('#jeu-' + d.song === h || (window.Ladder && '#jeu-' + window.Ladder.base(d.song || '') === h)) : /^#quiz-/.test(h) ? kind === 'quiz' : /^#exo-/.test(h) ? kind === 'exo' : /^#apprendre-/.test(h) ? kind === 'course' && '#apprendre-' + d.song === h : /^#impro/.test(h) ? kind === 'impro' : ['song', 'exo', 'quiz', 'ear', 'impro'].includes(kind);
      if (hit) changed = tick('coach') || changed;
    }
    if (kind === 'step') changed = tick('step') || changed;
    if (kind === 'quiz' && detail && detail.id === 'revision') changed = tick('qrev') || changed;
    else if (kind === 'quiz' && !window.Path.current(p)) changed = tick('step') || changed;
    if (kind === 'course' && detail && detail.song === D.course) changed = tick('course') || changed;
    if (kind === 'song' && detail && detail.song === D.review) changed = tick('review') || changed;
    if (kind === 'song' && detail && /^lv\d/.test(detail.song)) changed = tick('lecture') || changed;
    if (kind === 'passage' && detail && D.passage && detail.song === D.passage.s) changed = tick('passage') || changed;
    if (!changed) return;
    A.save();
    const P2 = plan(p);
    if (P2.complete && before < P2.total) {
      p.stats = p.stats || {}; p.stats.daily = (p.stats.daily || 0) + 1;
      setTimeout(() => window.dispatchEvent(new CustomEvent('octave:done', { detail: { kind: 'daily' } })), 0);
      A.addCoins(p, 25); A.save();
      setTimeout(() => { if (window.Trophies) window.Trophies.celebrate('stars', 2400); A.toast(T('Séance du jour terminée ! +25 pièces', 'Séance du jour terminée · +25 pièces')); }, 900);
    } else if (D.started) A.toast(T('Séance du jour : ' + P2.done + ' sur ' + P2.total + ' !', 'Séance du jour : ' + P2.done + ' sur ' + P2.total));
    pill();
  }

  /* anneau de progression */
  const ring = (n, t, size) => {
    const r = size / 2 - 5, c = 2 * Math.PI * r, k = t ? n / t : 0;
    return '<svg class="dj-ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="6"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + (c * k).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
      '<text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-size="' + Math.round(size * 0.26) + '" font-weight="700" fill="currentColor">' + n + '/' + t + '</text></svg>';
  };

  /* la carte de l'accueil */
  function card() {
    const P = plan(); if (!P) return '';
    const next = P.items.find((x) => !x.done);
    const mins = P.items.reduce((s, x) => s + x.min, 0);
    return '<div class="card daily' + (P.complete ? ' complete' : '') + '">' +
      '<div class="dj-head">' + ring(P.done, P.total, 64) + '<div><div class="label dj-title">' + (P.complete ? T('Séance du jour réussie !', 'Séance du jour terminée') : T('Ta séance du jour', 'Séance du jour')) + '</div>' +
        '<div class="help">' + (P.complete ? T('Reviens demain pour une nouvelle séance.', 'Une nouvelle séance vous attend demain.') : 'Environ ' + mins + ' minutes · ' + (P.total - P.done) + ' sur ' + P.total + ' à faire') + '</div></div></div>' +
      (window.Coach && P.items.find((x) => x.id === 'coach' && !x.done) ? window.Coach.bubble(P.items.find((x) => x.id === 'coach').coach, 'daily') : '') +
      '<ol class="dj-list">' + P.items.map((it) => '<li class="' + (it.done ? 'ok' : it === next ? 'now' : '') + '"><a href="' + it.href + '" data-dj="1"><span class="dj-check">' + (it.done ? '✓' : '') + '</span><span class="dj-txt"><span class="label">' + A.esc(it.title) + '</span><span class="help">' + A.esc(it.help) + '</span></span></a></li>').join('') + '</ol>' +
      (next ? '<a class="btn" href="' + next.href + '" data-dj="1">' + A.ICON.play + ' ' + (P.done ? T('Continuer la séance', 'Continuer la séance') : T('Commencer la séance', 'Commencer la séance')) + '</a>' : '') +
      '</div>';
  }

  /* pendant la séance : une pastille en bas de l'écran mène à l'activité suivante */
  function pill() {
    let el = document.getElementById('djpill');
    const p = A.prof(), P = p && p.daily && p.daily.date === today() ? plan(p) : null;
    const show = P && P.started && !P.complete && !/^#(accueil)?$/.test(location.hash) && location.hash !== '#jour';
    if (!show) { if (el) el.remove(); return; }
    const next = P.items.find((x) => !x.done);
    const here = next && location.hash === next.href;
    if (here) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('a'); el.id = 'djpill'; el.className = 'dj-pill'; document.body.appendChild(el); }
    el.href = next.href; el.setAttribute('data-dj', '1');
    el.innerHTML = ring(P.done, P.total, 34) + '<span><span class="dj-p1">' + T('Séance du jour', 'Séance du jour') + '</span><span class="dj-p2">Suite : ' + A.esc(next.title) + '</span></span>';
  }
  document.addEventListener('click', (e) => {
    const dj = e.target.closest('[data-dj]'); if (!dj) return;
    const p = A.prof(); if (!p) return;
    plan(p); p.daily.started = true; A.save();
    /* l'activité choisie par le coach arrive avec ses réglages (main seule, vitesse…) */
    if (p.daily.coach && dj.getAttribute('href') === p.daily.coach.href && window.Coach && !p.daily.done.coach) { e.preventDefault(); window.Coach.go(p.daily.coach); }
  });

  window.addEventListener('hashchange', () => setTimeout(pill, 60));
  window.addEventListener('octave:done', (e) => mark(e.detail.kind, e.detail));

  window.Daily = { plan, card, mark, pill };
})();
