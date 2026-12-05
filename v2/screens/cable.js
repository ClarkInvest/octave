/* Câble MIDI : on vérifie dans l'ordre l'autorisation de Chrome, le câble, les notes du Casio, puis ses lumières.
   Tout passe par l'entrée (input.js) : diag, permission, retry, setOut, setChannels, testLight, watch. */
import { h, esc } from '../ui/dom.js';

const CHANNEL_HINT = 'Le Casio allume les touches qu’il reçoit sur ses canaux de guidage : d’habitude 4 pour la main droite et 3 pour la main gauche.';

function chanSelect(id, value, label) {
  let o = '';
  for (let c = 1; c <= 16; c++) o += '<option value="' + c + '"' + (c === value ? ' selected' : '') + '>' + c + '</option>';
  return '<label class="field"><span>' + label + '</span><select id="' + id + '">' + o + '</select></label>';
}
const step = (state, title, body) => '<li class="check ' + state + '"><i aria-hidden="true"></i><div><b>' + title + '</b>' + body + '</div></li>';
const p = (t) => '<p>' + t + '</p>';

export function render(root, ctx) {
  const inp = ctx.input;
  let perm = 'inconnu', busy = false, lightMsg = '', alive = true;

  function access(d) {
    if (!d.supported || d.status === 'unsupported') return ['ko', p('Ce navigateur ne gère pas le MIDI. Ouvre Octave dans Chrome.')];
    if (d.status === 'ready' || d.status === 'nodevice') return ['ok', p('Chrome autorise Octave à utiliser le câble.')];
    if (d.status === 'denied' || perm === 'denied') return ['ko',
      p('Chrome bloque le câble pour Octave. Pour le débloquer :') +
      '<ol class="how"><li>ouvre Chrome, puis le menu ⋮ ;</li><li>Paramètres › Paramètres des sites › Appareils MIDI ;</li>' +
      '<li>autorise <b>clarkinvest.github.io</b> ;</li><li>reviens ici et touche « Rechercher le câble ».</li></ol>'];
    return ['wait', p('Touche « Rechercher le câble » : Chrome va te demander l’autorisation. Réponds Autoriser.')];
  }
  function cable(d) {
    if (d.status === 'ready') return ['ok', p('Câble vu : ' + esc(d.inputs.join(', ') || 'entrée MIDI') + '.')];
    if (d.status === 'nodevice') return ['ko', p('Aucun câble vu. Vérifie que le Casio est allumé, débranche et rebranche le câble du téléphone, puis touche « Rechercher le câble ».')];
    return ['wait', p('Après l’autorisation.')];
  }
  function notes(d) {
    if (d.status !== 'ready') return ['wait', p('Après le câble.')];
    const n = inp.lastNote();
    if (n) return ['ok', p('<span class="heard">' + esc(n.name) + ' reçu</span>. Le Casio parle à Octave, sur n’importe quel canal.')];
    return ['wait', p('Joue une touche du Casio.') + p('Rien ne s’affiche ? Inverse les deux fiches MIDI à l’arrière du Casio, puis rejoue.')];
  }
  function lights(d) {
    if (d.status !== 'ready') return ['wait', p('Après le câble.')];
    if (!d.outputs.length) return ['ko', p('Aucune sortie MIDI vue : les lumières ne peuvent pas s’allumer.')];
    const out = d.outputs.length > 1
      ? '<label class="field wide"><span>Sortie</span><select id="out">' + d.outputs.map((o) =>
        '<option value="' + esc(o.id) + '"' + (o.id === d.outId ? ' selected' : '') + '>' + esc(o.name) + '</option>').join('') + '</select></label>'
      : '';
    /* on ne peut pas voir les lumières d'ici : l'étape reste « à vérifier », sauf si aucune sortie ne répond */
    return [lightMsg.startsWith('ko') ? 'ko' : 'wait',
      p(CHANNEL_HINT) + '<div class="fields">' + out + chanSelect('chr', d.channel, 'Main droite') + chanSelect('chl', d.lchannel, 'Main gauche') + '</div>' +
      '<p>Allumer le Do du milieu :</p><div class="tests"><button class="pick" id="light">Main droite</button><button class="pick" id="light-l">Main gauche</button></div>' +
      (lightMsg ? '<p class="light-msg" role="status">' + esc(lightMsg.slice(3)) + '</p>' : '')];
  }

  function paint() {
    if (!alive) return;
    const d = inp.diag();
    const rows = [['Autorisation de Chrome', access(d)], ['Le câble', cable(d)], ['Les notes du Casio', notes(d)], ['Les lumières', lights(d)]];
    h(root, '<div class="cable"><h1 class="display">Câble MIDI</h1><p class="muted">On vérifie tout, dans l’ordre.</p>' +
      '<ol class="checks">' + rows.map(([t, [s, b]]) => step(s, t, b)).join('') + '</ol>' +
      '<button class="btn" id="retry"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Recherche…' : 'Rechercher le câble') + '</button></div>');
    root.querySelector('#retry').addEventListener('click', retry);
    root.querySelector('#out')?.addEventListener('change', (e) => { lightMsg = ''; inp.setOut(e.target.value); paint(); });
    const chans = () => [+root.querySelector('#chr').value, +root.querySelector('#chl').value];
    root.querySelector('#chr')?.addEventListener('change', () => { lightMsg = ''; inp.setChannels(...chans()); paint(); });
    root.querySelector('#chl')?.addEventListener('change', () => { lightMsg = ''; inp.setChannels(...chans()); paint(); });
    root.querySelector('#light')?.addEventListener('click', () => test(d.channel, 'main droite'));
    root.querySelector('#light-l')?.addEventListener('click', () => test(d.lchannel, 'main gauche'));
  }
  function test(ch, hand) {
    lightMsg = inp.testLight(ch)
      ? 'ok ' + 'Le Do du milieu s’allume-t-il (' + hand + ', canal ' + ch + ') ? Sinon, essaie un autre canal.'
      : 'ko ' + 'Aucune sortie MIDI ne répond : vérifie la fiche branchée dans MIDI IN du Casio.';
    paint();
  }
  async function refreshPerm() { perm = await inp.permission(); paint(); }
  async function retry() {
    if (busy) return;
    busy = true; paint();
    try { await inp.retry(); } finally { busy = false; }
    await refreshPerm();
  }

  paint();
  refreshPerm();
  const stop = inp.watch(paint);
  return () => { alive = false; stop(); };
}
