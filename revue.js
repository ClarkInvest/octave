/* Révisions espacées des passages ratés, et lecture à vue du jour.
   Un passage difficile (deux mesures) revient après 1, 3, 7 puis 14 jours tant qu'il est réussi ;
   raté, il revient le lendemain. La lecture du jour est une petite mélodie inédite, faite avec les notes connues. */
(function () {
  'use strict';
  const A = window.App, MU = window.Music;
  const DAY = 86400000, GAPS = [1, 3, 7, 14];
  const dayStart = (t) => { const d = new Date(t || Date.now()); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const stamp = () => { const d = new Date(); return '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); };

  /* ---------- passages à revoir ---------- */
  const list = (p) => (p.review = p.review || []);
  const find = (p, s, from, to) => list(p).find((x) => x.s === s && x.from === from && x.to === to);
  function add(p, s, from, to) {
    if (!MU.song(s)) return null;
    let it = find(p, s, from, to) || list(p).find((x) => x.s === s && x.from <= to && x.to >= from);
    if (it) { it.box = 1; it.due = dayStart() + DAY; it.from = from; it.to = to; }
    else { it = { s, from, to, box: 1, due: dayStart() + DAY, n: 0, at: Date.now() }; list(p).push(it); }
    if (list(p).length > 30) p.review = list(p).sort((a, b) => a.due - b.due).slice(0, 30);
    return it;
  }
  const due = (p) => list(p || A.prof() || {}).filter((x) => x.due <= Date.now() && MU.song(x.s)).sort((a, b) => a.box - b.box || a.due - b.due);
  const href = (it) => '#jeu-' + it.s + '-passage-' + it.from + '-' + it.to;
  const speedFor = (it) => [0.7, 0.75, 0.85, 0.95][Math.min(3, (it ? it.box : 1) - 1)];
  /* fin d'une révision : réussie (85 % ou plus sur un tour), le passage monte d'une boîte */
  function result(p, s, from, to, acc) {
    const it = find(p, s, from, to); if (!it) return null;
    it.n = (it.n || 0) + 1; it.last = Date.now();
    const ok = acc >= 85;
    /* rejoué avant la date prévue : réussi, on ne change rien ; raté, il revient demain */
    if (ok && it.due > Date.now()) { A.save(); return { ok, days: Math.max(1, Math.round((it.due - dayStart()) / DAY)), box: it.box, early: true }; }
    if (ok) {
      if (it.box >= GAPS.length) { p.review = list(p).filter((x) => x !== it); p.stats = p.stats || {}; p.stats.mastered = (p.stats.mastered || 0) + 1; A.save(); return { ok, mastered: true }; }
      it.box++;
    } else it.box = 1;
    it.due = dayStart() + GAPS[it.box - 1] * DAY;
    A.save();
    return { ok, days: GAPS[it.box - 1], box: it.box };
  }
  const whenTxt = (days) => (days === 1 ? 'demain' : 'dans ' + days + ' jours');

  /* bloc « À revoir » de l'écran Morceaux */
  function block() {
    const p = A.prof(); if (!p) return '';
    const d = due(p), all = list(p);
    if (!all.length) return '';
    const kid = A.isKid();
    const next = !d.length ? all.slice().sort((a, b) => a.due - b.due)[0] : null;
    return '<div class="card rv-card"><div class="rv-head"><div><div class="label">' + (kid ? 'Tes passages à revoir' : 'Passages à revoir') + '</div><div class="help">' +
      (d.length ? (kid ? 'Quelques mesures difficiles reviennent pour devenir faciles.' : 'Les mesures qui vous ont posé problème reviennent à intervalles croissants.')
        : 'Rien pour aujourd\'hui. Prochaine révision ' + whenTxt(Math.max(1, Math.round((next.due - dayStart()) / DAY))) + '.') + '</div></div>' +
      '<div class="rv-boxes" aria-label="' + all.length + ' passages suivis">' + [1, 2, 3, 4].map((b) => '<span title="Boîte ' + b + '"><b>' + all.filter((x) => x.box === b).length + '</b></span>').join('') + '</div></div>' +
      (d.length ? '<div class="rv-list">' + d.slice(0, 4).map((it) => { const s = MU.song(it.s); return '<a class="rv-item" href="' + href(it) + '"><span class="label">' + A.esc(s.title) + '</span><span class="help">Mesures ' + it.from + ' à ' + it.to + ' · ' + (it.box === 1 ? 'à reprendre' : 'révision ' + it.box) + '</span>' + A.ICON.play + '</a>'; }).join('') + '</div>' : '') +
      '</div>';
  }

  /* ---------- lecture à vue du jour ---------- */
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const tok = (m) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
  const cache = {};

  /* identifiant du jour pour ce joueur : lv + date + n° de joueur (pas de tiret : il sert de séparateur dans les liens) */
  function todayId(p) { p = p || A.prof(); return 'lv' + stamp() + 'x' + (hash(p ? p.id : 'x') % 9973); }

  /* niveau du joueur : notes connues, croches ou non, main gauche ou non */
  function level(p) {
    const PA = window.Path, cur = PA && PA.current(p), wn = cur ? cur.world.n : 9;
    const learned = PA ? PA.learned(p) : [60, 62, 64];
    const white = (m) => [0, 2, 4, 5, 7, 9, 11].includes(m % 12);
    const rh = learned.filter((m) => m >= 60 && m <= 74 && white(m)), lh = learned.filter((m) => m >= 43 && m < 60 && white(m));
    return { rh: rh.length >= 3 ? rh : [60, 62, 64], lh, eighths: wn >= 5, whole: wn >= 2, wn };
  }

  function make(id) {
    if (cache[id]) return cache[id];
    const p = A.prof(), L = level(p || {}), r = rng(hash(id));
    const leftDay = L.lh.length >= 4 && hash(id + 'h') % 3 === 0;
    const pool = leftDay ? L.lh : L.rh;
    const RHY = [[1, 1, 1, 1], [1, 1, 2], [2, 1, 1], [2, 2], [1, 1, 1, 1], [1, 2, 1]];
    if (L.whole) RHY.push([3, 1], [1, 3]);
    if (L.eighths) RHY.push([0.5, 0.5, 1, 1, 1], [1, 1, 0.5, 0.5, 1], [1, 0.5, 0.5, 2]);
    const ENDS = L.whole ? [[4], [2, 2], [1, 1, 2]] : [[2, 2], [1, 1, 2]];
    const bars = 4, home = pool.includes(leftDay ? 48 : 60) ? pool.indexOf(leftDay ? 48 : 60) : 0;
    let i = home; const toks = [];
    for (let b = 0; b < bars; b++) {
      const rhy = b === bars - 1 ? ENDS[Math.floor(r() * ENDS.length)] : RHY[Math.floor(r() * RHY.length)];
      rhy.forEach((d, k) => {
        if (b === bars - 1 && k === rhy.length - 1) i = home; /* on finit sur la note de départ */
        else if (b || k) {
          const x = r(), step = x < 0.62 ? 1 : x < 0.88 ? 2 : x < 0.95 ? 0 : 3;
          let dir = r() < 0.5 ? -1 : 1;
          if (i + dir * step < 0 || i + dir * step >= pool.length) dir = -dir;
          i = Math.max(0, Math.min(pool.length - 1, i + dir * step));
        }
        toks.push(tok(pool[i]) + (d === 1 ? '' : ':' + d));
      });
    }
    const kid = A.isKid();
    const s = { id, title: kid ? 'La lecture du jour' : 'Lecture à vue du jour', by: 'Lecture à vue', level: 1, tempo: L.eighths ? 72 : 66, kind: 'lecture', gen: true, lecture: true,
      desc: kid ? 'Une mélodie toute nouvelle : lis les notes sur la portée, sans l\'écouter avant.' : 'Une mélodie inédite à déchiffrer, sans écoute préalable ni notes qui tombent.',
      rh: toks.join(' '), hand: leftDay ? 'gauche' : 'droite' };
    MU.build(s); /* main gauche : build() marque les notes « g » */
    cache[id] = s;
    return s;
  }
  /* Music.song connaît aussi les mélodies du jour */
  const orig = MU.song;
  MU.song = (id) => (/^lv\d{8}x\d+$/.test(String(id || '')) ? make(id) : orig(id));
  const lectureHref = (p) => '#jeu-' + todayId(p) + '-lecture';

  window.Review = { add, due, list, result, href, speedFor, whenTxt, block };
  window.Lecture = { todayId, href: lectureHref, make, level };
})();
