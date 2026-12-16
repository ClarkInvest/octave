/* La feuille « Pause » (pendant un essai) ou « Réglages » (entre deux essais), qui monte du bas.
   Cet essai : vitesse (50 à 120 %, par 5 %), lumières, noms. Toujours : lumières du Casio, notes qui tombent, métronome.
   Un réglage qui change l'essai remplace « Reprendre » par « Recommencer avec ces réglages ».
   Enfant : peu de choix (reprendre, recommencer, plus lent ou plus vite, lumières du Casio, quitter). */
import { esc, seg } from './dom.js';
import { reportProblem } from './report.js';

const MIN = 0.5, MAX = 1.2, STEP = 0.05;
const pct = (x) => Math.round(x * 100) + ' %';
const LIGHTS = [['all', 'Toutes'], ['first', 'Une par mesure'], ['none', 'Aucune']];
/* 2.23 : « M’attendre si je me trompe » (adulte, seulement si prefs.wait est fourni) ; il ne change pas l'essai */
const PREFS = [['lights', 'Lumières du Casio'], ['fall', 'Notes qui tombent'], ['metro', 'Métronome'], ['wait', 'M’attendre si je me trompe']];
const NOW = ['lights', 'wait']; /* réglages qui agissent tout de suite, sans recommencer */

/**
 * @param {{ kid:boolean, playing:boolean, trial:{factor:number, lights:string, names:boolean}|null,
 *   prefs:{lights:boolean, fall:boolean, metro:boolean, wait?:boolean}, helped:((t)=>boolean)|null, quitLabel?:string,
 *   onResume():void, onRestart(t):void, onClose(t):void, onQuit():void, onPref(key, value):void }} o
 * @returns {{ el:HTMLElement, close():void }}
 */
export function openPause(o) {
  document.querySelector('.sheet.pause')?.remove();
  const t = o.trial ? { ...o.trial } : null;
  const prefs = { ...o.prefs };
  let changed = false;
  const el = document.createElement('div');
  el.className = 'sheet pause';


  function trialPart() {
    if (!t) return '';
    const speed = o.kid
      ? '<div class="p-speed kid"><button class="btn quiet" id="p-slower"' + (t.factor <= MIN + 1e-9 ? ' disabled' : '') + '>Plus lent</button>' +
        '<b id="p-speed">' + pct(t.factor) + '</b><button class="btn quiet" id="p-faster"' + (t.factor >= MAX - 1e-9 ? ' disabled' : '') + '>Plus vite</button></div>'
      : '<div class="p-row"><span>Vitesse</span><div class="p-speed"><button class="icon-btn" id="p-slower" aria-label="Plus lent"' + (t.factor <= MIN + 1e-9 ? ' disabled' : '') + '>−</button>' +
        '<b id="p-speed">' + pct(t.factor) + '</b><button class="icon-btn" id="p-faster" aria-label="Plus vite"' + (t.factor >= MAX - 1e-9 ? ' disabled' : '') + '>+</button></div></div>';
    if (o.kid) return speed;
    return '<p class="p-title">Cet essai</p>' + speed +
      '<div class="p-row stack"><span>Lumières</span>' + seg('lights', LIGHTS, t.lights) + '</div>' +
      '<div class="p-row"><span>Noms des notes</span>' + seg('names', [['1', 'Oui'], ['0', 'Non']], t.names ? '1' : '0') + '</div>' +
      (o.helped?.(t) ? '<p class="p-helped">Avec plus d’aides que l’étape, cet essai ne validera pas l’étape.</p>' : '');
  }

  function prefsPart() {
    const list = o.kid ? PREFS.slice(0, 1) : PREFS.filter(([k]) => k in prefs);
    return (o.kid ? '' : '<p class="p-title">Toujours</p>') + list.map(([k, label]) =>
      '<button class="p-toggle" data-pref="' + k + '" aria-pressed="' + !!prefs[k] + '"><span>' + esc(label) + '</span><i></i></button>').join('');
  }

  function draw() {
    const top = o.playing
      ? (!changed ? '<button class="btn" id="p-resume">Reprendre</button>' : '') +
        '<button class="btn' + (changed ? '' : ' quiet') + '" id="p-restart">' + (changed ? 'Recommencer avec ces réglages' : 'Recommencer') + '</button>'
      : '<button class="btn" id="p-close">Fermer</button>';
    el.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="p-t"' + (o.kid ? ' class="kid"' : '') + '>' +
      '<h3 class="display" id="p-t">' + (o.playing ? 'Pause' : 'Réglages') + '</h3>' + top + trialPart() + prefsPart() +
      '<button class="link" id="p-quit">' + esc(o.quitLabel || 'Quitter') + '</button>' +
      '<button class="link small" id="p-report">Signaler un problème</button></div>';
  }

  const close = () => el.remove();
  const end = (fn) => { close(); fn(); };
  const speed = (d) => { t.factor = Math.min(MAX, Math.max(MIN, Math.round((t.factor + d) * 100) / 100)); changed = true; draw(); };

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) {
      if (e.target !== el) return;
      if (o.playing && !changed) end(o.onResume);
      else if (!o.playing) end(() => o.onClose(t));
      return;
    }
    if (b.id === 'p-resume') return end(o.onResume);
    if (b.id === 'p-restart') return end(() => o.onRestart(t));
    if (b.id === 'p-close') return end(() => o.onClose(t));
    if (b.id === 'p-quit') return end(o.onQuit);
    /* la feuille se cache pendant la capture et le signalement ; l'essai reste en pause */
    if (b.id === 'p-report') {
      el.hidden = true;
      Promise.resolve((o.report || reportProblem)()).catch(() => {}).finally(() => { el.hidden = false; });
      return;
    }
    if (b.id === 'p-slower') return speed(-STEP);
    if (b.id === 'p-faster') return speed(STEP);
    if (b.dataset.lights) { t.lights = b.dataset.lights; changed = true; return draw(); }
    if (b.dataset.names) { t.names = b.dataset.names === '1'; changed = true; return draw(); }
    if (b.dataset.pref) {
      const k = b.dataset.pref;
      prefs[k] = !prefs[k];
      o.onPref(k, prefs[k]);
      /* les lumières du Casio se coupent tout de suite ; les notes qui tombent et le métronome changent l'essai */
      if (!NOW.includes(k)) changed = true;
      draw();
    }
  });
  draw();
  document.body.appendChild(el);
  el.querySelector('#p-resume, #p-close')?.focus();
  return { el, close };
}
