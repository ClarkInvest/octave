/* Le tiroir des morceaux téléchargés (2.12) : localStorage, clé « octave2.songs », commun à tous les profils.
   Lu de façon synchrone (songById y trouve les morceaux). Un tiroir abîmé repart à vide sans toucher « octave2 » ;
   un morceau abîmé à l'intérieur est ignoré. */
import { checkSong } from './catalog.js';

export const LIB_KEY = 'octave2.songs';

export function createLibrary(storage = localStorage) {
  const songs = {};
  try {
    const d = JSON.parse(storage.getItem(LIB_KEY));
    if (d && d.songs && typeof d.songs === 'object') {
      Object.values(d.songs).forEach((raw) => { const r = checkSong(raw); if (r.ok) songs[r.song.id] = r.song; });
    }
  } catch (e) { /* tiroir abîmé : on repart à vide */ }
  const save = () => { try { storage.setItem(LIB_KEY, JSON.stringify({ v: 1, songs })); } catch (e) { /* stockage plein */ } };
  return {
    all: () => Object.values(songs),
    get: (id) => songs[id] || null,
    has: (id) => !!songs[id],
    put(song) { songs[song.id] = song; save(); }
  };
}

let shared = null;
/** le tiroir de l'appli (créé à la première lecture) */
export const library = () => shared || (shared = createLibrary());
