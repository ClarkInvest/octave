/* Versions plus simples d'un morceau, reprises de l'ancien simplify.js :
   « Facile » (ID~f1) : une note par temps à droite (la plus haute), une basse par mesure à gauche (la plus basse) ;
   « Très facile » (ID~f2) : une seule main, deux notes par mesure (une en 3/4).
   Le résultat est un morceau au format texte (rh / lh), lu par buildTimeline comme les autres.
   La version Complète (2.17, songs/full.js) passe en tête de versions(), avec lvl -1. */
import { fullOf } from './full.js';

const EPS = 1e-6;
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLATS = { 1: 'Db', 3: 'Eb', 6: 'Gb', 8: 'Ab', 10: 'Bb' };
const num = (x) => String(Math.round(x * 1000) / 1000);

/** nom d'une note au format de music.js (Do du milieu = C4), en bémol si la note d'origine l'était */
function noteName(m, fl) {
  const pc = m % 12;
  return (fl && FLATS[pc] ? FLATS[pc] : NAMES[pc]) + (Math.floor(m / 12) - 1);
}

/* les limites des segments : la levée, puis des segments de « seg » temps, calés sur les mesures */
function bounds(len, seg, pickup) {
  const out = [];
  if (pickup > EPS) out.push([0, Math.min(pickup, len)]);
  for (let t = pickup; t < len - EPS; t += seg) out.push([t, Math.min(t + seg, len)]);
  return out;
}

/* une note par segment : celle qui commence sur le segment, sinon celle qui sonne déjà (prolongée),
   sinon la première qui commence dans le segment */
function sample(ns, segs, top) {
  const pick = (list) => list.reduce((a, n) => (!a || (top ? n.m > a.m : n.m < a.m) ? n : a), null);
  const out = [];
  for (const [t, end] of segs) {
    const d = end - t, last = out[out.length - 1];
    const starting = pick(ns.filter((n) => Math.abs(n.t - t) < EPS));
    if (starting) { out.push({ m: starting.m, fl: starting.fl, t, d }); continue; }
    const sounding = pick(ns.filter((n) => n.t < t - EPS && n.t + n.d > t + EPS));
    if (sounding) {
      if (last && last.m === sounding.m && Math.abs(last.t + last.d - t) < EPS) last.d += d;
      else out.push({ m: sounding.m, fl: sounding.fl, t, d });
      continue;
    }
    const inside = ns.filter((n) => n.t > t + EPS && n.t < end - EPS).sort((a, b) => a.t - b.t || (top ? b.m - a.m : a.m - b.m));
    if (inside.length) out.push({ m: inside[0].m, fl: inside[0].fl, t, d });
  }
  return out;
}

/* notes (une à la fois) → texte, avec des silences pour garder le temps */
function toText(ns) {
  let t = 0;
  const parts = [];
  ns.forEach((n) => {
    if (n.t > t + EPS) parts.push('r:' + num(n.t - t));
    parts.push(noteName(n.m, n.fl) + ':' + num(n.d));
    t = n.t + n.d;
  });
  return parts.join(' ');
}

/** @returns {object} la version simplifiée (lvl 1 = Facile, 2 = Très facile) */
export function simplify(song, lvl) {
  const M = window.Music;
  const rh = song.rh ? M.parse(song.rh, 'd') : { notes: [], length: 0 };
  const lh = song.lh ? M.parse(song.lh, 'g') : { notes: [], length: 0 };
  const len = Math.max(rh.length, lh.length), bar = song.bar || 4, pickup = song.pickup || 0;
  const out = { id: song.id + '~f' + lvl, base: song.id, simple: lvl, title: song.title, by: song.by, tempo: song.tempo,
    bar: song.bar, pickup: song.pickup, level: Math.max(1, (song.level || 1) - lvl), kind: song.kind, season: song.season };
  if (lvl === 1) {
    if (rh.notes.length) out.rh = toText(sample(rh.notes, bounds(len, 1, pickup), true));
    if (lh.notes.length) out.lh = toText(sample(lh.notes, bounds(len, bar, pickup), false));
  } else {
    const right = rh.notes.length > 0, seg = bar === 3 ? 3 : bar / 2;
    const text = toText(sample(right ? rh.notes : lh.notes, bounds(len, seg, pickup), right));
    if (right) out.rh = text; else out.lh = text;
  }
  Object.keys(out).forEach((k) => out[k] === undefined && delete out[k]);
  return out;
}

const count = (song) => (song.rh ? window.Music.parse(song.rh).notes.length : 0) + (song.lh ? window.Music.parse(song.lh).notes.length : 0);

/** Les versions qui valent la peine : la Complète s'il y en a une (lvl -1), l'original,
 *  puis les simplifiées qui ont au plus 85 % des notes de la précédente.
 *  @returns {{lvl:number, song:object}[]} */
export function versions(song) {
  const out = [{ lvl: 0, song, n: count(song) }];
  [1, 2].forEach((lvl) => {
    const s = simplify(song, lvl), n = count(s);
    if (n && n <= out[out.length - 1].n * 0.85) out.push({ lvl, song: s, n });
  });
  const full = song.base ? null : fullOf(song);
  return [...(full ? [{ lvl: -1, song: full }] : []), ...out.map(({ lvl, song: s }) => ({ lvl, song: s }))];
}

export const versionLabel = (lvl, kid = false) => (lvl === -1 ? 'Complète' : lvl === 2 ? 'Très facile' : lvl === 1 ? 'Facile' : kid ? 'Normal' : 'Original');
