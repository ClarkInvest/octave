/* Leçon 13 : le concert du chapitre 2. « Pas glissés » (Création Octave, groove pop), mains chacune son tour. */
import { note, finger, read, copy, quiz, play, POSTURE } from '../kit.js';

export default {
  id: 'L13', n: 13, title: 'Le concert', notion: 'Silences, octave, les mains chacune son tour', keys: [48, 52, 55, 60, 64, 67, 69, 72],
  terms: ['mesure', 'octave'],
  /* mélodie originale : la main droite lance, la main gauche répond ; fin sur le Do aigu, une octave plus haut */
  song: { title: 'Pas glissés', by: 'Création Octave', tempo: 100, lfingers: { 48: 5, 52: 3, 55: 1 },
    rh: 'E4 G4 A4 r:1 G4 E4 C4 r:1 r:8 E4 G4 A4 r:1 G4 E4 D4 r:1 r:4 C4 r:1 C5:2',
    lh: 'r:8 C3 E3 G3 r:1 G3:3 r:1 r:8 G3 E3 C3 r:1 r:4' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(64, 'Main droite : majeur sur Mi.', { say: 'Le concert du chapitre 2 : « Pas glissés », un groove où les mains jouent chacune leur tour. Les silences comptent autant que les notes. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'E4 G4 A4 r:1 G4 E4 C4 r:1', mode: 'attente', fingers: { 64: 2, 67: 4, 69: 5, 60: 1 }, say: 'La phrase de la main droite : 2, 4, 5 en montant, le pouce sur Do pour finir.', text: 'Mi, Sol, La, silence.' }),
        play({ lh: 'C3 E3 G3 r:1 G3:3 r:1', mode: 'attente', say: 'La réponse de la main gauche, avec sa blanche pointée.', text: 'Do, Mi, Sol, puis Sol tenu.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(69, { named: false, say: 'Révision du chapitre : les notes du concert, sans les noms.' }), read(72, { named: false }), read(64, { named: false }),
        read(52, { clef: 'fa', named: false }), read(55, { clef: 'fa', named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 r:1 C5:2 C4 r:1 C5:2', tempo: 76, fingers: { 60: 1, 72: 5 }, say: 'La fin du morceau : Do, un soupir, puis le Do aigu, une octave plus haut.', text: 'Do, silence, Do aigu.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Une blanche pointée et un soupir remplissent…', ['Une mesure à 4 temps', 'Deux mesures'], 0, 'Trois temps, plus un temps : quatre temps, une mesure entière.'),
        quiz('Du Do du milieu au Do aigu, c’est…', ['Une quinte', 'Une octave'], 1, 'Huit notes : une octave.'),
        quiz('Dans quelle clé se lit la main gauche ?', ['La clé de sol', 'La clé de fa'], 1, 'La clé de fa, pour les notes graves.')
      ] }
    ]
  },
  enfant: {
    minutes: 7, mission: 'Le concert de la salle des fêtes ! Silences, mesure et octave : tu sais tout.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Échauffement', steps: [
        finger(60, 'Do.', { say: 'Main droite, en montant jusqu’au La !' }), finger(62, 'Ré.'), finger(64, 'Mi.'), finger(65, 'Fa.'), finger(67, 'Sol.'),
        note(69, 'La !', { fingers: { 69: 5 } }), finger(48, 'Main gauche : Do grave.'), finger(52, 'Mi.'), finger(55, 'Sol !')
      ] },
      { kind: 'defi', label: 'Défi éclair', steps: [
        quiz('Un soupir, c’est…', ['Un silence d’un temps', 'Une note longue'], 0, 'Un temps de silence. Chut !'),
        quiz('Du Do du milieu au Do aigu, c’est…', ['Une octave', 'Une tierce'], 0, 'Huit notes plus haut : une octave.'),
        quiz('Une blanche pointée dure…', ['Trois temps', 'Deux temps'], 0, 'Trois temps.')
      ] },
      { kind: 'defi', label: 'Copie-moi deux mains', steps: [...copy([64, 67, 69], 'À droite, puis à gauche !'), ...copy([48, 52, 55])] }
    ]
  }
};
