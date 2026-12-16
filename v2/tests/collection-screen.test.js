/* 2.21 : l'album, la boutique, la révélation et l'onglet Collection (enfant seulement). */
import { test, eq, ok, fakeStorage } from './harness.js';
import { createStore } from '../store.js';
import { tabsFor, TABS, resolve, ROUTES } from '../main.js';
import * as album from '../screens/collection.js';
import * as shop from '../screens/shop.js';
import { reveal, revealNew, closeReveal } from '../ui/reveal.js';
import { unseen } from '../rewards/earn.js';
import { ICON } from '../ui/dom.js';
import { shelf } from '../rewards/shop.js';

const tick = () => new Promise((r) => setTimeout(r, 0));
const sheets = () => document.body.querySelectorAll('.sheet, .reveal');
const clean = () => sheets().forEach((s) => s.remove());

/* monte un écran avec un profil enfant (ou adulte) ; confirm et reveal sont simulés */
function mount(screen, { prep = () => {}, kind = 'enfant', yes = true, real = false, revealFn = null } = {}) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léo' : 'Axel', kind);
  prep(store);
  const calls = { reveal: [], confirm: [] };
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush() {} }, refresh() { calls.refresh = (calls.refresh || 0) + 1; }, go() {},
    reveal: revealFn || (async (ids, o) => { calls.reveal.push({ ids, o }); }),
    confirm: async (o) => { calls.confirm.push(o); return yes; } };
  if (real) { delete ctx.reveal; delete ctx.confirm; } /* les vraies feuilles */
  const root = document.createElement('div');
  const cleanup = screen.render(root, ctx);
  return { root, store, ctx, calls, text: () => root.textContent, cleanup };
}
const card = (root, id) => root.querySelector('.ccard[data-id="' + id + '"]');

test('onglet : enfant = Collection, adulte = Famille', () => {
  eq(tabsFor(true).map((t) => t.name), ['accueil', 'morceaux', 'collection', 'moi']);
  eq(tabsFor(true)[2], { name: 'collection', label: 'Collection', icon: 'collection' });
  eq(tabsFor(false).map((t) => t.name), ['accueil', 'morceaux', 'famille', 'moi']);
  eq(TABS.map((t) => t.name), ['accueil', 'morceaux', 'famille', 'moi']);
  ok(ICON.collection.startsWith('<svg') && !ICON.collection.includes('id='), 'icône');
});

test('routeur : adulte sur #boutique → accueil ; enfant sur #famille → collection', () => {
  const kid = { current: () => ({ id: 'p1', kind: 'enfant' }) }, adult = { current: () => ({ id: 'p2', kind: 'adulte' }) };
  eq(resolve('boutique', adult), 'accueil'); eq(resolve('collection', adult), 'accueil'); eq(resolve('famille', adult), 'famille');
  eq(resolve('famille', kid), 'collection'); eq(resolve('collection', kid), 'collection'); eq(resolve('boutique', kid), 'boutique');
  eq(resolve('collection', { current: () => null }), 'bienvenue');
  ok(ROUTES.collection === album && ROUTES.boutique === shop, 'routes');
});

test('album : 36 cartes, 2 possédées au départ (Boule, Kaze), compteur 2 sur 36', () => {
  const { root, text } = mount(album);
  eq(root.querySelectorAll('.ccard').length, 36);
  eq([...root.querySelectorAll('.ccard.own')].map((c) => c.dataset.id), ['boule', 'kaze']);
  eq(root.querySelectorAll('section.serie').length, 7);
  ok(/2 sur 36/.test(text()), 'compteur');
  ok(root.querySelector('a.btn[href="#boutique"]')?.textContent.includes('Boutique'), 'bouton boutique');
  ok(root.querySelector('.coins'), 'pièces');
  ok(/Les Fondateurs/.test(text()) && /2 sur 2/.test(root.querySelector('section.serie').textContent), 'série');
});

test('album : case à gagner cachée', () => {
  const { root, text } = mount(album);
  const c = card(root, 'alpha');
  ok(c.textContent.includes('???') && c.textContent.includes('Bats Kaze au dojo'), c.textContent);
  ok(!text().includes('Alpha'), 'le nom ne fuit pas');
  ok(c.querySelector('svg.locked'), 'silhouette');
  const echecs = card(root, 'pionb').textContent;
  ok(echecs.includes('???') && echecs.includes('Se gagne au mini-jeu d’échecs (bientôt)'), echecs);
  for (const [id, phrase] of [['golem', 'Finis le chapitre 1'], ['groove', 'Réussis 5 morceaux'], ['fakir', 'Gagne 30 étoiles'], ['etoile', 'Fais une série de 30 au dojo']]) {
    ok(card(root, id).textContent.includes(phrase), id);
  }
});

test('album : case à acheter', () => {
  const { root } = mount(album);
  const c = card(root, 'hurlo');
  ok(c.textContent.includes('Hurlo') && c.textContent.includes('60 pièces'), c.textContent);
  ok(c.querySelector('svg.locked'), 'silhouette');
  ok(!card(root, 'voyante').textContent.includes('???'), 'nom visible');
  eq(c.getAttribute('href'), '#boutique');
});

test('album : une carte possédée montre nom, rareté et réplique', () => {
  const { root } = mount(album, { prep: (s) => s.grant('hurlo') });
  const c = card(root, 'hurlo');
  ok(c.classList.contains('own'), 'possédée');
  ok(c.textContent.includes('Hurlo') && c.querySelector('.tag')?.textContent === 'Rare' && c.textContent.includes('Loup-garou guitariste'), c.textContent);
  ok(!c.querySelector('svg.locked'), 'en couleurs');
});

test('album : compagnon', () => {
  clean();
  const { root, store } = mount(album, { prep: (s) => { s.grant('hurlo'); s.markSeen('hurlo'); } });
  card(root, 'hurlo').click();
  const sheet = document.body.querySelector('.sheet.perso');
  ok(sheet && sheet.querySelector('svg.m-salut'), 'feuille avec le personnage qui salue');
  sheet.querySelector('[data-a="companion"]').click();
  eq(store.collection().companion, 'hurlo');
  ok(!document.body.querySelector('.sheet.perso'), 'feuille fermée');
  card(root, 'hurlo').click();
  const again = document.body.querySelector('.sheet.perso [data-a="companion"]');
  ok(/Retirer de l.accueil/.test(again.textContent), 'retirer');
  again.click();
  eq(store.collection().companion, null);
  clean();
});

test('album : les Fondateurs n’ont pas de bouton pour l’accueil', () => {
  clean();
  const { root } = mount(album);
  card(root, 'kaze').click();
  const sheet = document.body.querySelector('.sheet.perso');
  ok(sheet && sheet.textContent.includes('Kaze'), 'feuille');
  ok(!sheet.querySelector('[data-a="companion"]'), 'pas de compagnon');
  clean();
});

test('album : révélation des nouveaux, une seule fois, puis vus', async () => {
  const { calls, store } = mount(album, { prep: (s) => s.grant('hurlo') });
  await tick();
  eq(calls.reveal.length, 1); eq(calls.reveal[0].ids, ['hurlo']); eq(calls.reveal[0].o.title, 'Nouveau personnage !');
  ok(store.collection().seen.includes('hurlo'), 'vu');
  const again = mount(album);
  await tick();
  eq(again.calls.reveal.length, 0);
});

test('album : un personnage gagné en jouant est accordé puis révélé', async () => {
  const { calls, store } = mount(album, { prep: (s) => ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'].forEach((id) => s.recordLesson(id, { stars: 2, best: 0.9 })) });
  await tick();
  ok(store.owns('golem'), 'Granit accordé');
  ok(calls.reveal[0].ids.includes('golem'), 'révélé');
});

test('album : adulte, aucune révélation', async () => {
  const store = createStore(fakeStorage()); store.addProfile('Axel', 'adulte');
  let n = 0;
  await revealNew({ store, kid: () => false, reveal: async () => { n++; } });
  eq(n, 0);
});

test('boutique : trop cher', () => {
  const { root } = mount(shop, { prep: (s) => s.addCoins(10) });
  const c = root.querySelector('[data-item="voyante"]');
  ok(c.textContent.includes('Encore 15 pièces'), c.textContent);
  ok(!c.querySelector('button') && !root.querySelector('[data-buy="voyante"]'), 'pas de bouton');
  ok(root.querySelector('a[href="#collection"]'), 'retour');
});

test('boutique : rayons', () => {
  const { root, text, store } = mount(shop);
  for (const t of ['Personnages', 'Couleurs de l’appli', 'Mini-jeux', 'bientôt']) ok(text().includes(t), t);
  const sh = shelf(store);
  eq(root.querySelectorAll('[data-item]').length, sh.characters.length + 1 + sh.accents.length);
  eq(sh.characters.length, 15);
  ok(!root.querySelector('[data-item="alpha"]') && !root.querySelector('[data-item="pionb"]'), 'ni légendaire ni échecs');
  eq([...root.querySelectorAll('.shelf.couleurs [data-item]')].map((e) => e.dataset.item), ['magenta', 'lave', 'glacier', 'jungle', 'or']);
});

test('boutique : acheter', async () => {
  const { root, store, calls } = mount(shop, { prep: (s) => s.addCoins(30) });
  root.querySelector('[data-buy="voyante"]').click();
  await tick(); await tick();
  eq(calls.confirm[0], { title: 'Acheter Madame Tempo pour 25 pièces ?', yes: 'Acheter', no: 'Pas maintenant' });
  eq(store.current().coins, 5); ok(store.owns('voyante'), 'possédée');
  eq(calls.reveal[0].ids, ['voyante']); eq(calls.reveal[0].o.title, 'Il est à toi !');
  ok(store.collection().seen.includes('voyante'), 'vu');
  ok(!root.querySelector('[data-buy="voyante"]'), 'plus à vendre');
});

test('boutique : le personnage est « vu » dès l’ouverture de la révélation', async () => {
  const m = mount(shop, { prep: (s) => s.addCoins(30), revealFn: () => new Promise(() => {}) });
  m.root.querySelector('[data-buy="voyante"]').click();
  await tick(); await tick();
  ok(m.store.owns('voyante'), 'acheté');
  ok(m.store.collection().seen.includes('voyante'), 'vu sans attendre la fin de la révélation');
});

test('boutique : refuser ne coûte rien', async () => {
  const { root, store, calls } = mount(shop, { prep: (s) => s.addCoins(30), yes: false });
  root.querySelector('[data-buy="voyante"]').click();
  await tick(); await tick();
  eq(store.current().coins, 30); ok(!store.owns('voyante')); eq(calls.reveal.length, 0);
});

test('boutique : deux appuis très vite ne paient qu’une fois', async () => {
  const { root, store } = mount(shop, { prep: (s) => s.addCoins(60) });
  const b = root.querySelector('[data-buy="voyante"]');
  b.click(); b.click();
  await tick(); await tick();
  eq(store.current().coins, 35);
});

test('boutique : couleur', async () => {
  const { root, store, calls } = mount(shop, { prep: (s) => s.addCoins(40) });
  root.querySelector('[data-buy="lave"]').click();
  await tick(); await tick();
  eq(store.collection().accent, 'lave'); eq(store.current().coins, 0);
  eq(calls.reveal.length, 0);
  eq(document.documentElement.dataset.accent, 'lave', 'la couleur est appliquée tout de suite');
  ok(!calls.refresh, 'pas de refresh : le routeur remonterait la page');
  ok(root.querySelector('[data-item="lave"]').textContent.includes('En cours'), 'redessinée sur place');
  delete document.documentElement.dataset.accent;
});

test('boutique : couleur possédée = Choisir, En cours', async () => {
  const { root, store } = mount(shop, { prep: (s) => { s.grant('lave'); s.setAccent('lave'); } });
  const state = (id) => root.querySelector('[data-item="' + id + '"]').textContent;
  ok(state('lave').includes('En cours') && state('magenta').includes('Choisir'), state('lave') + ' / ' + state('magenta'));
  root.querySelector('[data-pick="magenta"]').click();
  eq(store.collection().accent, 'magenta');
  eq(document.documentElement.dataset.accent, 'magenta', 'appliquée tout de suite');
  delete document.documentElement.dataset.accent;
  ok(root.querySelector('[data-item="magenta"]').textContent.includes('En cours'), 'magenta en cours');
  ok(root.querySelector('[data-item="lave"]').textContent.includes('Choisir'), 'lave à choisir');
});

test('révélation : la carte, le nom, la rareté, la réplique, Génial !', async () => {
  clean();
  const done = reveal(['hurlo', 'alpha'], { title: 'Il est à toi !' });
  const el = document.body.querySelector('.reveal');
  ok(el && /Il est à toi !/.test(el.textContent) && el.textContent.includes('Hurlo') && el.textContent.includes('Rare'), el?.textContent);
  ok(el.querySelector('svg.m-salut'), 'il salue'); ok(el.textContent.includes('1 sur 2'), 'compteur');
  el.querySelector('[data-a="ok"]').click();
  ok(el.textContent.includes('Alpha') && el.textContent.includes('Légendaire'), 'le suivant');
  el.querySelector('[data-a="ok"]').click();
  await done;
  ok(!document.body.querySelector('.reveal'), 'fermée');
  await reveal([], {});
});

test('collection.css : animations réduites, grille et feuille', async () => {
  const css = await (await fetch('collection.css', { cache: 'no-store' })).text();
  const block = css.split('prefers-reduced-motion')[1] || '';
  ok(/animation:\s*none/.test(block) && /rv-card/.test(block) && /\.fig/.test(block), 'bloc mouvement réduit');
  ok(/\.cgrid/.test(css) && /\.reveal/.test(css), 'styles');
});

test('révélation : une seule à la fois (pas de doublon, pas d’id en double)', async () => {
  clean();
  const a = reveal(['hurlo'], { title: 'Il est à toi !' }), b = reveal(['hurlo'], { title: 'Nouveau personnage !' });
  eq(document.body.querySelectorAll('.reveal').length, 1);
  ok(a === b, 'la révélation ouverte est réutilisée');
  document.body.querySelector('[data-a="ok"]').click();
  await Promise.all([a, b]);
  eq(document.body.querySelectorAll('.reveal').length, 0);
});

test('départ de l’album : ferme la révélation et la feuille ouvertes', async () => {
  clean();
  const { cleanup, store } = mount(album, { prep: (s) => s.grant('hurlo'), real: true });
  eq(document.body.querySelectorAll('.reveal').length, 1);
  cleanup();
  eq(document.body.querySelectorAll('.reveal').length, 0);
  await tick();
  ok(store.collection().seen.includes('hurlo'), 'la promesse se termine');
  clean();
});

test('départ de la boutique : ferme la confirmation et la révélation ouvertes', async () => {
  clean();
  const m = mount(shop, { prep: (s) => s.addCoins(60), real: true });
  m.root.querySelector('[data-buy="voyante"]').click();
  eq(document.body.querySelectorAll('.sheet').length, 1);
  m.cleanup();
  await tick(); await tick();
  eq(document.body.querySelectorAll('.sheet, .reveal').length, 0);
  eq(m.store.current().coins, 60); ok(!m.store.owns('voyante'), 'rien payé');
  /* révélation ouverte après un achat, puis départ */
  const n = mount(shop, { prep: (s) => s.addCoins(60), real: true });
  n.root.querySelector('[data-buy="voyante"]').click();
  document.body.querySelector('.sheet [data-a="yes"]').click();
  await tick(); await tick();
  eq(document.body.querySelectorAll('.reveal').length, 1);
  n.cleanup();
  await tick();
  eq(document.body.querySelectorAll('.sheet, .reveal').length, 0);
  ok(n.store.owns('voyante') && n.store.collection().seen.includes('voyante'), 'acheté et vu');
  clean();
});

test('respiration : seulement sur la scène, la feuille et la révélation, pas dans les grilles', async () => {
  const css = await (await fetch('collection.css', { cache: 'no-store' })).text();
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
  const m = mount(album, { prep: (s) => { s.grant('hurlo'); s.markSeen('hurlo'); } });
  document.body.appendChild(m.root);
  const anim = (el) => getComputedStyle(el).animationName;
  const calm = m.root.querySelector('.ccard[data-id="hurlo"] .fig.m-calme .corps');
  ok(calm, 'figure calme dans une carte');
  eq(anim(calm), 'none');
  const scene = document.createElement('div'); scene.className = 'scene';
  scene.innerHTML = m.root.querySelector('.ccard[data-id="hurlo"] .pic').innerHTML;
  document.body.appendChild(scene);
  eq(anim(scene.querySelector('.corps')), 'fig-souffle');
  scene.remove(); m.root.remove(); style.remove();
});

test('révélation : fermée après la première carte, seule celle-là est marquée vue', async () => {
  clean();
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant'); store.grant('hurlo'); store.grant('alpha');
  const done = revealNew({ store, kid: () => true });
  await tick();
  ok(document.body.querySelector('.reveal').textContent.includes('1 sur 2'), 'deux cartes');
  closeReveal();
  await done;
  eq(store.collection().seen.filter((id) => id === 'hurlo' || id === 'alpha').length, 1, 'une seule vue');
  eq(unseen(store).length, 1, 'l’autre sera révélée une prochaine fois');
  clean();
});

test('révélation : toutes les cartes fermées une à une, toutes marquées vues', async () => {
  clean();
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant'); store.grant('hurlo'); store.grant('alpha');
  const done = revealNew({ store, kid: () => true });
  await tick();
  document.body.querySelector('[data-a="ok"]').click();
  document.body.querySelector('[data-a="ok"]').click();
  await done;
  eq(unseen(store), []);
  clean();
});

test('révélation : la promesse donne les ids montrés', async () => {
  clean();
  const a = reveal(['hurlo', 'alpha'], {});
  document.body.querySelector('[data-a="ok"]').click(); document.body.querySelector('[data-a="ok"]').click();
  eq(await a, ['hurlo', 'alpha']);
  const b = reveal(['hurlo', 'alpha'], {}); closeReveal();
  eq(await b, ['hurlo']);
  eq(await reveal([], {}), []);
});

test('album : la carte Toi, avant les séries', () => {
  const { root } = mount(album);
  const toi = root.querySelector('a.toi-card[href="#atelier"]');
  ok(toi, 'carte'); ok(toi.querySelector('[aria-label="Ton avatar"]'), 'avatar'); ok(/Change ta tenue/.test(toi.textContent), 'texte');
  ok(toi.compareDocumentPosition(root.querySelector('.serie')) & 4, 'avant la première série');
});
