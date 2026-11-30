/* Récompenses : boutique (pièces), trophées (médailles, coupes), accessoires de mascotte, effets de victoire. */
(function () {
  'use strict';
  const A = window.App, E = window.Engine, M = window.Mascots;

  /* ================= Médailles et coupes (SVG) ================= */
  const TIER = {
    bronze: { a: '#B8692E', b: '#F0B07A', c: '#7A3F14', name: 'Bronze' },
    argent: { a: '#9AA6B4', b: '#F2F5F8', c: '#5B6573', name: 'Argent' },
    or: { a: '#E0A100', b: '#FFE58A', c: '#8A5A00', name: 'Or' },
    diamant: { a: '#36B9E8', b: '#E2FAFF', c: '#0F5F80', name: 'Diamant' }
  };
  let gid = 0;
  function badge(shape, tier, glyph, ribbon) {
    const t = TIER[tier] || TIER.bronze, id = 'g' + (++gid);
    const grad = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.b + '"/><stop offset=".55" stop-color="' + t.a + '"/><stop offset="1" stop-color="' + t.c + '"/></linearGradient></defs>';
    const g = '<text x="60" y="' + (shape === 'cup' ? 62 : 80) + '" text-anchor="middle" font-family="Bebas Neue, Impact, sans-serif" font-size="' + (glyph.length > 2 ? 22 : 34) + '" fill="' + t.c + '">' + glyph + '</text>';
    let body = '';
    if (shape === 'medal') {
      body = '<path d="M40 6h16l12 40H52z" fill="' + (ribbon || '#3D6BFF') + '"/><path d="M80 6H64L52 46h16z" fill="' + (ribbon ? shade(ribbon) : '#E2483D') + '"/>' +
        '<circle cx="60" cy="72" r="36" fill="url(#' + id + ')" stroke="' + t.c + '" stroke-width="3"/><circle cx="60" cy="72" r="27" fill="none" stroke="' + t.b + '" stroke-width="2" opacity=".8"/>' + g;
    } else if (shape === 'cup') {
      body = '<path d="M34 18h52v18c0 22-12 36-26 36S34 58 34 36z" fill="url(#' + id + ')" stroke="' + t.c + '" stroke-width="3"/>' +
        '<path d="M34 26H20c0 16 8 24 16 24M86 26h14c0 16-8 24-16 24" fill="none" stroke="' + t.c + '" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="54" y="72" width="12" height="16" fill="url(#' + id + ')"/><rect x="38" y="88" width="44" height="12" rx="3" fill="url(#' + id + ')" stroke="' + t.c + '" stroke-width="2"/>' +
        '<rect x="44" y="100" width="32" height="10" rx="2" fill="' + t.c + '"/>' + g;
    } else if (shape === 'star') {
      body = '<path d="M60 8l14.7 29.8 32.9 4.8-23.8 23.2 5.6 32.7L60 83.1 30.6 98.5l5.6-32.7L12.4 42.6l32.9-4.8z" fill="url(#' + id + ')" stroke="' + t.c + '" stroke-width="3" stroke-linejoin="round" transform="translate(0 6)"/>' +
        '<text x="60" y="78" text-anchor="middle" font-family="Bebas Neue, Impact, sans-serif" font-size="' + (glyph.length > 2 ? 18 : 26) + '" fill="' + t.c + '">' + glyph + '</text>';
    } else { /* flamme */
      body = '<path d="M60 10c8 22 32 30 32 58a32 32 0 0 1-64 0c0-14 8-24 14-30 0 12 6 18 12 18-2-18 0-30 6-46z" fill="url(#' + id + ')" stroke="' + t.c + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<text x="60" y="88" text-anchor="middle" font-family="Bebas Neue, Impact, sans-serif" font-size="26" fill="' + t.c + '">' + glyph + '</text>';
    }
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' + grad + body + '</svg>';
  }
  function shade(hex) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) * 0.7, g = ((n >> 8) & 255) * 0.7, b = (n & 255) * 0.7; return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; }

  /* ================= Trophées ================= */
  const PA = () => window.Path;
  const worldDone = (p, id) => { const w = PA() && PA().WORLDS.find((x) => x.id === id); return !!w && !w.soon && w.steps.every((s) => s.bonus || PA().isDone(p, s)); };
  const songsWith = (p, n) => Object.values(p.songs || {}).filter((s) => s.stars >= n).length;
  const st = (p) => p.stats || {};
  function streak(p) {
    const days = (st(p).days || []).slice().sort(); if (!days.length) return 0;
    const d = (s) => Math.round(new Date(s + 'T12:00:00').getTime() / 864e5), today = d(dayKey());
    let k = days.length - 1; if (today - d(days[k]) > 1) return 0;
    let n = 1; while (k > 0 && d(days[k]) - d(days[k - 1]) === 1) { n++; k--; }
    return n;
  }
  const TROPHIES = [
    { id: 'm1', name: 'Premiers pas', kid: 'Monde 1 : Le garage', desc: 'Terminer le Monde 1', shape: 'medal', tier: 'or', glyph: '1', ribbon: '#3D6BFF', shiny: true, coins: 50, test: (p) => worldDone(p, 'm1') },
    { id: 'm2', name: 'Lire et compter', kid: 'Monde 2 : La salle des fêtes', desc: 'Terminer le Monde 2', shape: 'medal', tier: 'or', glyph: '2', ribbon: '#1FA67A', shiny: true, coins: 50, test: (p) => worldDone(p, 'm2') },
    { id: 'm3', name: 'La main gauche', kid: 'Monde 3 : Le club', desc: 'Terminer le Monde 3', shape: 'medal', tier: 'or', glyph: '3', ribbon: '#B04DFF', shiny: true, coins: 50, test: (p) => worldDone(p, 'm3') },
    { id: 'm4', name: 'Les deux mains', kid: 'Monde 4 : La grande salle', desc: 'Terminer le Monde 4', shape: 'medal', tier: 'or', glyph: '4', ribbon: '#FF7A3D', shiny: true, coins: 60, test: (p) => worldDone(p, 'm4') },
    { id: 'm5', name: 'Plus loin', kid: 'Monde 5 : Le stade', desc: 'Terminer le Monde 5', shape: 'medal', tier: 'diamant', glyph: '5', ribbon: '#E2483D', shiny: true, coins: 80, test: (p) => worldDone(p, 'm5') },
    { id: 'avent', name: 'Noël en musique', kid: 'Le concert du 24', desc: 'Réussir le concert de Noël du calendrier de l\'Avent', shape: 'star', tier: 'or', glyph: '★', shiny: true, coins: 60, test: (p) => !!(p.avent && p.avent.done && p.avent.done[24]) },
    { id: 'noel', name: 'Concert de Noël', desc: 'Réussir 3 chants de Noël', shape: 'star', tier: 'or', glyph: '✶', shiny: true, coins: 30, test: (p) => window.Music.SONGS.filter((s) => s.pack === 'noel' && ((p.songs || {})[s.id] || {}).stars >= 1).length >= 3 },
    { id: 'cours', name: 'Bon élève', desc: 'Terminer un cours « Apprendre ce morceau »', shape: 'cup', tier: 'argent', glyph: '✓', coins: 30, test: (p) => Object.values(p.courses || {}).some((c) => c.done) },
    { id: 'oreille', name: 'Oreille d\'or', desc: 'Retrouver un air entier à l\'oreille', shape: 'medal', tier: 'or', glyph: '♪', ribbon: '#3DB4FF', coins: 30, test: (p) => !!st(p).byEar },
    { id: 'song1', name: 'Premier morceau', desc: 'Jouer un morceau jusqu\'au bout', shape: 'star', tier: 'bronze', glyph: '♪', coins: 10, test: (p) => songsWith(p, 0) >= 1 },
    { id: 'star3', name: 'Trois étoiles', desc: 'Obtenir 3 étoiles sur un morceau', shape: 'star', tier: 'argent', glyph: '★', coins: 15, test: (p) => songsWith(p, 3) >= 1 },
    { id: 'star3x5', name: 'Collection d\'étoiles', desc: '3 étoiles sur 5 morceaux', shape: 'cup', tier: 'argent', glyph: '5', coins: 30, test: (p) => songsWith(p, 3) >= 5 },
    { id: 'star3x10', name: 'Virtuose', desc: '3 étoiles sur 10 morceaux', shape: 'cup', tier: 'or', glyph: '10', shiny: true, coins: 60, test: (p) => songsWith(p, 3) >= 10 },
    { id: 'defi', name: 'Dans le rythme', desc: '2 étoiles en mode Défi', shape: 'medal', tier: 'argent', glyph: '♩', ribbon: '#E2483D', coins: 20, test: (p) => !!st(p).defi2 },
    { id: 'perfect', name: 'Sans faute', desc: '100 % en mode Défi sur un morceau entier', shape: 'star', tier: 'diamant', glyph: '100', shiny: true, coins: 60, test: (p) => !!st(p).perfect },
    { id: 'combo25', name: 'En série', desc: '25 notes justes d\'affilée', shape: 'medal', tier: 'bronze', glyph: '25', ribbon: '#FF9F1C', coins: 15, test: (p) => (st(p).bestCombo || 0) >= 25 },
    { id: 'combo50', name: 'Inarrêtable', desc: '50 notes justes d\'affilée', shape: 'medal', tier: 'argent', glyph: '50', ribbon: '#FF9F1C', coins: 30, test: (p) => (st(p).bestCombo || 0) >= 50 },
    { id: 'gauche', name: 'Main gauche', desc: 'Réussir un morceau à la main gauche', shape: 'medal', tier: 'bronze', glyph: 'G', ribbon: '#B04DFF', coins: 15, test: (p) => !!st(p).leftHand },
    { id: 'deuxmains', name: 'Deux mains', desc: 'Réussir un morceau entier à deux mains', shape: 'cup', tier: 'or', glyph: '2', shiny: true, coins: 50, test: (p) => !!st(p).twoHands },
    { id: 'boucle', name: 'Persévérant', desc: 'Travailler un passage 5 tours de suite', shape: 'medal', tier: 'bronze', glyph: '↻', ribbon: '#1FA67A', coins: 15, test: (p) => (st(p).loops || 0) >= 5 },
    { id: 'duo', name: 'En duo', desc: 'Jouer un morceau en duo', shape: 'cup', tier: 'argent', glyph: '♥', coins: 30, test: (p) => !!st(p).duo },
    { id: 'perso', name: 'Ma musique', desc: 'Importer son propre morceau', shape: 'star', tier: 'bronze', glyph: '♫', coins: 10, test: () => { try { return (JSON.parse(localStorage.getItem('octave.songs')) || []).length > 0; } catch (e) { return false; } } },
    { id: 'jours3', name: 'Trois jours', desc: 'Jouer 3 jours d\'affilée', shape: 'flame', tier: 'bronze', glyph: '3', coins: 20, test: (p) => streak(p) >= 3 || (st(p).bestStreak || 0) >= 3 },
    { id: 'jours7', name: 'Une semaine', desc: 'Jouer 7 jours d\'affilée', shape: 'flame', tier: 'or', glyph: '7', shiny: true, coins: 60, test: (p) => streak(p) >= 7 || (st(p).bestStreak || 0) >= 7 },
    { id: 'riche', name: 'Tirelire', desc: 'Gagner 500 pièces au total', shape: 'medal', tier: 'or', glyph: '500', ribbon: '#FFC23D', coins: 0, test: (p) => A.earnedOf(p) >= 500 }
  ];
  const tName = (t) => (A.isKid() && t.kid ? t.kid : t.name);
  const badgeOf = (t) => badge(t.shape, t.tier, t.glyph, t.ribbon);

  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  /* on note les jours où l'on a joué (pour les séries de jours) */
  function markDay(p) {
    p = p || A.prof(); if (!p) return;
    p.stats = p.stats || {}; const days = p.stats.days = p.stats.days || [], k = dayKey();
    if (days[days.length - 1] !== k) { days.push(k); if (days.length > 40) days.shift(); }
    p.stats.bestStreak = Math.max(p.stats.bestStreak || 0, streak(p));
  }

  let queue = [], showing = false;
  /* vérifie les trophées d'un profil ; montre les nouveaux (le profil en cours), crédite les pièces */
  function check(p, silent) {
    p = p || A.prof(); if (!p) return [];
    p.trophies = p.trophies || {};
    const fresh = TROPHIES.filter((t) => !p.trophies[t.id] && (() => { try { return t.test(p); } catch (e) { return false; } })());
    if (!fresh.length) return [];
    fresh.forEach((t) => { p.trophies[t.id] = Date.now(); A.addCoins(p, t.coins); });
    A.save();
    if (!silent && p === A.prof()) { queue = queue.concat(fresh); if (!showing) next(); }
    return fresh;
  }
  function next() {
    const t = queue.shift(); if (!t) { showing = false; return; }
    showing = true;
    const d = document.createElement('div'); d.className = 'trophy-pop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Nouvelle récompense');
    d.innerHTML = '<div class="tp-card"><div class="eyebrow">' + (A.isKid() ? 'Nouvelle récompense !' : 'Récompense débloquée') + '</div>' +
      '<div class="tp-badge' + (t.shiny ? ' shiny' : '') + '">' + badgeOf(t) + '</div>' +
      '<div class="h2">' + A.esc(tName(t)) + '</div><div class="help">' + A.esc(t.desc) + ' · ' + TIER[t.tier].name + '</div>' +
      (t.coins ? '<div class="chip" style="align-self:center"><span class="coin"></span>+' + t.coins + ' pièces</div>' : '') +
      '<button class="btn" id="tpok">' + (A.isKid() ? 'Trop bien !' : 'Super') + '</button></div>';
    document.body.appendChild(d);
    fanfare(); celebrate('confetti', 1600);
    if (A.sayAuto && A.sayAuto()) A.say('Nouvelle récompense : ' + tName(t) + ' !');
    const close = () => { d.remove(); cur = null; setTimeout(next, 250); };
    cur = { d, t };
    d.querySelector('#tpok').onclick = close;
  }
  /* en entrant dans un exercice ou un morceau, la fenêtre se met de côté ; elle revient sur l'écran suivant */
  let cur = null;
  const PLAY = /^#(jeu|exo|quiz|ecoute|tape|oreille|impro|apprendre|cours|niveau|lecture)/;
  window.addEventListener('hashchange', () => {
    if (PLAY.test(location.hash)) { if (cur) { cur.d.remove(); queue.unshift(cur.t); cur = null; showing = false; } }
    else if (!showing && queue.length) setTimeout(() => { if (!showing && !PLAY.test(location.hash)) next(); }, 400);
  });
  function fanfare() {
    const c = E.audio(); if (!c) return;
    [72, 76, 79, 84].forEach((m, i) => setTimeout(() => { E.sound.enabled = true; E.sound.play(m, 80); setTimeout(() => E.sound.stop(m), 260); }, i * 110));
  }

  /* ================= Effets de victoire (canvas plein écran) ================= */
  function celebrate(kind, ms) {
    if (!kind) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.createElement('canvas'); cv.className = 'fx-canvas'; document.body.appendChild(cv);
    const dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const css = getComputedStyle(document.documentElement), acc = css.getPropertyValue('--accent').trim() || '#FFC23D';
    const COLORS = [acc, '#FF5D8F', '#3DF5D2', '#FFD23F', '#6E8BFF', '#FF8A3D'];
    const parts = [], t0 = performance.now(), dur = ms || 2400;
    const rnd = (a, b) => a + Math.random() * (b - a);
    if (kind === 'confetti') for (let i = 0; i < 140; i++) parts.push({ x: rnd(0, W), y: rnd(-H * 0.4, -10), vx: rnd(-1, 1), vy: rnd(2, 5), r: rnd(0, 6.3), vr: rnd(-0.2, 0.2), w: rnd(6, 11), h: rnd(3, 6), col: COLORS[i % COLORS.length] });
    if (kind === 'stars') for (let i = 0; i < 60; i++) parts.push({ x: rnd(0, W), y: rnd(-H * 0.5, -10), vx: rnd(-0.4, 0.4), vy: rnd(1.5, 3.5), s: rnd(6, 14), r: rnd(0, 6.3), vr: rnd(-0.05, 0.05), col: i % 3 ? '#FFD23F' : '#FFFFFF' });
    if (kind === 'snow') for (let i = 0; i < 110; i++) parts.push({ x: rnd(0, W), y: rnd(-H, -6), vx: rnd(-0.5, 0.5), vy: rnd(0.8, 2.2), s: rnd(2, 5.5), ph: rnd(0, 6.3), snow: true, col: '#FFFFFF' });
    const bursts = [];
    if (kind === 'fireworks') for (let b = 0; b < 5; b++) bursts.push({ at: b * 380, x: rnd(W * 0.15, W * 0.85), y: rnd(H * 0.15, H * 0.45), col: COLORS[b % COLORS.length], done: false });
    function star(x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? s * 0.45 : s; c.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr); } c.closePath(); c.fill(); c.restore(); }
    function frame(now) {
      const el = now - t0; c.clearRect(0, 0, W, H);
      bursts.forEach((b) => { if (!b.done && el >= b.at) { b.done = true; for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, v = rnd(2, 4.5); parts.push({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col: b.col, fw: true }); } } });
      const fade = Math.max(0, Math.min(1, (dur - el) / 500));
      parts.forEach((q) => {
        q.x += q.vx; q.y += q.vy;
        if (q.fw) { q.vy += 0.05; q.vx *= 0.985; q.life -= 0.012; c.globalAlpha = Math.max(0, q.life) * fade; c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, 2.4, 0, 7); c.fill(); return; }
        c.globalAlpha = fade; c.fillStyle = q.col;
        if (kind === 'stars') { q.r += q.vr; star(q.x, q.y, q.s, q.r); return; }
        if (q.snow) { q.ph += 0.03; q.x += Math.sin(q.ph) * 0.6; c.globalAlpha = fade * 0.9; c.beginPath(); c.arc(q.x, q.y, q.s, 0, 7); c.fill(); return; }
        q.r += q.vr; q.vy += 0.03; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); c.restore();
      });
      c.globalAlpha = 1;
      if (el < dur) requestAnimationFrame(frame); else cv.remove();
    }
    requestAnimationFrame(frame);
  }

  /* ================= Accessoires de mascotte ================= */
  /* points d'accroche par mascotte : haut de la tête (hx, hy, largeur hw), yeux (ex, ey, écart eg, rotation er), cou (nx, ny) */
  const ANCH = {
    volt: { hx: 100, hy: 42, hw: 96, ex: 100, ey: 81, eg: 34, er: 0, nx: 100, ny: 131 },
    croche: { hx: 80, hy: 108, hw: 68, ex: 86, ey: 135, eg: 24, er: -14, nx: 84, ny: 170 },
    boule: { hx: 100, hy: 40, hw: 92, ex: 100, ey: 96, eg: 44, er: 0, nx: 100, ny: 172 },
    tempo: { hx: 100, hy: 44, hw: 66, ex: 100, ey: 131, eg: 22, er: 0, nx: 100, ny: 160 },
    melo: { hx: 100, hy: 56, hw: 92, ex: 100, ey: 98, eg: 40, er: 0, nx: 100, ny: 146 },
    hulotte: { hx: 100, hy: 44, hw: 84, ex: 100, ey: 93, eg: 44, er: 0, nx: 100, ny: 124 }
  };
  const IK = '#231B3D';
  const ACC = {
    couronne: { slot: 'head', draw: (a) => { const w = a.hw * 0.64, h = w * 0.56, x = a.hx - w / 2, y = a.hy - h + 6; return '<path d="M' + x + ' ' + (y + h) + 'L' + x + ' ' + (y + h * 0.22) + 'L' + (x + w * 0.25) + ' ' + (y + h * 0.58) + 'L' + (x + w / 2) + ' ' + y + 'L' + (x + w * 0.75) + ' ' + (y + h * 0.58) + 'L' + (x + w) + ' ' + (y + h * 0.22) + 'L' + (x + w) + ' ' + (y + h) + 'z" fill="#FFCE3A" stroke="' + IK + '" stroke-width="3.5" stroke-linejoin="round"/><path d="M' + (x + 3) + ' ' + (y + h - 7) + 'H' + (x + w - 3) + '" stroke="#E79A00" stroke-width="5"/><path d="M' + (x + w * 0.2) + ' ' + (y + h * 0.42) + 'l' + (w * 0.06) + ' ' + (h * 0.2) + '" stroke="#FFF6C8" stroke-width="3" stroke-linecap="round"/><circle cx="' + a.hx + '" cy="' + (y + h * 0.68) + '" r="' + (w * 0.08) + '" fill="#FF4D6D" stroke="' + IK + '" stroke-width="2"/><circle cx="' + (x + w * 0.2) + '" cy="' + (y + h * 0.78) + '" r="' + (w * 0.055) + '" fill="#3D8BFF" stroke="' + IK + '" stroke-width="2"/><circle cx="' + (x + w * 0.8) + '" cy="' + (y + h * 0.78) + '" r="' + (w * 0.055) + '" fill="#3D8BFF" stroke="' + IK + '" stroke-width="2"/><circle cx="' + (x + w / 2) + '" cy="' + y + '" r="3.5" fill="#FFF6C8" stroke="' + IK + '" stroke-width="2"/>'; } },
    magicien: { slot: 'head', draw: (a) => { const w = a.hw * 0.5, h = w * 0.95, x = a.hx - w / 2, y = a.hy - h + 4; return '<path d="M' + (x + 2) + ' ' + (y + h) + 'L' + x + ' ' + y + 'H' + (x + w) + 'L' + (x + w - 2) + ' ' + (y + h) + 'z" fill="#2A2340" stroke="' + IK + '" stroke-width="3.5" stroke-linejoin="round"/><rect x="' + (x + 1) + '" y="' + (y + h * 0.58) + '" width="' + (w - 2) + '" height="' + (h * 0.2) + '" fill="#B04DFF"/><path d="M' + (x + w * 0.2) + ' ' + (y + 5) + 'v' + (h * 0.4) + '" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".25"/><ellipse cx="' + a.hx + '" cy="' + (a.hy + 2) + '" rx="' + (w * 0.9) + '" ry="6" fill="#2A2340" stroke="' + IK + '" stroke-width="3.5"/><path d="M' + (x + w * 0.72) + ' ' + (y + h * 0.3) + 'l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#FFD23F"/>'; } },
    fete: { slot: 'head', draw: (a) => { const w = a.hw * 0.42, h = w * 1.3, y = a.hy + 6; return '<path d="M' + (a.hx - w / 2) + ' ' + y + 'L' + a.hx + ' ' + (y - h) + 'L' + (a.hx + w / 2) + ' ' + y + 'z" fill="#FF5D8F" stroke="' + IK + '" stroke-width="3.5" stroke-linejoin="round"/><path d="M' + (a.hx - w * 0.33) + ' ' + (y - h * 0.26) + 'l' + (w * 0.66) + ' ' + (-h * 0.1) + 'M' + (a.hx - w * 0.2) + ' ' + (y - h * 0.56) + 'l' + (w * 0.4) + ' ' + (-h * 0.07) + '" stroke="#FFD23F" stroke-width="5" stroke-linecap="round"/><circle cx="' + a.hx + '" cy="' + (y - h) + '" r="' + (w * 0.17) + '" fill="#3DE0C8" stroke="' + IK + '" stroke-width="3"/>'; } },
    beret: { slot: 'head', draw: (a) => { const w = a.hw * 0.78; return '<path d="M' + (a.hx - w / 2) + ' ' + (a.hy + 4) + 'q' + (w * 0.05) + ' -' + (w * 0.42) + ' ' + (w * 0.55) + ' -' + (w * 0.38) + 'q' + (w * 0.5) + ' ' + (w * 0.06) + ' ' + (w * 0.45) + ' ' + (w * 0.4) + 'z" fill="#E2483D" stroke="' + IK + '" stroke-width="3.5" stroke-linejoin="round"/><path d="M' + (a.hx + w * 0.05) + ' ' + (a.hy - w * 0.34) + 'l2 -8" stroke="' + IK + '" stroke-width="4" stroke-linecap="round"/><path d="M' + (a.hx - w * 0.3) + ' ' + (a.hy - w * 0.12) + 'q' + (w * 0.15) + ' -' + (w * 0.15) + ' ' + (w * 0.35) + ' -' + (w * 0.16) + '" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".3"/>'; } },
    star: { slot: 'eyes', draw: (a) => { const g = a.eg / 2, s = a.eg * 0.44; const st = (cx) => { let d = ''; for (let k = 0; k < 10; k++) { const ang = k * Math.PI / 5, r = k % 2 ? s * 0.5 : s; d += (k ? 'L' : 'M') + (cx + Math.sin(ang) * r).toFixed(1) + ' ' + (a.ey - Math.cos(ang) * r).toFixed(1); } return '<path d="' + d + 'z" fill="#FF5D8F" stroke="' + IK + '" stroke-width="2.5" stroke-linejoin="round"/>'; }; return '<g transform="rotate(' + a.er + ' ' + a.ex + ' ' + a.ey + ')">' + st(a.ex - g) + st(a.ex + g) + '<path d="M' + (a.ex - g * 0.4) + ' ' + a.ey + 'h' + (g * 0.8) + '" stroke="' + IK + '" stroke-width="3"/></g>'; } },
    soleil: { slot: 'eyes', draw: (a) => { const g = a.eg / 2, rx = a.eg * 0.38, ry = a.eg * 0.27; return '<g transform="rotate(' + a.er + ' ' + a.ex + ' ' + a.ey + ')"><ellipse cx="' + (a.ex - g) + '" cy="' + a.ey + '" rx="' + rx + '" ry="' + ry + '" fill="#1B1530" stroke="#FFD23F" stroke-width="3"/><ellipse cx="' + (a.ex + g) + '" cy="' + a.ey + '" rx="' + rx + '" ry="' + ry + '" fill="#1B1530" stroke="#FFD23F" stroke-width="3"/><path d="M' + (a.ex - g + rx) + ' ' + a.ey + 'H' + (a.ex + g - rx) + '" stroke="#FFD23F" stroke-width="3"/><path d="M' + (a.ex - g - rx * 0.45) + ' ' + (a.ey - ry * 0.2) + 'l' + (rx * 0.55) + ' ' + (-ry * 0.45) + 'M' + (a.ex + g - rx * 0.45) + ' ' + (a.ey - ry * 0.2) + 'l' + (rx * 0.55) + ' ' + (-ry * 0.45) + '" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/></g>'; } },
    coeur: { slot: 'eyes', draw: (a) => { const g = a.eg / 2, s = a.eg * 0.4; const h = (cx) => '<path d="M' + cx + ' ' + (a.ey + s * 0.7) + 'C' + (cx - s * 1.3) + ' ' + (a.ey - s * 0.1) + ' ' + (cx - s * 0.6) + ' ' + (a.ey - s * 1.1) + ' ' + cx + ' ' + (a.ey - s * 0.35) + 'C' + (cx + s * 0.6) + ' ' + (a.ey - s * 1.1) + ' ' + (cx + s * 1.3) + ' ' + (a.ey - s * 0.1) + ' ' + cx + ' ' + (a.ey + s * 0.7) + 'z" fill="#FF4D6D" fill-opacity=".9" stroke="' + IK + '" stroke-width="2.5" stroke-linejoin="round"/>'; return '<g transform="rotate(' + a.er + ' ' + a.ex + ' ' + a.ey + ')">' + h(a.ex - g) + h(a.ex + g) + '<path d="M' + (a.ex - g * 0.35) + ' ' + (a.ey - s * 0.2) + 'h' + (g * 0.7) + '" stroke="' + IK + '" stroke-width="3"/></g>'; } },
    noeud: { slot: 'neck', draw: (a) => { const w = 19; return '<path d="M' + a.nx + ' ' + a.ny + 'l-' + w + '-11v22zM' + a.nx + ' ' + a.ny + 'l' + w + '-11v22z" fill="#E2483D" stroke="' + IK + '" stroke-width="3" stroke-linejoin="round"/><circle cx="' + a.nx + '" cy="' + a.ny + '" r="5.5" fill="#B5281E" stroke="' + IK + '" stroke-width="2.5"/>'; } },
    echarpe: { slot: 'neck', draw: (a) => '<path d="M' + (a.nx - 30) + ' ' + (a.ny - 6) + 'q30 14 60 0l2 10q-32 16-64 0z" fill="#3D8BFF" stroke="' + IK + '" stroke-width="3" stroke-linejoin="round"/><path d="M' + (a.nx + 14) + ' ' + (a.ny + 2) + 'l6 26h-12l-2-24z" fill="#3D8BFF" stroke="' + IK + '" stroke-width="3" stroke-linejoin="round"/><path d="M' + (a.nx - 20) + ' ' + (a.ny - 1) + 'l4 4M' + (a.nx - 6) + ' ' + (a.ny + 2) + 'l4 4M' + (a.nx + 8) + ' ' + (a.ny + 1) + 'l4 4" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".7"/>' },
    /* objets du calendrier de l'Avent */
    bonnet: { slot: 'head', draw: (a) => { const w = a.hw * 0.74, x = a.hx - w / 2, y = a.hy + 4; return '<path d="M' + x + ' ' + y + 'C' + (x + w * 0.05) + ' ' + (y - w * 0.55) + ' ' + (x + w * 0.62) + ' ' + (y - w * 0.78) + ' ' + (x + w * 1.08) + ' ' + (y - w * 0.42) + 'L' + (x + w) + ' ' + y + 'z" fill="#D7263D" stroke="' + IK + '" stroke-width="3.5" stroke-linejoin="round"/><rect x="' + (x - 5) + '" y="' + (y - 7) + '" width="' + (w + 10) + '" height="15" rx="7.5" fill="#FFF7EE" stroke="' + IK + '" stroke-width="3"/><circle cx="' + (x + w * 1.08) + '" cy="' + (y - w * 0.42) + '" r="9" fill="#FFF7EE" stroke="' + IK + '" stroke-width="3"/>'; } },
    renne: { slot: 'head', draw: (a) => { const s = a.hw * 0.5, y = a.hy + 6; const horn = (dx, k) => '<path d="M' + (a.hx + dx) + ' ' + y + 'c' + (k * 4) + ' -' + (s * 0.45) + ' ' + (k * s * 0.35) + ' -' + (s * 0.7) + ' ' + (k * s * 0.55) + ' -' + (s * 0.95) + 'M' + (a.hx + dx + k * s * 0.2) + ' ' + (y - s * 0.55) + 'l' + (k * s * 0.32) + ' -' + (s * 0.08) + 'M' + (a.hx + dx + k * s * 0.36) + ' ' + (y - s * 0.8) + 'l-' + (k * s * 0.08) + ' -' + (s * 0.26) + '" fill="none" stroke="#8A5A2B" stroke-width="7" stroke-linecap="round"/>'; return horn(-s * 0.45, -1) + horn(s * 0.45, 1) + '<path d="M' + (a.hx - s * 0.8) + ' ' + (y + 2) + 'q' + (s * 0.8) + ' -' + (s * 0.5) + ' ' + (s * 1.6) + ' 0" fill="none" stroke="' + IK + '" stroke-width="5" stroke-linecap="round"/>'; } },
    flocons: { slot: 'eyes', draw: (a) => { const g = a.eg / 2, r = a.eg * 0.42; const fl = (cx) => { let d = ''; for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3, ex = cx + Math.cos(an) * r, ey = a.ey + Math.sin(an) * r; d += 'M' + cx + ' ' + a.ey + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1); } return '<circle cx="' + cx + '" cy="' + a.ey + '" r="' + (r * 1.05) + '" fill="#DFF3FF" stroke="' + IK + '" stroke-width="3"/><path d="' + d + '" stroke="#3D8BFF" stroke-width="2.6" stroke-linecap="round"/>'; }; return '<g transform="rotate(' + a.er + ' ' + a.ex + ' ' + a.ey + ')">' + fl(a.ex - g) + fl(a.ex + g) + '<path d="M' + (a.ex - g + r) + ' ' + a.ey + 'H' + (a.ex + g - r) + '" stroke="' + IK + '" stroke-width="3"/></g>'; } },
    'echarpe-noel': { slot: 'neck', draw: (a) => '<defs><pattern id="ecrayn" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="10" height="10" fill="#D7263D"/><rect width="5" height="10" fill="#FFF7EE"/></pattern></defs><path d="M' + (a.nx - 30) + ' ' + (a.ny - 6) + 'q30 14 60 0l2 10q-32 16-64 0z" fill="url(#ecrayn)" stroke="' + IK + '" stroke-width="3" stroke-linejoin="round"/><path d="M' + (a.nx + 14) + ' ' + (a.ny + 2) + 'l6 26h-12l-2-24z" fill="#1F7A4D" stroke="' + IK + '" stroke-width="3" stroke-linejoin="round"/>' }
  };
  function dress(svg, id, wear) {
    const a = ANCH[id] || ANCH.volt; let add = '';
    ['neck', 'eyes', 'head'].forEach((slot) => { const it = wear && wear[slot]; if (it && ACC[it]) add += ACC[it].draw(a); });
    return add ? svg.replace(/<\/svg>\s*$/, add + '</svg>') : svg;
  }
  const origSvg = M.svg.bind(M);
  M.svg = function (id, mood, wear) {
    const s = origSvg(id, mood), p = A.prof();
    const w = wear !== undefined ? wear : (p && p.mascot === id ? p.wear : null);
    return w ? dress(s, id, w) : s;
  };

  /* ================= Boutique ================= */
  const ITEMS = [
    { id: 'comp-melo', cat: 'compagnon', slot: 'mascot', mascot: 'melo', name: 'Mélo, le chat pianiste', price: 250 },
    { id: 'comp-hulotte', cat: 'compagnon', slot: 'mascot', mascot: 'hulotte', name: 'Hulotte, la chouette cheffe', price: 320 },
    { id: 'couronne', cat: 'mascotte', slot: 'head', name: 'Couronne', price: 180 },
    { id: 'magicien', cat: 'mascotte', slot: 'head', name: 'Chapeau de magicien', price: 120 },
    { id: 'fete', cat: 'mascotte', slot: 'head', name: 'Chapeau de fête', price: 70 },
    { id: 'star', cat: 'mascotte', slot: 'eyes', name: 'Lunettes de star', price: 100 },
    { id: 'soleil', cat: 'mascotte', slot: 'eyes', name: 'Lunettes de soleil', price: 80 },
    { id: 'noeud', cat: 'mascotte', slot: 'neck', name: 'Nœud papillon', price: 60 },
    { id: 'beret', cat: 'mascotte', slot: 'head', name: 'Béret d\'artiste', price: 90 },
    { id: 'coeur', cat: 'mascotte', slot: 'eyes', name: 'Lunettes cœur', price: 90 },
    { id: 'echarpe', cat: 'mascotte', slot: 'neck', name: 'Écharpe d\'hiver', price: 70 },
    { id: 'fx-confetti', cat: 'effet', slot: 'fx', fx: 'confetti', name: 'Confettis', price: 90 },
    { id: 'fx-stars', cat: 'effet', slot: 'fx', fx: 'stars', name: 'Pluie d\'étoiles', price: 120 },
    { id: 'fx-fireworks', cat: 'effet', slot: 'fx', fx: 'fireworks', name: 'Feu d\'artifice', price: 160 },
    { id: 'notes-rainbow', cat: 'notes', slot: 'notes', name: 'Notes arc-en-ciel', price: 140, sw: 'linear-gradient(90deg,#FF5D5D,#FFB13D,#FFE53D,#5DDB7A,#3DB4FF,#9B6BFF)' },
    { id: 'notes-gold', cat: 'notes', slot: 'notes', name: 'Notes en or', price: 120, sw: 'linear-gradient(180deg,#FFE58A,#E0A100)' },
    { id: 'notes-neon', cat: 'notes', slot: 'notes', name: 'Notes néon', price: 100, sw: 'linear-gradient(180deg,#3DF5D2,#B04DFF)' },
    { id: 'theme-jungle', cat: 'decor', slot: 'decor', theme: 'jungle', name: 'Décor Jungle', price: 200, kidOnly: true, sw: 'linear-gradient(135deg,#0F2A1D 50%,#FFD23F 50%)' },
    { id: 'bonnet', cat: 'mascotte', slot: 'head', name: 'Bonnet de Noël', price: 0, avent: 1 },
    { id: 'renne', cat: 'mascotte', slot: 'head', name: 'Bois de renne', price: 0, avent: 8 },
    { id: 'echarpe-noel', cat: 'mascotte', slot: 'neck', name: 'Écharpe de Noël', price: 0, avent: 15 },
    { id: 'flocons', cat: 'mascotte', slot: 'eyes', name: 'Lunettes flocons', price: 0, avent: 21 },
    { id: 'fx-snow', cat: 'effet', slot: 'fx', fx: 'snow', name: 'Neige', price: 0, avent: 6 },
    { id: 'notes-candy', cat: 'notes', slot: 'notes', name: 'Notes sucre d\'orge', price: 0, avent: 12, sw: 'repeating-linear-gradient(135deg,#E8283C 0 8px,#FFF7EE 8px 16px)' },
    { id: 'theme-noel', cat: 'decor', slot: 'decor', theme: 'noel', name: 'Décor Nuit de Noël', price: 0, avent: 17, kidOnly: true, sw: 'linear-gradient(135deg,#0D2A22 50%,#FF5A5A 50%)' },
    { id: 'theme-espace', cat: 'decor', slot: 'decor', theme: 'espace', name: 'Décor Espace', price: 200, kidOnly: true, sw: 'linear-gradient(135deg,#150F33 50%,#3DF5D2 50%)' }
  ];
  const CATS = [['compagnon', 'Nouveaux compagnons', 'Nouveaux compagnons'], ['mascotte', 'Pour ta mascotte', 'Pour votre mascotte'], ['effet', 'Fête de fin de morceau', 'Effet de fin de morceau'], ['notes', 'Couleur des notes', 'Couleur des notes'], ['decor', 'Décors', 'Décors']];

  /* aperçus dessinés : effets de fin de morceau et couleurs des notes */
  function fxArt(fx) {
    if (fx === 'snow') return '<svg viewBox="0 0 120 90" class="fx-art" aria-hidden="true">' + [[14, 14, 4], [36, 40, 3], [58, 12, 5], [80, 34, 3.5], [100, 16, 4], [24, 64, 3], [70, 62, 4.5], [96, 70, 3]].map((f) => '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="' + f[2] + '" fill="#fff"/>').join('') + '<path d="M0 84q30-10 60-2t60-4v12H0z" fill="#EAF4FF"/></svg>';
    if (fx === 'confetti') return '<svg viewBox="0 0 120 90" class="fx-art" aria-hidden="true">' + [[18, 20, '#FF5D8F', 20], [40, 54, '#FFD23F', -30], [62, 16, '#3DB4FF', 45], [84, 48, '#5DDB7A', 10], [102, 22, '#B04DFF', -50], [30, 74, '#FF8A3D', 60], [76, 76, '#FF5D8F', -15], [96, 66, '#FFD23F', 30]].map((c, i) => '<rect class="fx-fall" style="animation-delay:' + (i * 0.18).toFixed(2) + 's" x="' + c[0] + '" y="' + c[1] + '" width="10" height="5" rx="1.5" fill="' + c[2] + '" transform="rotate(' + c[3] + ' ' + (c[0] + 5) + ' ' + (c[1] + 2) + ')"/>').join('') + '</svg>';
    if (fx === 'stars') { const st = (x, y, r, c, d) => { let pth = ''; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; pth += (k ? 'L' : 'M') + (x + Math.sin(a) * rr).toFixed(1) + ' ' + (y - Math.cos(a) * rr).toFixed(1); } return '<path class="fx-twinkle" style="animation-delay:' + d + 's" d="' + pth + 'z" fill="' + c + '"/>'; }; return '<svg viewBox="0 0 120 90" class="fx-art" aria-hidden="true">' + st(30, 30, 13, '#FFD23F', 0) + st(78, 22, 9, '#FFF0A0', 0.4) + st(96, 60, 12, '#FFD23F', 0.8) + st(50, 66, 8, '#FFF0A0', 1.2) + '</svg>'; }
    let rays = ''; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; rays += '<line x1="' + (60 + Math.cos(a) * 10).toFixed(1) + '" y1="' + (44 + Math.sin(a) * 10).toFixed(1) + '" x2="' + (60 + Math.cos(a) * 32).toFixed(1) + '" y2="' + (44 + Math.sin(a) * 32).toFixed(1) + '" stroke="' + ['#FF5D8F', '#FFD23F', '#3DB4FF'][k % 3] + '" stroke-width="3.5" stroke-linecap="round"/>'; }
    return '<svg viewBox="0 0 120 90" class="fx-art" aria-hidden="true"><g class="fx-boom">' + rays + '</g><circle cx="60" cy="44" r="5" fill="#FFF6D6"/></svg>';
  }
  function notesArt(it) {
    if (it.id === 'notes-candy') return '<svg viewBox="0 0 120 90" class="fx-art" aria-hidden="true"><defs><pattern id="ncandy" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#E8283C"/><rect width="4" height="8" fill="#FFF7EE"/></pattern></defs>' + [[14, 18, 34], [40, 40, 22], [66, 8, 46], [92, 30, 30]].map((c) => '<rect x="' + c[0] + '" y="' + c[1] + '" width="18" height="' + c[2] + '" rx="7" fill="url(#ncandy)"/>').join('') + '<rect x="0" y="80" width="120" height="3" rx="1.5" fill="#FFE6A8"/></svg>';
    const cols = it.id === 'notes-rainbow' ? ['#FF5D5D', '#FFB13D', '#5DDB7A', '#3DB4FF'] : it.id === 'notes-gold' ? ['url(#ngold)', 'url(#ngold)', 'url(#ngold)', 'url(#ngold)'] : ['#3DF5D2', '#C86BFF', '#3DF5D2', '#C86BFF'];
    return '<svg viewBox="0 0 120 90" class="fx-art" aria-hidden="true"><defs><linearGradient id="ngold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B0"/><stop offset="1" stop-color="#D99A00"/></linearGradient></defs>' +
      [[14, 18, 34], [40, 40, 22], [66, 8, 46], [92, 30, 30]].map((c, i) => '<rect x="' + c[0] + '" y="' + c[1] + '" width="18" height="' + c[2] + '" rx="7" fill="' + cols[i] + '"/>').join('') +
      '<rect x="0" y="80" width="120" height="3" rx="1.5" fill="#FFE6A8"/></svg>';
  }
  function Shop(param) {
    const p = A.prof(), kid = A.isKid();
    p.owned = p.owned || {}; p.wear = p.wear || {};
    const items = ITEMS.filter((it) => (!it.kidOnly || kid) && (!it.avent || (p.owned || {})[it.id]));
    const cats = CATS.filter((c) => items.some((it) => it.cat === c[0]));
    const tab = cats.some((c) => c[0] === param) ? param : cats[0][0];
    const S = Shop.S = Shop.S || {}; if (S.p !== p.id) { S.p = p.id; S.try = null; }
    const tryIt = S.try && ITEMS.find((x) => x.id === S.try);
    const worn = (it) => (it.slot === 'decor' ? (p.kidTheme || 'scene') === it.theme : it.slot === 'mascot' ? p.mascot === it.mascot : p.wear[it.slot] === it.id);
    /* la vitrine : le compagnon, avec l'objet essayé */
    const stageMascot = tryIt && tryIt.slot === 'mascot' ? tryIt.mascot : p.mascot;
    const stageWear = Object.assign({}, p.wear); if (tryIt && (tryIt.slot === 'head' || tryIt.slot === 'eyes' || tryIt.slot === 'neck')) stageWear[tryIt.slot] = tryIt.id;
    const art = (it) => {
      if (it.cat === 'compagnon') return '<div class="si-art">' + M.svg(it.mascot, 'happy', null) + '</div>';
      if (it.cat === 'mascotte') { const w = {}; w[it.slot] = it.id; return '<div class="si-art">' + M.svg(p.mascot, 'happy', w) + '</div>'; }
      if (it.cat === 'effet') return '<div class="si-art si-dark">' + fxArt(it.fx) + '</div>';
      if (it.cat === 'notes') return '<div class="si-art si-dark">' + notesArt(it) + '</div>';
      return '<div class="si-art" style="background:' + it.sw + '"></div>';
    };
    const card = (it) => {
      const own = !!p.owned[it.id], on = own && worn(it), afford = p.coins >= it.price;
      const btn = own ? '<button class="btn small' + (on ? '' : ' ghost') + '" data-wear="' + it.id + '">' + (on ? (it.slot === 'decor' || it.slot === 'mascot' ? 'Choisi' : 'Enlever') : (it.slot === 'decor' || it.slot === 'mascot' ? 'Choisir' : 'Mettre')) + '</button>'
        : '<button class="btn small' + (afford ? '' : ' ghost') + '" data-buy="' + it.id + '"><span class="coin"></span> ' + it.price + '</button>';
      const canTry = !own && (it.cat === 'mascotte' || it.cat === 'compagnon' || it.cat === 'effet');
      return '<div class="shop-item' + (on ? ' on' : '') + (S.try === it.id ? ' trying' : '') + '">' + (own ? '<span class="si-own">' + (on ? (kid ? 'Sur toi' : 'Utilisé') : (kid ? 'À toi' : 'Acheté')) + '</span>' : '') + art(it) +
        '<div class="label">' + A.esc(it.name) + '</div>' +
        '<div class="si-act">' + (canTry ? '<button class="say" data-try="' + it.id + '" type="button">Essayer</button>' : '') + btn + '</div></div>';
    };
    A.shell('accueil', A.header() +
      '<div class="shop-hero"><div class="sh-stage">' + M.svg(stageMascot, 'happy', stageWear) + '</div>' +
        '<div class="sh-side"><h1 class="h1">Boutique</h1>' +
          '<div class="sh-coins"><span class="coin big"></span><b>' + (p.coins || 0) + '</b><span class="help">pièces</span></div>' +
          '<div class="help">' + (tryIt ? (kid ? 'Tu essaies : ' : 'Essai : ') + A.esc(tryIt.name) + (p.coins >= tryIt.price ? '' : ' · il manque ' + (tryIt.price - p.coins) + ' pièces') : (kid ? 'Gagne des pièces en jouant, puis offre-toi des surprises. Touche «\u00a0Essayer\u00a0» pour voir avant d\'acheter.' : 'Les pièces se gagnent en jouant. «\u00a0Essayer\u00a0» montre l\'objet avant l\'achat.')) + '</div>' +
          '<a class="btn small ghost" href="#trophees">' + (kid ? 'Mes trophées' : 'Trophées') + '</a></div></div>' +
      '<div class="shop-tabs" role="tablist">' + cats.map((c) => '<a role="tab" aria-selected="' + (c[0] === tab) + '" href="#boutique-' + c[0] + '">' + (kid ? c[1] : c[2]) + '</a>').join('') + '</div>' +
      '<div class="shop-grid">' + items.filter((it) => it.cat === tab).map(card).join('') + '</div>');
    document.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => {
      const it = ITEMS.find((x) => x.id === b.dataset.buy);
      if (p.coins < it.price) { A.toast((kid ? 'Il te manque ' : 'Il manque ') + (it.price - p.coins) + ' pièces'); return; }
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.innerHTML = 'Confirmer ?'; setTimeout(() => { if (document.body.contains(b)) { delete b.dataset.ok; b.innerHTML = '<span class="coin"></span> ' + it.price; } }, 3000); return; }
      p.coins -= it.price; p.owned[it.id] = Date.now(); S.try = null;
      if (it.slot === 'decor') p.kidTheme = it.theme; else if (it.slot === 'mascot') p.mascot = it.mascot; else p.wear[it.slot] = it.id;
      A.save(); fanfare(); celebrate(it.fx || 'confetti', 1400); A.toast((kid ? 'Bravo, c\'est à toi : ' : 'Acheté : ') + it.name); A.route();
    });
    document.querySelectorAll('[data-wear]').forEach((b) => b.onclick = () => {
      const it = ITEMS.find((x) => x.id === b.dataset.wear);
      if (it.slot === 'decor') p.kidTheme = (p.kidTheme || 'scene') === it.theme ? 'scene' : it.theme;
      else if (it.slot === 'mascot') { p.mascot = it.mascot; A.toast(M.list[it.mascot].name + (kid ? ' t\'accompagne !' : ' vous accompagne')); }
      else p.wear[it.slot] = p.wear[it.slot] === it.id ? null : it.id;
      A.save(); A.route();
    });
    document.querySelectorAll('[data-try]').forEach((b) => b.onclick = (e) => {
      e.preventDefault(); const it = ITEMS.find((x) => x.id === b.dataset.try);
      if (it.cat === 'effet') { celebrate(it.fx); return; }
      S.try = S.try === it.id ? null : it.id; A.route(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ================= Écran des trophées ================= */
  function Trophies() {
    const p = A.prof(), kid = A.isKid(); p.trophies = p.trophies || {};
    const n = TROPHIES.filter((t) => p.trophies[t.id]).length;
    A.shell('accueil', A.header() +
      '<div class="between"><h1 class="h1">' + (kid ? 'Tes trophées' : 'Trophées') + '</h1><a class="btn small ghost" href="#boutique">Boutique</a></div>' +
      '<div class="row"><div class="progress" style="flex:1"><i style="width:' + Math.round(n / TROPHIES.length * 100) + '%"></i></div><span class="label">' + n + ' / ' + TROPHIES.length + '</span></div>' +
      (streak(p) ? '<div class="help">Série en cours : ' + streak(p) + ' jour' + (streak(p) > 1 ? 's' : '') + ' d\'affilée</div>' : '') +
      '<div class="trophy-grid">' + TROPHIES.map((t) => {
        const got = p.trophies[t.id];
        return '<div class="trophy' + (got ? ' got' : '') + '"><div class="tp-badge' + (got && t.shiny ? ' shiny' : '') + '">' + badgeOf(t) + '</div>' +
          '<div class="label">' + A.esc(tName(t)) + '</div><div class="help">' + A.esc(t.desc) + '</div>' +
          (got ? '<div class="help" style="color:var(--accent-text)">' + new Date(got).toLocaleDateString('fr-FR') + '</div>' : (t.coins ? '<div class="help"><span class="coin" style="display:inline-block;width:12px;height:12px;vertical-align:-1px"></span> ' + t.coins + '</div>' : '')) + '</div>';
      }).join('') + '</div>');
  }

  /* les trophées se vérifient après chaque étape du parcours */
  if (window.Path && window.Path.report) {
    const orig = window.Path.report;
    window.Path.report = function (type, ref, res) { const r = orig.apply(this, arguments); if (r && r.passed && r.first && !r.bonus) window.dispatchEvent(new CustomEvent('octave:done', { detail: { kind: 'step' } })); markDay(); A.save(); if (!(res && res.concert)) setTimeout(() => check(), 900); return r; };
  }
  /* et à chaque retour à l'accueil ou au parcours */
  window.addEventListener('hashchange', () => { const h = location.hash; if (/^#(accueil|parcours)?$/.test(h)) setTimeout(() => check(), 700); });
  A.screens.boutique = Shop;
  A.screens.trophees = Trophies;
  window.Trophies = { check, markDay, celebrate, badge, TROPHIES, ITEMS, dress, streak, count: (p) => TROPHIES.filter((t) => (p.trophies || {})[t.id]).length };
})();
