/* Leçon 11 : trois temps. La blanche pointée, la mesure à 3 temps, la levée. */
import { read, hold, quiz, play } from '../kit.js';

export default {
  id: 'L11', n: 11, title: 'Trois temps', notion: 'La blanche pointée, la mesure à 3 temps et la levée', keys: [62, 64, 65, 67, 69, 71, 72],
  terms: ['blanche pointée', 'trois temps', 'levée'],
  /* d'après la Berceuse de Brahms (domaine public), arrangement simplifié en noires : levée de deux temps, puis 11 mesures à 3 temps */
  song: { title: 'Berceuse', by: 'Brahms (domaine public)', tempo: 84, bar: 3, pickup: 2,
    rh: 'E4 E4 G4:2 E4 E4 G4:2 E4 G4 C5 B4:2 A4 A4 G4:2 D4 E4 F4 D4:2 D4 E4 F4:2 D4 F4 B4 A4 G4 B4 C5:3' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        hold(67, 2400, 'Tiens Sol trois temps.', 'Un point après la blanche ajoute la moitié de sa durée : la blanche pointée dure trois temps. Dans une mesure à trois temps, elle remplit tout.')
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 E4 G4 E4 C4:2 D4 F4 A4 F4 D4:2', bar: 3, mode: 'attente', fingers: { 60: 1, 64: 3, 67: 5, 62: 1, 65: 3, 69: 5 }, say: 'Pour la berceuse, la main s’ouvre : Do, Mi, Sol, puis Ré, Fa, La, avec 1, 3, 5.', text: 'Notes en sauts, main ouverte.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(71, { named: false, say: 'Les notes aiguës du morceau, sans les noms.' }), read(72, { named: false }), read(69, { named: false }), read(65, { named: false }), read(62, { named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 E4 G4 C4:3 E4 G4:2 C4:3', bar: 3, tempo: 76, say: 'Mesure à trois temps : compte 1, 2, 3. La blanche pointée prend la mesure entière.', text: '1, 2, 3 : noires, puis blanche pointée.' }),
        play({ rh: 'G4 C4:2 E4 G4:3', bar: 3, pickup: 1, tempo: 76, say: 'La levée : une note avant la première mesure. On compte 3, puis 1, 2, 3.', text: 'La levée, puis les mesures.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Combien de temps dure une blanche pointée ?', ['Deux', 'Trois', 'Quatre'], 1, 'La blanche, deux temps, plus la moitié, un temps : trois temps.'),
        quiz('Dans une mesure à trois temps, on compte…', ['1, 2, 3', '1, 2, 3, 4'], 0, 'Trois temps par mesure : c’est la mesure de la valse et des berceuses.'),
        quiz('La levée, c’est…', ['Une ou deux notes avant la première mesure', 'La dernière note du morceau'], 0, 'La levée prépare la première mesure, comme un élan.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'La valse de Kaze : compte 1, 2, 3, et tiens la blanche pointée.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'La fusée trois temps', steps: [
        hold(67, 2400, 'Tiens Sol : 1, 2, 3 !', 'Une blanche pointée dure trois temps. Tiens bien !'), hold(64, 2400, 'Tiens Mi : 1, 2, 3 !')
      ] },
      { kind: 'defi', label: 'La valse', steps: [
        play({ rh: 'C4 E4 G4 C4:3 E4 G4:2 C4:3', bar: 3, tempo: 72, say: 'Une valse, c’est trois temps : 1, 2, 3 !', text: '1, 2, 3.' })
      ] },
      { kind: 'defi', label: 'Quiz éclair', steps: [
        quiz('Une blanche pointée dure…', ['Trois temps', 'Un temps'], 0, 'Trois temps : la blanche, plus son point.'),
        quiz('La levée, c’est…', ['Une note d’élan avant la mesure', 'La fin du morceau'], 0, 'Une note d’élan, juste avant la première mesure.')
      ] }
    ]
  }
};
