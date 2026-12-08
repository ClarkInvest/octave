/* La version Complète d'un morceau (2.17) : les deux mains, la forme entière (reprises, couplets, partie B).
   Elle est écrite comme des sections et une forme : full = { lead?, sections: { A: { rh, lh }, … }, form: 'A A B A', tempo?, level? }.
   fullOf(song) la déroule en un morceau « ID~c » que le reste de l'appli traite comme un morceau ordinaire.
   Les morceaux de music.js (intact) ont leur Complète ici, dans FULL ; ceux du catalogue l'ont dans leur fichier. */
import { FULL } from './full-builtin.js';

export { FULL };
const EPS = 1e-6, LABEL = /^[A-Z][0-9]?$/, MAX_FORM = 40, MAX_SECTIONS = 12, CHUNK = 4, LONG = 8;

/* durée d'une main en temps ; null si illisible (durée nulle ou négative, note inconnue) */
function lengthOf(text) {
  if (typeof text !== 'string' || !text.trim() || text.length > 20000) return null;
  try {
    if (text.trim().split(/\s+/).some((tok) => { const d = tok.split(':')[1]; return d !== undefined && !(parseFloat(d) > 0); })) return null;
    return window.Music.parse(text).length;
  } catch (e) { return null; }
}
const notesIn = (text) => window.Music.parse(text).notes.length;
const whole = (x, bar) => Math.abs(x / bar - Math.round(x / bar)) < EPS && x > EPS;
const formOf = (f) => f.trim().split(/\s+/);

/** vérifie un champ full (bar et pickup du morceau) ; @returns {object|null} une copie propre */
export function checkFull(raw, bar = 4, pickup = 0) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const secs = raw.sections;
  if (!secs || typeof secs !== 'object' || Array.isArray(secs)) return null;
  const labels = Object.keys(secs);
  if (!labels.length || labels.length > MAX_SECTIONS || !labels.every((k) => LABEL.test(k))) return null;
  const sections = {};
  for (const k of labels) {
    const s = secs[k], r = lengthOf(s?.rh), l = lengthOf(s?.lh);
    if (r === null || l === null || Math.abs(r - l) > EPS || !whole(r, bar)) return null;
    if (!notesIn(s.rh) && !notesIn(s.lh)) return null;
    sections[k] = { rh: s.rh, lh: s.lh };
  }
  if (typeof raw.form !== 'string' || !raw.form.trim()) return null;
  const form = formOf(raw.form);
  if (form.length > MAX_FORM || !form.every((k) => sections[k])) return null;
  const out = { sections, form: form.join(' ') };
  if (pickup > EPS) {
    const r = lengthOf(raw.lead?.rh), l = lengthOf(raw.lead?.lh);
    if (r === null || l === null || Math.abs(r - pickup) > EPS || Math.abs(l - pickup) > EPS) return null;
    out.lead = { rh: raw.lead.rh, lh: raw.lead.lh };
  }
  if (typeof raw.tempo === 'number' && raw.tempo >= 30 && raw.tempo <= 240) out.tempo = raw.tempo;
  if (Number.isInteger(raw.level) && raw.level >= 1 && raw.level <= 4) out.level = raw.level;
  /* 2.19 : une annonce par apparition de la première section (un couplet), lue au dojo */
  if (Array.isArray(raw.say) && raw.say.every((t) => typeof t === 'string' && t.length <= 60) && raw.say.length <= MAX_FORM) out.say = raw.say.slice();
  return out;
}

/**
 * Les parties à apprendre : une par section à sa première apparition (la levée va avec la première) ;
 * une variante (A2, A3…, même lettre : une autre fin) ne refait pas de partie ;
 * une section de plus de 8 mesures est coupée par 4 (une mesure seule rejoint la précédente).
 * @param {Object<string,number>} size mesures de chaque section ; form : les sections dans l'ordre
 * @returns {{from:number, to:number}[]} en numéros de mesure (0 = la levée)
 */
export function spansOf(size, form, pickup = 0) {
  const out = [], seen = new Set();
  let b = 1;
  form.forEach((k) => {
    const n = size[k];
    if (!seen.has(k[0])) {
      seen.add(k[0]);
      const cuts = [];
      if (n > LONG) {
        for (let s = 0; s < n; s += CHUNK) cuts.push([s, Math.min(s + CHUNK, n) - 1]);
        if (cuts.length > 1 && cuts[cuts.length - 1][1] === cuts[cuts.length - 1][0]) { const last = cuts.pop(); cuts[cuts.length - 1][1] = last[1]; }
      } else cuts.push([0, n - 1]);
      cuts.forEach(([s, e]) => out.push({ from: b + s, to: b + e }));
    }
    b += n;
  });
  if (out.length && pickup > EPS) out[0].from = 0;
  return out;
}

const defOf = (song) => (song && (song.full || FULL[song.id])) || null;

/** la forme déroulée : { rh, lh, spans } ; null sans Complète (ou si elle est abîmée) */
export function expand(song) {
  const bar = song.bar || 4, pickup = song.pickup || 0;
  const f = checkFull(defOf(song), bar, pickup);
  if (!f) return null;
  const form = formOf(f.form), size = {};
  Object.entries(f.sections).forEach(([k, s]) => { size[k] = Math.round(lengthOf(s.rh) / bar); });
  const join = (hand) => [...(f.lead ? [f.lead[hand]] : []), ...form.map((k) => f.sections[k][hand])].join(' ');
  const cues = [];
  if (f.say) { let b = 1, n = 0; form.forEach((k) => { if (k === form[0] && f.say[n] !== undefined) cues.push({ bar: b, text: f.say[n++] }); else if (k === form[0]) n++; b += size[k]; }); }
  return { rh: join('rh'), lh: join('lh'), spans: spansOf(size, form, pickup), def: f, cues };
}

const memo = new WeakMap();
/** le morceau « ID~c » (même objet à chaque appel pour un même morceau) ; null sans Complète */
export function fullOf(song) {
  if (!song || typeof song !== 'object') return null;
  if (memo.has(song)) return memo.get(song);
  const x = expand(song);
  let c = null;
  if (x) {
    const { full, rev, parts, simple, cues, ...rest } = song;
    c = { ...rest, id: song.id + '~c', base: song.id, complete: true, title: song.title + ' · Complète', rh: x.rh, lh: x.lh, spans: x.spans,
      form: x.def.form, tempo: x.def.tempo || song.tempo, level: x.def.level || Math.min(4, (song.level || 1) + 1) };
    if (x.cues.length) c.cues = x.cues;
    ['fing', 'desc', 'notes', 'length', 'hand'].forEach((k) => delete c[k]);
  }
  memo.set(song, c);
  return c;
}

export const hasFull = (song) => !!fullOf(song);
