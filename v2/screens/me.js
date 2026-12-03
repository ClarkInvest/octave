/* Moi : l'état du clavier, le micro, la voix, le profil, la remise à zéro, la version. */
import { h, esc, confirmSheet } from '../ui/dom.js';

const sw = (id, on, label) => '<button class="switch" role="switch" id="' + id + '" aria-checked="' + on + '" aria-label="' + label + '"></button>';

export function render(root, ctx) {
  const p = ctx.store.current(), inp = ctx.input;
  const help = inp.deniedHelp();
  h(root, '<div class="me"><h1 class="display">' + esc(p.name) + '</h1><p class="muted">Profil ' + p.kind + '</p>' +
    '<div class="rows">' +
      '<div class="row"><div><b>Mon clavier</b><small>' + esc(inp.label()) + '</small>' + (help ? '<small style="color:var(--coral)">' + esc(help) + '</small>' : '') + '</div></div>' +
      '<div class="row"><div><b>Micro</b><small>Si le câble n’est pas branché, le téléphone écoute le piano.</small></div>' + sw('mic', !!ctx.store.data.input.mic, 'Micro') + '</div>' +
      '<div class="row"><div><b>Voix</b><small>Lit les consignes à voix haute.</small></div>' + sw('voice', p.voice !== false, 'Voix') + '</div>' +
      '<div class="row"><div><b>Remettre à zéro</b><small>Efface les leçons et les étoiles de ' + esc(p.name) + '.</small></div><button class="danger" id="reset">Effacer</button></div>' +
    '</div>' +
    '<p class="version">Octave ' + esc(self.OCTAVE_VERSION) + '</p></div>');

  root.querySelector('#mic').addEventListener('click', async (e) => {
    const on = e.currentTarget.getAttribute('aria-checked') !== 'true';
    await inp.setMic(on).catch(() => {});
    ctx.refresh();
  });
  root.querySelector('#voice').addEventListener('click', (e) => {
    const on = e.currentTarget.getAttribute('aria-checked') !== 'true';
    ctx.store.setVoice(on); ctx.voice.setEnabled(on);
    e.currentTarget.setAttribute('aria-checked', on);
    if (on) ctx.say('La voix est activée.');
  });
  root.querySelector('#reset').addEventListener('click', async () => {
    const ok = await confirmSheet({ title: 'Tout effacer ?', text: 'Les leçons et les étoiles de ' + p.name + ' seront effacées. On ne peut pas revenir en arrière.', yes: 'Effacer', no: 'Annuler' });
    if (ok) { ctx.store.resetProfile(); ctx.go('#accueil'); }
  });
}
