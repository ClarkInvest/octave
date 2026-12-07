/* Le catalogue de l'onglet Morceaux : les morceaux de music.js (inchangé) et les chants de Noël.
   Rien n'est verrouillé : un morceau difficile reçoit seulement un conseil. */
import { NOEL } from './noel.js';

const isNoel = (s) => s.season === 'noel' || s.id === 'jingle';

/** @returns {object[]} tous les morceaux, ceux de music.js puis ceux de Noël */
export function allSongs() {
  return [...(window.Music?.SONGS || []), ...NOEL];
}

export const songById = (id) => allSongs().find((s) => s.id === id) || null;

/** conseil affiché sur la carte, selon le niveau */
export function advice(song) {
  const lv = song.level || 1;
  return lv <= 1 ? '' : 'Conseillé après le chapitre ' + Math.min(lv - 1, 2);
}

/* la saison de Noël : du 1er novembre au 6 janvier */
const inSeason = (d) => d.getMonth() >= 10 || (d.getMonth() === 0 && d.getDate() <= 6);
const byLevel = (a, b) => (a.level || 1) - (b.level || 1);

/** les sections de la liste : Noël en tête pendant la saison, à la fin sinon */
export function listSections(date = new Date()) {
  const all = allSongs();
  const noel = { title: 'Noël', songs: all.filter(isNoel).sort(byLevel) };
  const rest = { title: 'Tous les morceaux', songs: all.filter((s) => !isNoel(s)).sort(byLevel) };
  return inSeason(date) ? [noel, rest] : [rest, noel];
}
