/* Timeline d'un morceau : la suite des notes avec leur temps, leur durée, leur mesure, leur main et leur doigt.
   Logique pure. Les temps sont comptés en temps (noire = 1). */

/**
 * @typedef {{ i:number, m:number, t:number, d:number, h:'d'|'g', bar:number, f?:number, name:string, orig?:number }} TNote
 * @typedef {{ notes:TNote[], bar:number, pickup:number, beats:number, bars:number, tempo:number, hasLeft:boolean }} Timeline
 */

const EPS = 1e-6;
export const beatMs = (tempo, factor = 1) => 60000 / (tempo * factor);

function barOf(t, bar, pickup) {
  if (t < pickup - EPS) return 0;
  return Math.floor((t - pickup + EPS) / bar) + 1;
}

/** @returns {Timeline} */
export function buildTimeline(song, { hands = 'both' } = {}) {
  const M = window.Music;
  const rh = song.rh ? M.parse(song.rh, 'd').notes : [];
  const lh = song.lh ? M.parse(song.lh, 'g').notes : [];
  let notes = rh.concat(lh).sort((a, b) => a.t - b.t || a.m - b.m);
  M.fingers({ notes, fing: song.fing });
  if (song.fingers) notes.forEach((n) => { if (n.h === 'd' && song.fingers[n.m]) n.f = song.fingers[n.m]; });
  if (song.lfingers) notes.forEach((n) => { if (n.h === 'g' && song.lfingers[n.m]) n.f = song.lfingers[n.m]; });
  if (hands !== 'both') notes = notes.filter((n) => n.h === hands);
  const bar = song.bar || 4, pickup = song.pickup || 0;
  const beats = Math.max(0, ...rh.map((n) => n.t + n.d), ...lh.map((n) => n.t + n.d));
  const out = notes.map((n, i) => ({ i, m: n.m, t: n.t, d: n.d, h: n.h, bar: barOf(n.t, bar, pickup), f: n.f, name: M.natName(n.m, n.fl) }));
  return {
    notes: out, bar, pickup, beats, tempo: song.tempo || 80,
    bars: Math.ceil((beats - pickup - EPS) / bar),
    hasLeft: out.some((n) => n.h === 'g')
  };
}

/** Garde les mesures fromBar..toBar, décalées pour que fromBar commence à t = 0. */
export function slice(tl, fromBar, toBar) {
  const start = tl.pickup + (Math.max(1, fromBar) - 1) * tl.bar;
  const notes = tl.notes.filter((n) => n.bar >= fromBar && n.bar <= toBar)
    .map((n, i) => ({ ...n, i, t: n.t - start, bar: n.bar - fromBar + 1, orig: n.i }));
  const bars = toBar - fromBar + 1;
  return { ...tl, notes, pickup: 0, bars, beats: bars * tl.bar, hasLeft: notes.some((n) => n.h === 'g') };
}
