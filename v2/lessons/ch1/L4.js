/* Leçon 4 : la mesure à 4 temps, la ronde, le métronome. */
import { finger, read, hold, quiz, play, RH, POSTURE } from '../kit.js';

export default {
  id: 'L4', n: 4, title: 'La mesure', notion: 'La mesure à 4 temps, la ronde, le métronome', keys: [60, 62, 64],
  terms: ['mesure', 'ronde', 'métronome'],
  song: { title: 'Au clair de la lune', by: 'Chanson traditionnelle', rh: 'C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4', tempo: 84, fingers: RH },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(60, 'Pouce sur Do.', { say: 'Le métronome bat des temps réguliers. On les groupe par quatre : c’est une mesure. La ronde dure les quatre temps d’une mesure. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 C4 C4 D4 E4:2 D4:2', mode: 'attente', say: 'Notes répétées : le même doigt rejoue la même touche. Relâche bien entre deux notes.', text: 'Do Do Do Ré Mi, Ré.' }),
        play({ rh: 'C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4', tempo: 72, say: 'En rythme, deux mesures. La dernière note est une ronde : tiens-la quatre temps.', text: 'En rythme, deux mesures.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(64, { say: 'Révision des cinq notes, avec leur nom.' }), read(60), read(67), read(62), read(65)
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 C4 C4 C4:2 C4:2 C4:4', tempo: 72, say: 'Une mesure de noires, une mesure de blanches, une ronde. Compte 1, 2, 3, 4 dans chaque mesure.', text: 'Noires, blanches, ronde.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Combien de temps dans une mesure à 4 temps ?', ['Deux', 'Trois', 'Quatre'], 2, 'Le chiffre du haut, au début de la partition, donne le nombre de temps par mesure.'),
        quiz('Combien de temps dure une ronde ?', ['Deux', 'Quatre', 'Huit'], 1, 'Une ronde vaut deux blanches, ou quatre noires.'),
        quiz('À quoi sert le métronome ?', ['À donner des temps réguliers', 'À accorder le piano', 'À jouer plus fort'], 0, 'Il bat la pulsation. Le premier temps de chaque mesure sonne plus aigu.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Compte jusqu’à 4 avec le métronome et tiens une ronde.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Compte jusqu’à 4', steps: [
        play({ rh: 'C4 C4 C4 C4 C4 C4 C4 C4', tempo: 66, say: 'Une mesure, c’est 4 temps. Le métronome compte avec toi : un Do sur chaque temps !', text: '1, 2, 3, 4 !' })
      ] },
      { kind: 'defi', label: 'La fusée', steps: [
        hold(60, 2800, 'Tiens Do toute la mesure !', 'Une ronde dure 4 temps. Compte 1, 2, 3, 4 en tenant la touche.'),
        hold(64, 2800, 'Une ronde sur Mi !')
      ] },
      { kind: 'defi', label: 'Copie-moi en rythme', steps: [
        play({ rh: 'C4 C4 C4 D4 E4:2 D4:2', tempo: 72, say: 'Le début de ton morceau, en rythme !', text: 'Do Do Do Ré Mi, Ré.' })
      ] }
    ]
  }
};
