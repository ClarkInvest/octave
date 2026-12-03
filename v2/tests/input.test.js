import { test, eq } from './harness.js';
import { initInput, LABELS } from '../input.js';

function fakeEngine(initStatus = 'nodevice') {
  const listeners = new Set();
  const midi = {
    supported: true, status: 'off', hooks: new Set(), outputs: [{ id: 'o1', name: 'C2MIDI' }], outId: null, channel: 1, lchannel: 0,
    async init() { midi.status = initStatus; return initStatus; },
    allOff() {}
  };
  return {
    midi, accept: null,
    mic: { running: false, async start() { this.running = true; return 'ready'; }, stop() { this.running = false; } },
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    emit(ev) { listeners.forEach((f) => f(ev)); },
    fire() { midi.hooks.forEach((f) => f()); }
  };
}
const fakeStore = () => ({ data: { input: { source: 'auto', channel: 4, leftChannel: 3, lights: true, volume: 0.6, mic: false } }, setInput(p) { Object.assign(this.data.input, p); } });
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
  eq(LABELS.denied, 'Chrome bloque le câble MIDI. Touche le cadenas à côté de l\'adresse, puis autorise « Appareils MIDI ».');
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
