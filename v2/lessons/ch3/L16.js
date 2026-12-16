/* Leçon 16 : une note tenue. La main gauche tient une ronde, la droite joue des noires : les deux mains ensemble. */
import { finger, read, hold, quiz, play, LH, POSTURE } from '../kit.js';

export default {
  id: 'L16', n: 16, title: 'Une note tenue', notion: 'Tenir une ronde à gauche pendant que la droite joue', keys: [48, 55, 60, 62, 64, 65, 67],
  terms: ['ronde'],
  /* Création Octave : la gauche pose Do ou Sol pour toute la mesure, la droite chante au-dessus */
  song: { title: 'Lumière tenue', by: 'Création Octave', tempo: 76, lfingers: LH,
    rh: 'C4 D4 E4 C4 E4 F4 G4:2 G4 F4 E4 D4 E4:4 E4 E4 F4 F4 G4 F4 E4:2 D4 E4 D4 C4 C4:4',
    lh: 'C3:4 C3:4 G3:4 C3:4 C3:4 C3:4 G3:4 C3:4' },
  adulte: {
    minutes: 10, stages: ['md', 'mg', 'attente', 'r70', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(48, 'Main gauche : petit doigt sur Do grave.', { say: 'Pour la première fois, les deux mains jouent ensemble. La gauche pose une ronde et la tient quatre temps, pendant que la droite joue quatre noires. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 D4 E4 F4', lh: 'C3:4', mode: 'attente', say: 'Do grave et Do du milieu ensemble, puis la droite continue. Ne lâche pas la ronde.', text: 'Ronde à gauche, noires à droite.' }),
        play({ rh: 'G4 F4 E4 D4', lh: 'G3:4', mode: 'attente', say: 'Même chose sur Sol : le pouce gauche tient, la droite descend.', text: 'Sol tenu, Sol, Fa, Mi, Ré.' }),
        play({ rh: 'C4 D4 E4 F4 G4 F4 E4 D4', lh: 'C3:4 G3:4', mode: 'attente', say: 'Les deux mesures à la suite : la gauche change de note au premier temps.', text: 'Do tenu, puis Sol tenu.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(48, { clef: 'fa', named: false, say: 'Les deux notes de la main gauche, puis celles de la droite.' }), read(55, { clef: 'fa', named: false }),
        read(65, { named: false }), read(62, { named: false }), read(67, { named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 C4 C4 E4 E4 E4 E4', lh: 'C3:4 C3:4', tempo: 70, say: 'Compte 1, 2, 3, 4 : la ronde commence avec la première noire et tient jusqu’à la quatrième.', text: 'Une ronde sous quatre noires.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Une ronde dure…', ['2 temps', '4 temps'], 1, 'Quatre temps : toute la mesure.'),
        quiz('Pendant que la main gauche tient sa ronde, la main droite…', ['Attend', 'Continue à jouer'], 1, 'Elle continue : c’est ça, jouer à deux mains.'),
        quiz('Quand faut-il appuyer la ronde ?', ['En même temps que la première noire', 'Après la dernière noire'], 0, 'Ensemble, sur le premier temps, puis on la tient.')
      ] }
    ]
  },
  enfant: {
    minutes: 7, mission: 'Ta main gauche tient une ronde, la droite joue par-dessus : les deux en même temps !', stages: ['mg', 'attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'La fusée grave', steps: [
        hold(48, 2000, 'Tiens Do grave.', 'Main gauche : tiens Do grave, comme une ronde, jusqu’au décollage !'),
        hold(55, 2000, 'Tiens Sol.', 'Et maintenant Sol, avec le pouce gauche.')
      ] },
      { kind: 'defi', label: 'Tiens et joue', steps: [
        play({ rh: 'C4 D4 E4 F4', lh: 'C3:4', mode: 'attente', say: 'Garde le Do grave, et la droite monte !', text: 'Ronde à gauche, noires à droite.' }),
        play({ rh: 'G4 F4 E4 D4', lh: 'G3:4', mode: 'attente', say: 'Garde le Sol, et la droite descend.', text: 'Sol tenu.' })
      ] },
      { kind: 'defi', label: 'Devinette', steps: [
        quiz('Une ronde dure…', ['2 temps', '4 temps'], 1, 'Quatre temps : toute la mesure.'),
        quiz('Pendant la ronde, la main droite…', ['S’arrête', 'Continue'], 1, 'Elle continue : les deux mains jouent ensemble !')
      ] }
    ]
  }
};
