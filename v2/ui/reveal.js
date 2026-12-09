/* La révélation : une feuille plein écran où la carte se retourne et le personnage salue (2.21).
   Rien ne bouge pendant un essai : elle s'ouvre seulement depuis l'album, la boutique et les écrans de repos.
   Avec « Animations réduites », la carte s'affiche déjà retournée. */
import { esc } from './dom.js';
import { characterById, portrait, RARITY } from '../rewards/collection.js';
import { checkEarned, unseen } from '../rewards/earn.js';

const reduced = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* une carte : le dos (point d'interrogation), puis la face (salut, nom, rareté, réplique) */
function cardHtml(c, title, i, n) {
  const r = RARITY[c.rarity] || RARITY.commune;
  return '<div class="rv-box"><h3 class="display" id="rv-t">' + esc(title) + '</h3>' +
    '<div class="rv-stage"><div class="rv-card" style="--rar:' + r.color + '">' +
      '<div class="rv-face rv-front" aria-hidden="true"><span>?</span></div>' +
      '<div class="rv-face rv-back"><div class="rv-pic">' + portrait(c, { mood: 'salut' }) + '</div>' +
        '<b class="rv-name display">' + esc(c.name) + '</b><span class="tag">' + esc(r.label) + '</span>' +
        '<p class="rv-line">' + esc(c.line) + '</p></div></div></div>' +
    (n > 1 ? '<small class="rv-count">' + (i + 1) + ' sur ' + n + '</small>' : '') +
    '<button class="btn" data-a="ok">Génial !</button></div>';
}

/* la révélation ouverte : une seule à la fois (sinon deux .reveal, deux id en double) */
let active = null;

/** Ferme la révélation ouverte, s'il y en a une (départ d'un écran). Sa promesse se résout. */
export function closeReveal() { active?.finish(); }

/** Montre les personnages l'un après l'autre. La promesse se résout quand le dernier est fermé, ou quand la révélation est
    fermée de force (départ d'un écran), avec les ids réellement montrés : une carte jamais affichée n'est pas « vue ».
    Si une révélation est déjà ouverte, on la réutilise au lieu d'en empiler une seconde. */
export function reveal(ids, { title = 'Nouveau personnage !' } = {}) {
  const list = ids.map(characterById).filter(Boolean);
  if (!list.length) return Promise.resolve([]);
  if (active) return active.promise;
  const promise = new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'reveal';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'rv-t');
    let i = 0, timer = null, shown = 0;
    const finish = () => { clearTimeout(timer); document.removeEventListener('keydown', onKey); el.remove(); active = null; resolve(list.slice(0, shown).map((c) => c.id)); };
    const next = () => { i++; if (i >= list.length) finish(); else show(); };
    function show() {
      clearTimeout(timer); shown = i + 1;
      el.innerHTML = cardHtml(list[i], title, i, list.length);
      const card = el.querySelector('.rv-card');
      if (reduced()) card.classList.add('on');
      else timer = setTimeout(() => card.classList.add('on'), 450);
      el.querySelector('[data-a="ok"]').focus();
    }
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); next(); } };
    el.addEventListener('click', (e) => { if (e.target.closest('[data-a="ok"]')) next(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(el);
    show();
    active = { finish };
  });
  active.promise = promise;
  return promise;
}

/** À l'entrée d'un écran de repos : accorde les personnages gagnés en jouant, puis montre ceux pas encore vus.
    Rien en adulte. ctx.reveal remplace la révélation (tests). */
export async function revealNew(ctx) {
  if (!ctx.kid()) return;
  checkEarned(ctx.store);
  const ids = unseen(ctx.store);
  if (!ids.length) return;
  const shown = await (ctx.reveal || reveal)(ids, { title: 'Nouveau personnage !' });
  /* seuls les personnages réellement montrés sont « vus » ; une révélation simulée qui ne répond rien les a tous montrés */
  (Array.isArray(shown) ? shown : ids).forEach((id) => ctx.store.markSeen(id));
}
