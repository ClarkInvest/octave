/* Le catalogue (2.12) : les morceaux de music.js (dans l'appli) et ceux du site, un fichier par morceau dans v2/catalogue/.
   Un fichier n'est rangé dans le téléphone (songs/library.js) qu'après vérification (checkSong).
   2.17 : un morceau peut porter sa version Complète (full, songs/full.js) et un numéro rev ; un rev plus grand dans l'index le fait retélécharger. */
import { checkFull } from './full.js';

export const GENRES = ['Classique', 'Traditionnel', 'Noël', 'Électro', 'Groove pop', 'Exercices'];
export const LEVELS = ['Débutant', 'Intermédiaire', 'Avancé', 'Expert'];
export const levelName = (n) => LEVELS[Math.min(Math.max(1, n | 0), 4) - 1];
export const CAT_BASE = 'catalogue/';

const OCTAVE = 'Création Octave', PD = 'Domaine public', TRAD = 'Mélodie traditionnelle';
/* les 12 morceaux de music.js (inchangé) : genre, auteur, licence, source */
const BUILTIN = {
  gamme: ['Exercices', OCTAVE, OCTAVE, 'Exercice écrit pour Octave'],
  cinq: ['Exercices', OCTAVE, OCTAVE, 'Exercice écrit pour Octave'],
  lune: ['Traditionnel', 'Traditionnel', PD, TRAD],
  jacques: ['Traditionnel', 'Traditionnel', PD, TRAD],
  lune2: ['Traditionnel', 'Traditionnel', PD, TRAD],
  marche: ['Groove pop', OCTAVE, OCTAVE, 'Écrit pour Octave'],
  riff: ['Groove pop', OCTAVE, OCTAVE, 'Écrit pour Octave'],
  nuit: ['Électro', OCTAVE, OCTAVE, 'Écrit pour Octave'],
  joie: ['Classique', 'Beethoven', PD, 'Symphonie n° 9 (1824)'],
  joie2: ['Classique', 'Beethoven', PD, 'Symphonie n° 9 (1824)'],
  elise: ['Classique', 'Beethoven', PD, 'Bagatelle WoO 59 (1810)'],
  jingle: ['Noël', 'Pierpont', PD, 'One Horse Open Sleigh (1857)']
};

const songsOfApp = () => window.Music?.SONGS || [];
export const isBuiltin = (id) => songsOfApp().some((s) => s.id === id);

/** les entrées du catalogue pour les morceaux de l'appli */
export function builtinEntries(songs = songsOfApp()) {
  return songs.map((s) => {
    const [genre, author, licence, source] = BUILTIN[s.id] || ['Exercices', OCTAVE, OCTAVE, 'Écrit pour Octave'];
    return { id: s.id, title: s.title, by: s.by || '', author, genre, level: s.level || 1, hands: s.lh ? 2 : 1, licence, source, builtin: true };
  });
}

const str = (v, max = 200) => typeof v === 'string' && v.trim() !== '' && v.length <= max;
const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const ID = /^[a-z0-9]{2,40}$/;

/* une partition se lit, chaque durée est un nombre positif, au moins une note */
function readable(text) {
  if (!str(text, 20000)) return false;
  try {
    if (text.trim().split(/\s+/).some((tok) => { const d = tok.split(':')[1]; return d !== undefined && !(parseFloat(d) > 0); })) return false;
    return window.Music.parse(text).notes.length > 0;
  } catch (e) { return false; }
}

/** vérifie un fichier de morceau ; ne garde que les champs connus. @returns {{ok:true, song:object}|{ok:false, error:string}} */
export function checkSong(raw) {
  const no = (error) => ({ ok: false, error });
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return no('pas un morceau');
  if (typeof raw.id !== 'string' || !ID.test(raw.id)) return no('identifiant');
  if (!str(raw.title, 80)) return no('titre');
  if (!readable(raw.rh)) return no('main droite illisible');
  if (raw.lh !== undefined && !readable(raw.lh)) return no('main gauche illisible');
  const bar = raw.bar === undefined ? 4 : raw.bar;
  if (!num(raw.tempo, 30, 240)) return no('tempo');
  if (!Number.isInteger(bar) || bar < 2 || bar > 6) return no('mesure');
  if (raw.pickup !== undefined && !(num(raw.pickup, 0, 6) && raw.pickup < bar)) return no('levée');
  if (!Number.isInteger(raw.level) || raw.level < 1 || raw.level > 4) return no('difficulté');
  if (!GENRES.includes(raw.genre)) return no('genre');
  if (!str(raw.source, 300) || !str(raw.licence, 80)) return no('source ou licence');
  const song = { id: raw.id, title: raw.title.trim(), by: str(raw.by, 80) ? raw.by : '', author: str(raw.author, 60) ? raw.author : (raw.by || ''),
    genre: raw.genre, level: raw.level, tempo: raw.tempo, rh: raw.rh, source: raw.source, licence: raw.licence };
  if (raw.lh !== undefined) song.lh = raw.lh;
  if (raw.bar !== undefined) song.bar = bar;
  if (raw.pickup) song.pickup = raw.pickup;
  if (str(raw.arrangement, 120)) song.arrangement = raw.arrangement;
  if (str(raw.desc, 400)) song.desc = raw.desc;
  if (raw.season === 'noel') song.season = 'noel';
  if (str(raw.kind, 20)) song.kind = raw.kind;
  if (raw.key && Number.isInteger(raw.key.tonic) && (raw.key.mode === 'maj' || raw.key.mode === 'min')) song.key = { tonic: raw.key.tonic, mode: raw.key.mode };
  if (Array.isArray(raw.parts) && raw.parts.every((n) => Number.isInteger(n) && n > 0)) song.parts = raw.parts.slice();
  if (raw.full !== undefined) { const f = checkFull(raw.full, bar, song.pickup || 0); if (f) song.full = f; }
  if (Number.isInteger(raw.rev) && raw.rev > 0) song.rev = raw.rev;
  /* 2.19 : annonces lues à voix haute au dojo, au début d'une mesure */
  if (Array.isArray(raw.cues)) {
    const cues = raw.cues.filter((c) => c && Number.isInteger(c.bar) && c.bar >= 1 && str(c.text, 60)).slice(0, 40).map((c) => ({ bar: c.bar, text: c.text }));
    if (cues.length) song.cues = cues;
  }
  return { ok: true, song };
}

/** vérifie une entrée de l'index ; @returns {object|null} */
export function checkEntry(e) {
  if (!e || typeof e !== 'object' || typeof e.id !== 'string' || !ID.test(e.id)) return null;
  if (!str(e.title, 80) || !GENRES.includes(e.genre) || !Number.isInteger(e.level) || e.level < 1 || e.level > 4) return null;
  if (e.hands !== 1 && e.hands !== 2) return null;
  if (typeof e.file !== 'string' || !/^[a-z0-9]+\.json$/.test(e.file)) return null;
  if (!str(e.source, 300) || !str(e.licence, 80)) return null;
  return { id: e.id, title: e.title, by: str(e.by, 80) ? e.by : '', author: str(e.author, 60) ? e.author : (e.by || ''), genre: e.genre,
    level: e.level, hands: e.hands, file: e.file, source: e.source, licence: e.licence, ...(str(e.arrangement, 120) ? { arrangement: e.arrangement } : {}),
    ...(Number.isInteger(e.rev) && e.rev > 0 ? { rev: e.rev } : {}) };
}

/* lit un fichier JSON ; « reseau » si on ne l'a pas, « fichier » s'il est illisible */
async function getJson(url, fetchFn) {
  let res;
  try { res = await fetchFn(url, { cache: 'no-cache' }); } catch (e) { throw new Error('reseau'); }
  if (!res || !res.ok) throw new Error('reseau');
  try { return await res.json(); } catch (e) { throw new Error('reseau'); }
}

/** l'index du site (sans les entrées abîmées ni les morceaux déjà dans l'appli) */
export async function fetchIndex({ fetchFn = fetch, base = CAT_BASE } = {}) {
  const idx = await getJson(base + 'index.json', fetchFn);
  if (!idx || !Array.isArray(idx.songs)) throw new Error('fichier');
  const seen = new Set();
  return idx.songs.map(checkEntry).filter((e) => e && !isBuiltin(e.id) && !seen.has(e.id) && seen.add(e.id));
}

/** télécharge un morceau, le vérifie et le range dans le tiroir */
export async function download(entry, { lib, fetchFn = fetch, base = CAT_BASE }) {
  const r = checkSong(await getJson(base + entry.file, fetchFn));
  if (!r.ok || r.song.id !== entry.id) throw new Error('fichier');
  lib.put(r.song);
  return r.song;
}

/** les morceaux de l'appli puis ceux du site, triés par difficulté puis par titre */
export function entries(builtins, remote = []) {
  const ids = new Set(builtins.map((e) => e.id));
  return [...builtins, ...remote.filter((e) => !ids.has(e.id))]
    .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title, 'fr'));
}

/** filtre ; une valeur vide = tous */
export function filterEntries(list, { genre = '', level = 0, author = '' } = {}) {
  return list.filter((e) => (!genre || e.genre === genre) && (!level || e.level === +level) && (!author || e.author === author));
}

/** les valeurs présentes, pour les filtres */
export function options(list) {
  return {
    genres: GENRES.filter((g) => list.some((e) => e.genre === g)),
    levels: [...new Set(list.map((e) => e.level))].sort((a, b) => a - b),
    authors: [...new Set(list.map((e) => e.author).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'))
  };
}

/** les morceaux d'une liste qui ne sont ni dans l'appli ni dans le tiroir */
export const missingIds = (ids, lib) => ids.filter((id) => !isBuiltin(id) && !lib.has(id));

/** télécharge ce qui manque, et retélécharge un morceau du tiroir plus ancien que l'index (rev) ;
    tiroir vide et rien qui manque = pas de réseau. @returns {Promise<{got:string[], failed:boolean}>} */
export async function syncMissing(ids, { lib, fetchFn = fetch, base = CAT_BASE }) {
  const need = missingIds(ids, lib);
  if (!need.length && !lib.all().length) return { got: [], failed: false };
  const got = [];
  let failed = false;
  try {
    const index = await fetchIndex({ fetchFn, base });
    const stale = (e) => lib.has(e.id) && (lib.get(e.id).rev || 1) < (e.rev || 1);
    for (const e of index.filter((x) => need.includes(x.id) || stale(x))) {
      try { await download(e, { lib, fetchFn, base }); got.push(e.id); } catch (err) { failed = true; }
    }
  } catch (e) { failed = true; }
  return { got, failed };
}
