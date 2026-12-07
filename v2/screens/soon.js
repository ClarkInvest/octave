/* Onglets qui arrivent aux prochaines étapes. */
import { h } from '../ui/dom.js';

const TEXT = {
  famille: ['Famille', 'Bientôt ici : les défis entre vous, et l’espace parent.']
};

export function render(root, ctx, name) {
  const [title, text] = TEXT[name] || TEXT.famille;
  h(root, '<div class="soon"><h1 class="display">' + title + '</h1><div class="display art" aria-hidden="true">♪</div><p class="muted">' + text + '</p></div>');
}
