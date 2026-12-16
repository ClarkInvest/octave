/* Accueil = le cours. Un seul gros bouton : la leçon à faire (la première pas encore réussie, 2 étoiles ou plus). */
import { h, esc, ICON, greeting } from '../ui/dom.js';
import { LESSONS, CHAPTERS, nextLesson, chapterOf, chapterLessons } from '../lessons/index.js';
import { boule, kaze } from '../ui/characters.js';
import { tourMap } from '../ui/tour.js';
import { tourClicks } from './parcours.js';
import { songById } from '../songs/index.js';
import { characterById, portrait } from '../rewards/collection.js';
import { FOUNDERS } from '../store-collect.js';
import { revealNew, closeReveal } from '../ui/reveal.js';
import { avatarFigure, avatarHead } from '../ui/avatar.js';

const BLACK = new Set([1, 3, 6, 8, 10]);
const NAME = ['Do', '', 'Ré', '', 'Mi', 'Fa', '', 'Sol', '', 'La', '', 'Si'];

/* mini clavier de la carte : les notes de la leçon allumées (une ou deux octaves selon la main) */
function miniKeyboard(lit) {
  const lo = Math.min(60, ...lit.map((m) => m - (m % 12))), hi = Math.max(71, ...lit);
  const whites = [];
  for (let m = lo; m <= hi; m++) if (!BLACK.has(m % 12)) whites.push(m);
  const n = whites.length, bw = 63 / n;
  const blacks = whites.slice(0, -1).map((m, i) => (BLACK.has((m + 1) % 12)
    ? '<span class="b" style="width:' + bw.toFixed(2) + '%;left:calc(' + ((i + 1) * 100 / n).toFixed(2) + '% - ' + (bw / 2).toFixed(2) + '%)"></span>' : '')).join('');
  return '<div class="mini-kbd" aria-hidden="true">' + whites.map((m) =>
    '<span class="w' + (lit.includes(m) ? ' on' : '') + '">' + (lit.includes(m) ? NAME[m % 12] : '') + '</span>').join('') + blacks + '</div>';
}

/* 2.19 : l'accueil enfant propose aussi le dojo de Kaze, sur le dernier morceau joué au dojo, sinon la ferme, sinon le premier morceau de sa liste (pas un exercice) */
export function dojoPick(store, find = songById) {
  const best = store.current()?.dojo?.best || {};
  const recent = Object.entries(best).filter(([sid]) => find(sid)).sort((a, b) => (b[1].at || 0) - (a[1].at || 0))[0];
  if (recent) return recent[0];
  if (find('ferme')) return 'ferme';
  const mine = (store.mine?.() || []).filter((sid) => find(sid));
  return mine.find((sid) => !/^exerc/.test(find(sid).kind || '')) || mine[0] || null;
}
function dojoCard(ctx) {
  const sid = dojoPick(ctx.store, ctx.songById || songById); if (!sid) return '';
  const song = (ctx.songById || songById)(sid), b = ctx.store.dojoBest(sid);
  return '<a class="dojo-card" id="dojo-card" href="#dojo-' + esc(sid) + '">' + kaze('defi') + '<div><small>Le dojo de Kaze</small><b>' + esc(song.title) + '</b>' +
    '<span>' + (b.points ? 'Record ' + b.points.toLocaleString('fr-FR') + ' points' : 'Shurikens et cibles : à toi de jouer !') + '</span></div>' + ICON.arrow + '</a>';
}

/* 2.22 : tant que l'avatar n'est pas fait, une carte l'invite à le créer (même gabarit que celle du dojo) */
function avatarCard(store) {
  if (store.avatar().made) return '';
  return '<a class="dojo-card avatar-card" id="avatar-card" href="#atelier">' + avatarHead(store) + '<div><small>Ton avatar</small><b>Crée ton avatar</b>' +
    '<span>Choisis ton visage et ta tenue</span></div>' + ICON.arrow + '</a>';
}

/* 2.21 : le compagnon choisi (possédé, connu, pas un Fondateur) ; sinon rien */
function companionOf(store) {
  const { companion } = store.collection();
  const c = companion && !FOUNDERS.includes(companion) && store.owns(companion) ? characterById(companion) : null;
  return c ? portrait(c, { mood: 'calme' }) : '';
}

const starsRow = (n) => '<div class="stars-mini" aria-label="' + n + ' étoiles sur 3">' + [1, 2, 3].map((k) => ICON.star.replace('<svg', '<svg class="' + (k <= n ? 'on' : '') + '"')).join('') + '</div>';

function card(L, prog, kid) {
  const started = prog.part > 0 || prog.stage > 0;
  const label = kid ? 'C’est parti !' : started ? 'Reprendre la leçon' : 'Commencer la leçon';
  return '<article class="lesson-card glass">' +
    '<div class="kicker">Leçon ' + L.n + (started ? ' <span class="resume">Reprendre</span>' : '') + '</div>' +
    '<h1 class="display">' + esc(L.title) + '</h1>' +
    '<p class="notion">' + esc(kid ? L.enfant.mission : L.notion) + '</p>' +
    '<p>' + L[kid ? 'enfant' : 'adulte'].minutes + ' minutes, puis le morceau : ' + esc(L.song.title) + '</p>' +
    (prog.stars ? starsRow(prog.stars) : '') + miniKeyboard(L.keys) +
    '<a class="btn" href="#lecon-' + L.id + '">' + ICON.play + esc(label) + '</a></article>';
}

function doneCard(ch, lessons) {
  const last = lessons[lessons.length - 1];
  return '<article class="lesson-card glass"><div class="kicker">Chapitre ' + ch.n + '</div>' +
    '<h1 class="display">Chapitre ' + ch.n + ' terminé</h1><p>Tu as réussi les ' + lessons.length + ' leçons. Le chapitre ' + (ch.n + 1) + ' arrive bientôt.</p>' +
    miniKeyboard(last.keys) + '<a class="btn" href="#jeu-' + last.id + '">' + ICON.play + 'Rejouer le concert</a></article>';
}

/* nom du chapitre dans le titre : « Chapitre 2, lire et compter » (enfant : « la salle des fêtes ») */
const chapterName = (c, kid) => 'Chapitre ' + c.n + ', ' + (kid ? c.kid : c.title).toLowerCase();

export function render(root, ctx) {
  const p = ctx.store.current(), kid = ctx.kid();
  const passed = (l) => ctx.store.lesson(l.id).stars >= 2;
  const todo = LESSONS.find((l) => !passed(l));
  /* le chapitre affiché : celui de la leçon à faire, ou le dernier quand tout est réussi */
  const ch = todo ? chapterOf(todo.id) : CHAPTERS[CHAPTERS.length - 1], mine = chapterLessons(ch);
  const doneCount = mine.filter(passed).length;
  const state = (l) => (passed(l) ? 'done' : l === todo ? 'now' : 'next');
  const steps = kid ? tourMap(mine, state)
    : '<div class="steps" aria-hidden="true">' + mine.map((l) => '<i class="' + (passed(l) ? 'done' : l === todo ? 'now' : '') + '"></i>').join('') + '</div>';
  /* la scène : Boule, puis le compagnon choisi, sinon Kaze dès qu'il a été battu une fois (une leçon à 2 étoiles) */
  const mate = kid ? companionOf(ctx.store) : '';
  const scene = kid ? '<div class="scene">' + boule('calme') + avatarFigure(ctx.store) + (mate || (LESSONS.some(passed) ? kaze('calme') : '')) + '</div>' : '';
  const next = todo && nextLesson(todo.id), nextCh = next && chapterOf(next.id);
  const after = !todo ? '' : !next ? 'C’est la dernière leçon du cours.'
    : nextCh !== ch ? 'C’est la dernière leçon du chapitre. Ensuite : ' + chapterName(nextCh, kid).replace('Chapitre', 'chapitre') + '.'
      : 'Ensuite : leçon ' + next.n + ', ' + next.title + '.';

  h(root,
    '<div class="top"><div class="hello">' + (kid ? '<a class="avatar" href="#atelier" aria-label="Mon avatar">' + avatarHead(ctx.store) + '</a>'
      : '<span class="avatar">' + esc(p.name[0].toUpperCase()) + '</span>') + '<b>' + greeting() + ' ' + esc(p.name) + '</b></div>' +
      (kid ? '<a class="coins" href="#boutique" aria-label="' + (p.coins || 0) + ' pièces, la boutique"><i></i>' + (p.coins || 0) + '</a>' : '') + '</div>' +
    (ctx.store.notice === 'corrupt' ? '<div class="banner" role="status"><span>Ta sauvegarde était abîmée, une copie a été gardée.</span><button aria-label="Fermer" id="nb">×</button></div>' : '') +
    '<section class="chapter' + (kid ? ' kid' : '') + '"><h2 aria-label="' + esc(chapterName(ch, kid)) + '"><small class="ch-n">Chapitre ' + ch.n + '</small>' +
      '<span class="ch-name">' + esc(kid ? ch.kid : ch.title) + '</span></h2>' +
      '<p class="muted">' + (doneCount ? doneCount + ' leçon' + (doneCount > 1 ? 's' : '') + ' réussie' + (doneCount > 1 ? 's' : '') + ' sur ' + ch.size : 'Leçon 1 sur ' + ch.size) + '</p>' +
      steps + scene + '<a class="btn quiet to-path" href="#parcours">' + ICON.route + '<span>Voir tout le parcours</span>' + ICON.arrow + '</a></section>' +
    (todo ? card(todo, ctx.store.lesson(todo.id), kid) : doneCard(ch, mine)) +
    (kid ? avatarCard(ctx.store) + dojoCard(ctx) : '') +
    (after ? '<p class="next muted">' + esc(after) + '</p>' : '') +
    '<div class="status ' + ctx.input.source() + '"><i></i>' + esc(ctx.input.label()) +
      (ctx.input.source() === 'midi' ? '' : '<a href="#cable">Le câble ne marche pas ?</a>') + '</div>');

  root.querySelector('#nb')?.addEventListener('click', () => { ctx.store.clearNotice(); ctx.refresh(); });
  if (kid) tourClicks(root, ctx);
  /* première visite d'un enfant : la voix lit la mission du jour */
  if (kid && todo && !sessionStorage.getItem('octave2.greeted')) {
    sessionStorage.setItem('octave2.greeted', '1');
    ctx.say('Salut ' + p.name + ' ! Ta mission : ' + todo.enfant.mission + ' Appuie sur C’est parti.');
  }
  /* les personnages gagnés en jouant, révélés au tick suivant (jamais pendant le montage ni un essai) */
  const reveal = kid ? setTimeout(() => revealNew(ctx).catch(() => {}), 0) : 0;
  return () => { clearTimeout(reveal); closeReveal(); ctx.voice.hush(); };
}
