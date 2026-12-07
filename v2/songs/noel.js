/* Chants de Noël du domaine public, transcrits et simplifiés pour Octave (mélodie à la main droite).
   Format de music.js. Tessiture de la main droite : Sol2 à Mi4 (MIDI 55 à 76), pour le clavier du téléphone.
   Vérifiés sur des recueils publics (The Session, Paul Hardy's Xmas Tunebook, noobnotes). */

/* Douce nuit (F. Gruber, 1818) en sol majeur, à trois temps (6/8 écrit en noires) : tient dans Sol2–Do4 */
const NUIT = 'D4:1.5 E4:0.5 D4 B3:3 D4:1.5 E4:0.5 D4 B3:3 A4:2 A4 F#4:3 G4:2 G4 D4:3 ' +
  'E4:2 E4 G4:1.5 F#4:0.5 E4 D4:1.5 E4:0.5 D4 B3:3 E4:2 E4 G4:1.5 F#4:0.5 E4 D4:1.5 E4:0.5 D4 B3:3 ' +
  'A4:2 A4 C5:1.5 A4:0.5 F#4 G4:3 B4:3 G4:1.5 D4:0.5 B3 D4:1.5 C4:0.5 A3 G3:6';
/* une basse tenue par mesure : Sol, Do ou Ré */
const NUIT_BASSE = 'G2:3 G2:3 G2:3 G2:3 D3:3 D3:3 G2:3 G2:3 C3:3 C3:3 G2:3 G2:3 C3:3 C3:3 G2:3 G2:3 D3:3 D3:3 G2:3 G2:3 G2:3 D3:3 G2:6';

/* Il est né le divin enfant (traditionnel), le refrain et la reprise, en do majeur */
const NE = 'G3 C4 C4 E4:0.5 C4:0.5 G3 C4 C4:2 C4 C4:0.5 D4:0.5 E4 F4:0.5 E4:0.5 D4 C4 D4:0.5 B3:0.5 G3 ' +
  'G3 C4 C4 E4:0.5 C4:0.5 G3 C4 C4:2 C4 D4 E4 F4:0.5 E4:0.5 D4 G4 C4:2 ' +
  'E4 F4 G4 F4:0.5 E4:0.5 F4 A4 G4:2 E4 F4 G4 A4:0.5 G4:0.5 F4 E4 E4 D4 ' +
  'E4 F4 G4 F4:0.5 E4:0.5 F4 A4 G4:2 E4 F4 G4 F4:0.5 E4:0.5 D4 G4 C4:2';

/* Les anges dans nos campagnes (traditionnel), un couplet et le « Gloria », en do majeur */
const ANGES_COUPLET = 'E4 E4 E4 G4 G4:1.5 F4:0.5 E4:2 E4 D4 E4 G4 E4:1.5 D4:0.5 C4:2';
const GLORIA = 'G4:2 A4:0.5 G4:0.5 F4:0.5 E4:0.5 F4:2 G4:0.5 F4:0.5 E4:0.5 D4:0.5 E4:2 F4:0.5 E4:0.5 D4:0.5 C4:0.5 D4 G3 G3:2';
const ANGES = ANGES_COUPLET + ' ' + ANGES_COUPLET + ' ' + GLORIA + ' C4 D4 E4 F4 E4:2 D4:2 ' + GLORIA + ' C4 D4 E4 F4 E4:2 D4:2 C4:4';

/* We Wish You a Merry Christmas (traditionnel anglais), à trois temps avec une levée */
const WISH = 'G3 C4 C4:0.5 D4:0.5 C4:0.5 B3:0.5 A3 A3 A3 D4 D4:0.5 E4:0.5 D4:0.5 C4:0.5 B3 G3 G3 ' +
  'E4 E4:0.5 F4:0.5 E4:0.5 D4:0.5 C4 A3 G3:0.5 G3:0.5 A3 D4 B3 C4:2';

/* Mon beau sapin (traditionnel allemand), les deux premières phrases, à trois temps avec une levée */
const SAPIN = 'G3 C4:0.75 C4:0.25 C4 D4 E4:0.75 E4:0.25 E4:1.5 E4:0.5 D4:0.5 E4:0.5 F4 B3 D4 C4 G3 ' +
  'C4:0.75 C4:0.25 C4 D4 E4:0.75 E4:0.25 E4:1.5 E4:0.5 D4:0.5 E4:0.5 F4 B3 D4 C4:2';

export const NOEL = [
  { id: 'ilestne', title: 'Il est né le divin enfant', by: 'Traditionnel', level: 2, tempo: 100, kind: 'chanson', season: 'noel',
    desc: 'Le refrain joyeux qu’on chante à la messe de minuit, sur les notes de la main droite.', rh: NE },
  { id: 'anges', title: 'Les anges dans nos campagnes', by: 'Traditionnel', level: 2, tempo: 92, kind: 'chanson', season: 'noel',
    desc: 'Un couplet, puis le grand « Gloria » qui descend en croches.', rh: ANGES },
  { id: 'sapin', title: 'Mon beau sapin', by: 'Traditionnel', level: 2, tempo: 84, kind: 'chanson', season: 'noel', bar: 3, pickup: 1,
    desc: 'Les deux premières phrases. Le petit rythme pointé fait toute la mélodie.', rh: SAPIN },
  { id: 'wish', title: 'We Wish You a Merry Christmas', by: 'Traditionnel anglais', level: 2, tempo: 104, kind: 'chanson', season: 'noel', bar: 3, pickup: 1,
    desc: 'La chanson qui souhaite un joyeux Noël, avec ses croches qui dansent.', rh: WISH },
  { id: 'doucenuit', title: 'Douce nuit', by: 'Franz Gruber (1818)', level: 3, tempo: 72, kind: 'chanson', season: 'noel', bar: 3,
    key: { tonic: 7, mode: 'maj' },
    desc: 'Une berceuse à trois temps, tout en douceur. Attention aux notes pointées, et au Fa♯.', rh: NUIT },
  { id: 'doucenuit2', title: 'Douce nuit à deux mains', by: 'Franz Gruber (1818)', level: 3, tempo: 66, kind: 'chanson', season: 'noel', bar: 3,
    key: { tonic: 7, mode: 'maj' },
    desc: 'La mélodie à droite, une basse tenue par mesure à gauche : Sol, Do ou Ré.', rh: NUIT, lh: NUIT_BASSE }
];
