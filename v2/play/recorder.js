/* Enregistrement d'un essai en rythme : les notes jouées (pas le son), pour les réécouter.
   Les enregistrements sont rangés à part (clé « octave2.rec ») : ce ne sont pas des progressions.
   Pour chaque profil et chaque morceau : le dernier essai et le meilleur ; 40 au plus en tout. */

export const REC_KEY = 'octave2.rec';
const MAX = 40;

/** Note : [hauteur MIDI, début en ms, fin en ms], comptés depuis le premier temps (t0). */
export function createRecorder({ engine = window.Engine, now = () => performance.now() } = {}) {
  let t0 = 0, off = null, open = new Map(), notes = [];
  return {
    start(at) {
      off?.(); t0 = at; open = new Map(); notes = [];
      off = engine.on((ev) => {
        const t = Math.round(now() - t0);
        if (ev.type === 'on') {
          const n = [ev.midi, t, t];
          open.set(ev.midi, n); notes.push(n);
        } else if (ev.type === 'off' && open.has(ev.midi)) { open.get(ev.midi)[2] = t; open.delete(ev.midi); }
      });
    },
    /** @returns {number[][]} les notes, une note pas relâchée finit à l'arrêt */
    stop() {
      if (off) {
        const t = Math.round(now() - t0);
        open.forEach((n) => { n[2] = t; });
        open = new Map(); off(); off = null;
      }
      return notes.map((n) => n.slice());
    }
  };
}

/** Le dernier et le meilleur essai de chaque morceau, par profil. */
export function createRecordings(storage = localStorage) {
  let all;
  try { all = JSON.parse(storage.getItem(REC_KEY) || '{}') || {}; } catch (e) { all = {}; }
  if (typeof all !== 'object' || Array.isArray(all)) all = {};

  /* garde les 40 plus récents (un essai à la fois dernier et meilleur compte une fois) */
  function trim() {
    const slots = [];
    Object.entries(all).forEach(([pid, songs]) => Object.entries(songs).forEach(([sid, x]) => {
      if (x.last) slots.push({ pid, sid, k: 'last', at: x.last.at });
      if (x.best && x.best.at !== x.last?.at) slots.push({ pid, sid, k: 'best', at: x.best.at });
    }));
    slots.sort((a, b) => a.at - b.at).slice(0, Math.max(0, slots.length - MAX)).forEach(({ pid, sid, k }) => {
      const x = all[pid][sid];
      if (k === 'last' && x.best?.at === x.last.at) x.best = null;
      x[k] = null;
      if (!x.last && !x.best) delete all[pid][sid];
    });
  }

  return {
    /** @returns {{last:Object|null, best:Object|null}} */
    get(pid, sid) {
      const x = all[pid]?.[sid];
      return { last: x?.last || null, best: x?.best || null };
    },
    /** rec = { acc, at, f, tempo, notes } */
    keep(pid, sid, rec) {
      all[pid] = all[pid] || {};
      const x = all[pid][sid] || { last: null, best: null };
      x.last = rec;
      if (!x.best || rec.acc >= x.best.acc) x.best = rec;
      all[pid][sid] = x;
      trim();
      try { storage.setItem(REC_KEY, JSON.stringify(all)); } catch (e) { /* stockage plein : on garde en mémoire */ }
    }
  };
}

/** Rejoue des notes enregistrées (synthé de l'appli, touches de l'écran). @returns {number} la durée en ms */
export function scheduleNotes(notes, { sound, kb = null, later }) {
  const shift = Math.max(0, -Math.min(0, ...notes.map((n) => n[1])));
  const down = new Set();
  const lit = () => kb?.setLit([...down]);
  notes.forEach(([m, s, e]) => {
    later(() => { sound.play(m, 80); down.add(m); lit(); }, s + shift);
    later(() => { sound.stop(m); down.delete(m); lit(); }, Math.max(s + 1, e) + shift);
  });
  const end = Math.max(0, ...notes.map((n) => Math.max(n[1] + 1, n[2]))) + shift;
  later(() => { down.clear(); kb?.setLit([]); }, end + 1);
  return end;
}
