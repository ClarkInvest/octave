import { test, eq, ok, fakeStorage } from './harness.js';
import { openReport, reportProblem, shrinkImage } from '../ui/report.js';
import { openPause } from '../ui/pause.js';
import { createJournal } from '../signal/journal.js';
import { createReports } from '../signal/reports.js';
import { createStore } from '../store.js';
import * as me from '../screens/me.js';

const JPG = 'data:image/jpeg;base64,' + btoa('jpeg');

function makeCtx() {
  const store = createStore(fakeStorage());
  store.addProfile('Axel', 'adulte');
  const shared = [];
  const reports = createReports(fakeStorage(), { nav: { canShare: () => true, share: async (d) => shared.push(d) } });
  return { store, reports, shared, journal: createJournal(),
    input: { source: () => 'ecran', label: () => 'Clavier à l’écran', deniedHelp: () => '', diag: () => ({ status: 'nodevice' }), setMic: async () => {} } };
}
const sheet = () => document.querySelector('.sheet.report');

test('signaler : la feuille montre la capture et demande une description', async () => {
  const ctx = makeCtx();
  const done = openReport({ image: JPG, ctx });
  const el = sheet();
  ok(el, 'feuille ouverte'); eq(el.querySelector('#r-shot').getAttribute('src'), JPG);
  ok(/Signaler un problème/.test(el.textContent), 'titre');
  el.querySelector('#r-save').click();
  ok(/Décris le problème/.test(el.querySelector('.r-err').textContent), 'texte demandé');
  eq(ctx.reports.all().length, 0);
  el.querySelector('#r-text').value = 'La note reste allumée';
  el.querySelector('#r-save').click();
  eq(ctx.reports.all().length, 1);
  const r = ctx.reports.all()[0];
  eq([r.text, r.image, r.kind, r.midi.status], ['La note reste allumée', JPG, 'adulte', 'nodevice']);
  ok(/Signalement enregistré/.test(el.textContent), 'confirmation');
  el.querySelector('#r-share').click();
  await new Promise((r2) => setTimeout(r2, 0));
  eq(ctx.shared.length, 1, 'envoyé');
  el.querySelector('#r-close').click();
  eq(await done, 'saved'); ok(!sheet(), 'fermée');
});
test('signaler : Annuler n’enregistre rien', async () => {
  const ctx = makeCtx();
  const done = openReport({ image: JPG, ctx });
  sheet().querySelector('#r-text').value = 'rien';
  sheet().querySelector('#r-cancel').click();
  eq(await done, 'cancel'); eq(ctx.reports.all().length, 0); ok(!sheet(), 'fermée');
});
test('signaler : sans capture automatique, on propose de joindre une capture d’écran', async () => {
  const ctx = makeCtx();
  const done = reportProblem({ ctx, shot: async () => null });
  await new Promise((r) => setTimeout(r, 0));
  const el = sheet();
  ok(el.querySelector('.r-noshot'), 'message'); ok(!el.querySelector('#r-shot[src]'), 'pas d’image');
  ok(el.querySelector('#r-file[type="file"][accept="image/*"]'), 'joindre une image');
  el.querySelector('#r-cancel').click(); await done;
});
test('signaler : une capture d’Android est réduite en JPEG', async () => {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 2400;
  c.getContext('2d').fillRect(0, 0, 10, 10);
  const file = new File([await new Promise((r) => c.toBlob(r, 'image/png'))], 'Screenshot.png', { type: 'image/png' });
  const url = await shrinkImage(file, 720);
  ok(url.startsWith('data:image/jpeg'), 'jpeg');
  const img = new Image(); img.src = url; await img.decode();
  eq([img.width, img.height], [720, 1600]);
});

function showMe(prep = () => {}) {
  const ctx = makeCtx();
  prep(ctx);
  const calls = [];
  Object.assign(ctx, { kid: () => false, say() {}, refresh: () => calls.push('refresh'), go: (h) => calls.push(h), report: () => calls.push('report'),
    voice: { setEnabled() {}, hush() {} } });
  const root = document.createElement('div');
  me.render(root, ctx);
  return { ctx, root, calls };
}
test('Moi : « Signaler un problème » et la liste des signalements', async () => {
  const { ctx, root, calls } = showMe((c) => {
    c.reports.add({ id: '2026-12-07-15h30-09', at: '2026-12-07T14:30:09.000Z', text: 'Le Do ne s’allume pas sur le Casio', route: '#jeu-L1', image: JPG });
    c.reports.add({ id: '2026-12-07-16h00-00', at: '2026-12-07T15:00:00.000Z', text: 'Bouton coupé', route: '#morceaux', image: null });
  });
  root.querySelector('#report-open').click(); eq(calls, ['report']);
  const rows = root.querySelectorAll('[data-report]');
  eq(rows.length, 2); ok(/Bouton coupé/.test(rows[0].textContent) && /#morceaux/.test(rows[0].textContent), 'le plus récent d’abord');
  root.querySelector('[data-share="2026-12-07-15h30-09"]').click();
  await new Promise((r) => setTimeout(r, 0));
  eq(ctx.shared.length, 1);
  root.querySelector('[data-del="2026-12-07-16h00-00"]').click();
  eq(ctx.reports.all().map((r) => r.id), ['2026-12-07-15h30-09']); ok(calls.includes('refresh'), 'liste redessinée');
});
test('Moi : aucun signalement → seulement le bouton', () => {
  const { root } = showMe();
  ok(root.querySelector('#report-open'), 'bouton'); eq(root.querySelectorAll('[data-report]').length, 0);
});

test('pause : « Signaler un problème » cache la feuille pendant le signalement, puis la remontre', async () => {
  let hiddenDuring = null, release;
  const p = openPause({ kid: false, playing: true, trial: { factor: 1, lights: 'all', names: true }, prefs: { lights: true, fall: true, metro: true },
    helped: null, onResume() {}, onRestart() {}, onClose() {}, onQuit() {}, onPref() {},
    report: () => { hiddenDuring = p.el.hidden; return new Promise((r) => { release = r; }); } });
  p.el.querySelector('#p-report').click();
  eq(hiddenDuring, true, 'cachée pendant la capture');
  release('saved'); await new Promise((r) => setTimeout(r, 0));
  eq(p.el.hidden, false); ok(document.querySelector('.sheet.pause'), 'toujours en pause');
  p.close();
});
test('pause enfant : le lien est là aussi', () => {
  const p = openPause({ kid: true, playing: true, trial: { factor: 1, lights: 'all', names: true }, prefs: { lights: true },
    helped: null, onResume() {}, onRestart() {}, onClose() {}, onQuit() {}, onPref() {}, report: async () => {} });
  ok(p.el.querySelector('#p-report'), 'lien'); p.close();
});
