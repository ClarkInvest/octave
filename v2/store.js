/* Sauvegarde d'Octave 2 : localStorage, clé « octave2 », avec un numéro de schéma.
   Une sauvegarde illisible (ou venue d'une version plus récente) n'est jamais écrasée en silence :
   son texte brut est copié sous « octave2.corrupt » et l'appli repart à neuf en le signalant. */
import { freshCollect, collectApi } from './store-collect.js';
import { freshAvatar, avatarApi } from './store-avatar.js';

export const KEY = 'octave2';
export const SCHEMA = 11;
/* « Mes morceaux » de départ (schéma 7) : les 12 de music.js et les 6 chants de Noël du catalogue */
export const STARTER = ['gamme', 'lune', 'cinq', 'marche', 'riff', 'jacques', 'lune2', 'joie', 'jingle', 'joie2', 'nuit', 'elise',
  'ilestne', 'anges', 'sapin', 'wish', 'doucenuit', 'doucenuit2'];

const defaultInput = () => ({ source: 'auto', channel: 1, leftChannel: 1, lights: true, volume: 0.6, mic: false, out: '', lightSound: false, fall: true, metro: true, latency: {}, wait: true });
const fresh = () => ({ schema: SCHEMA, current: null, profiles: {}, input: defaultInput() });
const LESSON = { stars: 0, best: 0, at: 0, stage: 0, passes: 0, part: 0 };
const SONG = { stage: 0, passes: 0, stars: 0, best: 0, at: 0, part: 0 };
/* un morceau commencé avant les parties (schéma < 6) : ses parties sont considérées comme faites */
const PARTS_SKIPPED = 99;
const WEAK_MAX = 50, TRIES_MAX = 30;
/* les choix du jeu libre (#jouer-ID), par profil ; lus avec ces valeurs par défaut, sans migration */
const FREE = { lvl: 0, hands: 'both', mode: 'attente', factor: 0.85, lights: 'all', names: true };
/* tri et vue de « Mes morceaux » (mine) et du catalogue (cat), par profil (2.15) ; sans migration */
/* le pupitre (#partition-ID, 2.16), par profil ; le tempo est gardé morceau par morceau (bpm) ; sans migration */
const SHEET = { mode: 'pages', lvl: 0, metro: true, count: 1, accent: true, volume: 0.7, names: true, zoom: 1, bpm: {} };
const LIST = { sort: 'genre', view: 'cards', closed: [], hideMine: false }, LIST_SORTS = ['genre', 'level', 'author', 'az', 'prog'], LIST_VIEWS = ['cards', 'compact'];

/* schéma 1 → 2 : pièces, mesures ratées, et l'avancement dans chaque leçon (étape du morceau, réussites, partie) */
function to2(data) {
  Object.values(data.profiles || {}).forEach((p) => {
    if (typeof p.coins !== 'number') p.coins = 0;
    if (!Array.isArray(p.weak)) p.weak = [];
    p.lessons = p.lessons || {};
    Object.keys(p.lessons).forEach((id) => { p.lessons[id] = { ...LESSON, ...p.lessons[id] }; });
  });
  data.schema = 2;
  return data;
}

/* schéma 2 → 3 : l'onglet Morceaux (progression de chaque morceau, avec ses derniers essais) */
function to3(data) {
  Object.values(data.profiles || {}).forEach((p) => { if (!p.songs || typeof p.songs !== 'object') p.songs = {}; });
  data.schema = 3;
  return data;
}

/* schéma 3 → 4 : les lumières du LK-110 marchent sur le canal 1 (comme dans l'ancienne appli) ;
   les anciens réglages par défaut (4 et 3) passent au canal 1, un réglage choisi à la main est gardé */
function to4(data) {
  const i = data.input;
  if (i && i.channel === 4 && i.leftChannel === 3) { i.channel = 1; i.leftChannel = 1; }
  data.schema = 4;
  return data;
}

/* schéma 4 → 5 : chaque essai d'un morceau peut garder sa vitesse (f, facultatif) ; les anciens essais restent tels quels */
function to5(data) {
  data.schema = 5;
  return data;
}

/* schéma 5 → 6 : apprendre un morceau par parties (part = pas de parties réussis) ;
   un morceau déjà commencé (étape ou étoiles) n'a pas à refaire ses parties */
function to6(data) {
  Object.values(data.profiles || {}).forEach((p) => Object.values(p.songs || {}).forEach((s) => {
    if (s && typeof s === 'object') s.part = (s.stage > 0 || s.stars > 0) ? PARTS_SKIPPED : 0;
  }));
  data.schema = 6;
  return data;
}

/* schéma 6 → 7 : la liste « Mes morceaux » de chaque profil ; les morceaux de départ, puis ceux déjà commencés
   (sans le « ~fN » des versions simplifiées) ; les progressions ne bougent pas */
function to7(data) {
  Object.values(data.profiles || {}).forEach((p) => {
    const mine = [...STARTER];
    Object.keys(p.songs || {}).map((id) => id.split('~')[0]).forEach((id) => { if (!mine.includes(id)) mine.push(id); });
    p.mine = mine;
  });
  data.schema = 7;
  return data;
}

/* schéma 7 → 8 (2.17) : la version Complète a sa propre progression, songs['ID~c'] ; rien à transformer */
function to8(data) {
  data.schema = 8;
  return data;
}

/* schéma 8 → 9 (2.21) : la collection (boutique, album) ; chaque profil, adulte aussi, reçoit un collect frais
   avec Boule et Kaze ; les pièces et le reste ne bougent pas */
function to9(data) {
  Object.values(data.profiles || {}).forEach((p) => { if (p && typeof p === 'object' && (!p.collect || typeof p.collect !== 'object')) p.collect = freshCollect(); });
  data.schema = 9;
  return data;
}

/* schéma 9 → 10 (2.22) : l'avatar ; chaque profil, adulte aussi, reçoit un avatar de départ ; le reste ne bouge pas */
function to10(data) {
  Object.values(data.profiles || {}).forEach((p) => { if (p && typeof p === 'object' && (!p.avatar || typeof p.avatar !== 'object')) p.avatar = freshAvatar(); });
  data.schema = 10;
  return data;
}

/* schéma 10 → 11 (2.23) : l'étape en rythme à 70 % (r70) s'insère en 2e position chez l'adulte, pour les morceaux
   et les leçons L16 à L19 ; les étapes déjà passées avancent d'un cran : personne ne recule. Étoiles, parties, essais
   et profils enfant ne bougent pas. */
const R70_LESSONS = ['L16', 'L17', 'L18', 'L19'];
function to11(data) {
  Object.values(data.profiles || {}).forEach((p) => {
    if (!p || typeof p !== 'object' || p.kind !== 'adulte') return;
    Object.values(p.songs || {}).forEach((s) => { if (s && typeof s.stage === 'number' && s.stage >= 2) s.stage += 1; });
    R70_LESSONS.forEach((id) => { const l = p.lessons?.[id]; if (l && typeof l.stage === 'number' && l.stage >= 4) l.stage += 1; });
  });
  data.schema = 11;
  return data;
}

/** Passe une sauvegarde d'un schéma au suivant, jusqu'au schéma actuel. */
export function migrate(data) {
  if (!data || typeof data !== 'object' || typeof data.schema !== 'number') throw new Error('schema-inconnu');
  if (data.schema > SCHEMA) throw new Error('schema-futur');
  if (data.schema < 2) data = to2(data);
  if (data.schema < 3) data = to3(data);
  if (data.schema < 4) data = to4(data);
  if (data.schema < 5) data = to5(data);
  if (data.schema < 6) data = to6(data);
  if (data.schema < 7) data = to7(data);
  if (data.schema < 8) data = to8(data);
  if (data.schema < 9) data = to9(data);
  if (data.schema < 10) data = to10(data);
  if (data.schema < 11) data = to11(data);
  return data;
}

/**
 * @typedef {{stars:number, best:number, at:number, stage:number, passes:number, part:number}} LessonProgress
 * @typedef {{stage:number, passes:number, stars:number, best:number, at:number, part:number, tries:{at:number, acc:number, stage:number, f?:number}[]}} SongProgress
 * @typedef {{ id:string, name:string, kind:'adulte'|'enfant', createdAt:number, voice:boolean, coins:number,
 *             weak:{lesson:string, bar:number, misses:number, at:number}[], lessons: Object<string, LessonProgress>,
 *             songs: Object<string, SongProgress>,
 *             collect: {owned:Object<string, number>, seen:string[], companion:string|null, accent:string},
 *             avatar: import('./store-avatar.js').Avatar }} Profile
 */
export function createStore(storage = localStorage) {
  let notice = null;
  let data;
  const raw = storage.getItem(KEY);
  if (raw === null) data = fresh();
  else {
    try {
      data = migrate(JSON.parse(raw));
      data.input = { ...defaultInput(), ...(data.input || {}) };
      data.profiles = data.profiles || {};
    } catch (e) {
      storage.setItem(KEY + '.corrupt', raw);
      data = fresh();
      notice = 'corrupt';
    }
  }
  const blank = (p) => ({ id: p.id, name: p.name, kind: p.kind, createdAt: p.createdAt, voice: p.voice, coins: 0, weak: [], lessons: {}, songs: {},
    mine: Array.isArray(p.mine) ? p.mine : [...STARTER], collect: freshCollect(), avatar: freshAvatar() });

  const store = {
    data,
    get notice() { return notice; },
    clearNotice() { notice = null; },
    save() { storage.setItem(KEY, JSON.stringify(data)); },
    /** @returns {Profile|null} */
    current() { return (data.current && data.profiles[data.current]) || null; },
    /** @returns {Profile} */
    addProfile(name, kind) {
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const p = blank({ id, name: String(name).trim() || 'Pianiste', kind: kind === 'enfant' ? 'enfant' : 'adulte', createdAt: Date.now(), voice: true });
      data.profiles[id] = p;
      data.current = id;
      store.save();
      return p;
    },
    /** change de profil ; un id inconnu ne change rien. @returns {boolean} */
    switchProfile(id) {
      if (!data.profiles[id]) return false;
      data.current = id;
      store.save();
      return true;
    },
    /** @returns {LessonProgress} */
    lesson(id) { return { ...LESSON, ...(store.current()?.lessons[id] || {}) }; },
    recordLesson(lessonId, { stars, best }) {
      const p = store.current(); if (!p) return;
      const old = store.lesson(lessonId);
      p.lessons[lessonId] = { ...old, stars: Math.max(old.stars, stars), best: Math.max(old.best, best), at: Date.now() };
      store.save();
    },
    /** stage garde le maximum ; passes et part sont remplacés */
    setProgress(lessonId, { stage, passes, part }) {
      const p = store.current(); if (!p) return;
      const l = store.lesson(lessonId);
      if (typeof stage === 'number') l.stage = Math.max(l.stage, stage);
      if (typeof passes === 'number') l.passes = passes;
      if (typeof part === 'number') l.part = part;
      p.lessons[lessonId] = l;
      store.save();
    },
    /** @returns {SongProgress} */
    song(id) {
      const s = store.current()?.songs?.[id] || {};
      return { ...SONG, ...s, tries: (s.tries || []).slice() };
    },
    /* écrit la progression d'un morceau (le profil a toujours songs depuis le schéma 3) */
    putSong(id, s) { const p = store.current(); if (!p) return; p.songs = p.songs || {}; p.songs[id] = s; store.save(); },
    /** stage et part gardent le maximum ; passes est remplacé */
    setSongProgress(id, { stage, passes, part }) {
      const s = store.song(id);
      if (typeof stage === 'number') s.stage = Math.max(s.stage, stage);
      if (typeof part === 'number') s.part = Math.max(s.part, part);
      if (typeof passes === 'number') s.passes = passes;
      store.putSong(id, s);
    },
    recordSong(id, { stars, best }) {
      const s = store.song(id);
      store.putSong(id, { ...s, stars: Math.max(s.stars, stars), best: Math.max(s.best, best), at: Date.now() });
    },
    /** un essai de plus (le plus récent en premier, 30 au plus) */
    addTry(id, { acc, stage, f }) {
      const s = store.song(id);
      s.tries = [{ at: Date.now(), acc, stage, ...(typeof f === 'number' ? { f } : {}) }, ...s.tries].slice(0, TRIES_MAX);
      store.putSong(id, s);
    },
    addWeak({ lesson, bar, misses }) {
      const p = store.current(); if (!p) return;
      p.weak = [{ lesson, bar, misses, at: Date.now() }, ...p.weak.filter((w) => !(w.lesson === lesson && w.bar === bar))].slice(0, WEAK_MAX);
      store.save();
    },
    /** « Mes morceaux » du profil, dans l'ordre d'ajout (une copie) */
    mine() { return (store.current()?.mine || []).slice(); },
    addMine(id) { const p = store.current(); if (!p) return; p.mine = p.mine || []; if (!p.mine.includes(id)) { p.mine.push(id); store.save(); } },
    /** retire de la liste ; la progression du morceau est gardée */
    removeMine(id) { const p = store.current(); if (!p) return; p.mine = (p.mine || []).filter((x) => x !== id); store.save(); },
    /** dojo de Kaze (2.19) : réglages et records, dans profile.dojo, lus avec des valeurs par défaut (sans migration) */
    dojoPrefs() {
      const p = store.current(), d = p?.dojo?.prefs || {};
      const out = { lvl: 0, hands: 'd', mode: 'rythme', factor: p?.kind === 'enfant' ? 0.8 : 1 };
      if (Number.isInteger(d.lvl) && d.lvl >= -1 && d.lvl <= 2) out.lvl = d.lvl;
      if (d.hands === 'd' || d.hands === 'both') out.hands = d.hands;
      if (d.mode === 'rythme' || d.mode === 'attente') out.mode = d.mode;
      if (Number.isFinite(d.factor)) out.factor = Math.round(Math.min(1.2, Math.max(0.5, d.factor)) * 100) / 100;
      return out;
    },
    setDojoPrefs(patch) {
      const p = store.current(); if (!p) return;
      const cur = store.dojoPrefs(), next = { ...cur };
      if (Number.isInteger(patch.lvl) && patch.lvl >= -1 && patch.lvl <= 2) next.lvl = patch.lvl;
      if (patch.hands === 'd' || patch.hands === 'both') next.hands = patch.hands;
      if (patch.mode === 'rythme' || patch.mode === 'attente') next.mode = patch.mode;
      if (Number.isFinite(patch.factor)) next.factor = Math.round(Math.min(1.2, Math.max(0.5, patch.factor)) * 100) / 100;
      p.dojo = { ...(p.dojo || {}), prefs: next }; store.save();
    },
    dojoBest(id) {
      const b = store.current()?.dojo?.best?.[id] || {};
      /* wonCombat et comboCombat (2.21) : champs facultatifs, lus avec des valeurs par défaut ; un vieux record n'en a pas */
      return { points: Number.isFinite(b.points) ? b.points : 0, combo: Number.isFinite(b.combo) ? b.combo : 0, won: b.won === true, at: Number.isFinite(b.at) ? b.at : 0,
        wonCombat: b.wonCombat === true, comboCombat: Number.isFinite(b.comboCombat) ? b.comboCombat : 0 };
    },
    /** garde le meilleur score et la meilleure série ; won reste vrai une fois gagné. Le Combat (mode « rythme ») garde aussi
        sa victoire et sa série à part (wonCombat, comboCombat) : en Entraînement, rien ne se rate, ça ne débloque rien.
        @returns {boolean} nouveau record de points */
    recordDojo(id, { points = 0, combo = 0, won = false, mode = null }) {
      const p = store.current(); if (!p) return false;
      const b = store.dojoBest(id), record = points > b.points;
      const best = { ...(p.dojo?.best || {}) };
      best[id] = { points: Math.max(b.points, points), combo: Math.max(b.combo, combo), won: b.won || !!won, at: Date.now() };
      const old = p.dojo?.best?.[id] || {};
      if (mode === 'rythme' || old.wonCombat !== undefined || old.comboCombat !== undefined) {
        const fight = mode === 'rythme';
        best[id].wonCombat = b.wonCombat || (fight && !!won);
        best[id].comboCombat = Math.max(b.comboCombat, fight ? combo : 0);
      }
      p.dojo = { ...(p.dojo || {}), best }; store.save();
      return record;
    },
    freePrefs() { return { ...FREE, ...(store.current()?.free || {}) }; },
    setFreePrefs(patch) { const p = store.current(); if (p) { p.free = { ...store.freePrefs(), ...patch }; store.save(); } },
    sheetPrefs() { const s = { ...SHEET, ...(store.current()?.sheet || {}) }; s.bpm = { ...s.bpm }; return s; },
    setSheetPrefs(patch = {}) {
      const p = store.current(); if (!p) return;
      const s = store.sheetPrefs(), bool = (k) => { if (typeof patch[k] === 'boolean') s[k] = patch[k]; };
      if (['pages', 'scroll'].includes(patch.mode)) s.mode = patch.mode;
      if ([-1, 0, 1, 2].includes(patch.lvl)) s.lvl = patch.lvl;
      if (Number.isInteger(patch.count) && patch.count >= 0 && patch.count <= 4) s.count = patch.count;
      if (typeof patch.volume === 'number' && patch.volume >= 0 && patch.volume <= 1) s.volume = Math.round(patch.volume * 100) / 100;
      if ([0.8, 1, 1.25].includes(patch.zoom)) s.zoom = patch.zoom;
      bool('metro'); bool('accent'); bool('names');
      Object.entries(patch.bpm || {}).forEach(([id, n]) => {
        if (n === null) delete s.bpm[id];
        else if (Number.isInteger(n) && n >= 30 && n <= 200) s.bpm[id] = n;
      });
      p.sheet = s; store.save();
    },
    listPrefs(where) { const l = { ...LIST, ...(store.current()?.lists?.[where] || {}) }; l.closed = l.closed.slice(); return l; },
    /* closed : les groupes repliés (« tri:titre ») ; hideMine : le catalogue cache les morceaux de ma liste */
    setListPrefs(where, { sort, view, closed, hideMine } = {}) {
      const p = store.current(); if (!p) return;
      const next = store.listPrefs(where);
      if (LIST_SORTS.includes(sort)) next.sort = sort;
      if (LIST_VIEWS.includes(view)) next.view = view;
      if (Array.isArray(closed)) next.closed = closed.filter((x) => typeof x === 'string' && x.length <= 80).slice(0, 80);
      if (typeof hideMine === 'boolean') next.hideMine = hideMine;
      p.lists = { ...(p.lists || {}), [where]: next }; store.save();
    },
    addCoins(n) { const p = store.current(); if (p) { p.coins = (p.coins || 0) + n; store.save(); } },
    setVoice(on) { const p = store.current(); if (p) { p.voice = !!on; store.save(); } },
    resetProfile() {
      const p = store.current(); if (!p) return;
      data.profiles[p.id] = blank(p);
      store.save();
    },
    setInput(patch) { Object.assign(data.input, patch); store.save(); },
    /** décalage du jeu d'une source (midi, micro, ecran), en ms ; 0 si absent ou abîmé (2.18.1) */
    latency(src) { const v = data.input.latency?.[src]; return Number.isFinite(v) ? v : 0; },
    setLatency(src, ms) {
      const all = data.input.latency && typeof data.input.latency === 'object' ? { ...data.input.latency } : {};
      const v = Math.max(-250, Math.min(250, Math.round(ms || 0)));
      if (v) all[src] = v; else delete all[src];
      data.input.latency = all; store.save();
    }
  };
  Object.assign(store, collectApi(store));
  Object.assign(store, avatarApi(store));
  return store;
}
