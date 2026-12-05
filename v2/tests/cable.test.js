import { test, eq, ok, fakeStorage } from './harness.js';
import * as cable from '../screens/cable.js';
import * as me from '../screens/me.js';
import * as home from '../screens/home.js';
import { createStore } from '../store.js';

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

/* une fausse entrée, pilotée par le test */
function fakeInput(d = {}, perm = 'granted') {
  const watchers = new Set();
  const inp = {
    calls: [], light: true, perm,
    d: { supported: true, status: 'nodevice', inputs: [], outputs: [], outId: null, channel: 4, lchannel: 3, ...d },
    note: null,
    diag: () => ({ ...inp.d }),
    permission: async () => inp.perm,
    lastNote: () => inp.note,
    async retry() { inp.calls.push('retry'); return inp.d.status; },
    setOut(id) { inp.calls.push(['out', id]); inp.d.outId = id; },
    setChannels(r, l) { inp.calls.push(['ch', r, l]); inp.d.channel = r; inp.d.lchannel = l; },
    testLight(ch) { inp.calls.push(['light', ch]); return inp.light; },
    watch(fn) { watchers.add(fn); return () => watchers.delete(fn); },
    fire() { watchers.forEach((f) => f()); },
    watchers
  };
  return inp;
}
async function show(d, perm) {
  const input = fakeInput(d, perm), root = document.createElement('div');
  const cleanup = cable.render(root, { input, go() {} });
  await tick();
  return { input, root, cleanup, text: () => root.textContent };
}

test('câble : navigateur sans MIDI → utiliser Chrome', async () => {
  const { text } = await show({ supported: false, status: 'unsupported' }, 'inconnu');
  ok(/Chrome/.test(text()) && /ne gère pas le MIDI/.test(text()), 'conseil');
});
test('câble : accès bloqué → la marche à suivre sans cadenas', async () => {
  const { text } = await show({ status: 'denied' }, 'denied');
  ok(/Paramètres des sites/.test(text()) && /Appareils MIDI/.test(text()), 'étapes');
  ok(!/cadenas/.test(text()), 'pas de cadenas dans l’appli installée');
});
test('câble : autorisé mais aucun câble vu → rebrancher, puis rechercher', async () => {
  const { input, root, text } = await show({ status: 'nodevice' }, 'granted');
  ok(/Aucun câble/.test(text()), 'aucun câble');
  input.d.status = 'ready'; input.d.inputs = ['C2MIDI Pro'];
  root.querySelector('#retry').click(); await tick();
  eq(input.calls[0], 'retry');
  ok(/C2MIDI Pro/.test(text()), 'nom du câble après la recherche');
});
test('câble : pas encore demandé → le bouton Rechercher sert d’autorisation', async () => {
  const { text } = await show({ status: 'off' }, 'prompt');
  ok(/Rechercher le câble/.test(text()) && /autoris/i.test(text()), 'invite');
});
test('câble : câble vu, notes attendues puis reçues', async () => {
  const { input, text, cleanup } = await show({ status: 'ready', inputs: ['C2MIDI Pro'], outputs: [{ id: 'o1', name: 'C2MIDI Pro' }], outId: 'o1' });
  ok(/Joue une touche du Casio/.test(text()), 'invite'); ok(/Inverse les deux fiches/.test(text()), 'conseil si rien ne vient');
  input.note = { midi: 60, name: 'Do3' }; input.fire();
  ok(/Do3 reçu/.test(text()), 'note reçue');
  cleanup(); eq(input.watchers.size, 0);
});
test('câble : lumières, sortie, canaux et test', async () => {
  const { input, root, text } = await show({ status: 'ready', inputs: ['C2MIDI Pro'], outputs: [{ id: 'o1', name: 'Synthé' }, { id: 'o2', name: 'C2MIDI Pro' }], outId: 'o1' });
  const out = root.querySelector('#out'); out.value = 'o2'; out.dispatchEvent(new Event('change'));
  eq(input.calls.at(-1), ['out', 'o2']);
  const r = root.querySelector('#chr'); r.value = '1'; r.dispatchEvent(new Event('change'));
  eq(input.calls.at(-1), ['ch', 1, 3]);
  root.querySelector('#light').click();
  eq(input.calls.at(-1), ['light', 1]);
  input.light = false; root.querySelector('#light').click();
  ok(/Aucune sortie/.test(text()), 'pas de sortie');
});
test('câble : une seule sortie → pas de choix à faire', async () => {
  const { root } = await show({ status: 'ready', inputs: ['C2MIDI Pro'], outputs: [{ id: 'o1', name: 'C2MIDI Pro' }], outId: 'o1' });
  ok(!root.querySelector('#out'), 'pas de liste');
  eq(root.querySelectorAll('#chr option').length, 16);
});

/* les deux portes d'entrée */
test('Moi : « Câble MIDI » ouvre le panneau', () => {
  const store = createStore(fakeStorage()); store.addProfile('Axel', 'adulte');
  const went = [], root = document.createElement('div');
  me.render(root, { store, go: (h) => went.push(h), refresh() {}, say() {}, voice: { setEnabled() {} },
    input: { label: () => 'Clavier à l’écran', deniedHelp: () => null, setMic: async () => {} } });
  root.querySelector('#cable-open').click();
  eq(went, ['#cable']);
});
function homeWith(source) {
  const store = createStore(fakeStorage()); store.addProfile('Axel', 'adulte');
  sessionStorage.setItem('octave2.greeted', '1');
  const root = document.createElement('div');
  const cleanup = home.render(root, { store, kid: () => false, say() {}, voice: { hush() {} }, refresh() {},
    input: { source: () => source, label: () => '…' } });
  cleanup?.();
  return root;
}
test('accueil : « Le câble ne marche pas ? » tant qu’il n’est pas capté', () => {
  ok(homeWith('ecran').querySelector('.status a[href="#cable"]'), 'lien');
  ok(!homeWith('midi').querySelector('a[href="#cable"]'), 'rien quand le câble marche');
});
