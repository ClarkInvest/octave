/* Leçon 14 : la clé de fa. Lire Do, Ré, Mi, Fa, Sol graves ; une mélodie à la main gauche, la droite conclut. */
import { finger, read, copy, quiz, play, LH, POSTURE } from '../kit.js';

const fa = (m, extra = {}) => read(m, { clef: 'fa', ...extra });

export default {
  id: 'L14', n: 14, title: 'La clé de fa', notion: 'Lire les notes graves, de Do à Sol, en clé de fa', keys: [48, 50, 52, 53, 55],
  terms: ['clé de fa'],
  /* Création Octave : la main gauche chante, la droite dit le dernier mot */
  song: { title: 'Le pas de l’ours', by: 'Création Octave', tempo: 80, lfingers: LH,
    rh: 'r:32 C4:4',
    lh: 'C3 D3 E3 C3 E3 F3 G3:2 G3 F3 E3 D3 C3:4 E3 E3 F3 F3 G3 G3 E3:2 D3 E3 D3 C3 C3:4 r:4' },
  adulte: {
    minutes: 10, stages: ['attente', 'r85', 'r100'],
    parts: [
      { kind: 'decouvrir', steps: [
        finger(48, 'Main gauche : petit doigt sur Do grave.', { say: 'Chapitre 3 : les deux mains. D’abord, lire la main gauche. Elle se lit en clé de fa : la ligne entre les deux points de la clé, c’est Fa. ' + POSTURE })
      ] },
      { kind: 'technique', label: 'Technique', steps: [
        play({ lh: 'C3 D3 E3 F3 G3 F3 E3 D3 C3:4', mode: 'attente', say: 'Main gauche en position de Do : petit doigt sur Do, pouce sur Sol.', text: 'Do, Ré, Mi, Fa, Sol, et retour.' }),
        play({ lh: 'C3 E3 G3 E3 C3:4', mode: 'attente', say: 'Des sauts de tierce : 5, 3, 1, 3, 5.', text: 'Do, Mi, Sol, Mi, Do.' })
      ] },
      { kind: 'lecture', label: 'Lecture', steps: [
        fa(53, { say: 'En clé de fa, Fa est sur la quatrième ligne, entre les deux points. Les autres notes se lisent à partir de lui.' }),
        fa(55), fa(52), fa(50), fa(48),
        fa(53, { named: false }), fa(48, { named: false }), fa(55, { named: false }), fa(50, { named: false }), fa(52, { named: false })
      ] },
      { kind: 'rythme', label: 'Rythme', steps: [
        play({ lh: 'C3 C3 G3:2 C3 C3 G3:2 E3 E3 D3 D3 C3:4', tempo: 72, say: 'Noires et blanches, à la main gauche seule. Compte à voix haute.', text: 'Noire, noire, blanche.' })
      ] },
      { kind: 'theorie', label: 'Théorie', steps: [
        quiz('En clé de fa, la ligne entre les deux points est…', ['Do', 'Fa', 'Sol'], 1, 'C’est la ligne de Fa : la clé lui donne son nom.'),
        quiz('Quelle main se lit le plus souvent en clé de fa ?', ['La main droite', 'La main gauche'], 1, 'La main gauche, qui joue les notes graves.'),
        quiz('Le petit doigt de la main gauche porte le numéro…', ['1', '5'], 1, 'Le pouce est le 1, le petit doigt le 5, pour les deux mains.')
      ] }
    ]
  },
  enfant: {
    minutes: 6, mission: 'Le festival commence ! Ta main gauche lit la clé de fa et joue toute seule.', stages: ['attente', 'r85'], passes: 2,
    parts: [
      { kind: 'defi', label: 'L’escalier grave', steps: [
        finger(48, 'Do grave.', { say: 'Main gauche ! Petit doigt sur Do grave.' }), finger(50, 'Ré.'), finger(52, 'Mi.'), finger(53, 'Fa.'), finger(55, 'Sol !'),
        finger(53, 'Fa.'), finger(52, 'Mi.'), finger(50, 'Ré.'), finger(48, 'Do !')
      ] },
      { kind: 'defi', label: 'Devinette de la clé de fa', steps: [
        fa(53, { say: 'La clé de fa : Fa est sur la ligne entre les deux points.' }), fa(55), fa(48),
        fa(53, { named: false }), fa(48, { named: false })
      ] },
      { kind: 'defi', label: 'Copie-moi en bas', steps: [...copy([48, 52, 55], 'Écoute, puis joue pareil avec la main gauche.'), ...copy([55, 53, 52])] }
    ]
  }
};
