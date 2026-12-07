/* Convertisseur MIDI → format Octave (2.13) : sert à préparer des morceaux du catalogue (qa/convert.html),
   puis à l'import MIDI dans l'appli. Fichiers MIDI standard, formats 0 et 1. */

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const noteName = (m) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
const EPS = 1e-6;

/** lit un fichier MIDI ; temps en noires. @returns {{ppq:number, tempo:number, timeSig:number[], tracks:{notes:{m:number,on:number,off:number}[]}[]}} */
export function parseMidi(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const fail = () => { throw new Error('midi'); };
  const str = (i) => String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]);
  const u32 = (i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
  if (b.length < 14 || str(0) !== 'MThd') fail();
  const ntracks = (b[10] << 8) | b[11], div = (b[12] << 8) | b[13];
  if (div & 0x8000 || !div) fail(); /* temps SMPTE : non pris en charge */
  let tempo = 0, timeSig = null, pos = 8 + u32(4);
  const tracks = [];
  for (let k = 0; k < ntracks && pos + 8 <= b.length; k++) {
    if (str(pos) !== 'MTrk') fail();
    const end = pos + 8 + u32(pos + 4);
    if (end > b.length) fail();
    let i = pos + 8, tick = 0, status = 0;
    const open = new Map(), notes = [];
    const vlq = () => { let n = 0, c; do { if (i >= end) fail(); c = b[i++]; n = (n << 7) | (c & 0x7f); } while (c & 0x80); return n; };
    const close = (m, at) => { const st = open.get(m); if (st && st.length) notes.push({ m, on: st.shift(), off: at }); };
    while (i < end) {
      tick += vlq();
      let s = b[i];
      if (s >= 0x80) { i++; if (s < 0xf0) status = s; } else { if (!status) fail(); s = status; }
      if (s === 0xff) {
        const type = b[i++], len = vlq();
        if (type === 0x51 && len === 3 && !tempo) tempo = (b[i] << 16) | (b[i + 1] << 8) | b[i + 2];
        if (type === 0x58 && len >= 2 && !timeSig) timeSig = [b[i], 2 ** b[i + 1]];
        i += len;
      } else if (s === 0xf0 || s === 0xf7) { i += vlq(); }
      else {
        const hi = s & 0xf0, d1 = b[i++], d2 = hi === 0xc0 || hi === 0xd0 ? 0 : b[i++];
        if (hi === 0x90 && d2 > 0) { if (!open.has(d1)) open.set(d1, []); open.get(d1).push(tick); }
        else if (hi === 0x80 || hi === 0x90) close(d1, tick);
      }
    }
    open.forEach((st, m) => st.forEach(() => close(m, tick)));
    tracks.push({ notes: notes.map((n) => ({ m: n.m, on: n.on / div, off: n.off / div })).sort((a, c) => a.on - c.on || a.m - c.m) });
    pos = end;
  }
  return { ppq: div, tempo: tempo ? Math.round(60e6 / tempo) : 120, timeSig: timeSig || [4, 4], tracks };
}

const fmt = (d) => { const x = Math.round(d * 1e4) / 1e4; return Math.abs(x - 1) < EPS ? '' : ':' + x; };

/* une main → texte : accords aux mêmes débuts, coupés au début suivant, trous = silences, de 0 à total */
function handText(notes, total, top) {
  const starts = [...new Set(notes.map((n) => n.on))].sort((a, c) => a - c);
  const out = [];
  let t = 0;
  const rest = (d) => { if (d > EPS) out.push('r' + fmt(d)); };
  starts.forEach((s, k) => {
    rest(s - t);
    let group = notes.filter((n) => Math.abs(n.on - s) < EPS);
    if (top) group = [group.reduce((a, c) => (c.m > a.m ? c : a))];
    const next = k + 1 < starts.length ? starts[k + 1] : total;
    const end = Math.min(next, Math.max(...group.map((n) => n.off)));
    const ms = [...new Set(group.map((n) => n.m))].sort((a, c) => a - c);
    out.push(ms.map(noteName).join('+') + fmt(end - s));
    t = end;
  });
  rest(total - t);
  return out.join(' ');
}

/** convertit en { rh, lh?, tempo, bar } (voir la spec 2.13) */
export function toOctave(midi, { grid = 0.25, split = 60, top = false, transpose = 0 } = {}) {
  const q = (x) => Math.round(x / grid) * grid;
  const [num, den] = midi.timeSig;
  const bar = Math.round(num * 4 / den * 1e4) / 1e4;
  const withNotes = midi.tracks.filter((t) => t.notes.length);
  if (!withNotes.length) throw new Error('vide');
  const prep = (ns) => ns.map((n) => { const on = q(n.on); return { m: n.m + transpose, on, off: Math.max(q(n.off), on + grid) }; })
    .filter((n) => n.m >= 21 && n.m <= 108);
  let rh, lh;
  if (withNotes.length >= 2) {
    const avg = (t) => t.notes.reduce((s, n) => s + n.m, 0) / t.notes.length;
    const sorted = [...withNotes].sort((a, c) => avg(c) - avg(a));
    rh = prep(sorted[0].notes);
    lh = prep(sorted.slice(1).flatMap((t) => t.notes));
  } else {
    const all = prep(withNotes[0].notes);
    rh = all.filter((n) => n.m >= split); lh = all.filter((n) => n.m < split);
  }
  if (!rh.length) { rh = lh; lh = []; }
  if (!rh.length) throw new Error('vide');
  /* mesures vides au début enlevées ; fin sur une mesure pleine */
  const all = [...rh, ...lh];
  const shift = Math.floor(Math.min(...all.map((n) => n.on)) / bar + EPS) * bar;
  [rh, lh].forEach((ns) => ns.forEach((n) => { n.on -= shift; n.off -= shift; }));
  const last = Math.max(...all.map((n) => n.off));
  const total = Math.ceil(last / bar - EPS) * bar;
  const res = { rh: handText(rh, total, top) };
  if (lh.length) res.lh = handText(lh, total, false);
  res.tempo = Math.min(240, Math.max(30, midi.tempo));
  res.bar = bar;
  return res;
}
