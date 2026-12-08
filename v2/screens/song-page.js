/* Page d'un morceau (#morceau-ID) : « Apprendre » (les étapes, #apprendre-ID) ou « Jouer » (tout au choix, #jouer-ID).
   Apprendre donne les étapes et les étoiles ; Jouer garde un record par version simplifiée.
   2.17 : « Apprendre la version Complète » (adulte) ouvre #apprendre-ID~c, avec sa progression et ses étoiles à elle. */
import { h, esc, ICON } from '../ui/dom.js';
import { songById as lookup } from '../songs/index.js';
import { songStagesFor } from '../lessons/stages.js';
import { learnPlan } from '../songs/parts.js';
import { versions, versionLabel } from '../songs/simplify.js';
import { openTools } from './song-tools.js';
import { fullOf } from '../songs/full.js';

const pct = (x) => Math.round(x * 100) + ' %';

/** l'état d'Apprendre : parties, étapes, étape en cours, Terminé ou Maîtrisé (plan : songs/parts.js) */
export function learnState(prog, kind, plan = null) {
  const steps = plan?.steps || [], skip = plan?.skip || 0;
  const n = (plan?.whole || songStagesFor(kind)).length;
  if (prog.stage >= n) return kind === 'adulte' && prog.best >= 0.95 ? 'Maîtrisé' : 'Terminé';
  if (steps.length && (prog.part || 0) < steps.length) {
    if (!prog.part && !prog.stage && !prog.tries.length) return plan.count + ' parties, puis ' + (n - skip) + ' étapes';
    return 'Partie ' + steps[prog.part].group.slice(1) + ' sur ' + plan.count;
  }
  if (prog.stage > skip || prog.tries.length || steps.length) return 'Étape ' + (Math.max(prog.stage, skip) - skip + 1) + ' sur ' + (n - skip);
  return n + ' étapes';
}

/* le dojo de Kaze (2.19) : record de points, ou l'invitation */
const dojoLine = (b) => (b.points ? 'Record ' + b.points.toLocaleString('fr-FR') + ' points' + (b.won ? ' · Kaze vaincu' : '') : 'Des shurikens sur les cibles, et Kaze à vaincre');

export function render(root, ctx, id) {
  const song = (ctx.songById || lookup)(id);
  if (!song) { ctx.go('#morceaux'); return null; }
  const kid = ctx.kid(), kind = kid ? 'enfant' : 'adulte', prog = ctx.store.song(id);
  const stars = [1, 2, 3].map((k) => ICON.star.replace('<svg', '<svg class="' + (k <= prog.stars ? 'on' : '') + '"')).join('');
  const records = versions(song).filter((v) => v.lvl > 0)
    .map((v) => ({ label: versionLabel(v.lvl, kid), best: ctx.store.song(v.song.id).best }))
    .filter((r) => r.best > 0);
  const full = kid ? null : fullOf(song), fp = full && ctx.store.song(full.id);
  const fullBtn = full ? '<button class="btn quiet choice-btn" id="learn-full"><b>Apprendre la version Complète</b><small>' +
    esc(learnState(fp, kind, learnPlan(full, kind))) + (fp.stars ? ' · ' + '★'.repeat(fp.stars) : '') +
    (prog.stage < songStagesFor(kind).length ? ' · Conseillé après l’original' : '') + '</small></button>' : '';

  h(root, '<header class="lbar play-head"><button class="icon-btn" id="close" aria-label="Retour aux morceaux">' + ICON.close + '</button>' +
    '<div class="ph-text"><b class="display">' + esc(song.title) + '</b><span>' + esc(song.by || '') + '</span></div></header>' +
    '<main class="song-page">' +
      '<div class="page-stars" role="img" aria-label="' + prog.stars + ' étoile' + (prog.stars > 1 ? 's' : '') + ' sur 3">' + stars + '</div>' +
      '<button class="btn choice-btn" id="learn"><b>Apprendre</b><small>' + esc(learnState(prog, kind, learnPlan(song, kind))) + '</small></button>' +
      '<button class="btn quiet choice-btn" id="play"><b>Jouer</b><small>' +
        (kid ? 'Pour le plaisir, en version facile ou normale' : 'Tu choisis la version, la vitesse et les aides') + '</small></button>' +
      '<button class="btn quiet choice-btn dojo-btn" id="dojo"><b>Dojo</b><small>' + esc(dojoLine(ctx.store.dojoBest(id))) + '</small></button>' + fullBtn +
      (kid ? '' : '<button class="btn quiet choice-btn" id="score"><b>Partition</b><small>En pages ou en défilement, avec le métronome</small></button>') +
      '<button class="link" id="tools">Travailler</button>' +
      (ctx.store.mine().includes(id) ? '<button class="link" id="remove">Retirer de mes morceaux</button>'
        : '<button class="link" id="add">Ajouter à mes morceaux</button>') +
      (records.length ? '<div class="free-records"><p class="muted">Jeu libre</p>' +
        records.map((r) => '<p>' + esc(r.label) + ' : ' + pct(r.best) + '</p>').join('') + '</div>' : '') +
    '</main>');

  root.querySelector('#learn').addEventListener('click', () => ctx.go('#apprendre-' + id));
  root.querySelector('#play').addEventListener('click', () => ctx.go('#jouer-' + id));
  root.querySelector('#dojo').addEventListener('click', () => ctx.go('#dojo-' + id));
  root.querySelector('#learn-full')?.addEventListener('click', () => ctx.go('#apprendre-' + full.id));
  root.querySelector('#score')?.addEventListener('click', () => ctx.go('#partition-' + id));
  root.querySelector('#tools').addEventListener('click', () => openTools(ctx, id));
  root.querySelector('#close').addEventListener('click', () => ctx.go('#morceaux'));
  /* retirer ne touche pas à la progression : si on le remet, on retrouve tout */
  const remove = () => { ctx.store.removeMine(id); ctx.go('#morceaux'); };
  root.querySelector('#remove')?.addEventListener('click', remove);
  root.querySelector('#add')?.addEventListener('click', (e) => {
    ctx.store.addMine(id);
    e.target.outerHTML = '<button class="link" id="remove">Retirer de mes morceaux</button>';
    root.querySelector('#remove').addEventListener('click', remove);
  });
  return () => document.querySelector('.sheet')?.remove();
}
