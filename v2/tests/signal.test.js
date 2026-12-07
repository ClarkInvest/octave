import { test, eq, ok, fakeStorage } from './harness.js';
import { createJournal, watch, labelOf } from '../signal/journal.js';
import { REP_KEY, REP_MAX, createReports, buildReport, reportFiles, baseName } from '../signal/reports.js';
import { snapshot, cloneForCapture } from '../signal/snapshot.js';
import { createStore } from '../store.js';

const JPG = 'data:image/jpeg;base64,' + btoa('jpeg');

test('journal : 30 actions et 10 erreurs au plus, les plus récentes', () => {
  let t = 0;
  const j = createJournal({ now: () => ++t });
  for (let i = 0; i < 35; i++) j.add('clic', 'b' + i);
  for (let i = 0; i < 12; i++) j.error('e' + i, 'x.js:1');
  eq(j.actions().length, 30); eq(j.actions()[0].text, 'b5'); eq(j.actions().at(-1).text, 'b34');
  eq(j.errors().length, 10); eq(j.errors()[0].msg, 'e2'); eq(j.errors()[0].where, 'x.js:1');
  ok(typeof j.actions()[0].at === 'number', 'heure');
});
test('journal : libellé d’un bouton, d’un lien, d’un interrupteur', () => {
  const d = document.createElement('div');
  d.innerHTML = '<button aria-label="Plus vite">+</button><button id="go">  Reprendre\n la leçon </button><a href="#moi">Moi</a><button id="nu"></button>';
  const [a, b, c, e] = d.children;
  eq(labelOf(a), 'Plus vite'); eq(labelOf(b), 'Reprendre la leçon'); eq(labelOf(c), 'Moi (#moi)'); eq(labelOf(e), '#nu');
});
test('journal : écrans, clics, erreurs et console.error captés, puis rendus', () => {
  const j = createJournal();
  const win = new EventTarget();
  win.location = { hash: '#moi' };
  const seen = [];
  win.console = { error: (...a) => seen.push(a.join(' ')) };
  win.document = document;
  const stop = watch(j, win);
  win.dispatchEvent(new Event('hashchange'));
  const box = document.createElement('div'); box.innerHTML = '<button><span>Envoyer</span></button>';
  document.body.appendChild(box); box.querySelector('span').click(); box.remove();
  const err = new Event('error'); Object.assign(err, { message: 'boum', filename: 'http://x/v2/play/view.js', lineno: 12 });
  win.dispatchEvent(err);
  win.console.error('oups', new Error('dedans'));
  stop();
  win.console.error('après');
  eq(j.actions().map((a) => [a.kind, a.text]), [['écran', '#moi'], ['clic', 'Envoyer']]);
  eq(j.errors().map((e) => [e.msg, e.where]), [['boum', 'view.js:12'], ['oups dedans', 'console']]);
  eq(seen, ['oups Error: dedans', 'après'], 'la vraie console reçoit toujours');
});

function makeStore() {
  const s = createStore(fakeStorage());
  s.addProfile('Axel', 'adulte');
  s.recordLesson('L1', { stars: 2, best: 0.9 }); s.setSongProgress('lune', { stage: 2, part: 3 });
  return s;
}
const fakeInput = { source: () => 'midi', diag: () => ({ status: 'ready', inputs: ['C2MIDI Pro'], lastNote: 60 }) };
const sample = (extra = {}) => buildReport({ text: '  Le Do ne s’allume pas ', image: JPG, route: '#jeu-L1', version: '2.14', store: makeStore(),
  input: fakeInput, journal: createJournal(), now: new Date(2026, 11, 7, 15, 30, 9),
  nav: { userAgent: 'Pixel 9a', onLine: true }, win: { innerWidth: 412, innerHeight: 915, devicePixelRatio: 2.6, matchMedia: () => ({ matches: true }) }, ...extra });

test('signalement : ce qui est joint, sans le prénom', () => {
  const r = sample();
  eq(r.id, '2026-12-07-15h30-09'); eq(r.text, 'Le Do ne s’allume pas'); eq([r.route, r.version, r.kind], ['#jeu-L1', '2.14', 'adulte']);
  eq(r.device, { ua: 'Pixel 9a', w: 412, h: 915, dpr: 2.6, standalone: true, online: true });
  eq(r.midi.source, 'midi'); eq(r.midi.inputs, ['C2MIDI Pro']);
  eq(r.progress.lessons.L1.stars, 2); eq(r.progress.songs.lune.stage, 2);
  ok(!JSON.stringify(r).includes('Axel'), 'pas de prénom');
  eq(r.image, JPG); eq(baseName(r), 'signalement-2026-12-07-15h30-09');
});
test('signalement : deux fichiers, le JSON nomme l’image sans la contenir', async () => {
  const files = reportFiles(sample());
  eq(files.map((f) => [f.name, f.type]), [['signalement-2026-12-07-15h30-09.json', 'application/json'], ['signalement-2026-12-07-15h30-09.jpg', 'image/jpeg']]);
  const json = JSON.parse(await files[0].blob.text());
  eq(json.image, 'signalement-2026-12-07-15h30-09.jpg'); eq(json.text, 'Le Do ne s’allume pas');
  eq(await files[1].blob.text(), 'jpeg');
  eq(reportFiles(sample({ image: null })).length, 1, 'sans image : le JSON seul');
});
test('signalements : rangés à part, 6 au plus, le plus récent d’abord', () => {
  const st = fakeStorage();
  st.setItem('octave2', 'intact');
  const reps = createReports(st);
  for (let i = 0; i < REP_MAX + 2; i++) reps.add({ id: 'r' + i, text: 't' + i, image: null });
  eq(reps.all().map((r) => r.id), ['r7', 'r6', 'r5', 'r4', 'r3', 'r2']);
  eq(createReports(st).get('r5').text, 't5', 'relu depuis le stockage');
  reps.remove('r6'); eq(reps.all().length, 5);
  eq(st.getItem('octave2'), 'intact');
  ok(st.getItem(REP_KEY), 'clé à part');
});
test('signalements : une clé abîmée repart à vide', () => {
  const st = fakeStorage(); st.setItem(REP_KEY, '{abîmé');
  eq(createReports(st).all(), []);
  st.setItem(REP_KEY, JSON.stringify({ v: 1, list: 'non' }));
  eq(createReports(st).all(), []);
});
test('signalements : place pleine → les images des plus anciens partent d’abord', () => {
  const st = fakeStorage(), set = st.setItem;
  st.setItem = (k, v) => { if (v.length > 500) throw new DOMException('plein', 'QuotaExceededError'); set(k, v); };
  const reps = createReports(st);
  const big = 'data:image/jpeg;base64,' + 'A'.repeat(150);
  reps.add({ id: 'a', text: '', image: big }); reps.add({ id: 'b', text: '', image: big });
  ok(reps.add({ id: 'c', text: '', image: big }), 'enregistré');
  eq(reps.all().map((r) => [r.id, !!r.image]), [['c', true], ['b', true], ['a', false]]);
});
test('signalements : envoyer = partage de fichiers, sinon téléchargement', async () => {
  const shared = [];
  const nav = { canShare: ({ files }) => files.length === 2, share: async (d) => shared.push(d) };
  const reps = createReports(fakeStorage(), { nav });
  const r = sample(); reps.add(r);
  eq(await reps.share(r.id), 'share');
  eq(shared[0].files.map((f) => f.name), ['signalement-2026-12-07-15h30-09.json', 'signalement-2026-12-07-15h30-09.jpg']);
  const clicked = [];
  const doc = { createElement: () => ({ click() { clicked.push(this.download); }, remove() {} }), body: { appendChild() {} } };
  const reps2 = createReports(fakeStorage(), { nav: {}, doc });
  reps2.add(r);
  eq(await reps2.share(r.id), 'download');
  eq(clicked, ['signalement-2026-12-07-15h30-09.json', 'signalement-2026-12-07-15h30-09.jpg']);
  eq(await reps2.share('inconnu'), null);
});

test('capture : le clone garde les champs, retire les boutons à cacher, change les canvas en images', () => {
  const box = document.createElement('div');
  box.innerHTML = '<textarea id="cap-t"></textarea><button data-nocapture>bug</button><canvas width="20" height="10"></canvas>';
  document.body.appendChild(box);
  box.querySelector('textarea').value = 'écrit';
  const clone = cloneForCapture(document);
  box.remove();
  eq(clone.querySelector('#cap-t').textContent, 'écrit');
  ok(!clone.querySelector('[data-nocapture]'), 'bouton retiré');
  ok(!clone.querySelector('canvas'), 'plus de canvas');
  ok(!clone.querySelector('script'), 'pas de scripts');
});
test('capture : une image JPEG de la page, dans Chrome', async () => {
  const url = await snapshot({ maxW: 300 });
  ok(url && url.startsWith('data:image/jpeg'), 'capture : ' + String(url).slice(0, 30));
});
