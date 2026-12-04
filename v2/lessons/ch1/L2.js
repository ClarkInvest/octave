/* Leçon 2 : Do Ré Mi avec les doigts 1-2-3, la noire (un temps, on compte). */
import { finger, read, copy, quiz, play, POSTURE } from '../kit.js';

export default {
  id: 'L2', n: 2, title: 'Do, Ré, Mi', notion: 'Les doigts 1, 2, 3 et la noire', keys: [60, 62, 64],
  terms: ['noire', 'temps'],
  song: { title: 'Trois notes', by: 'Création Octave', rh: 'C4 D4 E4 C4 E4 D4 C4:2 D4 E4 D4 C4 E4 D4 C4:2', tempo: 80,
    fingers: { 60: 1, 62: 2, 64: 3 } },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(60, 'Pouce sur Do.', { say: 'Aujourd’hui : Do, Ré, Mi avec les doigts 1, 2, 3, et ta première valeur de note, la noire. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ rh: 'C4 D4 E4 D4 C4 D4 E4 E4', mode: 'attente', say: 'Un doigt par touche, la main ne bouge pas.', text: 'Do Ré Mi Ré, Do Ré Mi Mi.' }),
        play({ rh: 'C4 D4 E4 D4 C4 D4 E4 E4', tempo: 66, say: 'La même chose en rythme : une mesure de décompte, puis une note par temps.', text: 'En rythme, une note par temps.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(60, { say: 'Sur la portée, chaque note monte d’un cran : Do sur sa ligne supplémentaire, Ré juste sous la portée, Mi sur la première ligne.' }),
        read(62), read(64), read(62), read(64), read(60)
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ rh: 'C4 C4 C4 C4 C4 C4 C4 C4', tempo: 66, say: 'La noire dure un temps. Compte 1, 2, 3, 4 avec le métronome et joue Do sur chaque temps.', text: 'Une noire par temps : 1, 2, 3, 4.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Combien de temps dure une noire ?', ['Un temps', 'Deux temps', 'Quatre temps'], 0, 'La noire dure un temps : on compte « 1 » et on passe à la note suivante.'),
        quiz('Dans cette position, quel doigt joue Ré ?', ['Le 1, le pouce', 'Le 2, l’index', 'Le 3, le majeur'], 1, 'Pouce sur Do, index sur Ré, majeur sur Mi : un doigt par touche.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Joue Do, Ré, Mi et frappe tes premières noires.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Copie-moi', steps: [...copy([60, 62, 64], 'Écoute, puis joue pareil.'), ...copy([64, 62, 60]), ...copy([60, 64, 62])] },
      { kind: 'defi', label: 'Frappe les noires', steps: [
        play({ rh: 'C4 C4 C4 C4 C4 C4 C4 C4', tempo: 66, say: 'Une noire dure un temps. Frappe Do à chaque temps : 1, 2, 3, 4 !', text: 'Un Do par temps.' })
      ] },
      { kind: 'defi', label: 'Devinette sur la portée', steps: [
        read(62, { say: 'Ré est juste sous la portée.' }), read(64, { say: 'Mi est sur la première ligne.' }), read(60), read(64), read(62)
      ] }
    ]
  }
};
