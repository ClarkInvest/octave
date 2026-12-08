/* Les morceaux disponibles : ceux de music.js (inchangé) et ceux téléchargés du catalogue (songs/library.js).
   Rien n'est verrouillé : un morceau difficile reçoit seulement un conseil. */
import { library } from './library.js';
import { fullOf } from './full.js';

const isNoel = (s) => s.season === 'noel' || s.genre === 'Noël' || s.id === 'jingle';

/** @returns {object[]} tous les morceaux disponibles, ceux de music.js puis ceux du tiroir */
export function allSongs(lib = library()) {
  return [...(window.Music?.SONGS || []), ...lib.all()];
}

const find = (id, lib) => allSongs(lib).find((s) => s.id === id) || null;
/** un morceau ; « ID~c » = sa version Complète (songs/full.js), null s'il n'en a pas */
export function songById(id, lib) {
  if (typeof id === 'string' && id.endsWith('~c')) return fullOf(find(id.slice(0, -2), lib));
  return find(id, lib);
}
/** l'id du morceau d'une version (« ID~c », « ID~f1 » → « ID ») */
export const baseId = (id) => String(id).split('~')[0];
/** la page du morceau d'une version */
export const songPage = (id) => '#morceau-' + baseId(id);

/** conseil affiché sur la carte, selon le niveau */
export function advice(song) {
  const lv = song.level || 1;
  return lv <= 1 ? '' : 'Conseillé après le chapitre ' + Math.min(lv - 1, 2);
}

/* la saison de Noël : du 1er novembre au 6 janvier */
const inSeason = (d) => d.getMonth() >= 10 || (d.getMonth() === 0 && d.getDate() <= 6);
const byLevel = (a, b) => (a.level || 1) - (b.level || 1);

/** les sections de « Mes morceaux » (ids : la liste du profil, null = tous) : Noël en tête pendant la saison, à la fin sinon ;
    une section vide est cachée */
export function listSections(date = new Date(), ids = null, lib) {
  const all = allSongs(lib).filter((s) => !ids || ids.includes(s.id));
  const noel = { title: 'Noël', songs: all.filter(isNoel).sort(byLevel) };
  const rest = { title: 'Tous les morceaux', songs: all.filter((s) => !isNoel(s)).sort(byLevel) };
  return (inSeason(date) ? [noel, rest] : [rest, noel]).filter((s) => s.songs.length);
}
