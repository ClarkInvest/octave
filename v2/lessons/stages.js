/* Les étapes du morceau : l'appli choisit le mode, la vitesse et les aides.
   Adulte : lent en attente, puis en rythme à 85 %, puis à 100 %.
   2.23 : une étape en rythme à 70 % (r70) entre l'attente et 85 %, pour les morceaux et le chapitre 3.
   Les noms des notes restent affichés partout (2.13.1, demande d'Axel) : seules les lumières diminuent.
   Enfant : lent en attente, puis en rythme à 85 %, à réussir deux fois (le boss). */

export const STAGES = {
  attente: { id: 'attente', label: 'lent, en attente', mode: 'attente', factor: 0.7, names: true, fingers: true },
  r70: { id: 'r70', label: 'en rythme, 70 %', mode: 'rythme', factor: 0.7, names: true, fingers: true },
  r85: { id: 'r85', label: 'en rythme, 85 %', mode: 'rythme', factor: 0.85, names: true, fingers: true },
  r100: { id: 'r100', label: 'en rythme, 100 %', mode: 'rythme', factor: 1, names: true, fingers: false },
  /* onglet Morceaux : les lumières s'éteignent petit à petit (Casio et clavier à l'écran) */
  first85: { id: 'first85', label: 'en rythme, une lumière par mesure', mode: 'rythme', factor: 0.85, names: true, fingers: false, lights: 'first' },
  /* les notes tombent toujours ; « partition seule » est un réglage (input.fall), au choix */
  lecture: { id: 'lecture', label: 'en rythme, sans lumières', mode: 'rythme', factor: 1, names: true, fingers: false, lights: 'none' },
  /* chapitre 3 (2.18) : main droite, puis main gauche, puis les deux (screens/play.js ne garde que la main de l'étape) */
  md: { id: 'md', label: 'main droite seule, lent', mode: 'attente', factor: 0.7, names: true, fingers: true, hands: 'd' },
  mg: { id: 'mg', label: 'main gauche seule, lent', mode: 'attente', factor: 0.7, names: true, fingers: true, hands: 'g' }
};

const LIGHTS = { none: 0, first: 1, all: 2 };
/** Plus d'aides que l'étape (lumières ou noms) : l'essai sert d'entraînement et ne valide pas l'étape. */
export function helped(stage, { lights = 'all', names = false } = {}) {
  return LIGHTS[lights] > LIGHTS[stage.lights || 'all'] || (!!names && !stage.names);
}
/** 2.23 : le morceau peut attendre l'élève (gel après deux ratés) en rythme, sous 100 %. */
export const stallAllowed = (stage) => stage.mode === 'rythme' && stage.factor < 1;
const DEFAULT = { adulte: ['attente', 'r85', 'r100'], enfant: ['attente', 'r85'] };
const SONG = { adulte: ['attente', 'r70', 'r85', 'first85', 'lecture'], enfant: ['attente', 'r85'] };

export function stagesFor(lesson, kind) {
  return (lesson[kind]?.stages || DEFAULT[kind]).map((id) => STAGES[id]);
}
/** Les étapes d'un morceau de l'onglet Morceaux. */
export const songStagesFor = (kind) => SONG[kind].map((id) => STAGES[id]);

/** Indices des notes qui commencent leur mesure (toutes celles du premier temps joué de la mesure ; la levée compte). */
export function firstOfBars(tl) {
  const start = new Map();
  tl.notes.forEach((n) => { if (!start.has(n.bar) || n.t < start.get(n.bar)) start.set(n.bar, n.t); });
  return new Set(tl.notes.filter((n) => Math.abs(n.t - start.get(n.bar)) < 1e-6).map((n) => n.i));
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
