/* Carte illustrée de la tournée (mode enfant) : une route de nuit qui relie le garage au stade.
   Chaque monde finit par sa salle de concert ; les étapes sont des arrêts sur la route ; la mascotte montre où l'on en est. */
(function () {
  'use strict';
  const A = window.App, M = window.Mascots;

  /* les salles, dessinées autour de (0,0) = pied du bâtiment */
  const VENUE = {
    m1: (c) => /* le garage */ '<path d="M-46 0V-46L0-74 46-46V0Z" fill="#3A3F6B"/><path d="M-52-44 0-78 52-44" fill="none" stroke="#5E64A8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="-32" y="-38" width="64" height="38" rx="3" fill="#252A4D"/>' + [0, 1, 2, 3].map((i) => '<rect x="-30" y="' + (-36 + i * 9) + '" width="60" height="6" rx="2" fill="' + (c ? '#FFC23D' : '#4B5190') + '" opacity="' + (c ? 0.35 + i * 0.15 : 1) + '"/>').join('') +
      '<circle cx="-14" cy="-56" r="5" fill="' + (c ? '#FFE08A' : '#565C9C') + '"/>',
    m2: (c) => /* la salle des fêtes, guirlandes */ '<rect x="-58" y="-60" width="116" height="60" rx="4" fill="#4B3570"/><path d="M-64-60h128l-14-20H-50Z" fill="#6B4C9A"/>' +
      '<rect x="-16" y="-34" width="32" height="34" rx="16" fill="#2A1D42"/>' + [-40, 24].map((x) => '<rect x="' + x + '" y="-46" width="16" height="16" rx="3" fill="' + (c ? '#FFD86B' : '#3A2858') + '"/>').join('') +
      '<path d="M-64-80Q-32-62 0-80T64-80" fill="none" stroke="#C9B6FF" stroke-width="1.5"/>' + [-50, -34, -18, 2, 18, 34, 50].map((x, i) => '<path d="M' + (x - 5) + ' ' + (-74 + (i % 2) * 2) + 'h10l-5 9z" fill="' + ['#FF6B8B', '#FFC23D', '#3DF5D2', '#8FA7FF'][i % 4] + '"/>').join(''),
    m3: (c) => /* le club, enseigne au néon */ '<rect x="-50" y="-70" width="100" height="70" rx="5" fill="#1F3A4D"/><rect x="-44" y="-96" width="88" height="24" rx="12" fill="#10222E" stroke="' + (c ? '#3DF5D2' : '#2C5568') + '" stroke-width="3"/>' +
      '<text x="0" y="-79" text-anchor="middle" font-size="13" font-weight="800" fill="' + (c ? '#3DF5D2' : '#3F7387') + '" font-family="system-ui,sans-serif" letter-spacing="2">CLUB</text>' +
      '<rect x="-14" y="-38" width="28" height="38" rx="3" fill="#0D1C26"/><path d="M26-56v-14l12-3v14" fill="none" stroke="' + (c ? '#FF6BD6' : '#5A3B5E') + '" stroke-width="3" stroke-linecap="round"/><circle cx="23" cy="-55" r="4" fill="' + (c ? '#FF6BD6' : '#5A3B5E') + '"/><circle cx="35" cy="-58" r="4" fill="' + (c ? '#FF6BD6' : '#5A3B5E') + '"/>',
    m4: (c) => /* la grande salle, colonnes et coupole */ '<path d="M-40-84a40 26 0 0 1 80 0Z" fill="#7A5A3A"/><rect x="-62" y="-84" width="124" height="12" fill="#A9845A"/><rect x="-66" y="-10" width="132" height="10" fill="#A9845A"/>' +
      [-50, -25, 0, 25, 50].map((x) => '<rect x="' + (x - 6) + '" y="-72" width="12" height="62" fill="#D8C29C"/>').join('') +
      '<path d="M-14-10v-30a14 14 0 0 1 28 0v30" fill="' + (c ? '#FFC23D' : '#3B2A1A') + '" opacity="' + (c ? 0.85 : 1) + '"/><path d="M0-112v-12" stroke="#D8C29C" stroke-width="3"/><path d="M0-124l14 5-14 5" fill="#FF6B8B"/>',
    m5: (c) => /* le stade, projecteurs */ '<ellipse cx="0" cy="-26" rx="74" ry="26" fill="#2B5A44"/><ellipse cx="0" cy="-30" rx="74" ry="26" fill="none" stroke="#6CC79A" stroke-width="5"/><path d="M-74-30v12a74 26 0 0 0 148 0v-12" fill="#1E4434"/>' +
      '<ellipse cx="0" cy="-32" rx="46" ry="13" fill="#3FA06F"/>' + [-66, 66].map((x) => '<path d="M' + x + '-30V-98" stroke="#8FA0B8" stroke-width="4"/><rect x="' + (x - 12) + '" y="-110" width="24" height="12" rx="3" fill="' + (c ? '#FFF4C2' : '#56627A') + '"/>' + (c ? '<path d="M' + (x - 12) + '-98L' + (x > 0 ? x - 70 : x + 10) + ' -40H' + (x > 0 ? x - 10 : x + 70) + 'L' + (x + 12) + '-98Z" fill="#FFF4C2" opacity=".18"/>' : '')).join('')
  };

  function html(p) {
    const PA = window.Path, W5 = PA.WORLDS.filter((w) => !w.soon && VENUE[w.id]);
    if (!W5.length) return '';
    const tall = window.innerWidth < 640;
    const W = tall ? 400 : 1000, H = tall ? 890 : 540;
    const P = tall ? [[80, 850], [290, 730], [110, 575], [290, 420], [110, 270], [270, 125]] : [[80, 480], [230, 330], [420, 460], [610, 300], [790, 450], [905, 280]];
    const cur = PA.current(p);
    const bez = (a, b, t) => {
      const c1 = tall ? [a[0], a[1] + (b[1] - a[1]) * 0.55] : [a[0] + (b[0] - a[0]) * 0.55, a[1]], c2 = tall ? [b[0], a[1] + (b[1] - a[1]) * 0.45] : [a[0] + (b[0] - a[0]) * 0.45, b[1]];
      const u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1]];
    };
    const seg = (a, b) => { const c1 = tall ? [a[0], a[1] + (b[1] - a[1]) * 0.55] : [a[0] + (b[0] - a[0]) * 0.55, a[1]], c2 = tall ? [b[0], a[1] + (b[1] - a[1]) * 0.45] : [a[0] + (b[0] - a[0]) * 0.45, b[1]]; return 'C' + c1.join(' ') + ' ' + c2.join(' ') + ' ' + b.join(' '); };
    let road = 'M' + P[0].join(' '); for (let i = 1; i < P.length; i++) road += seg(P[i - 1], P[i]);
    /* arrêts : étapes principales du monde, la dernière (le concert) est la salle */
    let stops = '', here = null, venues = '', labels = '';
    W5.forEach((w, wi) => {
      const ms = PA.mainSteps(w), a = P[wi], b = P[wi + 1], n = ms.length;
      const all = ms.every((s) => PA.isDone(p, s)), isCur = cur && cur.world === w, open = all || isCur;
      ms.forEach((s, i) => {
        const pt = i === n - 1 ? b : bez(a, b, (i + 1) / n * 0.8), ok = PA.isDone(p, s), now = s === cur;
        if (now) here = { pt, s };
        if (i < n - 1) stops += '<a href="' + (ok || now ? PA.href(s) : '#parcours') + '" aria-label="' + A.esc(PA.stepTitle(s)) + '"><circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="' + (now ? 10 : 5.5) + '" class="tm-stop' + (ok ? ' ok' : now ? ' now' : '') + '"/></a>';
      });
      venues += '<a href="' + (open ? PA.href(ms[n - 1]) : '#parcours') + '" class="tm-venue' + (all ? ' done' : open ? ' open' : ' locked') + '" aria-label="' + A.esc(w.kid) + '"><g transform="translate(' + b[0] + ' ' + (b[1] - 14) + ') scale(' + (tall ? 0.78 : 1) + ')">' +
        '<ellipse cx="0" cy="4" rx="70" ry="12" fill="#000" opacity=".25"/>' + VENUE[w.id](open) + '</g></a>';
      labels += '<g class="tm-label" transform="translate(' + b[0] + ' ' + (b[1] - 14 - 140 * (tall ? 0.78 : 1)) + ')"><rect x="-' + (w.kid.length * 4.6 + 22) + '" y="-14" width="' + (w.kid.length * 9.2 + 44) + '" height="26" rx="13" class="tm-pill' + (all ? ' ok' : isCur ? ' now' : '') + '"/><text y="4" text-anchor="middle">' + (all ? '✓ ' : '') + A.esc(w.kid) + '</text></g>';
    });
    /* le chemin parcouru, recalculé proprement : mondes finis en courbe, monde en cours jusqu'à l'arrêt actuel */
    let dpath = 'M' + P[0].join(' ');
    W5.forEach((w, wi) => {
      const ms = PA.mainSteps(w), a = P[wi], b = P[wi + 1], n = ms.length;
      if (ms.every((s) => PA.isDone(p, s))) { dpath += seg(a, b); return; }
      if (cur && cur.world === w) { const k = ms.indexOf(cur); for (let i = 0; i <= k; i++) { const t0 = i / n * 0.8, t = i === n - 1 ? 1 : (i + 1) / n * 0.8, steps = 6; for (let j = 1; j <= steps; j++) { const pt = bez(a, b, t0 + (t - t0) * j / steps); dpath += 'L' + pt[0].toFixed(1) + ' ' + pt[1].toFixed(1); } } }
    });
    if (!cur) here = { pt: P[P.length - 1] };
    const stars = Array.from({ length: tall ? 40 : 60 }, (_, i) => { const x = (i * 97.3) % W, y = (i * 53.7) % (H * 0.55); return '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (i % 5 ? 1.2 : 2) + '" fill="#fff" opacity="' + (0.25 + (i % 4) * 0.15) + '"/>'; }).join('');
    const hills = tall ? '<path d="M0 220Q100 170 200 210T400 190V' + H + 'H0Z" fill="#1A2350" opacity=".7"/><path d="M0 520Q120 470 230 510T400 490V' + H + 'H0Z" fill="#18204A" opacity=".8"/>'
      : '<path d="M0 230Q160 150 320 220T640 200T1000 190V540H0Z" fill="#1A2350" opacity=".75"/><path d="M0 340Q200 280 420 330T820 310T1000 320V540H0Z" fill="#161E46"/>';
    const svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="tm-svg" role="img" aria-label="Carte de la tournée">' +
      '<defs><linearGradient id="tmsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1030"/><stop offset="1" stop-color="#1B2457"/></linearGradient><filter id="tmglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#tmsky)"/>' + stars + '<circle cx="' + (tall ? 60 : 500) + '" cy="' + (tall ? 60 : 70) + '" r="26" fill="#FFF4C2" opacity=".9"/><circle cx="' + (tall ? 71 : 511) + '" cy="' + (tall ? 54 : 64) + '" r="24" fill="#0F1638"/>' + hills +
      '<path d="' + road + '" class="tm-road"/><path d="' + road + '" class="tm-dash"/>' +
      '<path d="' + dpath + '" class="tm-done-glow" filter="url(#tmglow)"/><path d="' + dpath + '" class="tm-done"/>' +
      '<g class="tm-start" transform="translate(' + P[0].join(' ') + ')"><rect x="-26" y="-12" width="52" height="24" rx="12"/><text y="5" text-anchor="middle">Départ</text></g>' +
      stops + venues + labels + '</svg>';
    const mx = here ? here.pt[0] / W * 100 : 0, my = here ? here.pt[1] / H * 100 : 0;
    return '<div class="tour-map' + (tall ? ' tall' : '') + '">' + svg +
      (here ? '<a class="tm-me" href="' + (cur ? PA.href(cur) : '#parcours') + '" style="left:' + mx.toFixed(2) + '%;top:' + my.toFixed(2) + '%" aria-label="' + (cur ? 'Ta prochaine étape : ' + A.esc(PA.stepTitle(cur)) : 'Tournée terminée') + '"><span class="tm-bubble">' + (cur ? A.esc(PA.stepTitle(cur)) : 'Tournée terminée !') + '</span><span class="tm-mascot m-bob" style="color:#fff">' + M.svg(p.mascot, 'happy', p.wear || null) + '</span></a>' : '') +
      '</div>';
  }

  window.TourMap = { html };
})();
