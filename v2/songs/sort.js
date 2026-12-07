/* Tris et recherche des listes de morceaux (2.15) : « Mes morceaux » et le catalogue.
   Une entrée a au moins id, title, genre, level, author (by en plus pour la recherche). */
import { GENRES, LEVELS, levelName, builtinEntries } from './catalog.js';

/** les tris, toujours écrits en toutes lettres */
export const SORTS = [['genre', 'par genre'], ['level', 'par difficulté'], ['author', 'par auteur'], ['az', 'de A à Z'], ['prog', 'par progression']];
const ALLOWED = { mine: { adulte: ['genre', 'level', 'author', 'az', 'prog'], enfant: ['genre', 'prog'] },
  cat: { adulte: ['genre', 'level', 'author', 'az'], enfant: ['genre', 'level'] } };

/** les tris permis : where = 'mine' ou 'cat' */
export const sortsFor = (where, kid) => ALLOWED[where][kid ? 'enfant' : 'adulte'].slice();

/* la saison de Noël : du 1er novembre au 6 janvier */
export const inSeason = (d) => d.getMonth() >= 10 || (d.getMonth() === 0 && d.getDate() <= 6);

/** minuscules, sans accents */
export const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const byTitle = (a, b) => a.title.localeCompare(b.title, 'fr');
const byLevel = (a, b) => (a.level || 1) - (b.level || 1) || byTitle(a, b);
const PROG = [['now', 'En cours'], ['new', 'Pas encore commencés'], ['done', 'Finis']];

function bucket(list, key, order) {
  const m = new Map();
  list.forEach((e) => { const k = key(e); if (!m.has(k)) m.set(k, []); m.get(k).push(e); });
  return order(m).filter((k) => m.has(k)).map((k) => ({ key: k, items: m.get(k) }));
}

/** les groupes d'une liste : [{ title, items }] ; un tri inconnu = par genre.
    progress(id) → 'now' | 'new' | 'done' (tri par progression) */
export function groupList(list, sort, { date = new Date(), progress = () => 'new' } = {}) {
  if (sort === 'az') return [{ title: 'De A à Z', items: [...list].sort(byTitle) }];
  if (sort === 'level') {
    return bucket([...list].sort(byTitle), (e) => levelName(e.level), () => LEVELS).map((g) => ({ title: g.key, items: g.items }));
  }
  if (sort === 'author') {
    return bucket([...list].sort(byLevel), (e) => e.author || 'Inconnu', (m) => [...m.keys()].sort((a, b) => a.localeCompare(b, 'fr')))
      .map((g) => ({ title: g.key, items: g.items }));
  }
  if (sort === 'prog') {
    return bucket([...list].sort(byLevel), (e) => progress(e.id), () => PROG.map((p) => p[0]))
      .map((g) => ({ title: PROG.find((p) => p[0] === g.key)[1], items: g.items }));
  }
  const rest = GENRES.filter((g) => g !== 'Noël');
  const order = inSeason(date) ? ['Noël', ...rest] : [...rest, 'Noël'];
  const genreOf = (e) => (GENRES.includes(e.genre) ? e.genre : 'Exercices');
  return bucket([...list].sort(byLevel), genreOf, () => order).map((g) => ({ title: g.key, items: g.items }));
}

/** recherche dans le titre, l'auteur et le genre, sans tenir compte des accents ni des majuscules */
export function searchEntries(list, q) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list.filter((e) => { const t = fold([e.title, e.by, e.author, e.genre].join(' ')); return words.every((w) => t.includes(w)); });
}

/** « À découvrir » : un morceau qui n'est pas dans la liste, le même toute la journée ; null s'il n'y en a pas */
export function featured(list, mine, date = new Date()) {
  const out = list.filter((e) => !mine.includes(e.id)).sort((a, b) => a.id.localeCompare(b.id));
  if (!out.length) return null;
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return out[(day * 7 + 3) % out.length];
}

/** les morceaux de music.js et du tiroir, avec genre, auteur et difficulté pour les tris */
export function withMeta(songs) {
  const meta = new Map(builtinEntries().map((e) => [e.id, e]));
  return songs.map((s) => {
    const m = meta.get(s.id);
    return { id: s.id, title: s.title, by: s.by || '', level: s.level || 1, genre: m?.genre || s.genre || 'Exercices',
      author: m?.author || s.author || s.by || '', hands: s.lh ? 2 : 1, song: s };
  });
}
