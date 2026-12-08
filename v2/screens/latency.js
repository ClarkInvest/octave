/* Décalage du jeu (2.18.1, route #decalage, depuis « Moi ») : le métronome bat à 80 BPM, une mesure de décompte,
   puis on joue une note à chaque clic, 8 fois. On propose la médiane des écarts, gardée pour la source du moment
   (Casio, micro ou clavier à l'écran). Au clavier à l'écran, un grand pavé sert de touche. */
import { h, esc } from '../ui/dom.js';
import { createMetronome } from '../play/metronome.js';
import { measureOffset, latencyLabel } from '../play/latency.js';

const BEAT = 750, PER = 4, TAPS = 8, SRC = { midi: 'le Casio', micro: 'le micro', ecran: 'le clavier à l’écran' };

export function render(root, ctx) {
  const E = ctx.engine || window.Engine, now = ctx.now || (() => performance.now());
  const metro = ctx.metronome || createMetronome({ engine: E, now });
  const src = () => ctx.input?.source?.() || 'ecran';
  let state = 'idle', t0 = 0, taps = [], found = null, timer = null;

  const stop = () => { metro.stop(); if (timer !== null) clearTimeout(timer); timer = null; };
  const dots = () => '<div class="lat-dots" aria-label="' + taps.length + ' notes sur ' + TAPS + '">' +
    Array.from({ length: TAPS }, (_, i) => '<span class="' + (i < taps.length ? 'on' : '') + '"></span>').join('') + '</div>';

  function body() {
    if (state === 'run') {
      return '<p class="display lat-say">' + (now() < t0 ? 'Écoute le décompte…' : 'Une note à chaque clic !') + '</p>' + dots() +
        (src() === 'ecran' ? '<button class="lat-pad" id="lat-pad">Touche ici</button>' : '') +
        '<button class="btn quiet" id="lat-cancel">Arrêter</button>';
    }
    if (state === 'done') {
      const r = found
        ? '<p id="lat-result">Tu joues en moyenne <b>' + esc(latencyLabel(found.offset)) + '</b>' + (found.offset ? '' : ' : rien à corriger') + '.</p>' +
          (found.spread > 80 ? '<p class="muted">Tes notes étaient irrégulières : recommence pour un réglage plus sûr.</p>' : '')
        : '<p id="lat-result">Pas assez de notes entendues. Joue une note à chaque clic, puis recommence.</p>';
      return r + (found ? '<button class="btn" id="lat-keep">Garder ce réglage</button>' : '') +
        '<button class="btn quiet" id="lat-start">Recommencer</button>';
    }
    return '<p>Le métronome bat 4 temps pour te préparer, puis joue <b>une note à chaque clic</b>, 8 fois, n’importe quelle touche. ' +
      'L’appli mesure le petit retard entre ton jeu et elle, et le corrige dans tous les essais en rythme.</p>' +
      '<button class="btn" id="lat-start">Commencer</button>';
  }

  function paint() {
    const cur = ctx.store.latency(src());
    h(root, '<div class="lat"><h1 class="display">Décalage du jeu</h1>' +
      '<p class="muted">Avec ' + esc(SRC[src()] || 'ton clavier') + '.</p>' +
      '<div class="row lat-now-row"><div><b>Réglage actuel</b><small id="lat-now">' + esc(cur ? latencyLabel(cur) : 'Aucun réglage') + '</small></div>' +
        (cur ? '<button class="pick" id="lat-reset">Remettre à zéro</button>' : '') + '</div>' +
      '<div class="lat-body">' + body() + '</div></div>');
    const on = (id, fn) => root.querySelector(id)?.addEventListener('click', fn);
    on('#lat-start', begin); on('#lat-cancel', () => { stop(); state = 'idle'; paint(); });
    on('#lat-keep', () => { ctx.store.setLatency(src(), found.offset); state = 'idle'; paint(); });
    on('#lat-reset', () => { ctx.store.setLatency(src(), 0); paint(); });
    const pad = root.querySelector('#lat-pad');
    if (pad) pad.addEventListener('pointerdown', (e) => { e.preventDefault(); E.screen.down(60); setTimeout(() => E.screen.up(60), 120); });
  }

  function begin() {
    stop();
    taps = []; found = null; state = 'run';
    t0 = now() + 300 + PER * BEAT;
    metro.start(t0, BEAT, PER, { count: 1 });
    timer = setTimeout(end, Math.max(0, t0 - now()) + TAPS * BEAT + 400);
    paint();
    setTimeout(() => { if (state === 'run' && !taps.length) paint(); }, Math.max(0, t0 - now()) + 20);
  }

  function end() {
    if (state !== 'run') return;
    stop();
    found = measureOffset(taps.map((t) => t.d));
    state = 'done'; paint();
  }

  /* une note par clic : on la range sur le temps le plus proche, une seule fois par temps */
  const off = E.on((ev) => {
    if (state !== 'run' || ev.type !== 'on') return;
    const ms = now(), k = Math.round((ms - t0) / BEAT);
    if (k < 0 || k >= TAPS || taps.some((t) => t.k === k)) return;
    taps.push({ k, d: ms - (t0 + k * BEAT) });
    if (taps.length >= TAPS) end();
    else { const d = root.querySelector('.lat-dots'); if (d) d.outerHTML = dots(); }
  });

  paint();
  return () => { stop(); state = 'idle'; off(); };
}
