/* Petites fabriques de pas, pour écrire le contenu des leçons comme des données lisibles.
   Convention française : C4 = Do du milieu (MIDI 60), C3 = Do grave (48). */
const NAMES = { 48: 'Do', 50: 'Ré', 52: 'Mi', 53: 'Fa', 55: 'Sol', 60: 'Do', 62: 'Ré', 64: 'Mi', 65: 'Fa', 67: 'Sol', 72: 'Do' };
export const name = (m) => NAMES[m] || '';

/** Position de Do : main droite pouce sur Do ; main gauche petit doigt sur Do. */
export const RH = { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 };
export const LH = { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 };
const fingerOf = (m) => (m >= 60 ? RH : LH)[m];

/** Une note à jouer, touche allumée. */
export const note = (m, text, extra = {}) => ({ text, expect: [m], light: [m], ...extra });
/** Une note avec son numéro de doigt sur la touche. */
export const finger = (m, text, extra = {}) => note(m, text, { fingers: { [m]: fingerOf(m) }, ...extra });

/** Lecture : la note sur la portée. Avec le nom, la touche s'allume ; sans le nom, rien n'est allumé. */
export function read(m, { clef = 'sol', named = true, say } = {}) {
  return { say, text: named ? 'Cette note est un ' + name(m) + ' : joue-la.' : 'Quelle est cette note ? Joue-la.',
    expect: [m], light: named ? [m] : [], staff: { clef, name: named } };
}

/** Copie-moi : l'appli joue la suite, puis l'élève la rejoue, note par note. */
export function copy(seq, say) {
  return seq.map((m, i) => ({ say: i ? undefined : say, text: i ? name(m) : 'À toi : ' + seq.map(name).join(', ') + '.',
    expect: [m], light: [m], fingers: { [m]: fingerOf(m) }, demo: i ? undefined : seq }));
}

/** La fusée : tenir la touche au moins ms. */
export const hold = (m, ms, text, say) => ({ type: 'hold', say, text, expect: [m], light: [m], ms, fingers: { [m]: fingerOf(m) } });

/** Question à choix. */
export const quiz = (question, choices, answer, explain) => ({ type: 'quiz', question, choices, answer, explain });

/** Exercice joué dans la vue de jeu (technique ou rythme frappé). */
export function play({ rh, lh, mode = 'rythme', tempo = 70, say, text, factor = 1 }) {
  return { type: 'play', say, text, rh, lh, mode, tempo, factor, fingers: RH, lfingers: LH };
}

export const POSTURE = 'Rappel : dos droit, poignets souples, main arrondie, doigts courbés.';
