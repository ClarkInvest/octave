/* Leçon 5 : lire Do à Sol sur la portée, sans les noms. */
import { finger, read, copy, quiz, play, RH, POSTURE } from '../kit.js';

const blind = (m) => read(m, { named: false });

export default {
  id: 'L5', n: 5, title: 'Lire sans les noms', notion: 'Lire Do à Sol sur la portée', keys: [60, 62, 64, 65, 67],
  terms: ['ligne', 'interligne'],
  song: { title: 'La marche des notes', by: 'Création Octave', rh: 'C4 E4 G4:2 E4 C4 D4:2 E4 F4 G4 E4 D4:2 C4:2 G4 F4 E4 D4 C4 E4 D4:2 E4 F4 G4 F4 E4 D4 C4:2', tempo: 88, fingers: RH },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(60, 'Pouce sur Do.', { say: 'Aujourd’hui, la portée seule te dit la note. Do est sur sa ligne supplémentaire, Mi sur la première ligne, Sol sur la deuxième. Ré et Fa sont dans les interlignes, entre les lignes. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 E4 G4 E4 C4 E4 G4', mode: 'attente', say: 'Des sauts : Do, Mi, Sol avec les doigts 1, 3, 5. Les doigts restent au-dessus de leurs touches.', text: 'Do, Mi, Sol.' }),
        play({ rh: 'C4 E4 G4 E4 C4 E4 G4:2', tempo: 72, say: 'En rythme.', text: 'Do, Mi, Sol en rythme.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        blind(64), blind(67), blind(60), blind(65), blind(62), blind(64), blind(67), blind(62)
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4:2 C4 C4 C4 C4 C4:2 C4 C4 C4:2 C4:4', tempo: 72, say: 'Noires, blanches et ronde mélangées. Compte à voix haute.', text: 'Compte 1, 2, 3, 4.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('En clé de sol, où se place Mi ?', ['Sur la première ligne', 'Dans le premier interligne', 'Sur la deuxième ligne'], 0, 'On compte les lignes de bas en haut : Mi est sur la première.'),
        quiz('Et Sol ?', ['Sur la première ligne', 'Dans le premier interligne', 'Sur la deuxième ligne'], 2, 'Sol est sur la deuxième ligne : c’est là que s’enroule la clé de sol.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Devine les notes sur la portée, sans leur nom.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Devinette', steps: [
        { ...blind(64), say: 'Mi est sur la première ligne, Sol sur la deuxième. Ré et Fa sont dans un interligne, entre deux lignes.' },
        blind(67), blind(60), blind(65)
      ] },
      { kind: 'defi', label: 'Devinette éclair', steps: [blind(62), blind(64), blind(67), blind(60), blind(65)] },
      { kind: 'defi', label: 'Copie-moi', steps: [...copy([60, 64, 67], 'Écoute, puis joue pareil.'), ...copy([67, 64, 60])] }
    ]
  }
};
