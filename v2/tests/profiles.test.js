import { test, eq, ok, fakeStorage } from './harness.js';
import * as me from '../screens/me.js';
import * as welcome from '../screens/welcome.js';
import { createStore } from '../store.js';

/* écran Moi : la section Profils */
function showMe(prep = (s) => s.addProfile('Axel', 'adulte')) {
  const store = createStore(fakeStorage());
  prep(store);
  const went = [];
  const ctx = { store, kid: () => store.current()?.kind === 'enfant', say() {}, refresh() {}, go: (h) => went.push(h),
    voice: { setEnabled() {}, hush() {} },
    input: { label: () => 'Clavier à l’écran', deniedHelp: () => '', setMic: async () => {} } };
  const root = document.createElement('div');
  me.render(root, ctx);
  return { store, root, went };
}

test('Moi : un seul profil → seulement « Ajouter un profil »', () => {
  const { root, went } = showMe();
  ok(!root.querySelector('[data-switch]'), 'aucun autre profil');
  root.querySelector('#add-profile').click();
  eq(went, ['#nouveau']);
});
test('Moi : passer au profil de Léonard', () => {
  const { store, root, went } = showMe((s) => { s.addProfile('Léonard', 'enfant'); s.addProfile('Axel', 'adulte'); });
  const b = root.querySelector('[data-switch]');
  ok(/Passer à Léonard/.test(b?.textContent || ''), 'bouton nommé');
  sessionStorage.setItem('octave2.greeted', '1');
  b.click();
  eq(store.current().name, 'Léonard'); eq(went, ['#accueil']);
  eq(sessionStorage.getItem('octave2.greeted'), null); /* la voix l'accueille */
});
test('Moi : le profil en cours n’est pas proposé', () => {
  const { root } = showMe((s) => { s.addProfile('Léonard', 'enfant'); s.addProfile('Axel', 'adulte'); });
  eq(root.querySelectorAll('[data-switch]').length, 1);
  ok(!/Passer à Axel/.test(root.textContent), 'pas soi-même');
});

/* écran « Qui va jouer ? » en mode ajout */
function showWelcome(withProfile) {
  const store = createStore(fakeStorage());
  if (withProfile) store.addProfile('Axel', 'adulte');
  const went = [];
  const root = document.createElement('div');
  welcome.render(root, { store, go: (h) => went.push(h) });
  return { store, root, went };
}

test('ajout : créer Léonard depuis le profil d’Axel, sans toucher à Axel', () => {
  const { store, root, went } = showWelcome(true);
  store.recordLesson('L1', { stars: 2, best: 0.9 });
  root.querySelector('#nm').value = 'Léonard';
  root.querySelector('[data-kind="enfant"]').click();
  eq(store.current().name, 'Léonard'); eq(store.current().kind, 'enfant');
  eq(Object.keys(store.data.profiles).length, 2); eq(went, ['#accueil']);
  const axel = Object.values(store.data.profiles).find((p) => p.name === 'Axel');
  eq(axel.lessons.L1.stars, 2);
});
test('ajout : « Annuler » revient à Moi', () => {
  const { store, root, went } = showWelcome(true);
  root.querySelector('#cancel').click();
  eq(went, ['#moi']); eq(Object.keys(store.data.profiles).length, 1);
});
test('premier lancement : pas de bouton Annuler', () => {
  ok(!showWelcome(false).root.querySelector('#cancel'), 'rien à annuler');
});
test('Moi : « Remettre à zéro » dit tout ce qui sera effacé', () => {
  const { root } = showMe((s) => s.addProfile('Léonard', 'enfant'));
  const row = root.querySelector('#reset').closest('.row').textContent;
  ok(/leçons/.test(row) && /étoiles/.test(row) && /pièces/.test(row) && /collection/.test(row), row);
  document.body.querySelectorAll('.sheet').forEach((e) => e.remove());
  root.querySelector('#reset').click();
  const sheet = document.body.querySelector('.sheet').textContent;
  ok(/leçons/.test(sheet) && /étoiles/.test(sheet) && /pièces/.test(sheet) && /collection/.test(sheet), sheet);
  ok(sheet.includes('Léonard'), 'nomme le profil');
  document.body.querySelectorAll('.sheet').forEach((e) => e.remove());
});
