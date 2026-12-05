/* Premier lancement, ou ajout d'un profil depuis Moi (#nouveau) : prénom, puis adulte ou enfant.
   Un appui sur la carte crée le profil et le rend actif. */
import { h } from '../ui/dom.js';

export function render(root, ctx) {
  const adding = !!ctx.store.current();
  h(root, '<main class="page welcome">' +
    (adding ? '<button class="link cancel" id="cancel">Annuler</button>' : '') +
    '<div class="mark"><span class="display">Octave</span><span class="mark-keys" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><b style="left:10.5px"></b><b style="left:26.5px"></b></span></div>' +
    '<h2 class="display">Qui va jouer ?</h2>' +
    '<div class="field"><label for="nm">Ton prénom</label><input id="nm" autocomplete="given-name" maxlength="20" enterkeyhint="done"></div>' +
    '<div class="kinds">' +
      '<button class="kind" data-kind="adulte"><span class="display">Adulte</span><span>Des leçons courtes, à ton rythme</span></button>' +
      '<button class="kind" data-kind="enfant"><span class="display">Enfant</span><span>La voix lit tout, comme un jeu</span></button>' +
    '</div>' +
    '<p class="err" id="err" role="alert"></p>' +
  '</main>');
  const nm = root.querySelector('#nm'), err = root.querySelector('#err');
  nm.addEventListener('input', () => { err.textContent = ''; });
  root.querySelector('#cancel')?.addEventListener('click', () => ctx.go('#moi'));
  root.querySelector('.kinds').addEventListener('click', (e) => {
    const b = e.target.closest('[data-kind]'); if (!b) return;
    const name = nm.value.trim();
    if (!name) { err.textContent = 'Écris ton prénom d’abord.'; nm.focus(); return; }
    ctx.store.addProfile(name, b.dataset.kind);
    ctx.go('#accueil');
  });
}
