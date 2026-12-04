/* Déroulé d'une leçon (Découvrir, Essayer, ou les défis enfant) : logique pure, sans affichage.
   Une leçon = des parties ; chaque partie = des pas. Le morceau final n'est pas ici : il a son écran (screens/play.js).
   Types de pas : note (par défaut), hold (tenir), quiz, play (exercice joué dans la vue de jeu). */

/**
 * @typedef {{ type?:'note'|'hold'|'quiz'|'play', say?:string, text?:string, expect?:number[], light?:number[],
 *             distinct?:number, fingers?:Object<number,number>, staff?:{clef:'sol'|'fa', name:boolean}, demo?:number[],
 *             ms?:number, question?:string, choices?:string[], answer?:number, explain?:string,
 *             rh?:string, lh?:string, tempo?:number, mode?:'attente'|'rythme', factor?:number, pass?:number }} Step
 * @typedef {{ kind:string, label?:string, steps:Step[] }} Part
 */

const FR = ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
export const noteName = (m) => FR[m % 12];
const typeOf = (s) => s.type || 'note';

/** @param {Part[]} parts */
export function createRunner(parts, { startPart = 0 } = {}) {
  let part = Math.max(0, startPart), idx = 0, done = part >= parts.length;
  let hit = new Set(), holding = null;
  const step = () => parts[part].steps[idx];
  const is = (t) => !done && typeOf(step()) === t;

  function advance() {
    hit = new Set(); holding = null;
    idx++;
    if (idx >= parts[part].steps.length) { idx = 0; part++; }
    if (part >= parts.length) { done = true; part = parts.length - 1; idx = parts[part].steps.length - 1; }
    return 'ok';
  }

  return {
    state() {
      const p = parts[Math.min(part, parts.length - 1)];
      return { part, kind: p.kind, label: p.label || '', step: done && part >= parts.length ? null : step(), partStep: idx,
        partTotal: p.steps.length, done, hit: [...hit] };
    },
    /** @returns {'ok'|'wrong'|'ignored'|'holding'} */
    press(midi) {
      if (!is('note') && !is('hold')) return 'ignored';
      const s = step();
      if (!s.expect.includes(midi)) return 'wrong';
      if (typeOf(s) === 'hold') { holding = midi; return 'holding'; }
      if (s.distinct) {
        if (hit.has(midi)) return 'ignored';
        hit.add(midi);
        if (hit.size < s.distinct) return 'ok';
      }
      return advance();
    },
    /** @returns {'ok'|'short'|'ignored'} */
    release(midi, heldMs) {
      if (!is('hold') || holding !== midi) return 'ignored';
      holding = null;
      return heldMs >= step().ms ? advance() : 'short';
    },
    /** @returns {'ok'|'wrong'|'ignored'} */
    answer(i) {
      if (!is('quiz')) return 'ignored';
      return i === step().answer ? advance() : 'wrong';
    },
    /** @returns {'ok'|'retry'|'ignored'} */
    complete(result) {
      if (!is('play')) return 'ignored';
      return result.accuracy >= (step().pass ?? 0.8) ? advance() : 'retry';
    },
    parts: () => parts.map((p) => ({ kind: p.kind, label: p.label || '', total: p.steps.length }))
  };
}
