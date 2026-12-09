/* Petits utilitaires d'affichage, et les icônes. */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function h(root, html) { root.innerHTML = html; return root; }

/** une rangée de boutons à choix unique : list = [[valeur, libellé]], la valeur part dans data-<attr> */
export const seg = (attr, list, cur) => '<div class="seg" role="group">' + list.map(([v, label]) =>
  '<button data-' + attr + '="' + v + '" aria-pressed="' + (String(cur) === String(v)) + '">' + esc(label) + '</button>').join('') + '</div>';
/** une ligne de réglage (feuilles et écrans de préparation) ; stack = les boutons sous le titre, sur une seule ligne */
export const prow = (label, html, stack) => '<div class="p-row' + (stack ? ' stack' : '') + '"><span>' + esc(label) + '</span>' + html + '</div>';

const svg = (d, extra = '') => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + extra + '>' + d + '</svg>';

export const ICON = {
  cours: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v8M12 5v8M16 5v8"/>'),
  morceaux: svg('<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  famille: svg('<circle cx="8" cy="8" r="3"/><circle cx="17" cy="10" r="2.3"/><path d="M3 19c.6-3.2 2.6-5 5-5s4.4 1.8 5 5M14 19c.4-2.3 1.6-3.6 3-3.6s2.6 1.3 3 3.6"/>'),
  collection: svg('<rect x="8.5" y="3" width="12" height="15.5" rx="2.2"/><path d="M5.5 6.6A2.2 2.2 0 0 0 3.5 8.8v9.5a2.4 2.4 0 0 0 2.4 2.4H13"/><path d="M14.5 8l1.1 2.2 2.4.35-1.75 1.7.42 2.4-2.17-1.15-2.17 1.15.42-2.4L11 10.55l2.4-.35z"/>'),
  moi: svg('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6"/>'),
  play: svg('<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  pause: svg('<path d="M8.5 5v14M15.5 5v14" stroke-width="2.6"/>'),
  bug: svg('<rect x="8" y="7" width="8" height="12" rx="4"/><path d="M12 11v8M9 4l1.5 3M15 4l-1.5 3M4 10l4 1.5M20 10l-4 1.5M4 17l4-1.5M20 17l-4-1.5"/>'),
  tune: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  voiceOn: svg('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
  voiceOff: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>'),
  grid: svg('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
  list: svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="5" cy="6" r="1.2"/><circle cx="5" cy="12" r="1.2"/><circle cx="5" cy="18" r="1.2"/>'),
  restart: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>'),
  metro: svg('<path d="M9 3h6l4 18H5z"/><path d="M12 15l5-9"/>'),
  chevron: svg('<path d="M6 9l6 6 6-6"/>'),
  route: svg('<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h6"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  search: svg('<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>'),
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1L3.2 9.2l6.1-.8z"/></svg>'
};

export function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 5 || h >= 18 ? 'Bonsoir' : 'Bonjour';
}

/** Ferme les confirmations ouvertes (départ d'un écran) : elles répondent « non ». */
export const closeConfirms = () => document.querySelectorAll('.sheet').forEach((s) => s._close?.());

/** Petite fenêtre de confirmation qui monte du bas. Renvoie une promesse : true si confirmé. */
export function confirmSheet({ title, text, yes, no }) {
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'sheet';
    el.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="sh-t"><h3 class="display" id="sh-t">' + esc(title) + '</h3>' +
      (text ? '<p>' + esc(text) + '</p>' : '') +
      '<button class="btn" data-a="yes">' + esc(yes) + '</button><button class="btn quiet" data-a="no">' + esc(no) + '</button></div>';
    const done = (v) => { el.remove(); resolve(v); };
    el._close = () => done(false);
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a) done(a === 'yes'); else if (e.target === el) done(false);
    });
    document.body.appendChild(el);
    el.querySelector('[data-a="no"]').focus();
  });
}
