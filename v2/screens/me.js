/* Moi : l'état du clavier, le micro, la voix, les profils, la remise à zéro, la version. */
import { h, esc, confirmSheet } from '../ui/dom.js';

const sw = (id, on, label) => '<button class="switch" role="switch" id="' + id + '" aria-checked="' + on + '" aria-label="' + label + '"></button>';

export function render(root, ctx) {
  const p = ctx.store.current(), inp = ctx.input;
  const help = inp.deniedHelp();
  const others = Object.values(ctx.store.data.profiles).filter((o) => o.id !== p.id);
  const profiles = '<h2>Profils</h2><div class="rows">' +
    others.map((o) => '<div class="row"><div><b>' + esc(o.name) + '</b><small>Profil ' + o.kind + '</small></div>' +
      '<button class="pick" data-switch="' + esc(o.id) + '">Passer à ' + esc(o.name) + '</button></div>').join('') +
    '<div class="row"><div><b>Nouveau profil</b><small>Pour un autre adulte ou un enfant.</small></div><button class="pick" id="add-profile">Ajouter un profil</button></div></div>';
  h(root, '<div class="me"><h1 class="display">' + esc(p.name) + '</h1><p class="muted">Profil ' + p.kind + '</p>' +
    '<div class="rows">' +
      '<div class="row"><div><b>Mon clavier</b><small>' + esc(inp.label()) + '</small>' + (help ? '<small style="color:var(--coral)">' + esc(help) + '</small>' : '') + '</div><button class="pick" id="cable-open">Câble MIDI</button></div>' +
      '<div class="row"><div><b>Micro</b><small>Si le câble n’est pas branché, le téléphone écoute le piano.</small></div>' + sw('mic', !!ctx.store.data.input.mic, 'Micro') + '</div>' +
      '<div class="row"><div><b>Voix</b><small>Lit les consignes à voix haute.</small></div>' + sw('voice', p.voice !== false, 'Voix') + '</div>' +
      '<div class="row"><div><b>Remettre à zéro</b><small>Efface les leçons et les étoiles de ' + esc(p.name) + '.</small></div><button class="danger" id="reset">Effacer</button></div>' +
    '</div>' + profiles +
    '<p class="version">Octave ' + esc(self.OCTAVE_VERSION) + '</p></div>');

  root.querySelectorAll('[data-switch]').forEach((b) => b.addEventListener('click', () => {
    if (!ctx.store.switchProfile(b.dataset.switch)) return;
    sessionStorage.removeItem('octave2.greeted'); /* l'accueil d'un enfant lit sa mission */
    ctx.go('#accueil');
  }));
  root.querySelector('#add-profile').addEventListener('click', () => ctx.go('#nouveau'));
  root.querySelector('#cable-open').addEventListener('click', () => ctx.go('#cable'));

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
