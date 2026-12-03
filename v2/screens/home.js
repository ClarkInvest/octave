/* Accueil = le cours. Un seul gros bouton : la leçon à faire. */
import { h, esc, ICON, greeting } from '../ui/dom.js';
import { LESSONS, CHAPTERS } from '../lessons/index.js';

/* mini clavier de la carte : Do à Si, les notes de la leçon allumées */
function miniKeyboard(lit) {
  const W = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'], MIDI = [60, 62, 64, 65, 67, 69, 71];
  const blacks = [1, 2, 4, 5, 6].map((i) => '<span class="b" style="left:calc(' + (i * 100 / 7) + '% - 4.5%)"></span>').join('');
  return '<div class="mini-kbd" aria-hidden="true">' + W.map((n, i) =>
    '<span class="w' + (lit.includes(MIDI[i]) ? ' on' : '') + '">' + (lit.includes(MIDI[i]) ? n : '') + '</span>').join('') + blacks + '</div>';
}

export function render(root, ctx) {
  const p = ctx.store.current(), kid = ctx.kid();
  const ch = CHAPTERS[0];
  const todo = LESSONS.find((l) => !((p.lessons[l.id]?.stars || 0) >= 2));
  const L = todo || LESSONS[LESSONS.length - 1];
  const rec = p.lessons[L.id];
  const doneCount = LESSONS.filter((l) => (p.lessons[l.id]?.stars || 0) >= 2).length;
  const replay = !todo;
  const steps = Array.from({ length: ch.size }, (_, i) => '<i class="' + (i < doneCount ? 'done' : i === doneCount && !replay ? 'now' : '') + '"></i>').join('');
  const label = replay ? 'Rejouer la leçon 1' : kid ? 'C’est parti !' : 'Jouer la leçon';
  const stars = rec ? '<div class="stars-mini" aria-label="' + rec.stars + ' étoiles sur 3">' + [1, 2, 3].map((n) => ICON.star.replace('<svg', '<svg class="' + (n <= rec.stars ? 'on' : '') + '"')).join('') + '</div>' : '';
  const status = ctx.input.source();

  h(root,
    '<div class="top"><div class="hello"><span class="avatar">' + esc(p.name[0].toUpperCase()) + '</span><b>' + greeting() + ' ' + esc(p.name) + '</b></div></div>' +
    (ctx.store.notice === 'corrupt' ? '<div class="banner" role="status"><span>Ta sauvegarde était abîmée, une copie a été gardée.</span><button aria-label="Fermer" id="nb">×</button></div>' : '') +
    '<section class="chapter"><h2>Chapitre ' + ch.n + ', ' + ch.title.toLowerCase() + '</h2>' +
      '<p class="muted">' + (doneCount ? doneCount + ' leçon' + (doneCount > 1 ? 's' : '') + ' réussie' + (doneCount > 1 ? 's' : '') + ' sur ' + ch.size : 'Leçon 1 sur ' + ch.size) + '</p>' +
      '<div class="steps" aria-hidden="true">' + steps + '</div></section>' +
    '<article class="lesson-card">' +
      '<div class="kicker">Leçon ' + L.id.slice(1) + '</div>' +
      '<h1 class="display">' + esc(L.title) + '</h1>' +
      '<p>' + L.minutes + ' minutes, et un petit morceau à la fin</p>' + stars +
      miniKeyboard([60, 62, 64]) +
      '<a class="btn" href="#lecon-' + L.id + '">' + ICON.play + esc(label) + '</a>' +
    '</article>' +
    '<p class="next muted">' + (replay ? 'Leçon 2 bientôt : Fa et Sol, la main entière.' : 'Ensuite : leçon 2, Fa et Sol (bientôt).') + '</p>' +
    '<div class="status ' + status + '"><i></i>' + esc(ctx.input.label()) + '</div>');

  root.querySelector('#nb')?.addEventListener('click', () => { ctx.store.clearNotice(); ctx.refresh(); });
  /* première visite d'un enfant : la voix lit la leçon du jour */
  if (kid && !sessionStorage.getItem('octave2.greeted')) {
    sessionStorage.setItem('octave2.greeted', '1');
    ctx.say('Salut ' + p.name + ' ! Aujourd’hui : ' + L.title + '. Appuie sur C’est parti.');
  }
  return () => ctx.voice.hush();
}
