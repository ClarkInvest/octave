/* Espace parent : vrais cadeaux à gagner avec les pièces, demandes à valider, tableau de bord de chaque joueur.
   Le temps au clavier est mesuré ici : chaque note jouée prolonge la séance en cours (pauses de plus de 45 s non comptées). */
(function () {
  'use strict';
  const A = window.App, E = window.Engine, M = window.Mascots, MU = window.Music;
  const key = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ---------- temps au clavier ---------- */
  let lastAt = 0, lastProf = null, dirty = 0;
  E.on((ev) => {
    if (ev.type !== 'on') return;
    const p = A.prof(); if (!p) return;
    const now = Date.now();
    if (lastProf === p.id && lastAt && now - lastAt < 45000) {
      p.log = p.log || {}; const k = key(); p.log[k] = (p.log[k] || 0) + (now - lastAt) / 1000;
      if (++dirty >= 12) { dirty = 0; trim(p); A.save(); }
    }
    lastAt = now; lastProf = p.id;
  });
  window.addEventListener('hashchange', () => { if (dirty) { dirty = 0; A.save(); } });
  function trim(p) { const ks = Object.keys(p.log || {}).sort(); while (ks.length > 70) delete p.log[ks.shift()]; }
  const minutes = (p, d) => Math.round(((p.log || {})[key(d)] || 0) / 60);
  function week(p) { const out = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); out.push({ d, min: minutes(p, d) }); } return out; }

  /* ---------- cadeaux ---------- */
  const DB = () => A.DB;
  const rewards = () => (DB().rewards = DB().rewards || []);
  const claims = () => (DB().claims = DB().claims || []);
  const forMe = (r, p) => r.active !== false && (!r.for || r.for === p.id);
  const pending = () => claims().filter((c) => c.status === 'pending');
  const prof = (id) => DB().profiles.find((x) => x.id === id);

  /* bloc « Cadeaux de la famille » de la boutique */
  function shopBlock(p) {
    const list = rewards().filter((r) => forMe(r, p));
    const mine = claims().filter((c) => c.p === p.id).sort((a, b) => b.at - a.at).slice(0, 4);
    if (!list.length && !mine.length) return '';
    const kid = A.isKid();
    return '<section class="gift-shop"><div class="between"><div><div class="h2">' + (kid ? 'Les vrais cadeaux' : 'Récompenses de la famille') + '</div><div class="help">' + (kid ? 'Gagne des pièces en jouant, puis demande un cadeau. Papa ou maman valide !' : 'Récompenses réelles proposées par un parent.') + '</div></div></div>' +
      '<div class="gift-grid">' + list.map((r) => {
        const wait = claims().some((c) => c.r === r.id && c.p === p.id && c.status === 'pending'), afford = (p.coins || 0) >= r.price;
        return '<div class="gift"><div class="gift-ico" aria-hidden="true">' + giftIcon(r.icon) + '</div><div class="label">' + A.esc(r.title) + '</div>' +
          (wait ? '<div class="chip small gift-wait">' + (kid ? 'Demande envoyée' : 'En attente') + '</div>'
            : '<button class="btn small' + (afford ? '' : ' ghost') + '" data-claim="' + r.id + '"><span class="coin"></span> ' + r.price + '</button>') + '</div>';
      }).join('') + '</div>' +
      (mine.length ? '<div class="gift-hist">' + mine.map((c) => '<span class="chip small ' + c.status + '">' + A.esc(c.title) + ' · ' + (c.status === 'pending' ? 'en attente' : c.status === 'done' ? (kid ? 'reçu !' : 'remis') : 'refusé, pièces rendues') + '</span>').join('') + '</div>' : '') +
      '</section>';
  }
  function bindShop(p) {
    document.querySelectorAll('[data-claim]').forEach((b) => b.onclick = () => {
      const r = rewards().find((x) => x.id === b.dataset.claim); if (!r) return;
      const kid = A.isKid();
      if ((p.coins || 0) < r.price) { A.toast((kid ? 'Il te manque ' : 'Il manque ') + (r.price - (p.coins || 0)) + ' pièces'); return; }
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = kid ? 'Sûr ?' : 'Confirmer ?'; setTimeout(() => { if (document.body.contains(b)) A.route(); }, 3000); return; }
      p.coins -= r.price;
      claims().push({ id: uid(), r: r.id, title: r.title, price: r.price, p: p.id, at: Date.now(), status: 'pending' });
      A.save(); if (window.Trophies) window.Trophies.celebrate('confetti', 1400);
      A.toast(kid ? 'Demande envoyée ! Un parent va la valider.' : 'Demande envoyée');
      A.route();
    });
  }
  /* la boutique affiche aussi les cadeaux réels */
  const shop = A.screens.boutique;
  if (shop) A.screens.boutique = function (param) {
    shop.apply(this, arguments);
    const p = A.prof(), html = shopBlock(p); if (!html) return;
    const tabs = document.querySelector('.shop-tabs');
    if (tabs) { tabs.insertAdjacentHTML('beforebegin', html); bindShop(p); }
  };

  const ICONS = {
    gift: '<path d="M4 11h16v9H4z"/><path d="M3 7h18v4H3zM12 7v13"/><path d="M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>',
    screen: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
    sweet: '<circle cx="12" cy="12" r="5"/><path d="M7 12l-4-3v6zM17 12l4-3v6z"/>',
    park: '<path d="M12 3l5 8h-3l4 6H6l4-6H7z"/><path d="M12 17v4"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M8 7h7"/>'
  };
  const ICO_NAME = { gift: 'Cadeau', screen: 'Écran', sweet: 'Friandise', park: 'Sortie', star: 'Étoile', book: 'Livre' };
  const giftIcon = (k) => '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[k] || ICONS.gift) + '</svg>';
  const IDEAS = [['Choisir le dessert', 120, 'sweet'], ['30 min d\'écran en plus', 200, 'screen'], ['Une sortie au parc', 300, 'park'], ['Une histoire de plus le soir', 80, 'book'], ['Un petit jouet', 600, 'gift'], ['Choisir le film du week-end', 250, 'star']];

  /* ---------- carte de l'accueil ---------- */
  function homeCard() {
    const p = A.prof(); if (!p) return '';
    if (A.isKid()) {
      const done = claims().filter((c) => c.p === p.id && c.status === 'done' && Date.now() - (c.doneAt || 0) < 3 * 864e5);
      const list = rewards().filter((r) => forMe(r, p)).sort((a, b) => a.price - b.price);
      const next = list.find((r) => r.price > (p.coins || 0)) || list[list.length - 1];
      if (!next && !done.length) return '';
      return '<a class="card gift-home" href="#boutique"><div class="gift-ico">' + giftIcon(next ? next.icon : 'gift') + '</div><div>' +
        (done.length ? '<div class="label">Ton cadeau « ' + A.esc(done[0].title) + ' » est validé !</div>' : '<div class="label">Prochain cadeau : ' + A.esc(next.title) + '</div>') +
        (next ? '<div class="progress"><i style="width:' + Math.min(100, Math.round((p.coins || 0) / next.price * 100)) + '%"></i></div><div class="help">' + Math.min(p.coins || 0, next.price) + ' / ' + next.price + ' pièces</div>' : '') + '</div></a>';
    }
    const n = pending().length;
    const kids = DB().profiles.filter((x) => x.mode === 'enfant');
    return '<a class="card gift-home parent-home" href="#parent"><div class="gift-ico">' + giftIcon('star') + (n ? '<b class="gift-badge">' + n + '</b>' : '') + '</div><div><div class="label">Espace parent</div><div class="help">' +
      (n ? n + ' demande' + (n > 1 ? 's' : '') + ' de cadeau à valider' : kids.length ? kids.map((k) => A.esc(k.name) + ' : ' + week(k).reduce((s, x) => s + x.min, 0) + ' min cette semaine').join(' · ') : 'Récompenses et suivi des progrès') + '</div></div></a>';
  }

  /* ---------- écran ---------- */
  let gateOk = 0;
  function Parent(param) {
    const p = A.prof(), D = DB();
    if (A.isKid() && Date.now() - gateOk > 10 * 60000) { gate(); return; }
    D.goals = D.goals || {};
    const people = D.profiles;
    const sel = prof(param) || people.find((x) => x.mode === 'enfant') || p;
    const wk = week(sel), total = wk.reduce((s, x) => s + x.min, 0), goal = D.goals[sel.id] || (sel.mode === 'enfant' ? 60 : 90);
    const maxMin = Math.max(goal / 7 * 1.5, ...wk.map((x) => x.min), 10);
    const PA = window.Path, cur = PA.current(sel), allMain = PA.STEPS.filter((s) => !s.bonus), doneN = allMain.filter((s) => PA.isDone(sel, s)).length;
    const songs = Object.keys(sel.songs || {}).map((id) => ({ s: MU.song(id), r: sel.songs[id] })).filter((x) => x.s);
    const good = songs.filter((x) => x.r.stars >= 2).length;
    const recent = songs.slice().sort((a, b) => (b.r.at || 0) - (a.r.at || 0)).slice(0, 5);
    const T = window.Trophies, streak = T ? T.streak(sel) : 0, tro = T ? T.count(sel) : 0;
    const rv = (sel.review || []).length, st = sel.stats || {};
    const ring = (v, t) => { const r = 30, c = 2 * Math.PI * r, k = Math.min(1, t ? v / t : 0); return '<svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="38" cy="38" r="' + r + '" fill="none" stroke="var(--accent)" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (c * k).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 38 38)"/></svg>'; };
    const DAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    const pend = pending();
    A.shell('reglages', A.header() +
      '<div class="row"><a href="#reglages" class="icon-btn" aria-label="Retour">' + A.ICON.back + '</a><div style="min-width:0"><div class="eyebrow">Pour les parents</div><h1 class="h1" style="margin:0">Espace parent</h1></div></div>' +
      (pend.length ? '<section class="card pa-claims"><div class="h2">Demandes de cadeaux</div>' + pend.map((c) => { const k = prof(c.p); return '<div class="pa-claim"><div class="mascot-mini" style="color:var(--text)">' + (k ? M.svg(k.mascot, 'happy', k.wear || null) : '') + '</div><div class="pa-ct"><div class="label">' + A.esc(k ? k.name : '?') + ' demande : ' + A.esc(c.title) + '</div><div class="help">' + c.price + ' pièces · le ' + new Date(c.at).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + '</div></div><div class="row"><button class="btn small" data-ok="' + c.id + '">C\'est donné</button><button class="btn small ghost" data-no="' + c.id + '">Refuser</button></div></div>'; }).join('') + '</section>' : '') +
      '<div class="pa-people" role="tablist">' + people.map((x) => '<a role="tab" class="pa-person' + (x === sel ? ' on' : '') + '" aria-selected="' + (x === sel) + '" href="#parent-' + x.id + '"><span style="color:var(--text)">' + M.svg(x.mascot, 'happy', x.wear || null) + '</span>' + A.esc(x.name) + '</a>').join('') + '</div>' +
      '<div class="cols"><div class="stack">' +
        '<section class="card pa-week"><div class="between"><div><div class="h2">Cette semaine</div><div class="help">Temps au clavier, notes jouées</div></div><div class="pa-ring">' + ring(total, goal) + '<div><b>' + total + '</b><span class="help"> / ' + goal + ' min</span></div></div></div>' +
          '<div class="pa-bars">' + wk.map((x, i) => '<div class="pa-bar' + (i === 6 ? ' today' : '') + '"><span class="pa-v">' + (x.min || '') + '</span><i style="height:' + Math.max(2, Math.round(x.min / maxMin * 100)) + '%"></i><span class="help">' + DAYS[x.d.getDay()] + '</span></div>').join('') + '</div>' +
          '<div class="row pa-goal"><span class="help">Objectif par semaine :</span>' + [30, 60, 90, 120, 180].map((g) => '<button class="chip small" data-goal="' + g + '" aria-pressed="' + (g === goal) + '">' + g + ' min</button>').join('') + '</div></section>' +
        '<section class="card pa-kpis">' +
          kpi(doneN + ' / ' + allMain.length, 'étapes du parcours', cur ? 'Monde ' + cur.world.n + ' · ' + A.esc(cur.world.title) : 'Parcours terminé') +
          kpi(good, 'morceaux bien joués', songs.length + ' joués au total') +
          kpi(streak, 'jours d\'affilée', 'record : ' + (st.bestStreak || streak)) +
          kpi(st.daily || 0, 'séances du jour', 'complètes') +
          kpi(tro, 'trophées', (sel.coins || 0) + ' pièces en poche') +
          kpi(rv, 'passages en révision', (st.mastered || 0) + ' maîtrisés') +
        '</section>' +
        (window.Tiers ? '<section class="card tier-curve"><div class="between"><div class="h2">Progression de ' + A.esc(sel.name) + '</div><span class="chip">' + window.Tiers.level(sel).name + ' · ' + window.Tiers.pct(sel, window.Tiers.level(sel).n) + ' %</span></div>' + window.Tiers.curve(sel) + '</section>' : '') +
        (window.Coach ? window.Coach.weekCard(sel, true).replace('class="card coach-week"', 'class="card coach-week pa-week2"') : '') +
        (recent.length ? '<section class="card"><div class="h2">Derniers morceaux</div><div class="pa-recent">' + recent.map((x) => '<div class="between"><span class="label">' + A.esc(x.s.title) + '</span><span class="help">' + '★★★'.slice(0, x.r.stars) + '☆☆☆'.slice(0, 3 - x.r.stars) + ' · ' + x.r.acc + ' %' + (x.r.at ? ' · ' + new Date(x.r.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '') + '</span></div>').join('') + '</div></section>' : '') +
      '</div><div class="stack">' +
        '<section class="card pa-gifts"><div class="h2">Cadeaux à gagner</div><div class="help">De vraies récompenses, achetées avec les pièces gagnées en jouant. L\'enfant les demande dans la boutique, vous validez ici.</div>' +
          (rewards().length ? '<div class="pa-glist">' + rewards().map((r) => '<div class="pa-g' + (r.active === false ? ' off' : '') + '"><span class="gift-ico">' + giftIcon(r.icon) + '</span><div class="pa-ct"><div class="label">' + A.esc(r.title) + '</div><div class="help">' + r.price + ' pièces · ' + (r.for ? 'pour ' + A.esc((prof(r.for) || {}).name || '?') : 'pour tous') + (r.active === false ? ' · en pause' : '') + '</div></div><button class="icon-btn" data-pause="' + r.id + '" aria-label="' + (r.active === false ? 'Réactiver' : 'Mettre en pause') + '" title="' + (r.active === false ? 'Réactiver' : 'Mettre en pause') + '">' + (r.active === false ? '▶' : 'Ⅱ') + '</button><button class="icon-btn" data-del="' + r.id + '" aria-label="Supprimer" title="Supprimer">✕</button></div>').join('') + '</div>' : '<div class="soon">Aucun cadeau pour l\'instant. Ajoutez-en un ci-dessous, ou partez d\'une idée.</div>') +
          '<div class="pa-ideas">' + IDEAS.map((x, i) => '<button class="chip small" data-idea="' + i + '">' + A.esc(x[0]) + '</button>').join('') + '</div>' +
          '<form class="pa-form" id="pform"><label class="field"><span class="help">Cadeau</span><input id="ptitle" maxlength="60" placeholder="Ex. : choisir le dessert" required></label>' +
            '<div class="row"><label class="field"><span class="help">Prix en pièces</span><input id="pprice" type="number" min="10" max="5000" step="10" value="150" required></label>' +
            '<label class="field"><span class="help">Pour</span><select id="pfor"><option value="">Tout le monde</option>' + people.map((x) => '<option value="' + x.id + '"' + (x === sel && x.mode === 'enfant' ? ' selected' : '') + '>' + A.esc(x.name) + '</option>').join('') + '</select></label></div>' +
            '<div class="pa-icons" role="group" aria-label="Icône">' + Object.keys(ICONS).map((k, i) => '<button type="button" class="icon-btn" data-ico="' + k + '" aria-label="' + ICO_NAME[k] + '" title="' + ICO_NAME[k] + '" aria-pressed="' + (i === 0) + '">' + giftIcon(k) + '</button>').join('') + '</div>' +
            '<button class="btn" type="submit">Ajouter ce cadeau</button></form>' +
          '<div class="help pa-earn">Pour situer les prix : un morceau à 3 étoiles rapporte environ 30 pièces, une séance du jour complète 25, un trophée de 20 à 100.</div></section>' +
        (claims().some((c) => c.status !== 'pending') ? '<section class="card"><div class="h2">Historique</div><div class="pa-recent">' + claims().filter((c) => c.status !== 'pending').slice(-8).reverse().map((c) => '<div class="between"><span class="label">' + A.esc((prof(c.p) || {}).name || '?') + ' · ' + A.esc(c.title) + '</span><span class="help">' + (c.status === 'done' ? 'remis' : 'refusé') + ' · ' + new Date(c.doneAt || c.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + '</span></div>').join('') + '</div></section>' : '') +
      '</div></div>');
    let icon = 'gift';
    document.querySelectorAll('[data-ico]').forEach((b) => b.onclick = () => { icon = b.dataset.ico; document.querySelectorAll('[data-ico]').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
    document.querySelectorAll('[data-idea]').forEach((b) => b.onclick = () => { const x = IDEAS[+b.dataset.idea]; document.getElementById('ptitle').value = x[0]; document.getElementById('pprice').value = x[1]; icon = x[2]; document.querySelectorAll('[data-ico]').forEach((y) => y.setAttribute('aria-pressed', y.dataset.ico === icon)); });
    document.getElementById('pform').onsubmit = (e) => {
      e.preventDefault();
      const title = document.getElementById('ptitle').value.trim(), price = Math.max(10, Math.min(5000, Math.round(+document.getElementById('pprice').value || 0)));
      if (!title) return;
      rewards().push({ id: uid(), title, price, for: document.getElementById('pfor').value || null, icon, active: true, at: Date.now() });
      A.save(); A.toast('Cadeau ajouté'); A.route();
    };
    document.querySelectorAll('[data-goal]').forEach((b) => b.onclick = () => { D.goals[sel.id] = +b.dataset.goal; A.save(); A.route(); });
    document.querySelectorAll('[data-pause]').forEach((b) => b.onclick = () => { const r = rewards().find((x) => x.id === b.dataset.pause); r.active = r.active === false; A.save(); A.route(); });
    document.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '?'; b.title = 'Toucher encore pour supprimer'; setTimeout(() => { if (document.body.contains(b)) { delete b.dataset.sure; b.textContent = '✕'; } }, 2500); return; }
      D.rewards = rewards().filter((x) => x.id !== b.dataset.del); A.save(); A.route();
    });
    document.querySelectorAll('[data-ok]').forEach((b) => b.onclick = () => { const c = claims().find((x) => x.id === b.dataset.ok); c.status = 'done'; c.doneAt = Date.now(); A.save(); A.toast('Cadeau validé'); A.route(); });
    document.querySelectorAll('[data-no]').forEach((b) => b.onclick = () => { const c = claims().find((x) => x.id === b.dataset.no); const k = prof(c.p); if (k) k.coins = (k.coins || 0) + c.price; c.status = 'refused'; c.doneAt = Date.now(); A.save(); A.toast('Demande refusée, pièces rendues'); A.route(); });
  }
  const kpi = (v, l, h) => '<div class="pa-kpi"><b>' + v + '</b><span class="label">' + l + '</span><span class="help">' + h + '</span></div>';

  /* petite barrière pour les enfants : une multiplication à deux chiffres */
  function gate() {
    const a = 6 + Math.floor(Math.random() * 4), b = 12 + Math.floor(Math.random() * 7);
    A.shell('reglages', A.header() +
      '<div class="row"><a href="#accueil" class="icon-btn" aria-label="Retour">' + A.ICON.back + '</a><h1 class="h1" style="margin:0">Espace parent</h1></div>' +
      '<form class="card pa-gate" id="pgate"><div class="label">Réservé aux parents</div><div class="help">Pour entrer, combien font ' + a + ' × ' + b + ' ?</div>' +
      '<input id="pans" inputmode="numeric" autocomplete="off" aria-label="Réponse" style="max-width:160px"><button class="btn" type="submit">Entrer</button></form>');
    document.getElementById('pgate').onsubmit = (e) => { e.preventDefault(); if (+document.getElementById('pans').value === a * b) { gateOk = Date.now(); A.route(); } else { A.toast('Ce n\'est pas ça'); A.go('accueil'); } };
  }

  A.screens.parent = Parent;
  window.Parent = { homeCard, week, minutes, shopBlock };
})();
