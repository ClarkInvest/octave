/* Leçon 17 : la basse. Des blanches à la main gauche sous une mélodie en noires (« Au clair de la lune », traditionnel). */
import { finger, read, copy, quiz, play, LH, POSTURE } from '../kit.js';

export default {
  id: 'L17', n: 17, title: 'La basse', notion: 'Une basse en blanches sous la mélodie', keys: [48, 52, 55, 60, 62, 64],
  terms: ['basse'],
  /* chanson traditionnelle ; la basse Do, Sol, Mi reste en position de Do grave */
  song: { title: 'Au clair de la lune', by: 'Chanson traditionnelle', tempo: 84, lfingers: LH,
    rh: 'C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4',
    lh: 'C3:2 G3:2 C3:2 G3:2 E3:2 G3:2 C3:4 C3:2 G3:2 C3:2 G3:2 E3:2 G3:2 C3:4' },
  adulte: {
    minutes: 10, stages: ['md', 'mg', 'attente', 'r70', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(48, 'Main gauche : petit doigt sur Do grave.', { say: 'La basse, c’est la partie la plus grave, le plus souvent à la main gauche. Ici, une blanche à gauche pour deux noires à droite. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ lh: 'C3:2 G3:2 C3:2 G3:2 E3:2 G3:2 C3:4', mode: 'attente', say: 'La basse seule : 5 sur Do, 1 sur Sol, 3 sur Mi.', text: 'Do, Sol, Do, Sol, Mi, Sol, Do.' }),
        play({ rh: 'C4 C4 C4 D4', lh: 'C3:2 G3:2', mode: 'attente', say: 'Ensemble : la basse tombe avec la première et la troisième noire.', text: 'Deux noires sur chaque blanche.' }),
        play({ rh: 'C4 E4 D4 D4 C4:4', lh: 'E3:2 G3:2 C3:4', mode: 'attente', say: 'La fin de la phrase : Mi, Sol, puis Do tenu sous la ronde.', text: 'La fin, ensemble.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(52, { clef: 'fa', named: false, say: 'Les notes de la basse en clé de fa, puis la mélodie en clé de sol.' }),
        read(55, { clef: 'fa', named: false }), read(48, { clef: 'fa', named: false }),
        read(62, { named: false }), read(64, { named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 C4 C4 C4:2 C4:2', lh: 'C3:2 C3:2 C3:4', tempo: 72, say: 'Compte 1, 2, 3, 4 : la basse joue sur 1 et sur 3.', text: 'Une blanche pour deux noires.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('La basse, c’est…', ['La partie la plus aiguë', 'La partie la plus grave'], 1, 'La plus grave : elle porte la musique, souvent à la main gauche.'),
        quiz('Pendant une blanche de la main gauche, combien de noires à droite ?', ['Une', 'Deux', 'Quatre'], 1, 'Deux : une blanche vaut deux noires.'),
        quiz('Sur quels temps tombe une basse en blanches ?', ['1 et 3', '2 et 4'], 0, 'Sur 1 et 3, les temps forts de la mesure à quatre temps.')
      ] }
    ]
  },
  enfant: {
    minutes: 7, mission: 'La basse, c’est le groove de la main gauche : des notes longues sous la chanson.', stages: ['mg', 'attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'La basse Do, Sol', steps: [...copy([48, 55, 48, 55], 'La basse : Do grave, Sol, Do, Sol.'), ...copy([52, 55, 48])] },
      { kind: 'defi', label: 'Deux mains, doucement', steps: [
        play({ rh: 'C4 C4 C4 D4', lh: 'C3:2 G3:2', mode: 'attente', say: 'La basse tombe avec la première noire, puis la troisième.', text: 'Deux noires sur chaque blanche.' }),
        play({ rh: 'E4:2 D4:2', lh: 'C3:2 G3:2', mode: 'attente', say: 'Blanche contre blanche : ensemble !', text: 'Mi et Do, puis Ré et Sol.' })
      ] },
      { kind: 'defi', label: 'Devinette', steps: [
        quiz('La basse joue les notes…', ['Graves', 'Aiguës'], 0, 'Les graves : c’est le groove du morceau.'),
        quiz('Une blanche, c’est combien de noires ?', ['Une', 'Deux'], 1, 'Deux noires.')
      ] }
    ]
  }
};
