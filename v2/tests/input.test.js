import { test, eq, ok } from './harness.js';
import { initInput, LABELS } from '../input.js';

function fakeEngine(initStatus = 'nodevice', outputs = [{ id: 'o1', name: 'C2MIDI' }]) {
  const listeners = new Set();
  const midi = {
    supported: true, status: 'off', hooks: new Set(), inputs: [], outputs, outId: null, channel: 1, lchannel: 0,
    next: null, sent: [], offs: 0, pending: null, access: null, inits: 0, accessAtInit: undefined,
    async init() {
      midi.inits++; midi.accessAtInit = midi.access;
      /* Chrome qui ne répond jamais (demande d'autorisation invisible) */
      if (midi.next === 'hang') { midi.pending = new Promise(() => {}); return midi.pending; }
      midi.status = midi.next || initStatus; if (midi.status === 'ready') midi.inputs = [{ id: 'i1', name: 'C2MIDI Pro' }]; return midi.status; },
    lightOn(ch, note, on) { if (!midi.outputs.length) return false; midi.sent.push([ch, note, on]); return true; },
    allOff() { midi.offs++; }
  };
  return {
    midi, accept: null, name: (m) => ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'][m % 12] + (Math.floor(m / 12) - 2),
    mic: { running: false, async start() { this.running = true; return 'ready'; }, stop() { this.running = false; } },
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    emit(ev) { listeners.forEach((f) => f(ev)); },
    fire() { midi.hooks.forEach((f) => f()); }
  };
}
const fakeStore = (patch = {}) => ({ data: { input: { source: 'auto', channel: 4, leftChannel: 3, lights: true, volume: 0.6, mic: false, out: '', ...patch } }, setInput(p) { Object.assign(this.data.input, p); } });
const tick = () => new Promise((r) => setTimeout(r, 0));

test('entrée : sans câble = clavier à l’écran', async () => {
  const E = fakeEngine(); const inp = initInput({ engine: E, store: fakeStore(), askNow: true });
  await tick();
  eq(inp.source(), 'ecran');
  eq(inp.label(), 'Clavier à l\'écran');
});

test('entrée : branchement du câble', async () => {
  const E = fakeEngine(); let n = 0;
  const inp = initInput({ engine: E, store: fakeStore(), onChange: () => n++, askNow: true });
  await tick();
  E.midi.status = 'ready'; E.fire();
  eq(inp.source(), 'midi');
  eq(inp.label(), 'Câble MIDI ● connecté');
  eq(n, 1);
  eq([E.midi.channel, E.midi.lchannel], [4, 3]);
  eq(E.midi.outId, 'o1');
});

test('entrée : débranchement, retour au clavier', async () => {
  const E = fakeEngine('ready'); const inp = initInput({ engine: E, store: fakeStore(), askNow: true });
  await tick();
  eq(inp.source(), 'midi');
  E.midi.status = 'nodevice'; E.fire();
  eq(inp.source(), 'ecran');
});

test('entrée : une note MIDI fait basculer', async () => {
  const E = fakeEngine(); const inp = initInput({ engine: E, store: fakeStore(), askNow: true });
  await tick();
  E.emit({ type: 'on', midi: 60, src: 'midi' });
  eq(inp.source(), 'midi');
});

test('entrée : accès MIDI refusé, aide affichée', async () => {
  const E = fakeEngine('denied'); const inp = initInput({ engine: E, store: fakeStore(), askNow: true });
  await tick();
  eq(inp.deniedHelp(), LABELS.denied);
  /* l'appli installée n'a pas de barre d'adresse : on renvoie vers l'écran Câble MIDI */
  eq(LABELS.denied, 'Chrome bloque le câble MIDI. Ouvre « Câble MIDI » pour le débloquer.');
});

test('entrée : rechercher le câble après un refus', async () => {
  const E = fakeEngine('denied'); const inp = initInput({ engine: E, store: fakeStore(), askNow: true });
  await tick();
  E.midi.next = 'ready';
  eq(await inp.retry(), 'ready');
  eq(inp.source(), 'midi'); eq(inp.deniedHelp(), null);
  eq(inp.diag().inputs, ['C2MIDI Pro']);
});
test('entrée : la sortie choisie est retenue par son nom', async () => {
  const outs = [{ id: 'o1', name: 'Synthé' }, { id: 'o2', name: 'C2MIDI Pro' }];
  const E = fakeEngine('ready', outs), st = fakeStore({ out: 'C2MIDI Pro' });
  const inp = initInput({ engine: E, store: st, askNow: true });
  await tick();
  eq(E.midi.outId, 'o2');
  inp.setOut('o1');
  eq(E.midi.outId, 'o1'); eq(st.data.input.out, 'Synthé');
  eq(inp.diag().outId, 'o1');
});
test('entrée : canaux des lumières', async () => {
  const E = fakeEngine('ready'), st = fakeStore(); const inp = initInput({ engine: E, store: st, askNow: true });
  await tick();
  inp.setChannels(2, 1);
  eq([E.midi.channel, E.midi.lchannel], [2, 1]);
  eq([st.data.input.channel, st.data.input.leftChannel], [2, 1]);
  eq(E.midi.offs, 1); /* les anciennes lumières sont éteintes */
  eq([inp.diag().channel, inp.diag().lchannel], [2, 1]);
});
test('entrée : test des lumières sur le Do du milieu', async () => {
  const E = fakeEngine('ready'); const inp = initInput({ engine: E, store: fakeStore(), askNow: true });
  await tick();
  eq(inp.testLight(5, 0), true);
  await tick();
  eq(E.midi.sent, [[5, 60, true], [5, 60, false]]);
  E.midi.outputs = [];
  eq(inp.testLight(5, 0), false);
});
test('entrée : dernière note reçue, et suivi des changements', async () => {
  const E = fakeEngine(); const inp = initInput({ engine: E, store: fakeStore(), askNow: true });
  await tick();
  let n = 0; const stop = inp.watch(() => n++);
  eq(inp.lastNote(), null);
  E.emit({ type: 'on', midi: 60, src: 'midi' });
  eq(inp.lastNote().midi, 60); eq(inp.lastNote().name, 'Do3'); ok(n >= 1, 'prévenu');
  E.emit({ type: 'on', midi: 62, src: 'ecran' });
  eq(inp.lastNote().midi, 60); /* seul le câble compte */
  stop(); const before = n;
  E.emit({ type: 'on', midi: 64, src: 'midi' });
  eq(n, before);
});
test('entrée : état de l’autorisation de Chrome', async () => {
  const E = fakeEngine();
  const a = initInput({ engine: E, store: fakeStore(), askNow: true, permissions: { query: async () => ({ state: 'denied' }) } });
  eq(await a.permission(), 'denied');
  const b = initInput({ engine: fakeEngine(), store: fakeStore(), askNow: true, permissions: { query: async () => { throw new Error('x'); } } });
  eq(await b.permission(), 'inconnu');
  const c = initInput({ engine: fakeEngine(), store: fakeStore(), askNow: true, permissions: null });
  eq(await c.permission(), 'inconnu');
});

test('entrée : « Rechercher le câble » ne reste jamais bloqué', async () => {
  const E = fakeEngine('nodevice'); const inp = initInput({ engine: E, store: fakeStore(), askNow: false, permissions: null });
  eq(inp.diag().search, { result: '', at: 0 });
  E.midi.next = 'hang';
  eq(await inp.retry({ timeout: 20 }), 'timeout');
  eq(inp.diag().search.result, 'timeout'); ok(inp.diag().search.at > 0, 'heure de la recherche');
  eq(E.midi.pending, null, 'la prochaine recherche refait une vraie demande à Chrome');
  E.midi.next = 'ready';
  eq(await inp.retry({ timeout: 20 }), 'ready');
  eq(inp.diag().search.result, 'ready'); eq(inp.source(), 'midi');
});
test('entrée : chaque recherche dit ce qui s’est passé', async () => {
  const E = fakeEngine('nodevice'); const inp = initInput({ engine: E, store: fakeStore(), askNow: false, permissions: null });
  eq(await inp.retry(), 'nodevice'); eq(inp.diag().search.result, 'nodevice');
  E.midi.next = 'denied';
  eq(await inp.retry(), 'denied'); eq(inp.diag().search.result, 'denied');
});
test('entrée : la demande à Chrome part au clic, jamais au toucher', async () => {
  /* au toucher, la fenêtre d'autorisation s'ouvre sous le doigt et se ferme quand on le lève */
  const E = fakeEngine('nodevice');
  initInput({ engine: E, store: fakeStore(), askNow: false, permissions: { query: async () => ({ state: 'prompt' }) } });
  await tick(); await tick();
  document.dispatchEvent(new Event('pointerdown'));
  eq(E.midi.inits, 0, 'rien au toucher');
  document.dispatchEvent(new MouseEvent('click'));
  eq(E.midi.inits, 1, 'demande au clic');
  document.dispatchEvent(new MouseEvent('click'));
  eq(E.midi.inits, 1, 'une seule fois');
});
test('entrée : pas encore autorisé → la recherche refait une vraie demande', async () => {
  const E = fakeEngine('nodevice');
  const inp = initInput({ engine: E, store: fakeStore(), askNow: false, permissions: { query: async () => ({ state: 'prompt' }) } });
  E.midi.access = { vide: true }; E.midi.status = 'nodevice';
  await inp.retry({ timeout: 50 });
  eq(E.midi.accessAtInit, null, 'l’ancien accès sans autorisation est oublié');
  eq(inp.diag().search.perm, 'prompt');
});
test('entrée : déjà autorisé → la recherche relit seulement les branchements', async () => {
  const E = fakeEngine('nodevice');
  const inp = initInput({ engine: E, store: fakeStore(), askNow: false, permissions: { query: async () => ({ state: 'granted' }) } });
  await tick();
  const acc = { ok: true }; E.midi.access = acc;
  await inp.retry({ timeout: 50 });
  eq(E.midi.accessAtInit, acc); eq(inp.diag().search.perm, 'granted');
});
test('entrée : canal 1 par défaut, comme l’ancienne appli', async () => {
  const E = fakeEngine(); initInput({ engine: E, store: fakeStore({ channel: undefined, leftChannel: undefined }), askNow: true });
  eq([E.midi.channel, E.midi.lchannel], [1, 1]);
});
test('entrée : lumières muettes par défaut, avec le son au choix', async () => {
  /* le Casio joue les notes qui allument ses touches : force 1, presque sans bruit */
  const E = fakeEngine('ready'), st = fakeStore(); const inp = initInput({ engine: E, store: st, askNow: true });
  await tick();
  eq(E.midi.lightVel, 1); eq(inp.diag().lightSound, false);
  inp.setLightSound(true);
  eq(E.midi.lightVel, 40); eq(st.data.input.lightSound, true); eq(inp.diag().lightSound, true);
  eq(E.midi.offs, 1, 'les lumières allumées sont éteintes');
  const E2 = fakeEngine(); initInput({ engine: E2, store: fakeStore({ lightSound: true }), askNow: true });
  eq(E2.midi.lightVel, 40, 'le choix est gardé');
});
test('entrée : accord Do-Mi-Sol pour chercher le canal', async () => {
  const E = fakeEngine('ready'); const inp = initInput({ engine: E, store: fakeStore(), askNow: true });
  await tick();
  eq(inp.chord(5, true), true);
  eq(E.midi.sent, [[5, 60, true], [5, 64, true], [5, 67, true]]);
  E.midi.outputs = [];
  eq(inp.chord(5, false), false);
});

test('entrée : micro ignoré quand le câble est là', async () => {
  const E = fakeEngine('ready'); initInput({ engine: E, store: fakeStore(), askNow: true });
  await tick();
  eq(E.accept('micro'), false);
  eq(E.accept('midi'), true);
});

test('entrée : micro activé à la main', async () => {
  const E = fakeEngine(); const st = fakeStore(); const inp = initInput({ engine: E, store: st, askNow: true });
  await tick();
  await inp.setMic(true);
  eq(inp.source(), 'micro');
  eq(inp.label(), 'Micro ● à l\'écoute');
  eq(st.data.input.mic, true);
  await inp.setMic(false);
  eq(inp.source(), 'ecran');
});
