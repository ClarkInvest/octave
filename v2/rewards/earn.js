/* Personnages gagnés en jouant : quelles conditions sont remplies, et quoi accorder.
   Tout se calcule sur le profil brut (champs manquants = condition fausse). */
import { CHAPTERS } from '../lessons/index.js';
import { CHARACTERS } from './collection.js';

const values = (o) => (o && typeof o === 'object' ? Object.values(o) : []);
const starsOf = (e) => (e && Number.isFinite(e.stars) ? e.stars : 0);
const dojoBests = (p) => values(p.dojo?.best);

/* toutes les leçons du chapitre n ont au moins 2 étoiles */
const chapter = (n) => (p) => {
  const ch = CHAPTERS[n - 1];
  return !!ch && ch.ids.every((id) => starsOf(p.lessons?.[id]) >= 2);
};

export const CONDITIONS = {
  /* en Combat seulement : en Entraînement la cible attend, aucune note n'est ratée (2.21) */
  'kaze-dojo': (p) => dojoBests(p).some((b) => b && b.wonCombat === true),
  'serie-dojo': (p) => dojoBests(p).some((b) => b && b.comboCombat >= 30),
  'chapitre-1': chapter(1),
  'chapitre-2': chapter(2),
  'chapitre-3': chapter(3),
  /* 5 morceaux distincts à 2 étoiles : « lune~f1 » compte comme « lune » */
  'boss-5': (p) => {
    const ids = new Set();
    for (const [id, s] of Object.entries(p.songs || {})) if (starsOf(s) >= 2) ids.add(id.split('~')[0]);
    return ids.size >= 5;
  },
  'etoiles-30': (p) => [...values(p.lessons), ...values(p.songs)].reduce((n, e) => n + starsOf(e), 0) >= 30,
  /* mini-jeu à venir */
  echecs: () => false
};

/** Les ids des personnages gagnés en jouant dont la condition est vraie (hors départ et « bientôt »). */
export function earned(profile) {
  const p = profile || {};
  return CHARACTERS
    .filter((c) => c.get.earn && !c.get.soon && c.get.earn !== 'depart' && CONDITIONS[c.get.earn]?.(p))
    .map((c) => c.id);
}

/** Accorde les nouveaux personnages gagnés ; rien pour un profil adulte. @returns {string[]} les ids nouveaux */
export function checkEarned(store) {
  const p = store.current();
  if (!p || p.kind !== 'enfant') return [];
  return earned(p).filter((id) => store.grant(id));
}

/** Les personnages possédés dont la révélation n'a pas encore été vue, dans l'ordre du catalogue. */
export function unseen(store) {
  const { owned, seen } = store.collection();
  return CHARACTERS.map((c) => c.id).filter((id) => Object.prototype.hasOwnProperty.call(owned, id) && !seen.includes(id));
}

/* comment gagner un personnage, une phrase par condition */
const HOW = {
  'kaze-dojo': 'Bats Kaze au dojo',
  'chapitre-1': 'Finis le chapitre 1',
  'chapitre-2': 'Finis le chapitre 2',
  'chapitre-3': 'Finis le chapitre 3',
  'boss-5': 'Réussis 5 morceaux',
  'etoiles-30': 'Gagne 30 étoiles',
  'serie-dojo': 'Fais une série de 30 au dojo'
};
const SOON_TEXT = 'Se gagne au mini-jeu d’échecs (bientôt)';

/** La phrase « comment l'obtenir » d'un personnage et son prix (null s'il ne s'achète pas). */
export function howToGet(c) {
  const g = (c && c.get) || {};
  if (Number.isInteger(g.buy) && !g.soon) return { text: g.buy + ' pièce' + (g.buy > 1 ? 's' : ''), price: g.buy };
  return { text: g.soon ? SOON_TEXT : HOW[g.earn] || 'À gagner en jouant', price: null };
}
