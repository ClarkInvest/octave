/* Les morceaux disponibles : ceux de music.js (inchangé) et ceux téléchargés du catalogue (songs/library.js).
   Rien n'est verrouillé : un morceau difficile reçoit seulement un conseil. */
import { library } from './library.js';
import { fullOf } from './full.js';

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
  return lv <= 1 ? '' : 'Conseillé après le chapitre ' + Math.min(lv - 1, 3);
}

