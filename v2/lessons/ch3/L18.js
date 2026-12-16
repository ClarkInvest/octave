/* Leçon 18 : les croches. Deux notes par temps (« ti-ti ») à la main droite, une basse en blanches à gauche. */
import { finger, read, copy, quiz, play, LH, POSTURE } from '../kit.js';

const RH = 'C4:0.5 D4:0.5 E4 E4:0.5 F4:0.5 G4 G4:0.5 F4:0.5 E4 D4:0.5 E4:0.5 C4';

export default {
  id: 'L18', n: 18, title: 'Les croches', notion: 'Deux croches par temps, « ti-ti »', keys: [48, 55, 60, 62, 64, 65, 67],
  terms: ['croche'],
  /* Création Octave : croches à droite, basse Do-Sol à gauche */
  song: { title: 'Trotte-menu', by: 'Création Octave', tempo: 84, lfingers: LH,
    rh: RH + ' C4:0.5 D4:0.5 E4:0.5 F4:0.5 G4:2 G4:0.5 F4:0.5 E4:0.5 D4:0.5 C4:2 ' + RH + ' E4:0.5 F4:0.5 G4:0.5 E4:0.5 D4:2 C4:4',
    lh: 'C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 G3:2 C3:2 C3:2 G3:2 C3:2 G3:2 G3:4 C3:4' },
  adulte: {
    minutes: 10, stages: ['md', 'mg', 'attente', 'r70', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(60, 'Main droite : pouce sur le Do du milieu.', { say: 'Une croche dure un demi-temps : deux croches tiennent dans une noire. On dit « ti-ti » pour deux croches, « ta » pour une noire. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4:0.5 D4:0.5 E4:0.5 F4:0.5 G4:2', mode: 'attente', say: 'Quatre croches qui montent, puis une blanche.', text: 'Do Ré Mi Fa, Sol.' }),
        play({ rh: 'G4:0.5 F4:0.5 E4:0.5 D4:0.5 C4:2', mode: 'attente', say: 'Et elles redescendent : doigts légers, près des touches.', text: 'Sol Fa Mi Ré, Do.' }),
        play({ rh: 'C4:0.5 D4:0.5 E4 E4:0.5 F4:0.5 G4', lh: 'C3:2 G3:2', mode: 'attente', say: 'Avec la basse : Do grave avec la première croche, Sol au troisième temps.', text: 'Ti-ti ta, ti-ti ta.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(62, { named: false, say: 'Les notes de la mélodie : sur la partition, deux croches sont reliées par une barre.' }),
        read(65, { named: false }), read(67, { named: false }),
        read(55, { clef: 'fa', named: false }), read(48, { clef: 'fa', named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 C4:0.5 C4:0.5 C4 C4:0.5 C4:0.5 C4:0.5 C4:0.5 C4 C4', tempo: 66, say: 'Ta, ta, ti-ti, ta, puis ti-ti, ti-ti, ta, ta. Compte « 1 et 2 et » dans ta tête.', text: 'Noires et croches, sur Do.' }),
        play({ rh: 'E4:0.5 E4:0.5 E4:0.5 E4:0.5 E4:2', lh: 'C3:4', tempo: 66, say: 'Quatre croches pendant que la gauche tient une ronde.', text: 'Ti-ti ti-ti, puis tiens.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Une croche dure…', ['Un demi-temps', 'Un temps', 'Deux temps'], 0, 'Un demi-temps : deux croches font une noire.'),
        quiz('Combien de croches dans une mesure à quatre temps ?', ['4', '8', '16'], 1, 'Huit : deux par temps.'),
        quiz('Sur la partition, deux croches côte à côte sont souvent…', ['Reliées par une barre', 'Séparées par un silence'], 0, 'Une barre les relie : c’est plus facile à lire.')
      ] }
    ]
  },
  enfant: {
    minutes: 7, mission: 'Les croches vont deux fois plus vite : ti-ti ! Ta main gauche garde la basse.', stages: ['mg', 'attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Ti-ti qui monte', steps: [...copy([60, 62, 64, 65, 67], 'Croches qui montent : Do, Ré, Mi, Fa, Sol.'), ...copy([67, 65, 64, 62, 60])] },
      { kind: 'defi', label: 'Ti-ti ta', steps: [
        play({ rh: 'C4:0.5 D4:0.5 E4:0.5 F4:0.5 G4:2', mode: 'attente', say: 'Quatre croches rapides, puis une longue.', text: 'Ti-ti ti-ti, taaa.' }),
        play({ rh: 'C4:0.5 D4:0.5 E4 E4:0.5 F4:0.5 G4', lh: 'C3:2 G3:2', mode: 'attente', say: 'Avec la basse : Do grave, puis Sol.', text: 'Ti-ti ta, ti-ti ta.' })
      ] },
      { kind: 'defi', label: 'Devinette', steps: [
        quiz('Deux croches, ça dure comme…', ['Une noire', 'Une ronde'], 0, 'Une noire : ti-ti = ta.'),
        quiz('On dit « ti-ti » pour…', ['Deux croches', 'Une blanche'], 0, 'Deux croches.')
      ] }
    ]
  }
};
