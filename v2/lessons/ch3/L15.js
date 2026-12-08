/* Leçon 15 : les mains se répondent. Une phrase à droite, la réponse à gauche, jamais ensemble. */
import { finger, read, copy, quiz, play, LH, POSTURE } from '../kit.js';

export default {
  id: 'L15', n: 15, title: 'Les mains se répondent', notion: 'Une phrase à droite, la réponse à gauche', keys: [48, 52, 55, 60, 64, 67],
  terms: ['phrase'],
  /* Création Octave : chaque mesure de la droite reçoit sa réponse, une octave plus bas */
  song: { title: 'Écho', by: 'Création Octave', tempo: 88, lfingers: LH,
    rh: 'C4 E4 G4:2 r:4 G4 F4 E4 D4 r:4 E4 F4 G4 E4 r:4 D4 E4 D4 C4 r:4',
    lh: 'r:4 C3 E3 G3:2 r:4 G3 F3 E3 D3 r:4 E3 F3 G3 E3 r:4 C3:4' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(60, 'Main droite : pouce sur Do.', { say: 'Une phrase musicale, c’est comme une phrase qu’on dit. Ici, la main droite pose la question et la main gauche répond, une octave plus bas. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 E4 G4:2 r:4', lh: 'r:4 C3 E3 G3:2', mode: 'attente', say: 'La première phrase et sa réponse. Prépare la main gauche pendant que la droite joue.', text: 'Do, Mi, Sol, puis la réponse.' }),
        play({ rh: 'G4 F4 E4 D4 r:4', lh: 'r:4 G3 F3 E3 D3', mode: 'attente', say: 'En descendant : 5, 4, 3, 2 à droite, puis 1, 2, 3, 4 à gauche.', text: 'Sol, Fa, Mi, Ré, deux fois.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(64, { named: false, say: 'On passe d’une clé à l’autre : clé de sol pour la droite, clé de fa pour la gauche.' }),
        read(52, { clef: 'fa', named: false }), read(67, { named: false }), read(55, { clef: 'fa', named: false }),
        read(62, { named: false }), read(50, { clef: 'fa', named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 C4:2 r:4', lh: 'r:4 C3 C3 C3:2', tempo: 76, say: 'Une mesure chacune, sans s’arrêter : la réponse arrive pile sur le premier temps.', text: 'Droite, puis gauche.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Dans « Écho », les deux mains jouent…', ['En même temps', 'Chacune son tour'], 1, 'Chacune son tour : la droite pose la phrase, la gauche répond.'),
        quiz('Une phrase musicale, c’est…', ['Une seule note', 'Une suite de notes qui forme une idée'], 1, 'Comme une phrase qu’on dit : elle commence, elle respire, elle finit.'),
        quiz('La réponse de la main gauche est…', ['Une octave plus bas', 'Une octave plus haut'], 0, 'Les mêmes notes, une octave plus bas.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Tes mains se parlent : la droite dit une phrase, la gauche la répète en grave.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Question, réponse', steps: [...copy([60, 64, 67], 'La droite pose la question.'), ...copy([48, 52, 55], 'La gauche répond !')] },
      { kind: 'defi', label: 'L’écho qui descend', steps: [...copy([67, 65, 64], 'En descendant, à droite.'), ...copy([55, 53, 52], 'Et l’écho à gauche !')] },
      { kind: 'defi', label: 'Devinette des deux clés', steps: [
        read(64, { say: 'Clé de sol, puis clé de fa.' }), read(52, { clef: 'fa' }),
        quiz('Qui répond à la main droite ?', ['La main gauche', 'Personne'], 0, 'La main gauche répond, une octave plus bas.')
      ] }
    ]
  }
};
