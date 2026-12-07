/* Journal des signalements : les 30 dernières actions (écrans ouverts, boutons touchés) et les 10 dernières erreurs.
   Tout reste en mémoire ; un signalement en prend une copie. */

export function createJournal({ max = 30, maxErrors = 10, now = () => Date.now() } = {}) {
  const acts = [], errs = [];
  return {
    add(kind, text) { acts.push({ at: now(), kind, text: String(text).slice(0, 80) }); if (acts.length > max) acts.shift(); },
    error(msg, where = '') { errs.push({ at: now(), msg: String(msg).slice(0, 300), where: String(where).slice(0, 120) }); if (errs.length > maxErrors) errs.shift(); },
    actions: () => acts.map((a) => ({ ...a })),
    errors: () => errs.map((e) => ({ ...e }))
  };
}

/** Le nom d'un élément touché : aria-label, sinon son texte, sinon son id. Un lien montre aussi sa cible. */
export function labelOf(el) {
  const text = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const name = text || (el.id ? '#' + el.id : el.tagName.toLowerCase());
  const href = el.tagName === 'A' && el.getAttribute('href');
  return href ? name + ' (' + href + ')' : name;
}

const say = (x) => (x instanceof Error ? x.message : typeof x === 'string' ? x : (() => { try { return JSON.stringify(x); } catch (e) { return String(x); } })());

/** Écoute la fenêtre : écrans, clics, erreurs, promesses rejetées et console.error. Renvoie de quoi arrêter. */
export function watch(journal, win = window) {
  const doc = win.document;
  const onHash = () => journal.add('écran', win.location.hash || '#accueil');
  const onClick = (e) => {
    const el = e.target.closest?.('button, a, [role="switch"], .stop, input, select, label');
    if (el) journal.add('clic', labelOf(el));
  };
  const onError = (e) => journal.error(e.message || say(e.error) || 'erreur', String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0));
  const onReject = (e) => journal.error('Promesse rejetée : ' + say(e.reason), '');
  const orig = win.console.error;
  win.console.error = (...a) => {
    try { journal.error(a.map(say).join(' '), 'console'); } catch (e) { /* le journal ne casse jamais la console */ }
    return orig.apply(win.console, a);
  };
  win.addEventListener('hashchange', onHash);
  win.addEventListener('error', onError);
  win.addEventListener('unhandledrejection', onReject);
  doc.addEventListener('click', onClick, true);
  return () => {
    win.removeEventListener('hashchange', onHash);
    win.removeEventListener('error', onError);
    win.removeEventListener('unhandledrejection', onReject);
    doc.removeEventListener('click', onClick, true);
    win.console.error = orig;
  };
}
