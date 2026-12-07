/* Leçon 10 : les silences. Soupir, demi-pause, pause. */
import { note, read, quiz, play } from '../kit.js';

export default {
  id: 'L10', n: 10, title: 'Les silences', notion: 'Le soupir, la demi-pause et la pause', keys: [60, 62, 64, 65, 67, 69],
  terms: ['soupir', 'demi-pause', 'pause'],
  /* Création Octave, groove pop : des notes nettes, des arrêts francs, une mesure entière de silence avant la fin */
  song: { title: 'Stop !', by: 'Création Octave', tempo: 96,
    rh: 'C4 E4 G4 r:1 G4 E4 C4 r:1 D4 F4 A4 r:1 G4:2 r:2 C4 E4 G4 r:1 A4 G4 E4 r:1 F4 E4 D4 r:1 C4:2 r:2 r:4 G4 r:1 C4:2' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        note(60, 'Joue Do, puis lâche la touche.', { say: 'En musique, le silence aussi se compte. Le soupir dure un temps, la demi-pause deux temps, la pause une mesure entière.' })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 r:1 E4 r:1 G4 r:1 E4 r:1 C4:2 r:2', tempo: 70, say: 'Lâche la touche pile sur le soupir : la main se lève, souple, et reste prête au-dessus des touches.', text: 'Note, soupir, note, soupir.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(69, { named: false, say: 'Révision avant le morceau, sans les noms.' }), read(65, { named: false }), read(62, { named: false }), read(67, { named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 r:2 E4 E4 r:2 G4 r:1 G4 r:1 C4:2 r:2', tempo: 72, say: 'Deux noires et une demi-pause, puis des soupirs. Compte dans ta tête : 1, 2, 3, 4, même quand tu ne joues pas.', text: 'Compte les silences.' }),
        play({ rh: 'C4 E4 G4:2 r:4 G4 E4 C4:2', tempo: 72, say: 'Une pause : une mesure entière sans jouer. Compte-la jusqu’au bout.', text: 'Note, note, blanche, puis une pause.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Combien de temps dure un soupir ?', ['Un temps', 'Deux temps', 'Quatre temps'], 0, 'Un soupir dure un temps, comme une noire.'),
        quiz('La demi-pause et la pause se ressemblent. Laquelle est posée sur la ligne ?', ['La demi-pause', 'La pause'], 0, 'La demi-pause est posée sur la ligne, comme un chapeau ; la pause pend sous la ligne.'),
        quiz('La pause dure…', ['Deux temps', 'Une mesure entière'], 1, 'La pause remplit une mesure entière : quatre temps dans une mesure à 4 temps.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Le jeu du stop : joue, puis arrête-toi net sur le silence.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Le jeu du stop', steps: [
        play({ rh: 'C4 r:1 E4 r:1 G4 r:1 C4 r:1', tempo: 66, say: 'Joue, puis stop ! Le soupir, c’est un silence d’un temps.', text: 'Note, soupir, note, soupir.' })
      ] },
      { kind: 'defi', label: 'Silence, ça compte', steps: [
        quiz('Un soupir dure…', ['Un temps', 'Quatre temps'], 0, 'Un temps : le temps d’un clap.'),
        quiz('La demi-pause dure…', ['Deux temps', 'Dix temps'], 0, 'Deux temps : la moitié de la pause.'),
        quiz('La pause dure…', ['Une mesure entière', 'Un clap'], 0, 'Une mesure entière de silence. Chut !')
      ] },
      { kind: 'defi', label: 'Stop en rythme', steps: [
        play({ rh: 'C4 C4 r:2 G4 G4 r:2', tempo: 66, say: 'Deux notes, puis une demi-pause. Ne joue pas dans le silence !', text: 'Note, note, chut.' })
      ] }
    ]
  }
};
