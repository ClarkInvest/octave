/* Câble MIDI : on vérifie dans l'ordre l'autorisation de Chrome, le câble, les notes du Casio, puis ses lumières.
   Les réglages des lumières restent toujours accessibles, câble vu ou non, et un relevé montre ce que voit Chrome.
   Tout passe par l'entrée (input.js) : diag, permission, retry, setOut, setChannels, testLight, chord, watch. */
import { h, esc } from '../ui/dom.js';

const CHANNEL_HINT = 'Le Casio allume les touches qu’il reçoit sur son canal de guidage. Sur ton LK-110, c’est le canal 1 qui marchait dans la première version d’Octave.';
/* ordre de la recherche du canal : 1 (LK-110), 4 (Casio LK), puis les autres */
const ORDER = [1, 4, 3, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const SITE = 'clarkinvest.github.io/octave/v2/';
const SEARCH = {
  ready: 'Câble trouvé.',
  nodevice: 'Chrome autorise Octave, mais ne voit aucun appareil MIDI. Vérifie que le Casio est allumé, débranche et rebranche le câble, puis recherche encore.',
  denied: 'Chrome a refusé l’accès au MIDI : suis les étapes de « Autorisation de Chrome » ci-dessus.',
  timeout: 'Chrome n’a pas répondu. Il attend sans doute ton autorisation, mais l’appli installée ne montre pas toujours sa demande. ' +
    'Ouvre ' + SITE + ' dans Chrome (pas l’appli installée), touche « Rechercher le câble » et réponds Autoriser. L’appli installée verra ensuite le câble aussi.',
  unsupported: 'Ce navigateur ne gère pas le MIDI. Ouvre Octave dans Chrome.',
  /* Chrome a répondu sans autorisation : la fenêtre s'est fermée avant qu'on réponde */
  closed: 'La fenêtre d’autorisation de Chrome s’est fermée avant ta réponse. Touche encore « Rechercher le câble » et réponds Autoriser dans la fenêtre qui s’ouvre.'
};
const searchKey = (s) => (s.result === 'nodevice' && s.perm === 'prompt' ? 'closed' : s.result);
const PERM = { granted: 'accordée', prompt: 'pas encore demandée', denied: 'refusée', inconnu: 'inconnue' };
const STATUS = { ready: 'câble vu', nodevice: 'aucun appareil', off: 'pas encore cherché', denied: 'refusé', unsupported: 'MIDI absent' };
const hour = (t) => new Date(t).toLocaleTimeString('fr-FR');

function chanSelect(id, value, label) {
  let o = '';
  for (let c = 1; c <= 16; c++) o += '<option value="' + c + '"' + (c === value ? ' selected' : '') + '>' + c + '</option>';
  return '<label class="field"><span>' + label + '</span><select id="' + id + '">' + o + '</select></label>';
}
const step = (state, title, body) => '<li class="check ' + state + '"><i aria-hidden="true"></i><div><b>' + title + '</b>' + body + '</div></li>';
const p = (t) => '<p>' + t + '</p>';

export function render(root, ctx) {
  const inp = ctx.input;
  let perm = 'inconnu', busy = false, lightMsg = '', found = false, alive = true, find = null;

  function access(d) {
    if (!d.supported || d.status === 'unsupported') return ['ko', p('Ce navigateur ne gère pas le MIDI. Ouvre Octave dans Chrome.')];
    if (d.status === 'ready' || (d.status === 'nodevice' && perm !== 'prompt')) return ['ok', p('Chrome autorise Octave à utiliser le câble.')];
    if (d.status === 'denied' || perm === 'denied') return ['ko',
      p('Chrome bloque le câble pour Octave. Pour le débloquer :') +
      '<ol class="how"><li>ouvre Chrome, puis le menu ⋮ ;</li><li>Paramètres › Paramètres des sites › Appareils MIDI ;</li>' +
      '<li>autorise <b>clarkinvest.github.io</b> ;</li><li>reviens ici et touche « Rechercher le câble ».</li></ol>'];
    if (d.search.result === 'timeout') return ['ko', p('Chrome n’a pas encore donné sa réponse : voir le message sous le bouton.')];
    return ['wait', p('Touche « Rechercher le câble » : Chrome va te demander l’autorisation. Réponds Autoriser.')];
  }
  function cable(d) {
    if (d.status === 'ready') return ['ok', p('Câble vu : ' + esc(d.inputs.join(', ') || 'entrée MIDI') + '.')];
    if (d.status === 'nodevice') return ['ko', p('Aucun câble vu. Vérifie que le Casio est allumé, débranche et rebranche le câble du téléphone, puis touche « Rechercher le câble ».')];
    return ['wait', p('Après l’autorisation.')];
  }
  function notes(d) {
    if (d.status !== 'ready') return ['wait', p('Après le câble. Si tu joues une touche du Casio et qu’elle arrive, le câble compte comme branché.')];
    const n = inp.lastNote();
    if (n) return ['ok', p('<span class="heard">' + esc(n.name) + ' reçu</span>. Le Casio parle à Octave, sur n’importe quel canal.')];
    return ['wait', p('Joue une touche du Casio.') + p('Rien ne s’affiche ? Inverse les deux fiches MIDI à l’arrière du Casio, puis rejoue.')];
  }
  function finder() {
    const ch = ORDER[find.i];
    return '<div class="finder" role="status"><p><b>Canal ' + ch + '</b> : Do, Mi et Sol clignotent au milieu du Casio. Regarde le clavier.</p>' +
      '<div class="tests"><button class="pick" id="yes">Ça s’allume !</button><button class="pick" id="next">Rien, canal suivant</button></div>' +
      '<p class="muted">Canal ' + (find.i + 1) + ' essayé sur 16.</p></div>';
  }
  function lights(d) {
    const out = d.outputs.length > 1
      ? '<label class="field wide"><span>Sortie</span><select id="out">' + d.outputs.map((o) =>
        '<option value="' + esc(o.id) + '"' + (o.id === d.outId ? ' selected' : '') + '>' + esc(o.name) + '</option>').join('') + '</select></label>'
      : '';
    const sound = '<label class="field wide"><span>Son des lumières</span><select id="lsound">' +
      '<option value="muet"' + (d.lightSound ? '' : ' selected') + '>Muettes (presque sans bruit)</option>' +
      '<option value="son"' + (d.lightSound ? ' selected' : '') + '>Avec le son</option></select></label>';
    const fields = '<div class="fields">' + out + chanSelect('chr', d.channel, 'Main droite') + chanSelect('chl', d.lchannel, 'Main gauche') + sound + '</div>' +
      '<p class="muted">Le Casio joue aussi les notes qui allument ses touches. Si plus rien ne s’allume en muet, choisis « Avec le son ».</p>';
    if (!d.outputs.length) return ['wait', p(CHANNEL_HINT) + fields + p('Aucune sortie MIDI vue pour l’instant : les lumières se testeront quand Chrome verra le câble.')];
    const tools = find ? finder()
      : '<p>Allumer le Do du milieu :</p><div class="tests"><button class="pick" id="light">Main droite</button><button class="pick" id="light-l">Main gauche</button></div>' +
        '<button class="link" id="find">Rien ne s’allume ? Trouver le canal</button>';
    /* on ne peut pas voir les lumières d'ici : l'étape reste « à vérifier », sauf si on a trouvé le canal ou si rien ne répond */
    return [lightMsg.startsWith('ko') ? 'ko' : found ? 'ok' : 'wait',
      p(CHANNEL_HINT) + fields + tools + (lightMsg ? '<p class="light-msg" role="status">' + esc(lightMsg.slice(3)) + '</p>' : '')];
  }
  function releve(d) {
    const n = inp.lastNote(), s = d.search;
    const line = (k, v) => '<dt>' + k + '</dt><dd>' + esc(v) + '</dd>';
    return '<section class="releve"><h2>Relevé</h2><p class="muted">Si ça coince encore, fais une capture de cet écran.</p><dl>' +
      line('Autorisation', PERM[perm] || perm) + line('État', STATUS[d.status] || d.status) +
      line('Entrées', d.inputs.join(', ') || 'aucune') + line('Sorties', d.outputs.map((o) => o.name).join(', ') || 'aucune') +
      line('Canaux', 'droite ' + d.channel + ', gauche ' + d.lchannel) + line('Lumières', d.lightSound ? 'avec le son' : 'muettes') + line('Dernière note', n ? n.name : 'aucune') +
      line('Dernière recherche', s.at ? (STATUS[s.result] || (s.result === 'timeout' ? 'sans réponse' : s.result)) + ' à ' + hour(s.at) : 'pas encore') +
      '</dl></section>';
  }

  function paint() {
    if (!alive) return;
    const d = inp.diag();
    const rows = [['Autorisation de Chrome', access(d)], ['Le câble', cable(d)], ['Les notes du Casio', notes(d)], ['Les lumières', lights(d)]];
    /* un échec ancien ne contredit pas un câble vu depuis (branché après coup, ou une note reçue) */
    const stale = d.status === 'ready' && d.search.result !== 'ready';
    const say = SEARCH[searchKey(d.search)];
    const msg = !busy && !stale && d.search.at && say ? '<p class="search-msg" role="status">' + esc(say) + '</p>' : '';
    h(root, '<div class="cable"><h1 class="display">Câble MIDI</h1><p class="muted">On vérifie tout, dans l’ordre.</p>' +
      '<ol class="checks">' + rows.map(([t, [s, b]]) => step(s, t, b)).join('') + '</ol>' +
      '<button class="btn" id="retry"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Recherche…' : 'Rechercher le câble') + '</button>' + msg +
      releve(d) + '</div>');
    root.querySelector('#retry').addEventListener('click', retry);
    root.querySelector('#out')?.addEventListener('change', (e) => { lightMsg = ''; found = false; inp.setOut(e.target.value); paint(); });
    const chans = () => [+root.querySelector('#chr').value, +root.querySelector('#chl').value];
    root.querySelector('#chr').addEventListener('change', () => { lightMsg = ''; found = false; inp.setChannels(...chans()); paint(); });
    root.querySelector('#chl').addEventListener('change', () => { lightMsg = ''; found = false; inp.setChannels(...chans()); paint(); });
    root.querySelector('#lsound').addEventListener('change', (e) => { inp.setLightSound(e.target.value === 'son'); paint(); });
    root.querySelector('#light')?.addEventListener('click', () => test(d.channel, 'main droite'));
    root.querySelector('#light-l')?.addEventListener('click', () => test(d.lchannel, 'main gauche'));
    root.querySelector('#find')?.addEventListener('click', () => { lightMsg = ''; find = { i: 0, timer: null, on: false }; blink(); paint(); });
    root.querySelector('#next')?.addEventListener('click', nextChannel);
    root.querySelector('#yes')?.addEventListener('click', keepChannel);
  }
  function test(ch, hand) {
    lightMsg = inp.testLight(ch)
      ? 'ok ' + 'Le Do du milieu s’allume-t-il (' + hand + ', canal ' + ch + ') ? Sinon, touche « Trouver le canal ».'
      : 'ko ' + 'Aucune sortie MIDI ne répond : vérifie la fiche branchée dans MIDI IN du Casio.';
    paint();
  }

  /* recherche du canal : Do-Mi-Sol clignotent sur un canal, jusqu'à ce que le Casio s'allume */
  function blink() {
    const ch = ORDER[find.i];
    find.on = true; inp.chord(ch, true);
    find.timer = setInterval(() => { find.on = !find.on; inp.chord(ch, find.on); }, 700);
  }
  function stopBlink() {
    if (!find) return;
    clearInterval(find.timer);
    inp.chord(ORDER[find.i], false);
  }
  function nextChannel() {
    stopBlink();
    find.i++;
    if (find.i >= ORDER.length) {
      find = null;
      lightMsg = 'ko Aucune lumière sur les 16 canaux. Vérifie la fiche branchée dans MIDI IN du Casio (ou inverse les deux fiches), et mets le Casio en mode normal (ni démo, ni morceau en cours).';
    } else blink();
    paint();
  }
  function keepChannel() {
    stopBlink();
    const ch = ORDER[find.i];
    find = null; found = true;
    lightMsg = 'ok Canal ' + ch + ' retenu pour les deux mains. Tu peux changer la main gauche ci-dessus.';
    inp.setChannels(ch, ch);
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
  return () => { alive = false; stopBlink(); find = null; stop(); };
}
