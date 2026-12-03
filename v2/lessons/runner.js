/* Déroulé d'une leçon : logique pure, sans affichage.
   Une leçon = des parties (decouvrir, essayer, jouer) ; chaque partie = des pas ; un pas attend une note.
   Seule la partie « jouer » compte pour les étoiles (notes justes du premier coup). */

/**
 * @typedef {{ say?:string, text:string, expect:number[], light:number[], distinct?:number,
 *             fingers?:Object<number,number>, name?:string }} Step
 */

const FR = ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
export const noteName = (m) => FR[m % 12];

/** Transforme la mélodie d'une partie « jouer » en pas (un par note). */
function songSteps(song, fingers) {
  return window.Music.parse(song.rh).notes.map((n) => ({
    text: noteName(n.m), name: noteName(n.m), expect: [n.m], light: [n.m], dur: n.d,
    fingers: fingers && fingers[n.m] ? { [n.m]: fingers[n.m] } : undefined
  }));
}

export function createRunner(lesson) {
  const parts = lesson.parts.map((p) => ({ kind: p.kind, song: p.song, steps: p.song ? songSteps(p.song, p.fingers) : p.steps }));
  let part = 0, idx = 0, done = false;
  let hit = new Set();       /* notes déjà validées dans un pas « distinct » */
  let missed = false;        /* une erreur a été faite sur le pas en cours */
  let firstTry = 0;
  const total = parts.filter((p) => p.kind === 'jouer').reduce((s, p) => s + p.steps.length, 0);

  function advance() {
    if (parts[part].kind === 'jouer' && !missed) firstTry++;
    missed = false; hit = new Set();
    idx++;
    if (idx >= parts[part].steps.length) { idx = 0; part++; }
    if (part >= parts.length) { done = true; part = parts.length - 1; idx = parts[part].steps.length - 1; }
  }

  return {
    state() {
      const p = parts[part];
      return { part, kind: p.kind, step: p.steps[idx], partStep: idx, partTotal: p.steps.length, done, hit: [...hit], song: p.song || null };
    },
    /** @returns {'ok'|'wrong'|'ignored'} */
    press(midi) {
      if (done) return 'ignored';
      const step = parts[part].steps[idx];
      if (!step.expect.includes(midi)) { missed = true; return 'wrong'; }
      if (step.distinct) {
        if (hit.has(midi)) return 'ignored';
        hit.add(midi);
        if (hit.size < step.distinct) return 'ok';
      }
      advance();
      return 'ok';
    },
    result() { return { finished: done, firstTry, total }; },
    parts: () => parts.map((p) => ({ kind: p.kind, total: p.steps.length }))
  };
}
