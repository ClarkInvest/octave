/* Leçon 1 : Do, Ré, Mi. Environ 3 minutes. Textes au tutoiement, lus par la voix. */
const DO = [60], AUTRES_DO = [36, 48, 72, 84, 96];
const DRM = { 60: 1, 62: 2, 64: 3 };
const one = (m, text, extra) => ({ text, expect: [m], light: [m], fingers: { [m]: DRM[m] }, ...extra });

export default {
  id: 'L1',
  title: 'Do, Ré, Mi',
  minutes: 3,
  next: null,
  parts: [
    {
      kind: 'decouvrir',
      steps: [{
        say: 'Les touches noires vont par deux et par trois. Le Do est la touche blanche juste à gauche des deux noires.',
        text: 'Appuie sur le Do allumé.',
        expect: DO, light: DO
      }]
    },
    {
      kind: 'essayer',
      steps: [
        { say: 'Il y a un Do devant chaque groupe de deux touches noires. Trouve trois autres Do.', text: 'Trouve 3 autres Do.', expect: AUTRES_DO, light: AUTRES_DO, distinct: 3 },
        one(60, 'Pouce sur Do.', { say: 'Pose ton pouce sur Do. C’est le doigt numéro 1.' }),
        one(62, 'L’index sur Ré.', { say: 'L’index, le doigt 2, joue Ré.' }),
        one(64, 'Le majeur sur Mi.', { say: 'Et le majeur, le doigt 3, joue Mi.' }),
        one(60, 'Do', { say: 'Maintenant Do Ré Mi, puis Mi Ré Do. Deux fois.' }),
        one(62, 'Ré'), one(64, 'Mi'), one(64, 'Mi'), one(62, 'Ré'), one(60, 'Do'),
        one(60, 'Do', { say: 'Encore une fois.' }),
        one(62, 'Ré'), one(64, 'Mi'), one(64, 'Mi'), one(62, 'Ré'), one(60, 'Do')
      ]
    },
    {
      kind: 'jouer',
      fingers: DRM,
      song: {
        title: 'Trois notes',
        by: 'Création Octave',
        say: 'Ton premier morceau ! Écoute-le d’abord, puis joue-le.',
        rh: 'C4 D4 E4 C4 E4 D4 C4:2 D4 E4 D4 C4 E4 E4 D4 D4 C4:2',
        tempo: 80
      }
    }
  ]
};
