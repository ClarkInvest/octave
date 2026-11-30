/* Les paliers : Débutant, Intermédiaire, Avancé, Expert.
   Chaque palier a son % de progression, ses morceaux et ses modes de jeu. Tout se mérite :
   un palier s'ouvre quand le précédent est fini, ou contre des pièces, ou en mode développeur.
   Rien de ce qui a déjà été joué n'est repris. */
(function () {
  'use strict';
  const A = window.App, MU = window.Music;
  const T = (kid, adult) => (A.isKid() ? kid : adult);
  const PA = () => window.Path;

  const TIERS = [
    { n: 1, id: 'debutant', name: 'Débutant', worlds: ['m1', 'm2'], lv: 1, price: 0, sum: ['Le clavier, la portée, tes premiers morceaux.', 'Le clavier, la lecture en clé de sol, les premiers morceaux.'] },
    { n: 2, id: 'intermediaire', name: 'Intermédiaire', worlds: ['m3', 'm4'], lv: 2, price: 300, sum: ['La main gauche, puis les deux mains ensemble.', 'La clé de fa, la main gauche, puis les deux mains.'] },
    { n: 3, id: 'avance', name: 'Avancé', worlds: ['m5'], lv: 3, price: 600, sum: ['Dièses, bémols et grands morceaux.', 'Altérations, rythmes pointés, répertoire plus long.'] },
    { n: 4, id: 'expert', name: 'Expert', worlds: [], lv: 4, price: 1000, sum: ['Les défis des vrais pros.', 'Les défis de maîtrise et les morceaux les plus exigeants.'] }
  ];

  /* modes de jeu à débloquer (ce qui n'est pas listé ici est ouvert dès le départ) */
  const FEATS = [
    { id: 'lecture', tier: 2, name: ['Lecture à vue', 'Lecture à vue du jour'], desc: ['Une mélodie toute neuve à lire chaque jour.', 'Une mélodie inédite à déchiffrer chaque jour.'], href: () => (window.Lecture ? window.Lecture.href() : '#morceaux') },
    { id: 'impro', tier: 2, name: ['Improvise avec le groupe', 'Improviser avec le groupe'], desc: ['Batterie, basse et claviers jouent avec toi.', 'Batterie, basse et accords : vous improvisez par-dessus.'], href: () => '#impro' },
    { id: 'groupe', tier: 2, name: ['Accompagnement Groupe', 'Accompagnement « Groupe »'], desc: ['Une batterie et une basse sous tes morceaux.', 'Batterie et basse sous les morceaux à une main.'] },
    { id: 'orchestre', tier: 3, name: ['Accompagnement Orchestre', 'Accompagnement « Orchestre »'], desc: ['Des cordes et des cuivres derrière toi.', 'Cordes et vents sous les morceaux à une main.'] },
    { id: 'vite', tier: 3, name: ['Plus vite que la musique', 'Au-delà de 100 %'], desc: ['Monter le tempo jusqu\'à 150 %.', 'Jouer jusqu\'à 150 % du tempo.'] },
    { id: 'reecoute', tier: 3, name: ['Réécoute ton jeu', 'Réécouter son jeu'], desc: ['Après un Défi, écoute ce que tu as joué.', 'Après un Défi, comparer son interprétation au modèle.'] },
    { id: 'nuit', tier: 4, name: ['Sans lumières', 'Sans lumières'], desc: ['Aucune touche ne s\'allume : tu lis tout seul.', 'Aucune aide visuelle : ni touches guidées, ni doigtés, ni lumières du Casio.'] }
  ];
  const FREE = [['Tranquille et Défi', 'Tranquille et Défi'], ['Cours pas à pas, quiz, oreille', 'Cours, quiz, oreille et rythme'], ['Entraînement express', 'Entraînement adapté'], ['Métronome et partitions', 'Métronome et partitions'], ['Tes morceaux MIDI', 'Import de fichiers MIDI'], ['Le coach et les révisions', 'Coach et révisions']];

  /* défis de maîtrise du palier Expert : chacun renvoie une avancée entre 0 et 1 */
  const songsOf = (p) => p.songs || {};
  const CHALLENGES = [
    { id: 'defi3', name: ['3 étoiles en Défi sur 5 morceaux', '3 étoiles en Défi sur 5 morceaux'], test: (p) => Object.keys(songsOf(p)).filter((id) => !/^lv/.test(id) && songsOf(p)[id].stars === 3 && songsOf(p)[id].mode === 'defi').length / 5 },
    { id: 'niv4', name: ['Les morceaux de niveau 4 avec 2 étoiles', 'Tous les morceaux de niveau 4 à 2 étoiles'], test: (p) => { const L = MU.SONGS.filter((s) => s.level === 4 && !s.perso && !s.avent && !s.mod); return L.length ? L.filter((s) => (songsOf(p)[s.id] || {}).stars >= 2).length / L.length : 1; } },
    { id: 'lecture10', name: ['10 lectures à vue réussies', '10 lectures à vue à 2 étoiles'], test: (p) => Object.keys(songsOf(p)).filter((id) => /^lv/.test(id) && songsOf(p)[id].stars >= 2).length / 10 },
    { id: 'nuit', name: ['Un morceau Sans lumières, 2 étoiles', 'Un morceau « Sans lumières » à 2 étoiles'], test: (p) => ((p.tiers || {}).nuit ? 1 : 0) },
    { id: 'daily20', name: ['20 séances du jour complètes', '20 séances du jour complètes'], test: (p) => ((p.stats || {}).daily || 0) / 20 },
    { id: 'jours30', name: ['30 jours de piano', '30 jours de pratique'], test: (p) => (((p.stats || {}).days || []).length) / 30 }
  ];

  const tState = (p) => { p.tiers = p.tiers || { bought: {} }; p.tiers.bought = p.tiers.bought || {}; return p.tiers; };
  const world = (id) => PA().WORLDS.find((w) => w.id === id);
  const mainOf = (w) => (w ? w.steps.filter((s) => !s.bonus) : []);
  const worldDone = (p, id) => { const w = world(id); return !!w && mainOf(w).every((s) => PA().isDone(p, s)); };
  const dev = () => !!(A.DB.dev && A.DB.devAll);

  /* palier atteint par le jeu (sans achat) */
  function reached(p, n) {
    if (n <= 1) return true;
    return TIERS.slice(0, n - 1).every((t) => t.worlds.every((w) => worldDone(p, w)));
  }
  const bought = (p, n) => !!tState(p).bought[n];
  const open = (p, n) => reached(p, n) || bought(p, n) || dev();
  /* le palier en cours : le plus haut atteint (ou acheté) */
  const level = (p) => TIERS.filter((t) => open(p, t.n)).pop();

  function pct(p, n) {
    const t = TIERS[n - 1];
    if (n === 4) return Math.round(CHALLENGES.reduce((a, c) => a + Math.min(1, c.test(p)), 0) / CHALLENGES.length * 100);
    const steps = t.worlds.flatMap((w) => mainOf(world(w)));
    const sd = steps.length ? steps.filter((s) => PA().isDone(p, s)).length / steps.length : 0;
    const L = MU.SONGS.filter((s) => s.level === t.lv && !s.perso && !s.avent && !s.mod);
    const so = L.length ? L.filter((s) => (songsOf(p)[s.id] || {}).stars >= 2).length / L.length : 0;
    return Math.round((sd * 0.7 + so * 0.3) * 100);
  }
  const globalPct = (p) => Math.round(TIERS.reduce((a, t) => a + pct(p, t.n), 0) / TIERS.length);

  /* ---------- morceaux et modes ---------- */
  const tierOfSong = (s) => Math.max(1, Math.min(4, s.level || 1));
  function songOpen(p, s) {
    if (s && s.base) return songOpen(p, MU.song(s.base)); /* version simplifiée : comme l'original */
    if (!s || s.perso || s.gen || /^lv/.test(s.id || '')) return true;
    if (open(p, tierOfSong(s))) return true;
    if (songsOf(p)[s.id]) return true; /* déjà joué : on ne reprend rien */
    if (s.avent) return !window.Avent || window.Avent.visible(s);
    if (s.pack === 'noel' && window.Avent && window.Avent.grants('noel', p)) return true; /* cadeau de la saison */
    const P = PA();
    return P.STEPS.some((st) => (st.type === 'morceau' || st.type === 'concert') && st.ref === s.id && P.unlocked(p, st));
  }
  const feat = (p, id) => { p = p || A.prof(); const f = FEATS.find((x) => x.id === id); return !f || open(p, f.tier) || (tState(p).keep || []).includes(id) || (!!window.Avent && window.Avent.grants(id, p)); };
  const featName = (f) => (A.isKid() ? f.name[0] : f.name[1]);
  const tierName = (n) => TIERS[n - 1].name;
  /* message court quand on touche quelque chose de fermé */
  const lockMsg = (n) => T('Ça se débloque au niveau ' + tierName(n) + ' !', 'Disponible au palier ' + tierName(n) + '.');

  /* ---------- achat d'un palier ---------- */
  const nextBuyable = (p) => TIERS.find((t) => !open(p, t.n));
  function buy(n) {
    const p = A.prof(), t = TIERS[n - 1], nx = nextBuyable(p);
    if (!nx || nx.n !== n) { A.toast(T('Débloque d\'abord le niveau d\'avant.', 'Il faut d\'abord ouvrir le palier précédent.')); return; }
    if ((p.coins || 0) < t.price) { A.toast(T('Il te manque ' + (t.price - p.coins) + ' pièces.', 'Il manque ' + (t.price - p.coins) + ' pièces.')); return; }
    A.gate(() => {
      p.coins -= t.price; tState(p).bought[n] = Date.now(); A.save();
      if (window.Trophies) window.Trophies.celebrate('confetti', 1400);
      A.toast(T('Niveau ' + t.name + ' débloqué !', 'Palier ' + t.name + ' débloqué'));
      A.route();
    });
  }

  /* ---------- historique (courbe) : une valeur par jour ---------- */
  const dayKey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function record(p) {
    p = p || A.prof(); if (!p || !PA()) return;
    const h = p.tierHist = p.tierHist || {}, k = dayKey(), v = globalPct(p);
    if (h[k] === v) return;
    h[k] = v;
    const keys = Object.keys(h).sort(); if (keys.length > 160) keys.slice(0, keys.length - 160).forEach((x) => delete h[x]);
    A.save();
  }
  window.addEventListener('octave:done', (e) => {
    const d = e.detail || {}, p = A.prof();
    if (p && d.kind === 'song' && d.nuit && d.stars >= 2 && !d.work) { tState(p).nuit = true; A.save(); }
    setTimeout(() => record(), 50);
  });

  /* courbe : une valeur par semaine (la plus haute), sur les 12 dernières semaines */
  function curve(p, opts) {
    p = p || A.prof(); opts = opts || {};
    const h = p.tierHist || {}, keys = Object.keys(h).sort();
    if (keys.length < 2) return '<div class="tc-empty help">' + T('Ta courbe commence aujourd\'hui : reviens demain pour la voir grimper !', 'La courbe démarre aujourd\'hui : elle se dessine au fil des jours.') + ' (' + globalPct(p) + ' %)</div>';
    const wk = {};
    keys.forEach((k) => { const d = new Date(k + 'T12:00:00'), mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const w = dayKey(mon); wk[w] = Math.max(wk[w] || 0, h[k]); });
    let pts = Object.keys(wk).sort().slice(-12).map((k) => [k, wk[k]]);
    if (pts.length < 2) pts = keys.slice(-14).map((k) => [k, h[k]]); /* moins de 2 semaines : un point par jour */
    const max = Math.max(10, Math.ceil(Math.max.apply(null, pts.map((x) => x[1])) / 10) * 10);
    const W = 100, H = 40, X = (i) => W * (pts.length === 1 ? 0.5 : i / (pts.length - 1)), Y = (v) => H - 2 - (H - 6) * v / max;
    const line = pts.map((x, i) => (i ? 'L' : 'M') + X(i).toFixed(2) + ' ' + Y(x[1]).toFixed(2)).join(' ');
    const area = line + ' L' + W + ' ' + H + ' L0 ' + H + ' Z';
    const lab = (k) => { const d = new Date(k + 'T12:00:00'); return d.getDate() + '/' + (d.getMonth() + 1); };
    const last = pts[pts.length - 1];
    /* le tracé s'étire sur toute la largeur ; dates et valeur restent en texte normal */
    return '<div class="tc-wrap"><svg class="tc-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Progression : ' + pts[0][1] + ' % le ' + lab(pts[0][0]) + ', ' + last[1] + ' % le ' + lab(last[0]) + '">' +
      '<path d="' + area + '" class="tc-area"/><path d="' + line + '" class="tc-line" vector-effect="non-scaling-stroke"/></svg>' +
      '<span class="tc-last" style="bottom:' + ((H - Y(last[1])) / H * 100).toFixed(1) + '%">' + last[1] + ' %</span></div>' +
      '<div class="between tc-dates"><span>' + lab(pts[0][0]) + '</span><span>' + lab(last[0]) + '</span></div>';
  }

  /* ---------- migration : ce qui a déjà été utilisé reste ouvert ---------- */
  function migrate() {
    const DB = A.DB; let changed = false;
    DB.profiles.forEach((p) => {
      const s = tState(p); if (s.v === 1) return;
      const keep = s.keep || [], used = Object.keys(p.songs || {});
      if (used.some((id) => /^lv/.test(id))) keep.push('lecture');
      if (((p.coach || {}).log || []).some((x) => x.k === 'impro')) keep.push('impro');
      if (used.length && DB.input.accStyle && DB.input.accStyle !== 'piano') keep.push(DB.input.accStyle);
      if (used.length && (DB.input.gameSpeed || 1) > 1) keep.push('vite');
      s.keep = keep.filter((x, i, a) => a.indexOf(x) === i); s.v = 1; changed = true;
    });
    if (changed) A.save();
  }
  migrate();

  /* ---------- l'interface ---------- */
  const ring = (v, size) => { size = size || 54; const r = size / 2 - 5, c = 2 * Math.PI * r; return '<svg class="tr-ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="tr-bg"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="tr-fg" stroke-dasharray="' + (c * v / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" class="tr-txt">' + v + '</text></svg>'; };
  const LOCK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  /* bandeau des 4 paliers (page Parcours) */
  function strip(p) {
    p = p || A.prof(); const cur = level(p);
    return '<div class="tier-strip" role="list">' + TIERS.map((t) => {
      const o = open(p, t.n), v = pct(p, t.n);
      return '<a role="listitem" class="tier-card' + (o ? '' : ' locked') + (t === cur ? ' current' : '') + '" href="#palier-' + t.n + '">' +
        (o ? ring(v) : '<span class="tier-lock">' + LOCK + '</span>') +
        '<span class="tier-txt"><span class="label">' + t.name + '</span><span class="help">' + (o ? (t === cur ? T('Ton niveau', 'En cours') : v >= 100 ? T('Terminé', 'Terminé') : v + ' %') : T('Fermé', 'Fermé')) + '</span></span></a>';
    }).join('') + '</div>';
  }
  /* bandeau compact pour l'accueil */
  function homeBar(p) {
    p = p || A.prof(); const t = level(p), v = pct(p, t.n);
    return '<a class="tier-bar" href="#palier-' + t.n + '"><span class="tb-name">' + T('Niveau ', 'Palier ') + '<b>' + t.name + '</b></span><span class="progress tb-prog"><i style="width:' + v + '%"></i></span><span class="tb-pct">' + v + ' %</span>' +
      '<span class="tb-go" aria-hidden="true">›</span></a>';
  }

  /* écran d'un palier */
  function Screen(param) {
    const p = A.prof(), n = Math.max(1, Math.min(4, parseInt(String(param).split('-')[0], 10) || level(p).n)), t = TIERS[n - 1];
    const tab = String(param).split('-')[1] || (n === 4 ? 'defis' : 'lecons');
    const o = open(p, n), v = pct(p, n), nx = nextBuyable(p), kid = A.isKid();
    const reqWorlds = TIERS.slice(0, n - 1).flatMap((x) => x.worlds).filter((w) => !worldDone(p, w)).map((w) => 'Monde ' + world(w).n);
    const head = '<div class="tier-hero' + (o ? '' : ' locked') + '">' + (o ? ring(v, 84) : '<span class="tier-lock big">' + LOCK + '</span>') +
      '<div style="min-width:0"><div class="eyebrow">' + T('Niveau ' + n + ' sur 4', 'Palier ' + n + ' sur 4') + '</div><div class="h1 tier-title">' + t.name + '</div><div class="help">' + t.sum[kid ? 0 : 1] + '</div>' +
      (o ? (reached(p, n) ? '' : '<div class="help tier-note">' + (dev() && !bought(p, n) ? 'Ouvert par le mode développeur.' : T('Débloqué avec tes pièces.', 'Débloqué avec des pièces.')) + '</div>')
        : '<div class="help tier-note">' + T('Pour l\'ouvrir : termine ', 'Pour l\'ouvrir : terminer ') + (reqWorlds.length > 1 ? T('les mondes ', 'les mondes ') + reqWorlds.map((w) => w.replace('Monde ', '')).join(', ').replace(/, (\d+)$/, ' et $1') : reqWorlds.length ? T('le monde ', 'le monde ') + reqWorlds[0].replace('Monde ', '') : T('les niveaux d\'avant', 'les paliers précédents')) + '.</div>' +
          (nx && nx.n === n ? '<div class="tier-buy"><button class="btn small" id="tbuy"><span class="coin"></span> ' + T('Débloquer pour ', 'Débloquer maintenant · ') + t.price + ' pièces</button><span class="help">' + T('Tu as ', 'Solde : ') + (p.coins || 0) + ' pièces</span></div>' : '')) +
      '</div></div>';
    const tabs = (n === 4 ? [['defis', T('Défis', 'Défis')]] : [['lecons', T('Leçons', 'Leçons')]]).concat([['morceaux', 'Morceaux'], ['modes', T('Modes de jeu', 'Modes')]]);
    let body = '';
    if (tab === 'lecons') {
      body = t.worlds.map((wid) => { const w = world(wid), ms = mainOf(w), d = ms.filter((s) => PA().isDone(p, s)).length;
        return '<a class="card tl-world" href="#parcours"><div class="between"><div><div class="eyebrow">Monde ' + w.n + '</div><div class="h2">' + A.esc(kid ? w.kid : w.title) + '</div></div><span class="chip">' + d + ' / ' + ms.length + '</span></div><div class="help">' + A.esc(w.sum) + '</div><span class="progress"><i style="width:' + Math.round(d / ms.length * 100) + '%"></i></span></a>'; }).join('') + (window.Modules ? window.Modules.cards(p, n) : '');
    } else if (tab === 'morceaux') {
      const L = MU.SONGS.filter((s) => tierOfSong(s) === n && !s.perso && !s.mod && (!s.avent || songOpen(p, s)));
      body = '<div class="tl-songs">' + L.map((s) => { const so = songOpen(p, s), b = songsOf(p)[s.id];
        return '<a class="tl-song' + (so ? '' : ' locked') + '" href="' + (so ? '#jeu-' + s.id : '#palier-' + n + '-morceaux') + '"' + (so ? '' : ' data-tlock="' + n + '"') + '><span class="label">' + A.esc(s.title) + '</span><span class="help">' + A.esc(s.by) + '</span><span class="tl-st">' + (so ? (b ? '★★★'.slice(0, b.stars) + '☆☆☆'.slice(0, 3 - b.stars) : '☆☆☆') : LOCK) + '</span></a>'; }).join('') + '</div>' +
        '<div class="help">' + T('Les morceaux du parcours s\'ouvrent aussi quand tu arrives à leur étape.', 'Un morceau demandé par le parcours s\'ouvre aussi quand vous atteignez son étape.') + '</div>';
    } else if (tab === 'modes') {
      const F = FEATS.filter((f) => f.tier === n);
      body = (n === 1 ? '<div class="tl-free">' + FREE.map((x) => '<span class="chip">' + (kid ? x[0] : x[1]) + '</span>').join('') + '</div>' : '') +
        (F.length ? F.map((f) => { const fo = feat(p, f.id); return '<div class="card tl-feat' + (fo ? '' : ' locked') + '"><div style="min-width:0"><div class="label">' + featName(f) + '</div><div class="help">' + (kid ? f.desc[0] : f.desc[1]) + '</div></div>' +
          (fo ? (f.href ? '<a class="btn small" href="' + f.href() + '">' + T('Jouer', 'Ouvrir') + '</a>' : '<span class="chip ok">' + T('Ouvert', 'Ouvert') + '</span>') : '<span class="tier-lock">' + LOCK + '</span>') + '</div>'; }).join('')
          : '<div class="help">' + T('Tout ce qu\'il faut pour bien commencer est ouvert dès le début.', 'L\'essentiel est ouvert dès le départ.') + '</div>');
    } else {
      body = CHALLENGES.map((c) => { const r = Math.min(1, c.test(p)); return '<div class="card tl-feat"><div style="min-width:0;flex:1"><div class="label">' + (kid ? c.name[0] : c.name[1]) + '</div><span class="progress"><i style="width:' + Math.round(r * 100) + '%"></i></span></div><span class="chip' + (r >= 1 ? ' ok' : '') + '">' + (r >= 1 ? '✓' : Math.round(r * 100) + ' %') + '</span></div>'; }).join('') +
        (o ? '' : '<div class="help">' + T('Les défis comptent dès maintenant, même si le niveau est encore fermé.', 'Les défis comptent déjà, même palier fermé.') + '</div>') + (window.Modules ? window.Modules.cards(p, 4) : '');
    }
    A.shell('parcours', A.header() +
      '<div class="row"><a href="#parcours" class="icon-btn" aria-label="Retour au parcours">' + A.ICON.back + '</a><div style="min-width:0"><div class="eyebrow">' + T('Tes niveaux', 'Paliers') + '</div><div class="h2">' + t.name + '</div></div></div>' +
      '<div class="tier-nav">' + TIERS.map((x) => '<a href="#palier-' + x.n + '" class="chip' + (x.n === n ? ' on' : '') + '"' + (x.n === n ? ' aria-current="page"' : '') + '>' + (open(p, x.n) ? '' : LOCK) + x.name + '</a>').join('') + '</div>' +
      head +
      '<div class="seg tier-tabs" role="tablist">' + tabs.map((x) => '<a role="tab" href="#palier-' + n + '-' + x[0] + '" aria-selected="' + (x[0] === tab) + '"' + (x[0] === tab ? ' class="on"' : '') + '>' + x[1] + '</a>').join('') + '</div>' +
      '<div class="tier-body">' + body + '</div>');
    const b = document.getElementById('tbuy'); if (b) b.onclick = () => buy(n);
    document.querySelectorAll('[data-tlock]').forEach((a) => a.onclick = (e) => { e.preventDefault(); A.toast(lockMsg(+a.dataset.tlock)); });
  }
  A.screens.palier = Screen;

  /* ---------- mode développeur : 7 appuis sur le numéro de version ---------- */
  let taps = 0, tapT = 0;
  document.addEventListener('click', (e) => {
    const v = e.target.closest('.main .help:last-child'); if (!v || !/version/i.test(v.textContent) || !/reglages/.test(location.hash)) return;
    const now = Date.now(); taps = now - tapT < 900 ? taps + 1 : 1; tapT = now;
    if (taps >= 7) { taps = 0; A.DB.dev = !A.DB.dev; if (!A.DB.dev) A.DB.devAll = false; A.save(); A.toast(A.DB.dev ? 'Mode développeur activé' : 'Mode développeur désactivé'); A.route(); }
    else if (taps >= 4) A.toast((7 - taps) + ' appuis de plus…');
  });
  function devCard() {
    if (!A.DB.dev) return '';
    return '<div class="eyebrow">Développeur</div><div class="card"><div class="item" style="padding:4px 0"><div><div class="label">Tout débloquer</div><div class="help">Ouvre tous les paliers, morceaux et modes. Les progressions ne changent pas.</div></div><button class="switch" role="switch" id="devall" aria-checked="' + !!A.DB.devAll + '" aria-label="Tout débloquer"></button></div>' +
      '<div class="help">Pour quitter ce mode : 7 appuis sur le numéro de version.</div></div>';
  }
  const settings = A.screens.reglages;
  A.screens.reglages = function () {
    settings.apply(this, arguments);
    const col = document.querySelector('.main .cols > .stack:last-child'); if (!col || !A.DB.dev) return;
    const last = col.querySelector(':scope > .help:last-child'), box = document.createElement('div'); box.innerHTML = devCard();
    while (box.firstChild) col.insertBefore(box.firstChild, last);
    document.getElementById('devall').onclick = (e) => { A.DB.devAll = !A.DB.devAll; A.save(); e.currentTarget.setAttribute('aria-checked', A.DB.devAll); A.toast(A.DB.devAll ? 'Tout est débloqué' : 'Déblocage normal'); };
  };

  window.Tiers = { TIERS, FEATS, CHALLENGES, reached, open, level, pct, globalPct, songOpen, feat, featName, tierOfSong, lockMsg, buy, record, curve, strip, homeBar, ring, LOCK, nextBuyable };
})();
