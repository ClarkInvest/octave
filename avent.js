/* Calendrier de l'Avent : une case par jour du 1er au 24 décembre, pour chaque joueur.
   Objets exclusifs, chants à débloquer, pièces et petits défis ; le 24, le concert de Noël. */
(function () {
  'use strict';
  const A = window.App, M = window.Mascots, MU = window.Music;
  const T = (kid, adult) => (A.isKid() ? kid : adult);
  /* date du jour (simulable pour les tests : localStorage['octave.today'] = 'AAAA-MM-JJ') */
  function today() { let o = null; try { o = localStorage.getItem('octave.today'); } catch (e) { /* ignoré */ } return o ? new Date(o + 'T12:00:00') : new Date(); }
  const dayKey = (d) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  /* jour de décembre (1 à 31), 0 avant décembre, 99 après le 6 janvier */
  function decDay() { const d = today(), m = d.getMonth(); if (m === 11) return d.getDate(); if (m === 0 && d.getDate() <= 6) return 31; return m === 10 ? 0 : 99; }
  const season = () => { const d = today(); return (d.getMonth() === 10 && d.getDate() >= 30) || d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); };

  /* ---------- les 24 surprises ---------- */
  const SONGS_NOEL = () => MU.SONGS.filter((s) => s.pack === 'noel').map((s) => s.id);
  const song = (id, min) => ({ test: (e) => e.kind === 'song' && e.song === id && !e.work && (e.stars || 0) >= (min || 1) });
  const DAYS = {
    1: { type: 'item', item: 'bonnet', icon: 'bonnet', t: ['Un bonnet de Noël !', 'Bonnet de Noël'], d: ['Pour ta mascotte, à mettre tout de suite.', 'Un accessoire exclusif pour votre mascotte.'] },
    2: { type: 'coins', coins: 30, icon: 'coins', t: ['30 pièces !', '30 pièces'], d: ['Un petit trésor pour la boutique.', 'Un petit bonus pour la boutique.'] },
    3: { type: 'song', song: 'deck', icon: 'note', t: ['Un nouveau chant : Deck the Halls', 'Nouveau chant : Deck the Halls'], d: ['Le joyeux « fa la la la la » !', 'Un chant inédit, débloqué aujourd\'hui.'] },
    4: { type: 'goal', coins: 40, icon: 'star', href: '#jeu-wish-libre', goal: song('wish'), t: ['Défi : We Wish You', 'Défi : We Wish You a Merry Christmas'], d: ['Joue-le en mode Défi avec au moins 1 étoile.', 'Au moins 1 étoile en mode Défi.'] },
    5: { type: 'goal', coins: 40, icon: 'ear', href: '#oreille-jeu-sapin', goal: { test: (e) => e.kind === 'ear' }, t: ['Défi : à l\'oreille', 'Défi : jouer d\'oreille'], d: ['Retrouve un air rien qu\'en l\'écoutant.', 'Retrouver un air entier à l\'oreille.'] },
    6: { type: 'item', item: 'fx-snow', icon: 'snow', t: ['Il neige !', 'Effet « Neige »'], d: ['Pour la Saint-Nicolas : de la neige à la fin de tes morceaux réussis.', 'Une chute de neige à la fin de vos morceaux réussis.'] },
    7: { type: 'goal', coins: 40, icon: 'eye', hrefFn: () => (window.Lecture ? window.Lecture.href() : '#morceaux'), goal: { test: (e) => e.kind === 'song' && /^lv\d/.test(e.song || '') }, t: ['Défi : la lecture du jour', 'Défi : lecture à vue'], d: ['Lis et joue la mélodie du jour.', 'Déchiffrer la mélodie du jour.'] },
    8: { type: 'item', item: 'renne', icon: 'renne', t: ['Des bois de renne !', 'Bois de renne'], d: ['Ta mascotte est prête à tirer le traîneau.', 'Un accessoire exclusif pour votre mascotte.'] },
    9: { type: 'goal', coins: 40, icon: 'band', href: '#impro', goal: { test: (e) => e.kind === 'impro' && (e.notes || 0) >= 30 }, t: ['Défi : improvise !', 'Défi : improvisation'], d: ['Joue au moins 30 notes avec le groupe.', 'Au moins 30 notes avec le groupe.'] },
    10: { type: 'song', song: 'joy', icon: 'note', t: ['Un nouveau chant : Joy to the World', 'Nouveau chant : Joy to the World'], d: ['Toute la gamme de Do qui descend.', 'Un chant inédit, débloqué aujourd\'hui.'] },
    11: { type: 'goal', coins: 50, icon: 'star', href: '#jeu-doucenuit-libre', goal: song('doucenuit'), t: ['Défi : Douce nuit', 'Défi : Douce nuit'], d: ['Au moins 1 étoile en mode Défi.', 'Au moins 1 étoile en mode Défi.'] },
    12: { type: 'item', item: 'notes-candy', icon: 'candy', t: ['Des notes en sucre d\'orge !', 'Notes « sucre d\'orge »'], d: ['Les notes qui tombent seront rayées rouge et blanc.', 'Des notes rayées rouge et blanc dans le jeu.'] },
    13: { type: 'coins', coins: 50, icon: 'coins', t: ['50 pièces !', '50 pièces'], d: ['Pour la Sainte-Lucie, un joli trésor.', 'Un bonus pour la boutique.'] },
    14: { type: 'goal', coins: 60, icon: 'star', href: '#jeu-vent-libre', goal: song('vent'), t: ['Défi : Vive le vent', 'Défi : Vive le vent, en entier'], d: ['Au moins 1 étoile en mode Défi. Tu peux ralentir avec −.', 'Au moins 1 étoile en mode Défi.'] },
    15: { type: 'item', item: 'echarpe-noel', icon: 'scarf', t: ['Une écharpe de Noël !', 'Écharpe de Noël'], d: ['Rouge et blanche, bien chaude.', 'Un accessoire exclusif pour votre mascotte.'] },
    16: { type: 'goal', coins: 50, icon: 'cal', href: '#accueil', goal: { test: (e) => e.kind === 'daily' }, t: ['Défi : la séance du jour', 'Défi : séance du jour complète'], d: ['Termine toute ta séance du jour.', 'Terminer la séance du jour.'] },
    17: { kid: { type: 'item', item: 'theme-noel', icon: 'tree', t: ['Le décor Nuit de Noël !', ''], d: ['Choisis-le dans les réglages : sapins, neige et lumières.', ''] }, adult: { type: 'coins', coins: 60, icon: 'coins', t: ['', '60 pièces'], d: ['', 'Un bonus pour la boutique.'] } },
    18: { type: 'goal', coins: 40, icon: 'keys', href: '#exo-libre', goal: { test: (e) => e.kind === 'exo' }, t: ['Défi : entraînement express', 'Défi : entraînement adapté'], d: ['Une partie d\'entraînement, au clavier.', 'Une série d\'entraînement au clavier.'] },
    19: { type: 'coins', coins: 60, icon: 'coins', t: ['60 pièces !', '60 pièces'], d: ['Plus que 5 dodos avant Noël.', 'Un bonus pour la boutique.'] },
    20: { kid: { type: 'goal', coins: 80, icon: 'star', href: '#jeu-wish2-libre', goal: song('wish2'), t: ['Défi : à deux mains', ''], d: ['We Wish You à deux mains, au moins 1 étoile en Défi.', ''] }, adult: { type: 'goal', coins: 80, icon: 'star', href: '#jeu-vent2-libre', goal: song('vent2'), t: ['', 'Défi : Vive le vent à deux mains'], d: ['', 'Au moins 1 étoile en mode Défi.'] } },
    21: { type: 'item', item: 'flocons', icon: 'glasses', t: ['Des lunettes flocons !', 'Lunettes flocons'], d: ['Pour le premier jour de l\'hiver.', 'Un accessoire exclusif pour votre mascotte.'] },
    22: { type: 'goal', coins: 60, icon: 'trio', href: '#morceaux', goal: { test: (e, p) => e.kind === 'song' && SONGS_NOEL().includes(e.song) && noelToday(p) >= 3 }, t: ['Défi : 3 chants de Noël', 'Défi : trois chants de Noël'], d: ['Joue trois chants de Noël différents aujourd\'hui.', 'Trois chants de Noël différents dans la journée.'] },
    23: { type: 'coins', coins: 80, icon: 'coins', t: ['80 pièces !', '80 pièces'], d: ['Demain, c\'est le grand concert de Noël !', 'Demain : le concert de Noël.'] },
    24: { type: 'goal', coins: 150, icon: 'concert', href: '#morceaux', concert: true, goal: { test: (e) => e.kind === 'song' && SONGS_NOEL().includes(e.song) && !e.work && (e.stars || 0) >= 1 && e.defi }, t: ['Le concert de Noël !', 'Le concert de Noël'], d: ['Joue le chant de Noël de ton choix en mode Défi : toute la famille t\'écoute !', 'Un chant de Noël au choix, en mode Défi, au moins 1 étoile.'] }
  };
  const ORDER = [13, 7, 21, 2, 17, 10, 4, 19, 24, 15, 8, 23, 1, 12, 18, 5, 22, 9, 16, 3, 11, 20, 6, 14];
  function spec(d) { const s = DAYS[d]; return s.kid ? (A.isKid() ? s.kid : s.adult) : s; }
  const title = (s) => (A.isKid() ? s.t[0] : s.t[1]);
  const desc = (s) => (A.isKid() ? s.d[0] : s.d[1]);

  const state = (p) => { p = p || A.prof(); p.avent = p.avent || { open: {}, done: {}, noel: {} }; p.avent.noel = p.avent.noel || {}; return p.avent; };
  function noelToday(p) { const n = state(p).noel[dayKey(today())]; return n ? n.length : 0; }
  /* un chant débloqué par le calendrier n'apparaît qu'une fois sa case ouverte */
  function unlocked(id, p) {
    const s = MU.song(id); if (!s || !s.avent) return true;
    p = p || A.prof(); return !!(p && p.avent && p.avent.open && p.avent.open[s.avent]);
  }
  const visible = (s) => !s.avent || unlocked(s.id);

  /* ---------- ouvrir une case ---------- */
  function open(d) {
    const p = A.prof(), st = state(p), s = spec(d);
    if (st.open[d]) return 'deja';
    if (decDay() < d) return 'tot';
    st.open[d] = Date.now();
    if (s.type === 'item') { p.owned = p.owned || {}; p.owned[s.item] = Date.now(); st.done[d] = Date.now(); }
    else if (s.type === 'coins') { A.addCoins(p, s.coins); st.done[d] = Date.now(); }
    else if (s.type === 'song') st.done[d] = Date.now();
    A.save();
    return 'ok';
  }
  function equip(id) {
    const p = A.prof(), it = window.Trophies && window.Trophies.ITEMS.find((x) => x.id === id); if (!it) return;
    p.wear = p.wear || {};
    if (it.slot === 'decor') p.kidTheme = it.theme; else p.wear[it.slot] = it.id;
    A.save();
  }

  /* ---------- défis : vérifiés à chaque activité terminée ---------- */
  window.addEventListener('octave:done', (e) => {
    const p = A.prof(); if (!p || !season()) return;
    const ev = Object.assign({}, e.detail);
    if (ev.kind === 'song') { ev.defi = ev.mode === 'defi'; if (SONGS_NOEL().includes(ev.song) && !ev.work) { const st = state(p), k = dayKey(today()); st.noel[k] = st.noel[k] || []; if (!st.noel[k].includes(ev.song)) st.noel[k].push(ev.song); } }
    const st = state(p);
    let won = null;
    Object.keys(st.open).forEach((k) => {
      const d = +k, s = spec(d);
      if (s.type !== 'goal' || st.done[d]) return;
      let ok = false; try { ok = s.goal.test(ev, p); } catch (x) { ok = false; }
      if (ok) { st.done[d] = Date.now(); A.addCoins(p, s.coins); won = { d, s }; }
    });
    A.save();
    if (won) setTimeout(() => {
      const Tr = window.Trophies;
      if (Tr) { Tr.celebrate(won.s.concert ? 'snow' : 'stars', won.s.concert ? 4200 : 2200); if (won.s.concert) setTimeout(() => Tr.celebrate('fireworks', 2600), 1200); setTimeout(() => Tr.check(), 1600); }
      A.toast(won.s.concert ? T('Joyeux Noël ! Le concert est réussi : +' + won.s.coins + ' pièces', 'Concert de Noël réussi : +' + won.s.coins + ' pièces') : T('Défi de l\'Avent réussi : +' + won.s.coins + ' pièces !', 'Défi de l\'Avent réussi · +' + won.s.coins + ' pièces'));
    }, 1400);
  });

  /* ---------- dessins ---------- */
  const IK = '#231B3D';
  const ICON = {
    coins: '<circle cx="30" cy="34" r="16" fill="#FFC23D" stroke="' + IK + '" stroke-width="3"/><circle cx="30" cy="34" r="9" fill="none" stroke="#C98A00" stroke-width="3"/><circle cx="44" cy="26" r="12" fill="#FFD86B" stroke="' + IK + '" stroke-width="3"/>',
    note: '<path d="M24 44V16l22-5v27" fill="none" stroke="' + IK + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="19" cy="45" rx="7" ry="5.5" fill="#D7263D" stroke="' + IK + '" stroke-width="3"/><ellipse cx="41" cy="39" rx="7" ry="5.5" fill="#D7263D" stroke="' + IK + '" stroke-width="3"/>',
    star: '<path d="M30 8l6.5 13.6 14.9 1.9-10.9 10.3 2.7 14.8L30 41.4 16.8 48.6l2.7-14.8L8.6 23.5l14.9-1.9z" fill="#FFC23D" stroke="' + IK + '" stroke-width="3" stroke-linejoin="round"/>',
    snow: '<g stroke="#3D8BFF" stroke-width="4" stroke-linecap="round"><path d="M30 8v44M11 19l38 22M11 41l38-22"/><path d="M24 12l6 6 6-6M24 48l6-6 6 6" fill="none"/></g>',
    ear: '<path d="M22 44c-6-4-8-11-6-18 3-10 15-14 23-8 7 5 6 13 1 18-3 3-5 4-5 8 0 5-6 7-9 4" fill="#FFD8C2" stroke="' + IK + '" stroke-width="3" stroke-linejoin="round"/><path d="M26 28c1-5 9-6 10 0" fill="none" stroke="' + IK + '" stroke-width="3" stroke-linecap="round"/>',
    eye: '<path d="M8 30c8-12 36-12 44 0-8 12-36 12-44 0z" fill="#fff" stroke="' + IK + '" stroke-width="3"/><circle cx="30" cy="30" r="8" fill="#1F7A4D" stroke="' + IK + '" stroke-width="3"/><circle cx="30" cy="30" r="3" fill="' + IK + '"/>',
    band: '<rect x="10" y="30" width="7" height="18" rx="2" fill="#FF9F45"/><rect x="21" y="18" width="7" height="30" rx="2" fill="#FF6B8B"/><rect x="32" y="24" width="7" height="24" rx="2" fill="#3FC7E6"/><rect x="43" y="12" width="7" height="36" rx="2" fill="#FFC23D"/>',
    candy: '<path d="M22 50V22a8 8 0 0 1 16 0v4" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M22 50V22a8 8 0 0 1 16 0v4" fill="none" stroke="#D7263D" stroke-width="9" stroke-linecap="round" stroke-dasharray="5 5"/>',
    cal: '<rect x="10" y="14" width="40" height="36" rx="5" fill="#fff" stroke="' + IK + '" stroke-width="3"/><rect x="10" y="14" width="40" height="10" rx="5" fill="#D7263D" stroke="' + IK + '" stroke-width="3"/><path d="M20 36l6 6 12-12" fill="none" stroke="#1F7A4D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    tree: '<path d="M30 6l16 22H38l12 16H10l12-16H14z" fill="#1F7A4D" stroke="' + IK + '" stroke-width="3" stroke-linejoin="round"/><rect x="26" y="44" width="8" height="9" fill="#8A5A2B"/><circle cx="24" cy="32" r="3" fill="#FFC23D"/><circle cx="36" cy="22" r="3" fill="#D7263D"/><circle cx="34" cy="38" r="3" fill="#3FC7E6"/>',
    keys: '<rect x="8" y="16" width="44" height="30" rx="4" fill="#fff" stroke="' + IK + '" stroke-width="3"/><path d="M19 16v30M30 16v30M41 16v30" stroke="' + IK + '" stroke-width="2"/><rect x="15" y="16" width="7" height="17" fill="' + IK + '"/><rect x="26" y="16" width="7" height="17" fill="' + IK + '"/><rect x="37" y="16" width="7" height="17" fill="' + IK + '"/>',
    trio: '<g fill="#D7263D" stroke="' + IK + '" stroke-width="3"><ellipse cx="14" cy="42" rx="6" ry="5"/><ellipse cx="30" cy="36" rx="6" ry="5"/><ellipse cx="46" cy="30" rx="6" ry="5"/></g><path d="M19 41V18M35 35V12M51 29V8" stroke="' + IK + '" stroke-width="3" stroke-linecap="round"/>',
    concert: '<path d="M8 50h44" stroke="#8A5A2B" stroke-width="5" stroke-linecap="round"/><path d="M14 48V20c10 6 22 6 32 0v28" fill="#D7263D" stroke="' + IK + '" stroke-width="3" stroke-linejoin="round"/><path d="M30 8l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="#FFC23D" stroke="' + IK + '" stroke-width="2"/>'
  };
  function art(s, big) {
    const sz = big ? 120 : 44;
    if (s.type === 'item' && /^(bonnet|renne|echarpe-noel|flocons)$/.test(s.item)) { const w = {}; const it = window.Trophies.ITEMS.find((x) => x.id === s.item); w[it.slot] = it.id; return '<span class="av-art" style="width:' + sz + 'px;height:' + sz + 'px;color:var(--text)">' + M.svg(A.prof().mascot, 'happy', w) + '</span>'; }
    return '<svg class="av-art" width="' + sz + '" height="' + sz + '" viewBox="0 0 60 60" aria-hidden="true">' + (ICON[s.icon] || ICON.star) + '</svg>';
  }
  /* neige légère, en CSS : une vingtaine de flocons, rien si « mouvement réduit » */
  const flakes = (n) => Array.from({ length: n }, (_, i) => '<i style="left:' + ((i * 37) % 100) + '%;animation-delay:-' + ((i * 1.7) % 9).toFixed(1) + 's;animation-duration:' + (7 + (i % 5) * 1.6) + 's;transform:scale(' + (0.5 + (i % 4) * 0.25) + ')"></i>').join('');

  /* ---------- écran ---------- */
  function Avent(param) {
    const p = A.prof(), kid = A.isKid(), st = state(p), dd = decDay();
    const nOpen = Object.keys(st.open).length;
    const door = (d) => {
      const s = spec(d), o = !!st.open[d], done = !!st.done[d], todayD = d === dd, can = dd >= d;
      const cls = 'av-door c' + (d % 5) + (o ? ' open' : '') + (todayD && !o ? ' today' : '') + (!can ? ' wait' : '') + (o && s.type === 'goal' && !done ? ' pending' : '') + (d === 24 ? ' big' : '');
      return '<button class="' + cls + '" data-day="' + d + '" aria-label="Case ' + d + (o ? ' : ' + A.esc(title(s)) : can ? ', à ouvrir' : ', fermée') + '">' +
        '<span class="av-in">' + (o ? art(s) + (s.type === 'goal' ? '<span class="av-badge">' + (done ? '✓' : 'Défi') + '</span>' : '') : '') + '</span>' +
        '<span class="av-leaf"><span class="av-num">' + d + '</span>' + (todayD && !o ? '<span class="av-tag">' + T('Aujourd\'hui', 'Aujourd\'hui') + '</span>' : '') + '</span></button>';
    };
    A.shell('accueil', A.header() +
      '<div class="avent-page">' +
      '<div class="av-sky" aria-hidden="true">' + flakes(22) + '</div>' +
      '<div class="av-head"><div><h1 class="h1">' + T('Ton calendrier de l\'Avent', 'Calendrier de l\'Avent') + '</h1>' +
        '<div class="help">' + (dd === 0 ? T('Il s\'ouvre demain, le 1er décembre. Encore un dodo !', 'Il s\'ouvre demain, le 1er décembre.') : dd > 24 ? T('Joyeux Noël ! Tu peux rouvrir toutes tes cases.', 'Joyeux Noël. Toutes les cases restent consultables.') : T('Une case par jour jusqu\'à Noël. Les cases oubliées restent ouvrables.', 'Une case par jour jusqu\'à Noël ; les cases manquées restent ouvrables.')) + '</div></div>' +
        '<div class="av-count"><b>' + nOpen + '</b>/24</div></div>' +
      '<div class="av-board"><div class="av-roof" aria-hidden="true"></div><div class="av-grid">' + ORDER.map(door).join('') + '</div></div>' +
      '<div class="av-sheet" id="avsheet" hidden></div></div>');
    const sheet = document.getElementById('avsheet');
    function show(d, fresh) {
      const s = spec(d), done = !!st.done[d];
      const href = s.hrefFn ? s.hrefFn() : s.href;
      let act = '';
      if (s.type === 'item') act = '<button class="btn" id="avwear">' + (s.item === 'theme-noel' ? T('Mettre le décor', 'Utiliser') : s.item === 'fx-snow' || s.item === 'notes-candy' ? T('L\'activer', 'Activer') : T('Le mettre à ma mascotte', 'Le mettre')) + '</button>';
      else if (s.type === 'song') act = '<a class="btn" href="#jeu-' + s.song + '">' + A.ICON.play + T(' Le jouer', ' Le jouer') + '</a>';
      else if (s.type === 'goal' && !done) act = '<a class="btn" href="' + href + '">' + A.ICON.play + T(' J\'y vais', ' Relever le défi') + '</a>';
      sheet.hidden = false;
      sheet.innerHTML = '<div class="av-card' + (fresh ? ' fresh' : '') + '" role="dialog" aria-label="Case ' + d + '"><div class="av-cnum">' + d + ' décembre</div>' + art(s, true) +
        '<div class="h2">' + A.esc(title(s)) + '</div><div class="help">' + A.esc(desc(s)) + '</div>' +
        (s.type === 'goal' ? '<div class="av-reward">' + (done ? T('Défi réussi : +' + s.coins + ' pièces gagnées', 'Défi réussi · +' + s.coins + ' pièces') : T('Récompense : ' + s.coins + ' pièces', 'Récompense : ' + s.coins + ' pièces')) + '</div>' : '') +
        '<div class="row" style="justify-content:center;flex-wrap:wrap">' + act + '<button class="btn ghost av-close">' + T('Fermer', 'Fermer') + '</button></div></div>';
      sheet.querySelector('.av-close').onclick = () => { sheet.hidden = true; };
      sheet.onclick = (e) => { if (e.target === sheet) sheet.hidden = true; };
      const w = document.getElementById('avwear');
      if (w) w.onclick = () => { equip(s.item); A.toast(T('C\'est fait !', 'C\'est fait')); A.route(); };
    }
    document.querySelectorAll('[data-day]').forEach((b) => b.onclick = () => {
      const d = +b.dataset.day;
      if (st.open[d]) { show(d); return; }
      const r = open(d);
      if (r === 'tot') { const n = d - dd; A.toast(dd === 0 && d === 1 ? T('Patience : elle s\'ouvre demain !', 'Elle s\'ouvre demain.') : T('Patience : encore ' + n + ' dodo' + (n > 1 ? 's' : '') + ' !', 'Encore ' + n + ' jour' + (n > 1 ? 's' : '') + '.')); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
      b.classList.add('opening');
      if (window.Trophies && spec(d).type !== 'goal') window.Trophies.celebrate(d === 24 ? 'snow' : 'stars', 1600);
      setTimeout(() => { b.outerHTML = door(d); document.querySelector('[data-day="' + d + '"]').onclick = () => show(d); show(d, true); document.querySelector('.av-count b').textContent = Object.keys(st.open).length; }, 520);
    });
    if (param && DAYS[+param] && st.open[+param]) show(+param);
  }

  /* ---------- carte de l'accueil ---------- */
  function homeCard() {
    if (!season()) return '';
    const p = A.prof(); if (!p) return '';
    const st = state(p), dd = decDay(), kid = A.isKid();
    if (dd === 0) return '<a class="card avent-home" href="#avent"><span class="avh-door" aria-hidden="true">1</span><div><div class="label">' + T('Demain, le calendrier de l\'Avent s\'ouvre !', 'Demain : le calendrier de l\'Avent') + '</div><div class="help">' + T('Une surprise par jour jusqu\'à Noël : objets, chants, défis…', 'Une surprise par jour jusqu\'à Noël.') + '</div></div></a>';
    const closed = []; for (let d = 1; d <= Math.min(24, dd); d++) if (!st.open[d]) closed.push(d);
    const pend = Object.keys(st.open).filter((k) => spec(+k).type === 'goal' && !st.done[k]).length;
    const d0 = dd <= 24 ? dd : null;
    return '<a class="card avent-home' + (closed.length ? ' glow' : '') + '" href="#avent"><span class="avh-door" aria-hidden="true">' + (d0 && !st.open[d0] ? d0 : '★') + '</span><div><div class="label">' +
      (closed.length ? (d0 && !st.open[d0] ? T('La case ' + d0 + ' t\'attend !', 'Case du jour : ' + d0) : T(closed.length + ' case' + (closed.length > 1 ? 's' : '') + ' à ouvrir', closed.length + ' case' + (closed.length > 1 ? 's' : '') + ' à ouvrir')) : T('Calendrier de l\'Avent', 'Calendrier de l\'Avent')) + '</div>' +
      '<div class="help">' + (closed.length ? T('Ouvre-la pour découvrir ta surprise.', 'Une surprise vous attend.') + (pend ? ' · ' + pend + ' défi' + (pend > 1 ? 's' : '') + ' en cours' : '') : pend ? pend + ' défi' + (pend > 1 ? 's' : '') + ' en cours' : dd >= 24 ? T('Joyeux Noël !', 'Joyeux Noël') : T('Reviens demain pour la suivante.', 'Prochaine case demain.')) + '</div></div></a>';
  }

  A.screens.avent = Avent;
  /* pendant la saison, le calendrier prête ce que ses défis demandent (chants de Noël, lecture à vue du 7) */
  function grants(what, p) {
    if (!season()) return false;
    p = p || A.prof(); if (!p) return false;
    if (what === 'noel') return true;
    if (what === 'lecture') { const st = state(p); return !!st.open[7] && !st.done[7]; }
    return false;
  }
  window.Avent = { grants, season, open, unlocked, visible, homeCard, today, decDay, DAYS, spec, state };
})();
