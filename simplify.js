/* Versions plus simples d'un morceau : « Facile » (une note par temps à droite, une basse par mesure à
   gauche) et « Très facile » (deux notes par mesure, main droite seule). Elles s'obtiennent avec les ids
   « morceau~f1 » et « morceau~f2 », gardent leur propre record et ne valident pas le parcours. */
(function () {
  'use strict';
  const MU = window.Music;
  const EPS = 1e-3, cache = {};

  /* échantillonne une main : une note par segment de « seg » temps, en reprenant la note qui commence
     sur le segment, sinon celle qui sonne déjà (on la prolonge), sinon la première du segment */
  function sample(ns, seg, len, top) {
    const out = [];
    for (let pos = 0; pos < len - EPS; pos += seg) {
      const d = Math.min(seg, len - pos);
      const starting = ns.filter((n) => Math.abs(n.t - pos) < EPS);
      if (starting.length) { const m = starting.reduce((a, n) => (top ? Math.max(a, n.m) : Math.min(a, n.m)), top ? -1 : 999); out.push({ m, t: pos, d }); continue; }
      const sounding = ns.filter((n) => n.t < pos - EPS && n.t + n.d > pos + EPS);
      const last = out[out.length - 1];
      if (sounding.length) {
        const m = sounding.reduce((a, n) => (top ? Math.max(a, n.m) : Math.min(a, n.m)), top ? -1 : 999);
        if (last && last.m === m && Math.abs(last.t + last.d - pos) < EPS) last.d += d; else out.push({ m, t: pos, d });
        continue;
      }
      const inside = ns.filter((n) => n.t > pos + EPS && n.t < pos + seg - EPS).sort((a, b) => a.t - b.t || (top ? b.m - a.m : a.m - b.m));
      if (inside.length) out.push({ m: inside[0].m, t: pos, d });
    }
    return out;
  }
  function make(base, lvl) {
    MU.hands(base);
    const bar = base.bar || 4, len = base.length;
    const rh = base.notes.filter((n) => n.h !== 'g'), lh = base.notes.filter((n) => n.h === 'g');
    const s = Object.assign({}, base, { id: base.id + '~f' + lvl, base: base.id, simple: lvl, fing: undefined, _fing: false, gen: false });
    delete s.rh; delete s.lh;
    let notes;
    if (lvl === 1) {
      const r = rh.length ? sample(rh, 1, len, true).map((n) => Object.assign(n, { h: 'd' })) : [];
      const l = lh.length ? sample(lh, bar, len, false).map((n) => Object.assign(n, { h: 'g' })) : [];
      notes = r.concat(l);
    } else {
      const src = rh.length ? rh : lh, h = rh.length ? 'd' : 'g';
      notes = sample(src, bar === 3 ? 3 : 2, len, h === 'd').map((n) => Object.assign(n, { h }));
    }
    s.notes = notes.sort((a, b) => a.t - b.t || a.m - b.m);
    if (lvl === 2 && rh.length) s.hand = undefined;
    s.title = base.title;
    s.level = Math.max(1, (base.level || 1) - lvl);
    s.desc = lvl === 1 ? 'Version facile : une note par temps à droite, une basse par mesure à gauche.' : 'Version très facile : deux notes par mesure, à une main.';
    return s;
  }
  /* versions qui valent la peine : au moins 15 % de notes en moins que la précédente */
  function versions(id) {
    const base = MU.song(String(id).replace(/~f[12]$/, '')); if (!base || base.perso || base.gen || /^lv/.test(base.id)) return [];
    const n0 = base.notes.length, out = [{ id: base.id, lvl: 0, n: n0 }];
    [1, 2].forEach((l) => { const s = MU.song(base.id + '~f' + l); if (s && s.notes.length && s.notes.length <= out[out.length - 1].n * 0.85) out.push({ id: s.id, lvl: l, n: s.notes.length }); });
    return out.length > 1 ? out : [];
  }
  const orig = MU.song;
  MU.song = (id) => {
    const m = /^(.+)~f([12])$/.exec(String(id || ''));
    if (!m) return orig(id);
    if (cache[id]) return cache[id];
    const base = orig(m[1]); if (!base || base.perso) return null;
    return (cache[id] = make(base, +m[2]));
  };
  const baseOf = (id) => String(id || '').replace(/~f[12]$/, '');
  window.Simplify = { versions, baseOf, make, sample };
})();
