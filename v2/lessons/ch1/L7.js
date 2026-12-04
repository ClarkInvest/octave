/* Leçon 7 : le concert du chapitre. « Ode à la joie » (Beethoven, domaine public), mains alternées. */
import { finger, read, copy, quiz, play, RH, LH, POSTURE } from '../kit.js';

export default {
  id: 'L7', n: 7, title: 'Le concert', notion: 'Les deux mains, chacune son tour', keys: [48, 52, 55, 60, 64, 67],
  terms: ['clé de sol', 'clé de fa'],
  song: { title: 'Ode à la joie', by: 'Beethoven (domaine public)', tempo: 80, fingers: RH, lfingers: LH,
    rh: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2',
    lh: 'r:16 E3 E3 F3 G3 G3 F3 E3 D3 C3 C3 D3 E3 D3:1.5 C3:0.5 C3:2' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(64, 'Main droite : majeur sur Mi.', { say: 'Le concert du chapitre : l’Ode à la joie, de Beethoven. La mélodie commence à droite, puis passe à la main gauche, une octave plus bas. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 D4 E4 F4 G4 F4 E4 D4 C4', mode: 'attente', say: 'Échauffement main droite, position de Do.', text: 'Main droite, 1 à 5.' }),
        play({ lh: 'C3 D3 E3 F3 G3 F3 E3 D3 C3', mode: 'attente', say: 'La même chose à gauche.', text: 'Main gauche, 5 à 1.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(64, { named: false, say: 'Les deux clés : la clé de sol pour la main droite, la clé de fa pour la gauche. Sans les noms.' }),
        read(67, { named: false }), read(62, { named: false }),
        read(52, { clef: 'fa', named: false }), read(55, { clef: 'fa', named: false }), read(50, { clef: 'fa', named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 C4 C4 C4:1.5 C4:0.5 C4:2', tempo: 70, say: 'Dans l’Ode, une noire pointée, un temps et demi, est suivie d’une croche, un demi-temps. Compte « 1 et 2 et ».', text: 'Noire pointée, croche, blanche.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Combien de temps dure une blanche ?', ['Un', 'Deux', 'Quatre'], 1, 'Deux temps. La ronde en dure quatre, la noire un.'),
        quiz('Quelle clé pour la main gauche ?', ['La clé de sol', 'La clé de fa'], 1, 'La clé de fa, pour les notes graves.'),
        quiz('Un point après une note…', ['La rend plus courte', 'Ajoute la moitié de sa durée', 'La fait jouer plus fort'], 1, 'Une noire pointée vaut une noire et demie : un temps et demi.')
      ] }
    ]
  },
  enfant: {
    minutes: 7, mission: 'Le concert ! Tes deux mains jouent chacune leur tour.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Échauffement', steps: [
        finger(60, 'Do.', { say: 'Main droite, en montant !' }), finger(62, 'Ré.'), finger(64, 'Mi.'), finger(65, 'Fa.'), finger(67, 'Sol.'),
        finger(48, 'Main gauche : Do grave.'), finger(50, 'Ré.'), finger(52, 'Mi.'), finger(53, 'Fa.'), finger(55, 'Sol !')
      ] },
      { kind: 'defi', label: 'Défi éclair', steps: [
        quiz('La main droite se lit en…', ['Clé de sol', 'Clé de fa'], 0, 'Clé de sol à droite, clé de fa à gauche.'),
        quiz('Une ronde dure…', ['2 temps', '4 temps'], 1, 'Quatre temps : une mesure entière.'),
        quiz('Et la main gauche ?', ['Clé de sol', 'Clé de fa'], 1, 'Bravo : la clé de fa, pour les notes graves.')
      ] },
      { kind: 'defi', label: 'Copie-moi deux mains', steps: [...copy([64, 65, 67], 'À droite, puis à gauche !'), ...copy([52, 53, 55])] }
    ]
  }
};
