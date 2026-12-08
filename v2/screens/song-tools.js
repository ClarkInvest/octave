/* Outils d'un morceau (onglet Morceaux) : la feuille « Travailler », la réécoute (#ecoute-ID) et la progression (#progres-ID).
   La boucle sur un passage a son écran : screens/loop.js (#boucle-ID). */
import { h, esc, ICON } from '../ui/dom.js';
import { songById as lookup, songPage } from '../songs/index.js';
import { createRecordings, scheduleNotes } from '../play/recorder.js';
import { buildTimeline, beatMs } from '../play/timeline.js';
import { renderKeyboard } from '../ui/keyboard.js';
import { progressSummary, progressChart } from '../ui/progress-chart.js';

const pct = (x) => Math.round(x * 100) + ' %';
/** les enregistrements, un seul objet pour toute l'appli (ctx garde le même) */
export const recordingsOf = (ctx) => ctx.recordings || (ctx.recordings = createRecordings());
const pid = (ctx) => ctx.store.current()?.id || '';

/** La feuille « Travailler » : boucle, réécoute, progression. */
export function openTools(ctx, id) {
  const has = !!recordingsOf(ctx).get(pid(ctx), id).last;
  const el = document.createElement('div');
  el.className = 'sheet';
  el.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="sh-t"><h3 class="display" id="sh-t">Travailler</h3>' +
    '<button class="btn" data-go="boucle">' + (ctx.kid() ? 'Entraînement en boucle' : 'Boucle sur un passage') + '</button>' +
    '<button class="btn quiet" data-go="ecoute"' + (has ? '' : ' disabled') + '>Réécouter mon essai</button>' +
    '<button class="btn quiet" data-go="progres">Ma progression</button>' +
    '<button class="link" data-a="no">Fermer</button></div>';
  el.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]')?.dataset.go;
    if (go) { el.remove(); ctx.go('#' + go + '-' + id); } else if (e.target === el || e.target.closest('[data-a]')) el.remove();
  });
  document.body.appendChild(el);
}

function shell(root, ctx, id, title, sub) {
  h(root, '<header class="lbar play-head"><button class="icon-btn" id="close" aria-label="Retour au morceau">' + ICON.close + '</button>' +
    '<div class="ph-text"><b class="display">' + esc(title) + '</b><span id="sub">' + esc(sub) + '</span></div></header>' +
    '<section class="tools-page" id="body"></section>');
  root.querySelector('#close').addEventListener('click', () => ctx.go(songPage(id)));
  return root.querySelector('#body');
}

/* ---------- Réécouter ---------- */
export const ecoute = {
  render(root, ctx, id) {
    const song = (ctx.songById || lookup)(id);
    if (!song) { ctx.go('#morceaux'); return null; }
    const { last, best } = recordingsOf(ctx).get(pid(ctx), id);
    const body = shell(root, ctx, id, 'Réécouter', song.title);
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    const sound = ctx.sound || window.Engine.sound;
    const btn = (k, label, rec) => '<button class="btn' + (k === 'last' ? '' : ' quiet') + '" id="' + k + '"' + (rec ? '' : ' disabled') + '>' + label + '</button>';
    body.innerHTML = (last ? '<p class="muted" id="what">Choisis ce que tu veux entendre.</p>'
      : '<p class="muted" id="what">Aucun essai enregistré pour l’instant : joue le morceau en rythme pour t’entendre ensuite.</p>') +
      '<div class="tool-btns">' + btn('last', 'Mon dernier essai' + (last ? ' (' + pct(last.acc) + ')' : ''), last) +
      btn('best', 'Mon meilleur essai' + (best ? ' (' + pct(best.acc) + ')' : ''), best) + btn('model', 'Le modèle puis moi', last) + '</div>' +
      '<div class="kbd-wrap"></div>';
    const tl = buildTimeline(song);
    const ms = tl.notes.map((n) => n.m);
    const kb = renderKeyboard(body.querySelector('.kbd-wrap'), { from: Math.min(48, ...ms), to: Math.max(72, ...ms) });
    const what = body.querySelector('#what');
    const stop = () => { timers.forEach(clearTimeout); timers.clear(); kb.setLit([]); };
    function play(rec, label, model = false) {
      stop();
      let notes = rec.notes, start = 0;
      if (model) {
        /* le morceau juste, à la vitesse de ton essai, puis ton essai */
        const beat = beatMs(rec.tempo || tl.tempo, rec.f || 1);
        const ref = tl.notes.map((n) => [n.m, Math.round(n.t * beat), Math.round((n.t + n.d * 0.9) * beat)]);
        start = Math.max(...ref.map((n) => n[2])) + 1500;
        notes = ref.concat(rec.notes.map(([m, s, e]) => [m, s + start, e + start]));
        later(() => { what.textContent = 'Et maintenant, toi.'; }, start);
      }
      what.textContent = model ? 'Le modèle…' : label + '…';
      const end = scheduleNotes(notes, { sound, kb, later });
      later(() => { what.textContent = 'Fini. Tu peux réécouter, ou retourner jouer.'; }, end + 300);
    }
    body.querySelector('#last').addEventListener('click', () => play(last, 'Ton dernier essai'));
    body.querySelector('#best').addEventListener('click', () => play(best, 'Ton meilleur essai'));
    body.querySelector('#model').addEventListener('click', () => play(last, '', true));
    return () => { stop(); kb.destroy(); };
  }
};

/* ---------- Ma progression ---------- */
export const progres = {
  render(root, ctx, id) {
    const song = (ctx.songById || lookup)(id);
    if (!song) { ctx.go('#morceaux'); return null; }
    const tries = ctx.store.song(id).tries;
    const body = shell(root, ctx, id, 'Ma progression', song.title);
    body.innerHTML = '<p class="progress-sum">' + esc(progressSummary(tries, { kid: ctx.kid() }).text) + '</p>' +
      (tries.length ? '<figure class="progress-fig"><figcaption class="muted">Précision de chaque essai, du plus ancien au plus récent. Les lignes : 2 et 3 étoiles.</figcaption>' +
        progressChart(tries) + '</figure>' : '') +
      '<a class="btn" href="' + esc(songPage(id)) + '">Jouer le morceau</a>';
    return null;
  }
};
