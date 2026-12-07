/* Leçon 12 : pas et sauts. Seconde, tierce, quinte ; lire par écart. */
import { note, finger, read, copy, quiz, play, RH, LH } from '../kit.js';

const blind = (m, say, clef) => read(m, { named: false, say, clef });

export default {
  id: 'L12', n: 12, title: 'Pas et sauts', notion: 'La seconde, la tierce et la quinte', keys: [55, 60, 62, 64, 65, 67],
  terms: ['seconde', 'tierce', 'quinte'],
  /* Chanson traditionnelle, version en noires ; le « din dan don » : Do à droite, Sol grave à gauche */
  song: { title: 'Frère Jacques', by: 'Chanson traditionnelle', tempo: 92, fingers: RH, lfingers: LH,
    rh: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4 F4 E4 C4 G4 F4 E4 C4 C4 r:1 C4:2 C4 r:1 C4:2',
    lh: 'r:25 G3 r:3 G3 r:2' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        note(60, 'Joue Do : on part de lui.', { say: 'Deux notes voisines font une seconde : un pas. La tierce saute une note, la quinte va de Do à Sol. Sur la portée, une tierce va d’une ligne à la ligne suivante.' })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 D4 C4 E4 C4 F4 C4 G4 C4:4', mode: 'attente', say: 'Depuis Do : seconde, tierce, quarte, quinte. Le pouce revient toujours sur Do.', text: 'Do-Ré, Do-Mi, Do-Fa, Do-Sol.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        blind(64, 'Lis par écart : depuis la note d’avant, est-ce un pas ou un saut ?'), blind(67), blind(65), blind(62), blind(60), blind(55, undefined, 'fa')
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 E4 G4:2 G4 E4 C4:2', tempo: 76, say: 'Des tierces en rythme : Do, Mi, Sol, puis on redescend.', text: 'Tierces : un saut par-dessus une note.' }),
        play({ rh: 'C4 r:1 C4:2 C4 r:1 C4:2', lh: 'r:1 G3 r:3 G3 r:2', tempo: 76, say: 'Le « din dan don » : Do à droite, Sol grave à gauche avec le pouce, puis Do à droite.', text: 'Droite, gauche, droite.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('De Do à Mi, c’est…', ['Une seconde', 'Une tierce', 'Une quinte'], 1, 'Do, Ré, Mi : trois notes, c’est une tierce.'),
        quiz('De Do à Sol, c’est…', ['Une tierce', 'Une quinte'], 1, 'Do, Ré, Mi, Fa, Sol : cinq notes, une quinte. Du pouce au petit doigt, en position de Do.'),
        quiz('Sur la portée, d’une ligne à la ligne suivante, c’est…', ['Une seconde', 'Une tierce'], 1, 'D’une ligne à la suivante, on saute un interligne : c’est une tierce.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Petit pas ou grand saut ? Seconde, tierce et quinte.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Petit pas, grand saut', steps: [
        finger(60, 'Do.', { say: 'Un pas, c’est une seconde. Do, puis Ré !' }), finger(62, 'Ré : une seconde.'), finger(60, 'Retour sur Do.'),
        finger(64, 'Mi : une tierce, un petit saut.'), finger(60, 'Do.'), finger(67, 'Sol : une quinte, grand saut !')
      ] },
      { kind: 'defi', label: 'Copie-moi les sauts', steps: [...copy([60, 64, 67], 'Écoute les sauts, puis joue pareil.'), ...copy([67, 64, 60])] },
      { kind: 'defi', label: 'Din dan don', steps: [
        play({ rh: 'C4 r:1 C4:2', lh: 'r:1 G3 r:2', mode: 'attente', tempo: 66, say: 'Do à droite, Sol grave à gauche, Do à droite !', text: 'Din, dan, don.' })
      ] }
    ]
  }
};
