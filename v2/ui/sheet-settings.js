/* Réglages du pupitre (2.16) : mode, version, tempo, métronome (décompte, accent, volume), noms des notes.
   Chaque changement est appliqué tout de suite : onChange(patch) ; bpm: null = revenir au tempo du morceau. */
import { esc } from './dom.js';

const MIN = 30, MAX = 200;

/** @param {{prefs:object, bpm:number, songBpm:number, versions:{lvl:number,label:string}[], onChange:(patch:object)=>void}} o */
export function openSheetSettings(o) {
  document.querySelector('.sheet.score-set')?.remove();
  const st = { ...o.prefs, bpm: o.bpm };
  const el = document.createElement('div');
  el.className = 'sheet pause score-set';

  const seg = (attr, list, cur) => '<div class="seg" role="group">' + list.map(([v, label]) =>
    '<button data-' + attr + '="' + v + '" aria-pressed="' + (String(cur) === String(v)) + '">' + esc(label) + '</button>').join('') + '</div>';
  const yesNo = (attr, on) => seg(attr, [['1', 'Oui'], ['0', 'Non']], on ? '1' : '0');

  function draw() {
    el.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="ss-t"><h3 class="display" id="ss-t">Réglages</h3>' +
      '<div class="p-row stack"><span>Lecture</span>' + seg('mode', [['pages', 'Pages'], ['scroll', 'Défilement']], st.mode) + '</div>' +
      (o.versions.length > 1 ? '<div class="p-row stack"><span>Version</span>' + seg('lvl', o.versions.map((v) => [v.lvl, v.label]), st.lvl) + '</div>' : '') +
      '<p class="p-title">Tempo</p>' +
      '<div class="p-row"><button class="icon-btn" id="ss-slower" aria-label="Plus lent">−</button><b id="ss-bpm-v">' + st.bpm + ' BPM</b>' +
        '<button class="icon-btn" id="ss-faster" aria-label="Plus vite">+</button></div>' +
      '<input type="range" id="ss-bpm" min="' + MIN + '" max="' + MAX + '" value="' + st.bpm + '" aria-label="Tempo">' +
      '<button class="link small" id="ss-reset"' + (st.bpm === o.songBpm ? ' disabled' : '') + '>Tempo du morceau (' + o.songBpm + ' BPM)</button>' +
      '<p class="p-title">Métronome</p>' +
      '<div class="p-row"><span>Métronome</span>' + yesNo('metro', st.metro) + '</div>' +
      '<div class="p-row"><span>Mesures de décompte</span>' + seg('count', [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], st.count) + '</div>' +
      '<div class="p-row"><span>Accent sur le 1er temps</span>' + yesNo('accent', st.accent) + '</div>' +
      '<div class="p-row"><span>Volume</span><input type="range" id="ss-volume" min="0" max="100" value="' + Math.round(st.volume * 100) + '" aria-label="Volume du métronome"></div>' +
      '<p class="p-title">Partition</p>' +
      '<div class="p-row"><span>Noms des notes</span>' + yesNo('names', st.names) + '</div>' +
      '<div class="p-row"><span>Taille</span>' + seg('zoom', [[0.8, 'Petite'], [1, 'Moyenne'], [1.25, 'Grande']], st.zoom) + '</div>' +
      '<button class="btn" id="ss-close">Fermer</button></div>';
  }

  const change = (patch, redraw = true) => { Object.assign(st, patch); o.onChange(patch); if (redraw) draw(); };
  const setBpm = (n, redraw = true) => {
    const v = Math.min(MAX, Math.max(MIN, Math.round(n)));
    change({ bpm: v }, redraw);
    if (!redraw) { el.querySelector('#ss-bpm-v').textContent = v + ' BPM'; el.querySelector('#ss-reset').disabled = v === o.songBpm; }
  };

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) { if (e.target === el) el.remove(); return; }
    if (b.id === 'ss-close') return el.remove();
    if (b.id === 'ss-slower') return setBpm(st.bpm - 1);
    if (b.id === 'ss-faster') return setBpm(st.bpm + 1);
    if (b.id === 'ss-reset') { st.bpm = o.songBpm; o.onChange({ bpm: null }); draw(); return; }
    const d = b.dataset;
    if (d.mode) return change({ mode: d.mode });
    if (d.lvl !== undefined) return change({ lvl: +d.lvl });
    if (d.count !== undefined) return change({ count: +d.count });
    if (d.zoom !== undefined) return change({ zoom: +d.zoom });
    for (const k of ['metro', 'accent', 'names']) if (d[k] !== undefined) return change({ [k]: d[k] === '1' });
  });
  el.addEventListener('input', (e) => {
    if (e.target.id === 'ss-volume') change({ volume: +e.target.value / 100 }, false);
    if (e.target.id === 'ss-bpm') setBpm(+e.target.value, false);
  });

  draw();
  document.body.appendChild(el);
  return { el, close: () => el.remove() };
}
