/* Leçon 1 : le clavier, la posture, le Do (au clavier et sur la portée). */
import { note, finger, read, copy, quiz, play, POSTURE } from '../kit.js';

export default {
  id: 'L1', n: 1, title: 'Le Do', notion: 'Le clavier, la posture, le Do', keys: [48, 60, 72],
  terms: ['portée', 'clé de sol'],
  song: { title: 'Trois notes', by: 'Création Octave', rh: 'C4 D4 E4 C4 E4 D4 C4:2 D4 E4 D4 C4 E4 D4 C4:2', tempo: 80,
    fingers: { 60: 1, 62: 2, 64: 3 } },
  adulte: {
    minutes: 8, stages: ['attente'],
    parts: [
      { kind: 'decouvrir', steps: [
        note(60, 'Joue le Do allumé.', { say: 'Les touches noires vont par deux et par trois. Le Do est la touche blanche juste à gauche des deux noires. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        { say: 'Il y a un Do devant chaque groupe de deux noires. Trouve les deux autres.', text: 'Trouve 2 autres Do.', expect: [48, 72], light: [48, 72], distinct: 2 },
        finger(60, 'Pouce sur Do.', { say: 'Les doigts se numérotent de 1, le pouce, à 5, le petit doigt. Pose le pouce droit sur Do.' }),
        finger(62, 'L’index sur Ré.', { say: 'L’index, le doigt 2, joue la touche voisine : Ré.' }),
        finger(64, 'Le majeur sur Mi.', { say: 'Le majeur, le doigt 3, joue Mi.' }),
        play({ rh: 'C4 D4 E4 D4 C4 D4 E4 D4 C4', mode: 'attente', say: 'Do Ré Mi Ré Do, sans regarder tes doigts si tu peux.', text: 'Do, Ré, Mi, Ré, Do…' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        read(60, { say: 'La musique s’écrit sur une portée de cinq lignes. La clé de sol, au début, fixe le nom des notes. Le Do du milieu se pose sur une petite ligne ajoutée sous la portée : une ligne supplémentaire.' }),
        read(60, { named: false })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Comment sont groupées les touches noires ?', ['Par deux et par trois', 'Toujours par trois', 'Par quatre'], 0, 'Elles alternent : un groupe de deux, puis un groupe de trois. Le Do est à gauche du groupe de deux.'),
        quiz('Quel numéro porte le pouce ?', ['1', '3', '5'], 0, 'Le pouce est le 1 et le petit doigt le 5, aux deux mains.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Trouve tous les Do du clavier, puis repère le Do sur la portée.', stages: ['attente'], passes: 1,
    parts: [
      { kind: 'defi', label: 'Chasse aux Do', steps: [
        note(60, 'Joue ce Do.', { say: 'Le Do est juste à gauche des deux touches noires.' }),
        { text: 'Trouve 2 autres Do !', expect: [48, 72], light: [48, 72], distinct: 2 }
      ] },
      { kind: 'defi', label: 'Copie-moi', steps: [
        finger(60, 'Pouce sur Do.', { say: 'Ton pouce, c’est le doigt 1.' }),
        ...copy([60, 62, 64], 'Écoute, puis joue pareil.'),
        ...copy([64, 62, 60])
      ] },
      { kind: 'defi', label: 'Le Do sur la portée', steps: [
        read(60, { say: 'La musique s’écrit sur une portée. La clé de sol est au début. Le Do a sa petite ligne à lui.' }),
        read(60, { named: false })
      ] }
    ]
  }
};
