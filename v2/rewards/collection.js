/* La collection de Léonard : 36 personnages en 7 séries (données seulement).
   Un personnage : { id, name, series, rarity, line, look, get, special? }.
   get : { buy: prix } (communes et rares), { earn: condition } ou { earn: 'echecs', soon: true }.
   Les légendaires ne s'achètent jamais. Les looks sont assemblés par ui/rig.js ; toutes les couleurs en #hex
   (la silhouette « ??? » les repeint toutes). Inspirés de genres, jamais d'un personnage existant. */
import { figure } from '../ui/rig.js';
import { boule, kaze } from '../ui/characters.js';

export const PRICE = { commune: 25, rare: 60 };
export const RARITY = {
  commune: { label: 'Commune', color: '#9AA0B8' },
  rare: { label: 'Rare', color: '#62E6E8' },
  legendaire: { label: 'Légendaire', color: '#FFB547' }
};
export const SERIES = [
  { id: 'fondateurs', name: 'Les Fondateurs' },
  { id: 'noctambules', name: 'Les Noctambules' },
  { id: 'equipage', name: 'L\'Équipage' },
  { id: 'chapiteau', name: 'Le Grand Chapiteau' },
  { id: 'batisseurs', name: 'Les Bâtisseurs' },
  { id: 'dancefloor', name: 'Le Dancefloor' },
  { id: 'echecs', name: 'Échecs' }
];

/* Palettes : une par série. */
const GOLD = '#FFB547', CREAM = '#F4E6CC', SNOW = '#F4F1FF';
const NUIT = { plum: '#3A2558', violet: '#2A2140', moon: '#C9C2DE', rose: '#C98AA8', amber: '#FFC23D' };
const MER = { navy: '#1B2550', wine: '#5A1F2E', teal: '#1F8A8A', sand: '#C9B98A', wood: '#3A2A20' };
const CIRQUE = { red: '#C8243C', teal: '#1F8A8A', deep: '#2B2640' };
const BLOC = { steel: '#4A5470', orange: '#FF8A3D', cyan: '#62E6E8', stone: '#8C8478', moss: '#5FA65A' };
const NEON = { pink: '#FF3DCB', cyan: '#62E6E8', uv: '#7B5CFF', night: '#1B1830' };
const BLANC = { ivory: '#E9E4D4', tan: '#BDB49A', uv: '#7B5CFF', boots: '#8A7A5A' };
const NOIR = { fur: '#45406A', armor: '#4E4974', night: '#2A2645', boots: '#221E38', silver: '#B9C0D4', red: '#E2554B' };

const buy = (rarity) => ({ buy: PRICE[rarity] });
const SOON = { earn: 'echecs', soon: true };
const C = (id, name, series, rarity, get, line, look) => ({ id, name, series, rarity, line, look, get });

/* Pièces d'échecs : les blanches en ivoire et or, les noires (le clan de Kaze) en nuit, argent et rouge. */
const whiteArmor = ['armure', { color: BLANC.ivory, accent: GOLD, emblem: BLANC.uv }];
const blackArmor = ['armure', { color: NOIR.armor, accent: NOIR.silver, emblem: NOIR.red }];
const cat = (fur = NOIR.fur, muzzle = NOIR.silver) => ({ skin: fur, head: ['chat', { fur, muzzle, eyes: NOIR.red }] });
const whiteLegs = { legs: ['pantalon', { color: BLANC.tan }], shoes: ['bottes', { color: BLANC.boots, cuff: BLANC.ivory }] };
const blackLegs = { legs: ['pantalon', { color: NOIR.night }], shoes: ['bottes', { color: NOIR.boots, cuff: NOIR.silver }] };

export const CHARACTERS = [
  /* ——— Les Fondateurs (dessinés à la main dans ui/characters.js) ——— */
  { id: 'boule', name: 'Boule', series: 'fondateurs', rarity: 'legendaire', line: 'Ton guide depuis la première note. Pas de bras, mais tout le cœur.', look: null, get: { earn: 'depart' }, special: 'boule' },
  { id: 'kaze', name: 'Kaze', series: 'fondateurs', rarity: 'legendaire', line: 'Le chat sabreur. Rival au dojo, ami pour toujours.', look: null, get: { earn: 'depart' }, special: 'kaze' },

  /* ——— Les Noctambules : nuit violette, lune d'argent, yeux d'ambre ——— */
  C('voyante', 'Madame Tempo', 'noctambules', 'commune', buy('commune'), 'Je lis ton avenir : il bat à 90 à la minute.', {
    skin: '#E8B894', head: ['humain', { hair: 'long', color: NUIT.moon, eyes: '#8E5CD0', brow: '#6E5A8A' }], hat: ['foulard', { color: '#6B2F7A' }],
    top: ['manteau', { color: NUIT.plum, trim: GOLD, inner: NUIT.rose }], legs: ['jupe', { color: NUIT.violet, trim: GOLD }],
    shoes: ['souliers', { color: '#1B1830' }], hand: ['metronome', {}] }),
  C('chasseur', 'Gaspard le chasseur', 'noctambules', 'commune', buy('commune'), 'Une fausse note s\'est échappée ? Je la ramène avant l\'aube.', {
    skin: '#C68B62', head: ['humain', { hair: 'court', color: '#2A1E16', moustache: '#2A1E16', eyes: '#5A3A22' }], hat: ['capuche', { color: '#33405A' }],
    top: ['veste', { color: '#5A4030', inner: '#C9B98A' }], legs: ['pantalon', { color: '#2B2A3A' }],
    shoes: ['bottes', { color: MER.wood, cuff: '#5A4030' }], hand: ['filet', { note: NEON.pink }] }),
  C('hurlo', 'Hurlo', 'noctambules', 'rare', buy('rare'), 'Loup-garou guitariste. Pleine lune, plein volume.', {
    skin: '#6E6A86', head: ['loup', { fur: '#6E6A86', muzzle: NUIT.moon, eyes: NUIT.amber }], top: ['veste', { color: NUIT.violet, inner: NUIT.rose, badge: GOLD }],
    legs: ['pantalon', { color: '#3A3360' }], shoes: ['pattes', {}], back: ['queue', {}], hand: ['guitare', { color: '#E2554B' }] }),
  C('alpha', 'Alpha', 'noctambules', 'legendaire', { earn: 'kaze-dojo' }, 'Chef de la meute. Quand il hurle, toute la nuit s\'accorde.', {
    skin: '#D8D4E8', head: ['loup', { fur: '#D8D4E8', muzzle: SNOW, eyes: '#62E6E8' }], top: ['armure', { color: '#6A6696', accent: NUIT.moon, emblem: '#62E6E8' }],
    legs: ['pantalon', { color: '#2A2540' }], shoes: ['pattes', { fur: '#D8D4E8' }], back: ['cape', { color: '#2A1E40', lining: '#7B5CFF' }],
    hand: ['keytar', { color: '#1B1830', glow: '#62E6E8' }] }),

  /* ——— L'Équipage : bleu marine, bordeaux, or ——— */
  C('capitaine', 'Capitaine Clef', 'equipage', 'commune', buy('commune'), 'Cap sur la clé de sol, moussaillon !', {
    skin: '#C68B62', head: ['humain', { hair: 'long', color: '#1E1610', beard: '#1E1610', patch: true }], hat: ['tricorne', { trim: GOLD }],
    top: ['manteau', { color: MER.wine, trim: GOLD }], legs: ['bouffant', { color: '#2B2640' }], shoes: ['bottes', {}], hand: ['sabre', {}] }),
  C('vigie', 'Mira la vigie', 'equipage', 'commune', buy('commune'), 'Terre en vue ! Et une portée, juste derrière.', {
    skin: '#F0C9A6', head: ['humain', { hair: 'queue', color: '#B5562A', eyes: '#2E6A5A' }], hat: ['bandana', { color: MER.teal }],
    top: ['mariniere', { stripe: '#24366E' }], legs: ['pantalon', { color: MER.sand }], shoes: ['bottes', { color: '#5A3A22' }], hand: ['longue-vue', {}] }),
  C('cuistot', 'Chef Gratin', 'equipage', 'rare', buy('rare'), 'Ce soir au menu : roulement de tambour, sauce cymbale.', {
    skin: '#8D5A3B', head: ['humain', { hair: 'ras', color: '#120C0A', moustache: '#120C0A' }], hat: ['toque', {}],
    top: ['tablier', { color: '#24366E', apron: SNOW }], legs: ['pantalon', { color: '#2B2640' }], shoes: ['souliers', {}], hand: ['baguettes', {}] }),
  C('amirale', 'Amirale Dièse', 'equipage', 'legendaire', { earn: 'chapitre-2' }, 'Toute la flotte joue en mesure, ou personne ne rentre au port.', {
    skin: '#E8B894', head: ['humain', { hair: 'long', color: SNOW, eyes: '#24366E', brow: '#9A94B8' }], hat: ['bicorne', { color: MER.navy }],
    top: ['uniforme', { color: MER.navy, sash: MER.teal }], legs: ['pantalon', { color: SNOW, stripe: GOLD }],
    shoes: ['bottes', { color: '#1B1830', cuff: GOLD }], back: ['cape', { color: '#7A1F2E', lining: '#C99A3A' }], hand: ['sabre', { blade: '#EEF2FF' }] }),
  C('corsaire', 'Le Corsaire Bémol', 'equipage', 'rare', { earn: 'chapitre-3' }, 'Il hisse les voiles et baisse tout d\'un demi-ton.', {
    skin: '#B07650', head: ['humain', { hair: 'long', color: '#2A1810', moustache: '#2A1810' }], hat: ['feutre', { color: '#24366E', plume: '#E2554B' }],
    top: ['chemise', { color: CREAM, sash: '#E2554B' }], legs: ['pantalon', { color: '#1F1B33' }], shoes: ['bottes', { color: MER.wood, cuff: '#C99A3A' }],
    back: ['cape', { color: '#24366E', lining: '#E2554B', collar: false }], hand: ['epee', {}] }),

  /* ——— Le Grand Chapiteau : rouge carmin, or, sarcelle ——— */
  C('vira', 'Vira l\'acrobate', 'chapiteau', 'commune', buy('commune'), 'Triple salto, réception sur le premier temps.', {
    skin: '#8D5A3B', head: ['humain', { hair: 'court', color: '#120C0A', eyes: '#2A1A10' }], hat: ['chignon', { color: '#120C0A' }],
    top: ['etoiles', { color: CIRQUE.teal, star: GOLD }], legs: ['pantalon', { color: CIRQUE.red }], shoes: ['souliers', { color: GOLD }], hand: ['cerceau', {}] }),
  C('jongleur', 'Zigzag le jongleur', 'chapiteau', 'commune', buy('commune'), 'Trois quilles, quatre temps, zéro chute (ou presque).', {
    skin: '#F0C9A6', head: ['humain', { hair: 'boucles', color: '#B5562A', eyes: '#3A5A2A' }], top: ['gilet', { color: CIRQUE.red, shirt: CREAM, tie: GOLD }],
    legs: ['pantalon', { color: CIRQUE.deep, stripe: GOLD }], shoes: ['souliers', { color: CIRQUE.red }], hand: ['quilles', { stripe: CIRQUE.teal }] }),
  C('dompteur', 'Rugo, dompteur de basses', 'chapiteau', 'rare', buy('rare'), 'Assis, les basses ! Couché, le tempo !', {
    skin: '#D9A47C', head: ['humain', { hair: 'court', color: '#3B2A20', moustache: '#3B2A20' }], hat: ['haut', { color: CIRQUE.red }],
    top: ['manteau', { color: CIRQUE.teal, trim: GOLD, inner: CREAM }], legs: ['pantalon', { color: CREAM }],
    shoes: ['bottes', { color: '#1B1830', cuff: GOLD }], hand: ['fouet', {}] }),
  C('fakir', 'Sirocco, le fakir volant', 'chapiteau', 'legendaire', { earn: 'etoiles-30' }, 'Il dort sur des clous, mais jamais sur une fausse note.', {
    skin: '#B07650', head: ['humain', { hair: 'aucun', color: '#1E1610', beard: '#1E1610' }], hat: ['turban', { color: CIRQUE.teal, gem: CIRQUE.red, plume: GOLD }],
    top: ['manteau', { color: CREAM, trim: GOLD, inner: CIRQUE.red }], legs: ['bouffant', { color: CIRQUE.red }],
    shoes: ['souliers', { color: GOLD }], back: ['tapis', { color: CIRQUE.red }], hand: ['torche', {}] }),

  /* ——— Les Bâtisseurs : acier, orange chantier, cristal, pierre ——— */
  C('cubo', 'Cubo', 'batisseurs', 'commune', buy('commune'), 'Bip ! Une gamme, c\'est huit blocs posés dans l\'ordre.', {
    head: ['robot', { color: '#9AA7C2', glow: BLOC.cyan, accent: BLOC.orange }], top: ['armure', { color: '#9AA7C2', accent: BLOC.orange, emblem: BLOC.cyan }],
    legs: ['pantalon', { color: BLOC.steel }], shoes: ['bottes', { color: '#3A4258' }], hand: ['bloc', {}] }),
  C('mineuse', 'Opale la mineuse', 'batisseurs', 'commune', buy('commune'), 'Elle creuse jusqu\'au do le plus grave pour trouver des cristaux.', {
    skin: '#E0AE86', head: ['humain', { hair: 'queue', color: '#3B2A20', eyes: '#2E6A5A' }], hat: ['chantier', { color: GOLD, lamp: true }],
    top: ['salopette', { color: BLOC.steel, tee: BLOC.orange }], legs: ['pantalon', { color: BLOC.steel }], shoes: ['bottes', { color: '#5A3A22' }],
    hand: ['pioche', { tip: BLOC.cyan }] }),
  C('architecte', 'Archie l\'architecte', 'batisseurs', 'rare', buy('rare'), 'D\'abord les fondations, ensuite le refrain.', {
    skin: '#5A3A28', head: ['humain', { hair: 'boucles', color: '#120C0A', glasses: SNOW, eyes: '#2A1A10' }], hat: ['chantier', { color: SNOW }],
    top: ['secu', { color: BLOC.orange, shirt: '#A8C8F0' }], legs: ['pantalon', { color: '#2B2F45' }], shoes: ['bottes', { color: '#5A3A22' }], hand: ['plan', {}] }),
  C('golem', 'Granit le golem', 'batisseurs', 'legendaire', { earn: 'chapitre-1' }, 'Lent, lourd, mais jamais en retard d\'un temps.', {
    head: ['golem', { stone: BLOC.stone, moss: BLOC.moss, glow: BLOC.cyan }], hat: ['cristaux', { color: BLOC.cyan }],
    top: ['roc', { stone: BLOC.stone, moss: BLOC.moss, glow: BLOC.cyan }], legs: ['pantalon', { color: '#7A7266' }],
    shoes: ['bottes', { color: '#6A6258' }], back: ['cape', { color: '#3E5A3A', lining: '#5FA65A' }], hand: ['marteau', { head: '#6A6258', glow: BLOC.cyan }] }),

  /* ——— Le Dancefloor : néon magenta, cyan, ultraviolet ——— */
  C('dj', 'DJ Nova', 'dancefloor', 'commune', buy('commune'), 'Je monte le son, tu gardes le tempo.', {
    skin: '#C68B62', head: ['humain', { hair: 'pics', color: NEON.uv }], hat: ['casque', { color: NEON.pink }],
    top: ['dj', { color: NEON.night, glow: NEON.cyan }], legs: ['pantalon', { color: NEON.night, stripe: NEON.cyan }],
    shoes: ['baskets', { color: SNOW, accent: NEON.pink }], hand: ['platine', {}] }),
  C('beatbox', 'Tchak le beatboxeur', 'dancefloor', 'commune', buy('commune'), 'Boum, tchak, boum : qui a besoin d\'une batterie ?', {
    skin: '#8D5A3B', head: ['humain', { hair: 'ras', color: '#120C0A' }], hat: ['casquette', { color: NEON.cyan, turned: true }],
    top: ['sweat', { color: NEON.pink, accent: SNOW }], legs: ['pantalon', { color: '#2B2640' }],
    shoes: ['baskets', { color: NEON.cyan, accent: NEON.pink }], hand: ['micro', {}] }),
  C('swing', 'Swing', 'dancefloor', 'rare', buy('rare'), 'Un pas, un tour, et le chapeau ne tombe jamais.', {
    skin: '#E8B894', head: ['humain', { hair: 'court', color: '#B5562A' }], hat: ['chapeau', { color: NEON.pink, band: GOLD }],
    top: ['veste', { color: '#5A3FD0', inner: CREAM, badge: NEON.pink }], legs: ['pantalon', { color: '#5A3FD0' }],
    shoes: ['baskets', { color: GOLD, accent: NEON.pink }], hand: ['canne', { color: GOLD, tip: NEON.pink }] }),
  C('groove', 'Max Groove', 'dancefloor', 'rare', { earn: 'boss-5' }, 'Pose la radio : le trottoir devient une piste.', {
    skin: '#5A3A28', head: ['humain', { hair: 'court', color: '#120C0A' }], hat: ['casquette', { color: NEON.uv }],
    top: ['tee', { color: GOLD, long: true }], legs: ['pantalon', { color: NEON.uv, stripe: SNOW }],
    shoes: ['baskets', { color: SNOW, accent: NEON.pink }], hand: ['radio', {}] }),
  C('etoile', 'Lumen, l\'étoile', 'dancefloor', 'legendaire', { earn: 'serie-dojo' }, 'Le public se tait dès que je compte jusqu\'à quatre.', {
    skin: '#F0C9A6', head: ['humain', { hair: 'long', color: NEON.pink, shades: NEON.night }], top: ['scene', { color: NEON.uv, glow: NEON.cyan }],
    legs: ['pantalon', { color: NEON.night, stripe: NEON.pink }], shoes: ['bottes', { color: SNOW, cuff: NEON.cyan }],
    back: ['cape', { color: NEON.pink, lining: '#3A1050' }], hand: ['micro', { color: GOLD }] }),

  /* ——— Échecs : 6 blanches, puis les 6 noires du clan de Kaze (mini-jeu d'échecs, bientôt) ——— */
  C('pionb', 'Pion blanc', 'echecs', 'commune', SOON, 'Un pas à la fois… et un jour, je serai reine.', {
    skin: '#F0C9A6', head: ['humain', { hair: 'court', color: '#B5562A' }], hat: ['pion', { color: BLANC.ivory }], top: whiteArmor, ...whiteLegs,
    hand: ['epee', {}] }),
  C('tourb', 'Tour blanche', 'echecs', 'rare', SOON, 'Tout droit, toujours. Les détours, très peu pour moi.', {
    hat: ['tour', { color: BLANC.ivory }], top: whiteArmor, ...whiteLegs, hand: ['bouclier', {}] }),
  C('cavalierb', 'Cavalier blanc', 'echecs', 'rare', SOON, 'Deux cases, puis une de côté : comme un accord brisé.', {
    hat: ['cheval', { color: BLANC.ivory, strap: BLANC.uv }], top: whiteArmor, ...whiteLegs, hand: ['lance', {}] }),
  C('foub', 'Fou blanc', 'echecs', 'rare', SOON, 'Je file en diagonale, comme une gamme qui monte.', {
    skin: '#E0AE86', head: ['humain', { hair: 'court', color: '#C9C2DE', glasses: GOLD }], hat: ['mitre', {}],
    top: ['manteau', { color: BLANC.ivory, trim: GOLD, inner: BLANC.uv }], legs: ['pantalon', { color: BLANC.tan }], shoes: ['souliers', { color: GOLD }],
    hand: ['crosse', {}] }),
  C('reineb', 'Reine blanche', 'echecs', 'legendaire', SOON, 'Toutes les directions, toutes les notes. Rien ne m\'arrête.', {
    skin: '#F0C9A6', head: ['humain', { hair: 'long', color: '#E8C77A', eyes: '#3A5A9A' }], hat: ['couronne', { gem: BLANC.uv }],
    top: ['damier', { color: BLANC.ivory, color2: GOLD }], legs: ['jupe', { color: BLANC.ivory }], shoes: ['souliers', { color: GOLD }],
    back: ['cape', { color: BLANC.uv, lining: BLANC.ivory }], hand: ['epee', { hilt: GOLD }] }),
  C('roib', 'Roi blanc', 'echecs', 'legendaire', SOON, 'Une case à la fois, mais c\'est moi qu\'on protège.', {
    skin: '#F0C9A6', head: ['humain', { hair: 'court', color: '#C9C2DE', beard: BLANC.ivory }], hat: ['couronne-croix', {}],
    top: ['damier', {}], legs: ['jupe', { color: BLANC.ivory }], shoes: ['souliers', {}], back: ['cape', { color: BLANC.uv }], hand: ['sceptre', {}] }),
  C('pionn', 'Pion noir', 'echecs', 'commune', SOON, 'Chaton du clan de Kaze. Petits pas, grandes griffes.', {
    ...cat(), hat: ['pion', { color: NOIR.silver }], top: blackArmor, ...blackLegs, hand: ['epee', { hilt: NOIR.red }] }),
  C('tourn', 'Tour noire', 'echecs', 'rare', SOON, 'Le rempart du clan. Personne ne passe sans jouer juste.', {
    hat: ['tour', { color: NOIR.armor, glow: NOIR.red }], top: blackArmor, ...blackLegs,
    hand: ['bouclier', { color: NOIR.armor, emblem: NOIR.red, trim: NOIR.silver }] }),
  C('cavaliern', 'Cavalier noir', 'echecs', 'rare', SOON, 'Il saute par-dessus tout le monde, même les silences.', {
    hat: ['cheval', { color: NOIR.armor, mane: NOIR.silver, strap: NOIR.red }], top: blackArmor, ...blackLegs,
    hand: ['lance', { color: NOIR.silver, flag: NOIR.red }] }),
  C('foun', 'Fou noir', 'echecs', 'rare', SOON, 'Il glisse en diagonale sans faire le moindre bruit.', {
    ...cat('#5A5480'), hat: ['mitre', { color: NOIR.armor, trim: NOIR.silver }],
    top: ['manteau', { color: NOIR.armor, trim: NOIR.silver, inner: NOIR.red }], ...blackLegs, hand: ['crosse', { color: NOIR.silver, gem: NOIR.red }] }),
  C('reinen', 'Reine noire', 'echecs', 'legendaire', SOON, 'Elle a appris le sabre avec Kaze, et le piano toute seule.', {
    ...cat(NOIR.silver, SNOW), hat: ['couronne', { gold: NOIR.silver, gem: NOIR.red }],
    top: ['damier', { color: NOIR.night, color2: NOIR.silver }], legs: ['jupe', { color: NOIR.night, trim: NOIR.red }], shoes: ['souliers', { color: NOIR.red }],
    back: ['cape', { color: NOIR.red, lining: NOIR.night }], hand: ['epee', { hilt: NOIR.silver }] }),
  C('roin', 'Roi noir', 'echecs', 'legendaire', SOON, 'Le vieux chef du clan. Il ronronne en mesure.', {
    ...cat(), hat: ['couronne-croix', { gold: NOIR.silver, gem: NOIR.red }], top: ['damier', { color: NOIR.armor, color2: NOIR.silver }],
    legs: ['jupe', { color: NOIR.armor, trim: NOIR.silver }], shoes: ['souliers', {}], back: ['cape', { color: NOIR.night, lining: NOIR.red }],
    hand: ['sceptre', { gold: NOIR.silver, gem: NOIR.red }] })
];

const BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]));
export const characterById = (id) => BY_ID.get(id);
export const charactersOf = (seriesId) => CHARACTERS.filter((c) => c.series === seriesId);

/* Humeurs du mannequin → humeurs des fondateurs. */
const BOULE_MOOD = { calme: 'calme', content: 'contente', salut: 'contente' };
const KAZE_MOOD = { calme: 'calme', content: 'salut', salut: 'salut' };

/** Le portrait SVG d'un personnage. opts : { mood, locked } (voir ui/rig.js). */
export function portrait(c, opts = {}) {
  const mood = opts.mood || 'calme';
  if (c.special === 'boule') return boule(BOULE_MOOD[mood] || 'calme');
  if (c.special === 'kaze') return kaze(KAZE_MOOD[mood] || 'calme');
  return figure(c.look, { ...opts, label: c.name });
}
