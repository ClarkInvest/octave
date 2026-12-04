/* Leçon 6 : la main gauche. Do grave, la clé de fa, la position de Do à gauche. */
import { note, finger, read, copy, quiz, play, RH, LH, POSTURE } from '../kit.js';

const fa = (m, named = true, say) => read(m, { clef: 'fa', named, say });

export default {
  id: 'L6', n: 6, title: 'La main gauche', notion: 'Le Do grave, la clé de fa', keys: [48, 50, 52, 53, 55],
  terms: ['clé de fa', 'main gauche'],
  /* Création Octave : les deux mains se répondent, chacune leur tour (mesures 1-2 et 5-6 à droite, 3-4 et 7-8 à gauche) */
  song: { title: 'Les deux mains se répondent', by: 'Création Octave', tempo: 84, fingers: RH, lfingers: LH,
    rh: 'C4 D4 E4 F4 G4:2 E4:2 r:8 E4 F4 G4 E4 D4:2 C4:2',
    lh: 'r:8 C3 D3 E3 F3 G3:2 C3:2 r:8 G3 F3 E3 D3 C3:4' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(48, 'Petit doigt gauche sur le Do grave.', { say: 'La main gauche joue les notes graves. Position de Do à gauche : le petit doigt, le 5, sur le Do grave, et le pouce, le 1, sur Sol. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ lh: 'C3 D3 E3 F3 G3 F3 E3 D3 C3', mode: 'attente', say: 'Les cinq doigts de la main gauche : on monte avec 5, 4, 3, 2, 1. C’est le miroir de la main droite.', text: '5, 4, 3, 2, 1, puis retour.' }),
        play({ lh: 'C3 D3 E3 F3 G3:2 G3:2 F3 E3 D3 C3 C3:4', tempo: 70, say: 'En rythme.', text: 'Main gauche en rythme.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        fa(48, true, 'La main gauche se lit en clé de fa. Ses deux points entourent la ligne du Fa. Le Do grave est dans le deuxième interligne.'),
        fa(50), fa(52), fa(53), fa(55), fa(52, false), fa(48, false)
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ lh: 'C3 C3 C3:2 C3 C3 C3:2 G3 G3 G3:2 C3:4', tempo: 70, say: 'Un rythme à la main gauche : noire, noire, blanche, puis une ronde pour finir.', text: 'Noire, noire, blanche.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('Dans quelle clé se lit la main gauche ?', ['La clé de sol', 'La clé de fa'], 1, 'La clé de fa sert aux notes graves, donc le plus souvent à la main gauche.'),
        quiz('Position de Do à gauche : quel doigt joue Do ?', ['Le pouce, 1', 'Le petit doigt, 5'], 1, 'À gauche, la main est en miroir : le petit doigt prend la note la plus grave.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Réveille ta main gauche et découvre la clé de fa.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'Chasse au Do grave', steps: [
        finger(48, 'Petit doigt gauche sur ce Do.', { say: 'Ta main gauche joue les notes graves. Son petit doigt va sur le Do grave.' }),
        note(60, 'Main droite : le Do du milieu.'), finger(48, 'Retour au Do grave !')
      ] },
      { kind: 'defi', label: 'Copie-moi main gauche', steps: [...copy([48, 50, 52], 'Écoute, puis joue pareil à gauche.'), ...copy([52, 50, 48])] },
      { kind: 'defi', label: 'Devinette clé de fa', steps: [
        fa(48, true, 'La main gauche se lit en clé de fa.'), fa(50), fa(52), fa(48, false)
      ] }
    ]
  }
};
