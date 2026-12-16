/* Leçon 19 : le concert du chapitre 3. Croches et basse, les deux mains ensemble, en groove pop (Création Octave). */
import { note, read, quiz, play, LH, POSTURE } from '../kit.js';

export default {
  id: 'L19', n: 19, title: 'Le concert', notion: 'Croches et basse, les deux mains ensemble', keys: [48, 53, 55, 60, 62, 64, 65, 67],
  terms: ['croche', 'basse'],
  /* Création Octave, groove pop : réponses syncopées à droite, basse Do-Sol puis Fa-Do à gauche */
  song: { title: 'Groove du festival', by: 'Création Octave', tempo: 92, lfingers: LH,
    rh: 'E4:0.5 G4:0.5 r:0.5 G4:0.5 E4 D4 C4:0.5 D4:0.5 E4 D4:2 E4:0.5 G4:0.5 r:0.5 G4:0.5 F4 E4 E4:4 ' +
      'F4:0.5 F4:0.5 F4 E4:0.5 E4:0.5 E4 D4:0.5 E4:0.5 F4 E4:2 D4 E4 D4:0.5 C4:0.5 D4 C4:4',
    lh: 'C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 C3:4 F3:2 C3:2 G3:2 C3:2 G3:4 C3:4' },
  adulte: {
    minutes: 12, stages: ['md', 'mg', 'attente', 'r70', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        note(48, 'Le concert du chapitre : Do grave à gauche, et la droite en position de Do.', { say: 'Tout le chapitre dans un morceau : des croches à droite, une basse en blanches à gauche, les deux mains ensemble. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'E4:0.5 G4:0.5 r:0.5 G4:0.5 E4 D4', mode: 'attente', say: 'Le motif du groove : Mi Sol, un petit silence, Sol, puis Mi, Ré.', text: 'Mi Sol, (chut), Sol, Mi, Ré.' }),
        play({ lh: 'C3:2 G3:2 F3:2 C3:2', mode: 'attente', say: 'La basse : Do, Sol, puis Fa avec le 2, et Do.', text: 'Do, Sol, Fa, Do.' }),
        play({ rh: 'F4:0.5 F4:0.5 F4 E4:0.5 E4:0.5 E4', lh: 'F3:2 C3:2', mode: 'attente', say: 'Ensemble : la basse tombe avec la première croche de chaque groupe.', text: 'Ti-ti ta, ti-ti ta.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(53, { clef: 'fa', named: false, say: 'Les notes de la basse, puis celles du thème.' }), read(55, { clef: 'fa', named: false }),
        read(64, { named: false }), read(67, { named: false }), read(65, { named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'E4:0.5 G4:0.5 r:0.5 G4:0.5 E4 E4', lh: 'C3:4', tempo: 72, say: 'Le silence d’une croche donne le groove : compte « 1 et 2 et », et ne joue rien sur le « 2 ».', text: 'Ti-ti, (chut)-ti, ta, ta.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Dans ce morceau, la main gauche joue…', ['La mélodie', 'La basse'], 1, 'La basse, en blanches : elle porte le groove.'),
        quiz('Deux croches durent comme…', ['Une noire', 'Une blanche'], 0, 'Une noire : un temps.'),
        quiz('Un silence d’une croche dure…', ['Un demi-temps', 'Un temps'], 0, 'Un demi-temps, comme une croche.')
      ] }
    ]
  },
  enfant: {
    minutes: 8, mission: 'Le concert du festival ! Croches à droite, basse à gauche : fais groover la scène.', stages: ['mg', 'attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'La basse du festival', steps: [
        play({ lh: 'C3:2 G3:2 F3:2 C3:2', mode: 'attente', say: 'La basse : Do, Sol, Fa, Do.', text: 'Do, Sol, Fa, Do.' })
      ] },
      { kind: 'defi', label: 'Le motif', steps: [
        play({ rh: 'E4:0.5 G4:0.5 r:0.5 G4:0.5 E4 D4', mode: 'attente', say: 'Mi Sol, chut, Sol, puis Mi, Ré.', text: 'Le motif du groove.' }),
        play({ rh: 'F4:0.5 F4:0.5 F4 E4:0.5 E4:0.5 E4', lh: 'F3:2 C3:2', mode: 'attente', say: 'Les deux mains ensemble !', text: 'Ti-ti ta, ti-ti ta.' })
      ] },
      { kind: 'defi', label: 'Devinette', steps: [
        quiz('La basse, c’est la main…', ['Gauche', 'Droite'], 0, 'La gauche, dans les graves.'),
        quiz('Ti-ti, c’est…', ['Deux croches', 'Deux rondes'], 0, 'Deux croches, un temps en tout.')
      ] }
    ]
  }
};
