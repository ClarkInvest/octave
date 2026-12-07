/* Leçon 8 : La, Si, Do. Les notes au-dessus de Sol, l'octave, la position de Fa. */
import { note, finger, read, copy, quiz, play, FA, POSTURE } from '../kit.js';

/* en position de Fa, Fa et Sol changent de doigt */
const fa = (m, text, extra = {}) => note(m, text, { fingers: { [m]: FA[m] }, ...extra });

export default {
  id: 'L8', n: 8, title: 'La, Si, Do', notion: 'La, Si, le Do aigu et l’octave', keys: [65, 67, 69, 71, 72],
  terms: ['octave', 'position'],
  /* Création Octave : on monte en position de Do, puis en position de Fa, et on redescend */
  song: { title: 'L’ascenseur', by: 'Création Octave', tempo: 80,
    rh: 'C4 D4 E4 F4 G4:4 F4 G4 A4 B4 C5:4 C5 B4 A4 G4 F4:4 G4 F4 E4 D4 C4:4' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        fa(65, 'Pouce droit sur Fa : la position de Fa.', { say: 'Pour aller plus haut que Sol, la main se déplace. Pouce sur Fa : c’est la position de Fa. Les doigts 3, 4 et 5 trouvent La, Si et le Do aigu. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'F4 G4 A4 B4 C5 B4 A4 G4 F4:4', mode: 'attente', fingers: FA, say: 'Position de Fa : pouce sur Fa, puis 2, 3, 4, 5.', text: 'Fa, Sol, La, Si, Do.' }),
        play({ rh: 'C4 D4 E4 F4 G4:4 F4 G4 A4 B4 C5:4', mode: 'attente', fingers: {}, say: 'Changer de position : pendant la ronde sur Sol, prépare la main, puis pose le pouce sur Fa.', text: 'Position de Do, puis position de Fa.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(69, { say: 'Sur la portée : La dans le deuxième interligne, Si sur la troisième ligne, le Do aigu dans le troisième interligne.' }),
        read(71), read(72), read(69, { named: false }), read(72, { named: false }), read(71, { named: false }), read(67, { named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4:2 C5:2 C4:2 C5:2 G4 G4 C5:2 C4:4', tempo: 70, fingers: { 60: 1, 72: 5, 67: 3 }, say: 'Du Do du milieu au Do aigu : huit notes plus haut, c’est une octave. Pouce et petit doigt, la main bien ouverte.', text: 'Do, Do aigu, en blanches.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Du Do du milieu au Do aigu, combien de touches blanches ?', ['Cinq', 'Huit', 'Douze'], 1, 'Do, Ré, Mi, Fa, Sol, La, Si, Do : huit notes. C’est une octave.'),
        quiz('En position de Fa, quel doigt joue le Do aigu ?', ['Le 3', 'Le 5'], 1, 'Pouce sur Fa, et le petit doigt, le 5, arrive sur le Do aigu.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Prends l’ascenseur jusqu’au Do aigu : une octave plus haut !', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'L’ascenseur', steps: [
        finger(60, 'Do du milieu.', { say: 'On monte ! Pouce sur le Do du milieu.' }), finger(62, 'Ré.'), finger(64, 'Mi.'), finger(65, 'Fa.'), finger(67, 'Sol.'),
        fa(65, 'Pouce sur Fa : nouvelle position !'), fa(67, 'Sol.'), fa(69, 'La.'), fa(71, 'Si.'), fa(72, 'Do aigu !')
      ] },
      { kind: 'defi', label: 'Devinette de la portée', steps: [
        read(69, { say: 'Sur la portée : voici La, Si, et le Do aigu.' }), read(71), read(72), read(69, { named: false }), read(72, { named: false })
      ] },
      { kind: 'defi', label: 'Saute l’octave', steps: [
        note(60, 'Do du milieu.', { say: 'Une octave : de Do à Do, huit notes plus haut.' }), note(72, 'Do aigu !'), note(60, 'Do.'), note(72, 'Do aigu !'),
        ...copy([69, 71, 72], 'Écoute, puis joue pareil.')
      ] }
    ]
  }
};
