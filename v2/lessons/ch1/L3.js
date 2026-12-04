/* Leçon 3 : Fa et Sol, la position de Do, la blanche (deux temps). */
import { finger, read, copy, hold, quiz, play, RH, POSTURE } from '../kit.js';

export default {
  id: 'L3', n: 3, title: 'Fa et Sol', notion: 'La position de Do et la blanche', keys: [60, 62, 64, 65, 67],
  terms: ['blanche', 'position de Do'],
  song: { title: 'Les cinq doigts', by: 'Exercice', rh: 'C4 D4 E4 F4 G4:2 G4 F4 E4 D4 C4:2 C4 E4 G4:2 F4 D4 C4:2', tempo: 84, fingers: RH },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(67, 'Petit doigt sur Sol.', { say: 'La position de Do : pouce sur Do, puis un doigt par touche blanche jusqu’à Sol. Chaque doigt a sa touche, la main ne se déplace plus. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 D4 E4 F4 G4 F4 E4 D4 C4', mode: 'attente', say: 'Les cinq doigts en montant puis en descendant. L’annulaire, le 4, est le moins indépendant : garde-le courbé.', text: '1, 2, 3, 4, 5, puis retour.' }),
        play({ rh: 'C4 D4 E4 F4 G4:2 G4:2 F4 E4 D4 C4 C4:2 C4:2', tempo: 70, say: 'En rythme, avec des blanches pour respirer.', text: 'En rythme.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(65, { say: 'Fa se place dans le premier interligne, juste au-dessus de Mi. Sol est sur la deuxième ligne.' }),
        read(67), read(64), read(65), read(62), read(67)
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 C4:2 C4 C4 C4:2 C4:2 C4 C4 C4:2 C4:2', tempo: 66, say: 'La blanche dure deux temps : tu joues sur « 1 » et tu tiens pendant « 2 ». Garde la touche enfoncée.', text: 'Noire, noire, blanche.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Combien de temps dure une blanche ?', ['Un temps', 'Deux temps', 'Quatre temps'], 1, 'La blanche vaut deux noires : on la joue et on la tient deux temps.'),
        quiz('Dans la position de Do, quel doigt joue Sol ?', ['Le 3', 'Le 4', 'Le 5'], 2, 'Pouce sur Do, et le petit doigt, le 5, tombe sur Sol.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Pose tes cinq doigts sur Do Ré Mi Fa Sol et tiens une blanche.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Main de super-héros', steps: [
        finger(60, 'Pouce sur Do.', { say: 'Position de Do : pouce sur Do, un doigt par touche jusqu’à Sol.' }),
        finger(62, 'Doigt 2 : Ré.'), finger(64, 'Doigt 3 : Mi.'), finger(65, 'Doigt 4 : Fa.'), finger(67, 'Doigt 5 : Sol.'),
        finger(65, 'Fa.'), finger(64, 'Mi.'), finger(62, 'Ré.'), finger(60, 'Do !')
      ] },
      { kind: 'defi', label: 'La fusée', steps: [
        hold(67, 1500, 'Tiens Sol jusqu’en haut !', 'La blanche dure deux temps. Garde la touche enfoncée pour faire décoller la fusée.'),
        hold(65, 1500, 'Et maintenant Fa !')
      ] },
      { kind: 'defi', label: 'Chasse Fa et Sol', steps: [
        { say: 'Fa et Sol sont juste après Mi.', text: 'Trouve Fa et Sol !', expect: [65, 67], light: [65, 67], distinct: 2, fingers: { 65: 4, 67: 5 } },
        ...copy([60, 64, 67], 'Écoute, puis joue pareil.')
      ] }
    ]
  }
};
