/* Les étapes du morceau : l'appli choisit le mode, la vitesse et les aides.
   Adulte : lent en attente, puis en rythme à 85 %, puis à 100 % sans les noms.
   Enfant : lent en attente, puis en rythme à 85 %, à réussir deux fois (le boss). */

export const STAGES = {
  attente: { id: 'attente', label: 'lent, en attente', mode: 'attente', factor: 0.7, names: true, fingers: true },
  r85: { id: 'r85', label: 'en rythme, 85 %', mode: 'rythme', factor: 0.85, names: true, fingers: true },
  r100: { id: 'r100', label: 'en rythme, 100 %', mode: 'rythme', factor: 1, names: false, fingers: false }
};
const DEFAULT = { adulte: ['attente', 'r85', 'r100'], enfant: ['attente', 'r85'] };

export function stagesFor(lesson, kind) {
  return (lesson[kind]?.stages || DEFAULT[kind]).map((id) => STAGES[id]);
}

/** Une étape est validée à 2 étoiles, au tempo prévu (sauf en attente, où le tempo ne compte pas). */
export function validates(stage, { stars, factor }) {
  return stars >= 2 && (stage.mode === 'attente' || factor >= stage.factor - 1e-9);
}

export function lessonDone(lesson, kind, prog) {
  const n = stagesFor(lesson, kind).length;
  if (kind === 'enfant') return prog.stage >= n && prog.passes >= (lesson.enfant?.passes || 2);
  return prog.stage >= n;
}
