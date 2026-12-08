/* Démarrage d'Octave 2 : sauvegarde, entrée, voix, routeur par hash (#ecran-param). */
import { createStore } from './store.js';
import { initInput } from './input.js';
import { createVoice } from './voice.js';
import { ICON } from './ui/dom.js';
import * as welcome from './screens/welcome.js';
import * as home from './screens/home.js';
import * as lesson from './screens/lesson.js';
import * as partition from './screens/partition.js';
import * as result from './screens/result.js';
import * as play from './screens/play.js';
import * as me from './screens/me.js';
import * as soon from './screens/soon.js';
import * as cable from './screens/cable.js';
import * as latency from './screens/latency.js';
import * as dojo from './screens/dojo.js';
import * as songPlay from './screens/song-play.js';
import * as songPage from './screens/song-page.js';
import * as free from './screens/free.js';
import * as songs from './screens/songs.js';
import * as loop from './screens/loop.js';
import * as catalogue from './screens/catalogue.js';
import * as parcours from './screens/parcours.js';
import * as collection from './screens/collection.js';
import * as shop from './screens/shop.js';
import { ecoute, progres } from './screens/song-tools.js';
import { createJournal, watch } from './signal/journal.js';
import { createReports } from './signal/reports.js';
import { setupReport, reportProblem } from './ui/report.js';
import { library } from './songs/library.js';
import { syncMissing } from './songs/catalog.js';
import { ACCENTS } from './rewards/shop.js';

export const ROUTES = { bienvenue: welcome, nouveau: welcome, accueil: home, lecon: lesson, jeu: play, morceau: songPage, apprendre: songPlay, jouer: free, resultat: result, moi: me, morceaux: songs, catalogue, famille: soon, cable, decalage: latency, dojo, boucle: loop, ecoute, progres, parcours, partition, collection, boutique: shop };
/* l'onglet allumé pour les écrans qui ne sont pas des onglets */
const TAB_OF = { cable: 'moi', decalage: 'moi', catalogue: 'morceaux', parcours: 'accueil', boutique: 'collection' };
/* le petit bouton « Signaler un problème », sur les écrans à onglets seulement (jamais pendant un essai) */
const BUG = '<button class="bug" data-nocapture aria-label="Signaler un problème">' + ICON.bug + '</button>';
export const TABS = [
  { name: 'accueil', label: 'Cours', icon: 'cours' },
  { name: 'morceaux', label: 'Morceaux', icon: 'morceaux' },
  { name: 'famille', label: 'Famille', icon: 'famille' },
  { name: 'moi', label: 'Moi', icon: 'moi' }
];
/* 2.21 : l'enfant a « Collection » à la place de « Famille » (l'adulte garde Famille) */
export const tabsFor = (kid) => (kid ? TABS.map((t) => (t.name === 'famille' ? { name: 'collection', label: 'Collection', icon: 'collection' } : t)) : TABS);
const FULLSCREEN = ['bienvenue', 'nouveau', 'lecon', 'jeu', 'morceau', 'apprendre', 'jouer', 'resultat', 'boucle', 'ecoute', 'progres', 'partition', 'dojo'];

/* 2.21 : la couleur de l'appli de l'enfant. Une couleur inconnue ou plus possédée (vieille sauvegarde) retombe sur magenta. */
export function accentOf(store) {
  const { accent } = store.collection();
  return accent !== 'magenta' && store.owns(accent) && ACCENTS.some((a) => a.id === accent) ? accent : 'magenta';
}

export function parse(hash) {
  const s = String(hash || '').replace(/^#/, '');
  if (!s) return { name: 'accueil', arg: '' };
  const i = s.indexOf('-');
  return i < 0 ? { name: s, arg: '' } : { name: s.slice(0, i), arg: s.slice(i + 1) };
}

export function resolve(name, store) {
  if (!store.current()) return 'bienvenue';
  if (name === 'bienvenue' || !ROUTES[name]) return 'accueil';
  const kid = store.current().kind === 'enfant';
  if ((name === 'collection' || name === 'boutique') && !kid) return 'accueil';
  if (name === 'famille' && kid) return 'collection';
  return name;
}

function tabbar(active, kid) {
  return '<nav class="tabs" aria-label="Navigation">' + tabsFor(kid).map((t) =>
    '<a href="#' + t.name + '"' + (t.name === active ? ' aria-current="page"' : '') + '>' + ICON[t.icon] + '<span>' + t.label + '</span></a>').join('') + '</nav>';
}

export function start() {
  window.OCTAVE_SOUNDS = '../sounds/';
  const journal = createJournal();
  watch(journal);
  journal.add('ouverture', (location.hash || '#accueil') + ' · ' + self.OCTAVE_VERSION);
  const app = document.getElementById('app');
  const store = createStore();
  const voice = createVoice();
  let cleanup = null, current = '';
  const ctx = {
    store, voice,
    kid: () => store.current()?.kind === 'enfant',
    say: (t) => voice.say(t, { kid: ctx.kid() }),
    go: (hash) => { if (location.hash === hash) route(); else location.hash = hash; },
    refresh: () => route(),
    journal, reports: createReports(),
    report: () => reportProblem().then((r) => { if (r === 'saved' && current === 'moi') route(); })
  };
  setupReport(ctx);
  ctx.input = initInput({ store, onChange: () => { if (current === 'accueil' || current === 'moi') route(); } });
  if (store.data.input.mic) ctx.input.setMic(true).catch(() => {});

  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    const { name, arg } = parse(location.hash);
    const target = resolve(name, store);
    if (target !== name && !(name === 'accueil' && target === 'accueil')) { history.replaceState(null, '', '#' + target); }
    current = target;
    const p = store.current();
    document.documentElement.dataset.kind = p?.kind || 'adulte';
    if (p?.kind === 'enfant') document.documentElement.dataset.accent = accentOf(store);
    else delete document.documentElement.dataset.accent;
    voice.setEnabled(p ? p.voice !== false : true);
    const full = FULLSCREEN.includes(target);
    app.className = 'app' + (target === 'lecon' || target === 'jeu' || target === 'apprendre' || target === 'jouer' || target === 'boucle' ? ' lesson' : target === 'partition' ? ' score' : target === 'dojo' ? ' lesson dojo-app' : '');
    app.innerHTML = full ? '' : '<main class="page" id="page"></main>' + BUG + tabbar(TAB_OF[target] || target, p?.kind === 'enfant');
    app.querySelector('.bug')?.addEventListener('click', ctx.report);
    const root = full ? app : app.querySelector('#page');
    cleanup = ROUTES[target].render(root, ctx, arg || target) || null;
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();

  /* en ligne, télécharge sans bruit les morceaux des listes qui manquent (les chants de Noël après la 2.12) */
  const ids = [...new Set(Object.values(store.data.profiles).flatMap((p) => p.mine || []))];
  syncMissing(ids, { lib: library() }).then((r) => { if (r.got.length && current === 'morceaux') route(); }).catch(() => {});

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

if (document.getElementById('app')) start();
