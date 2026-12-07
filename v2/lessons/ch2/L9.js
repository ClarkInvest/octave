/* Leçon 9 : lire de Do à Do. Lignes et interlignes, notes repères, lecture sans les noms. */
import { read, copy, quiz, play, POSTURE } from '../kit.js';

const blind = (m, say) => read(m, { named: false, say });

export default {
  id: 'L9', n: 9, title: 'Lire de Do à Do', notion: 'Lignes, interlignes et notes repères', keys: [60, 62, 64, 65, 67, 69, 71, 72],
  terms: ['portée', 'ligne', 'interligne'],
  song: { title: 'Ah ! vous dirai-je, maman', by: 'Chanson traditionnelle', tempo: 84,
    rh: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        read(67, { say: 'La portée a cinq lignes et quatre interlignes. Trois repères : le Do du milieu sous la portée, le Sol sur la deuxième ligne, le Do aigu dans le troisième interligne. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 D4 E4 F4 G4 A4 B4 C5 B4 A4 G4 F4 E4 D4 C4:2', mode: 'attente', fingers: {}, say: 'La gamme de Do, du Do du milieu au Do aigu. Après Mi, passe le pouce sous la main pour reprendre sur Fa.', text: 'Do à Do, en montant et en descendant.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        blind(64, 'Sur une ligne ou dans un interligne ? Mi, Sol et Si sont sur les lignes ; Fa, La et le Do aigu dans les interlignes.'),
        blind(69), blind(65), blind(71), blind(62), blind(72), blind(67), blind(60)
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2', tempo: 72, fingers: {}, say: 'Le début du morceau : six noires et une blanche, deux fois.', text: 'Noires, puis blanche.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Combien de lignes a la portée ?', ['Quatre', 'Cinq', 'Six'], 1, 'Cinq lignes, et quatre interlignes entre elles.'),
        quiz('Où se place le Sol en clé de sol ?', ['Sur la deuxième ligne', 'Dans le premier interligne'], 0, 'La clé de sol s’enroule autour de la deuxième ligne : c’est la ligne du Sol.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Deviens détective de la portée : les lignes et les interlignes.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Ligne ou interligne ?', steps: [
        quiz('La portée a combien de lignes ?', ['Cinq', 'Dix'], 0, 'Cinq lignes. Entre elles, les interlignes.'),
        quiz('Le Sol est sur…', ['La deuxième ligne', 'Le premier interligne'], 0, 'La deuxième ligne : la clé de sol tourne autour.')
      ] },
      { kind: 'defi', label: 'Détective', steps: [
        read(60, { say: 'Trouve chaque note de la portée.' }), read(67), read(72), blind(64), blind(69), blind(71)
      ] },
      { kind: 'defi', label: 'Copie-moi la gamme', steps: [...copy([60, 62, 64, 65], 'Écoute, puis joue pareil.'), ...copy([67, 69, 71, 72])] }
    ]
  }
};
