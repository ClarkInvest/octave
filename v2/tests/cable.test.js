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
    d: { supported: true, status: 'nodevice', inputs: [], outputs: [], outId: null, channel: 4, lchannel: 3, search: { result: '', at: 0 }, ...d },
    note: null, answer: null,
    diag: () => ({ ...inp.d }),
    permission: async () => inp.perm,
    lastNote: () => inp.note,
    async retry() { inp.calls.push('retry'); const r = inp.answer || inp.d.status; inp.d.search = { result: r, at: Date.now() }; return r; },
    chord(ch, on) { inp.calls.push(['chord', ch, on]); return inp.light; },
    setOut(id) { inp.calls.push(['out', id]); inp.d.outId = id; },
    setChannels(r, l) { inp.calls.push(['ch', r, l]); inp.d.channel = r; inp.d.lchannel = l; },
    setLightSound(on) { inp.calls.push(['son', on]); inp.d.lightSound = on; },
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

test('câble : Chrome ne répond pas → le bouton le dit, et dit quoi faire', async () => {
  const { input, root, text } = await show({ status: 'off' }, 'prompt');
  input.answer = 'timeout';
  root.querySelector('#retry').click(); await tick();
  ok(/Chrome n’a pas répondu/.test(root.querySelector('.search-msg').textContent), 'message');
  ok(/Autoriser/.test(text()), 'quoi faire');
  eq(root.querySelector('#retry').disabled, false, 'on peut réessayer');
});
test('câble : chaque recherche a sa réponse', async () => {
  const { input, root } = await show({ status: 'nodevice' }, 'granted');
  root.querySelector('#retry').click(); await tick();
  ok(/aucun appareil MIDI/.test(root.querySelector('.search-msg').textContent), 'aucun appareil');
  input.d.status = 'ready'; input.d.inputs = ['C2MIDI Pro'];
  root.querySelector('#retry').click(); await tick();
  ok(/Câble trouvé/.test(root.querySelector('.search-msg').textContent), 'trouvé');
});
test('câble : fenêtre d’autorisation fermée trop vite → le dire, sans prétendre que Chrome autorise', async () => {
  const { root, text } = await show({ status: 'nodevice', search: { result: 'nodevice', perm: 'prompt', at: 1 } }, 'prompt');
  ok(/fermée avant ta réponse/.test(root.querySelector('.search-msg').textContent), 'message');
  ok(!/Chrome autorise Octave/.test(text()), 'pas « Chrome autorise »');
  ok(root.querySelector('.check.wait, .check.ko'), 'autorisation pas encore verte');
});
test('câble : un vieux message d’échec disparaît quand le câble arrive', async () => {
  const { input, root } = await show({ status: 'nodevice', search: { result: 'denied', at: 1 } }, 'granted');
  ok(root.querySelector('.search-msg'), 'message de la recherche');
  input.d.status = 'ready'; input.d.inputs = ['C2MIDI Pro']; input.fire();
  ok(!root.querySelector('.search-msg'), 'plus de « refusé » quand le câble est vu');
});
test('câble : les réglages restent visibles sans câble détecté', async () => {
  const { input, root, text } = await show({ status: 'nodevice', channel: 1, lchannel: 1 }, 'granted');
  ok(root.querySelector('#chr') && root.querySelector('#chl'), 'canaux');
  eq(root.querySelector('#chr').value, '1');
  const l = root.querySelector('#chl'); l.value = '2'; l.dispatchEvent(new Event('change'));
  eq(input.calls.at(-1), ['ch', 1, 2]);
  ok(/Aucune sortie MIDI vue pour l’instant/.test(text()), 'explication');
});
test('câble : une sortie sans entrée suffit pour les lumières', async () => {
  const { root } = await show({ status: 'nodevice', outputs: [{ id: 'o1', name: 'C2MIDI Pro' }], outId: 'o1' }, 'granted');
  ok(root.querySelector('#light'), 'test du Do'); ok(root.querySelector('#find'), 'recherche du canal');
});
test('câble : le relevé, pour comprendre ce qui coince', async () => {
  const { root } = await show({ status: 'nodevice', outputs: [{ id: 'o1', name: 'C2MIDI Pro' }] }, 'granted');
  const r = root.querySelector('.releve').textContent;
  ok(/Autorisation\s*:?\s*accordée/.test(r), 'autorisation'); ok(/aucun appareil/.test(r), 'état');
  ok(/Entrées\s*:?\s*aucune/.test(r), 'entrées'); ok(/C2MIDI Pro/.test(r), 'sorties');
});
test('câble : son des lumières, muettes par défaut', async () => {
  const { input, root, text } = await show({ status: 'ready', inputs: ['C2MIDI Pro'], outputs: [{ id: 'o1', name: 'C2MIDI Pro' }], outId: 'o1', lightSound: false });
  const s = root.querySelector('#lsound');
  ok(s, 'réglage visible'); eq(s.value, 'muet');
  ok(/joue aussi les notes/.test(text()), 'explication');
  s.value = 'son'; s.dispatchEvent(new Event('change'));
  eq(input.calls.at(-1), ['son', true]);
  eq(root.querySelector('#lsound').value, 'son');
});
test('câble : trouver le canal, Do-Mi-Sol canal par canal', async () => {
  const { input, root, text, cleanup } = await show({ status: 'ready', inputs: ['C2MIDI Pro'], outputs: [{ id: 'o1', name: 'C2MIDI Pro' }], outId: 'o1' });
  root.querySelector('#find').click();
  eq(input.calls.at(-1), ['chord', 1, true]); ok(/Canal 1/.test(text()), 'canal 1 d’abord');
  root.querySelector('#next').click();
  ok(input.calls.some((c) => c[0] === 'chord' && c[1] === 1 && c[2] === false), 'canal 1 éteint');
  eq(input.calls.at(-1), ['chord', 4, true]); ok(/Canal 4/.test(text()), 'puis le 4');
  root.querySelector('#yes').click();
  ok(input.calls.some((c) => c[0] === 'ch' && c[1] === 4 && c[2] === 4), 'canal 4 retenu pour les deux mains');
  ok(!root.querySelector('#yes'), 'recherche finie');
  cleanup();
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
