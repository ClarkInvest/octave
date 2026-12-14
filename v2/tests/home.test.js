import { test, eq, ok, fakeStorage } from './harness.js';
import * as home from '../screens/home.js';
import { createStore } from '../store.js';
import { accentOf } from '../rewards/shop.js';

function show(kind = 'adulte', prep = () => {}) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  prep(store);
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush() {} }, refresh() {}, reveal: async () => {},
    input: { source: () => 'ecran', label: () => 'Clavier à l’écran' } };
  const root = document.createElement('div');
  sessionStorage.setItem('octave2.greeted', '1');
  const cleanup = home.render(root, ctx);
  const text = root.textContent;
  cleanup?.();
  return { root, text };
}
const pass = (store, ...ids) => ids.forEach((id) => store.recordLesson(id, { stars: 2, best: 0.9 }));

test('accueil : profil neuf → carte de la leçon 1', () => {
  const { root, text } = show();
  ok(/Leçon 1/.test(text) && /Le Do/.test(text), 'leçon 1');
  ok(root.querySelector('a[href="#lecon-L1"]'), 'bouton vers L1');
  ok(/8 minutes/.test(text), 'durée adulte'); ok(/Ensuite : leçon 2, Do, Ré, Mi/.test(text), 'ensuite');
  ok(!/Reprendre/.test(text), 'pas de reprise');
});
test('accueil : L1 et L2 réussies → carte L3, ensuite leçon 4', () => {
  const { root, text } = show('adulte', (s) => pass(s, 'L1', 'L2'));
  ok(root.querySelector('a[href="#lecon-L3"]'), 'L3'); ok(/Fa et Sol/.test(text), 'titre');
  ok(/La position de Do et la blanche/.test(text), 'notion'); ok(/Ensuite : leçon 4, La mesure/.test(text), 'ensuite');
  ok(/2 leçons réussies sur 7/.test(text), 'compte');
  eq(root.querySelectorAll('.mini-kbd .w.on').length, 5);
});
test('accueil : leçon commencée → Reprendre', () => {
  const { text } = show('adulte', (s) => { pass(s, 'L1', 'L2'); s.setProgress('L3', { stage: 1 }); });
  ok(/Reprendre/.test(text), 'reprendre');
});
test('accueil : enfant → pièces et durée enfant', () => {
  const { root, text } = show('enfant', (s) => s.addCoins(7));
  ok(/7/.test(root.querySelector('.coins')?.textContent || ''), 'pièces'); ok(/6 minutes/.test(text), 'durée enfant');
});
test('accueil enfant : Boule et la tournée', () => {
  const { root } = show('enfant');
  ok(root.querySelector('.scene .boule.m-calme'), 'Boule'); ok(root.querySelector('.tour'), 'tournée');
  ok(!root.querySelector('.steps'), 'pas de pastilles');
  eq(root.querySelector('.tour .stop.now')?.dataset.id, 'L1');
});
test('accueil enfant : la scène suit la tournée dans le chapitre (tablette : côte à côte)', () => {
  const { root } = show('enfant');
  ok(root.querySelector('.chapter.kid > .tour + .scene'), 'scène juste après la tournée');
});
test('accueil enfant : Kaze après une leçon réussie', () => {
  ok(!show('enfant').root.querySelector('.scene .kaze'), 'profil neuf : pas de Kaze');
  ok(show('enfant', (s) => pass(s, 'L1')).root.querySelector('.scene .kaze'), 'après L1 réussie');
  ok(!show('enfant', (s) => s.recordLesson('L1', { stars: 1, best: 0.6 })).root.querySelector('.scene .kaze'), '1 étoile ne suffit pas');
});
test('accueil adulte : inchangé', () => {
  const { root } = show('adulte', (s) => pass(s, 'L1'));
  ok(!root.querySelector('.char'), 'pas de personnage'); ok(!root.querySelector('.tour'), 'pas de tournée');
  ok(root.querySelector('.steps'), 'pastilles');
});
const chTitle = (root) => root.querySelector('.chapter h2').getAttribute('aria-label');
const CH1 = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'], CH2 = ['L8', 'L9', 'L10', 'L11', 'L12', 'L13'], CH3 = ['L14', 'L15', 'L16', 'L17', 'L18', 'L19'];
test('accueil : la dernière leçon du chapitre annonce le chapitre 2', () => {
  const { root, text } = show('adulte', (s) => pass(s, ...CH1.slice(0, 6)));
  ok(/Chapitre 1, premiers pas/.test(chTitle(root)), 'chapitre 1'); ok(/Ensuite : chapitre 2, lire et compter/.test(text), 'annonce');
});
test('accueil : chapitre 1 fini → chapitre 2, leçon 8', () => {
  const { root, text } = show('adulte', (s) => pass(s, ...CH1));
  ok(/Chapitre 2, lire et compter/.test(chTitle(root)), 'titre');
  eq(root.querySelector('.chapter .ch-n').textContent, 'Chapitre 2'); eq(root.querySelector('.chapter .ch-name').textContent, 'Lire et compter'); ok(root.querySelector('a[href="#lecon-L8"]'), 'L8');
  ok(/Leçon 8/.test(text) && /La, Si, Do/.test(text), 'carte'); ok(/Leçon 1 sur 6/.test(text), 'compte du chapitre');
  eq(root.querySelectorAll('.steps i').length, 6); ok(/Ensuite : leçon 9, Lire de Do à Do/.test(text), 'ensuite');
});
test('accueil enfant : chapitre 2 = la salle des fêtes, sa tournée', () => {
  const { root, text } = show('enfant', (s) => pass(s, ...CH1, 'L8'));
  ok(/Chapitre 2, la salle des fêtes/.test(chTitle(root)), 'nom enfant');
  eq(root.querySelectorAll('.tour .stop').length, 6); eq(root.querySelector('.tour .stop.now')?.dataset.id, 'L9');
  ok(/1 leçon réussie sur 6/.test(text), 'compte');
});
test('accueil enfant : chapitre 1 = le garage', () => ok(/Chapitre 1, le garage/.test(chTitle(show('enfant').root))));
test('accueil : tout réussi → chapitre 3 terminé, rejouer le concert', () => {
  const { root, text } = show('adulte', (s) => pass(s, ...CH1, ...CH2, ...CH3));
  ok(/Chapitre 3 terminé/.test(text), 'terminé'); ok(/les 6 leçons/.test(text), 'six'); ok(/chapitre 4 arrive bientôt/.test(text), 'suite');
  ok(root.querySelector('a[href="#jeu-L19"]'), 'concert');
});

/* 2.21 : la collection à l'accueil */
test('accueil enfant : pastille vers la boutique', () => {
  const { root } = show('enfant', (s) => s.addCoins(7));
  ok(root.querySelector('a.coins[href="#boutique"]'), 'pastille = lien vers la boutique');
  ok(/7/.test(root.querySelector('a.coins').textContent), 'pièces');
});
test('accueil enfant : compagnon', () => {
  const { root } = show('enfant', (s) => { pass(s, 'L1'); s.grant('hurlo'); s.setCompanion('hurlo'); });
  ok(root.querySelector('.scene svg.fig:not([aria-label="Ton avatar"])'), 'le compagnon (pas l’avatar)');
  ok(!root.querySelector('.scene svg.kaze'), 'plus de Kaze');
  ok(root.querySelector('.scene .boule'), 'Boule reste');
});
test('accueil enfant : compagnon inconnu ou non possédé', () => {
  const { root } = show('enfant', (s) => { pass(s, 'L1'); s.current().collect.companion = 'zzz'; s.save(); });
  ok(root.querySelector('.scene .boule'), 'Boule'); ok(root.querySelector('.scene svg.kaze'), 'Kaze comme avant');
  ok(!root.querySelector('.scene svg.fig:not([aria-label="Ton avatar"])'), 'pas de figure');
  const b = show('enfant', (s) => { s.current().collect.companion = 'hurlo'; s.save(); });
  ok(b.root.querySelector('.scene .boule') && !b.root.querySelector('.scene svg.fig:not([aria-label="Ton avatar"])'), 'pas possédé : pas de figure');
  const c = show('enfant', (s) => { s.current().collect.companion = 'kaze'; s.save(); });
  ok(!c.root.querySelector('.scene svg.fig:not([aria-label="Ton avatar"])'), 'un Fondateur n’est pas compagnon');
});
test('couleur : ancienne valeur inconnue → magenta', () => {
  const st = createStore(fakeStorage()); st.addProfile('Léo', 'enfant');
  eq(accentOf(st), 'magenta');
  st.current().collect.accent = 'zzz'; eq(accentOf(st), 'magenta');
  st.current().collect.accent = 'lave'; eq(accentOf(st), 'magenta', 'pas possédée');
  st.grant('lave'); eq(accentOf(st), 'lave', 'possédée');
  st.current().collect.accent = 'disparue'; st.grant('disparue'); eq(accentOf(st), 'magenta', 'possédée mais inconnue');
});
test('accueil adulte : sans pastille de boutique ni figure', () => {
  const { root } = show('adulte', (s) => pass(s, 'L1'));
  ok(!root.querySelector('.coins'), 'pas de pièces'); ok(!root.querySelector('.fig'), 'pas de figure');
});
test('accueil enfant : la révélation s’ouvre au tick suivant, pas avant', async () => {
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant');
  store.current().dojo = { best: { x: { points: 1, combo: 40, won: true, wonCombat: true, comboCombat: 40 } } }; store.save();
  const shown = [];
  const ctx = { store, kid: () => true, say() {}, voice: { hush() {} }, refresh() {}, reveal: async (ids) => { shown.push(ids); },
    input: { source: () => 'ecran', label: () => 'Clavier à l’écran' } };
  sessionStorage.setItem('octave2.greeted', '1');
  const cleanup = home.render(document.createElement('div'), ctx);
  eq(shown.length, 0, 'pas pendant le montage');
  await new Promise((r) => setTimeout(r, 5));
  ok(shown.length === 1 && shown[0].length > 0, 'révélée au tick suivant');
  cleanup();
});
test('accueil enfant : le compagnon a une taille (feuilles de style réelles) et la page ne déborde pas', async () => {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:absolute;left:-9999px;width:412px;height:915px;border:0';
  document.body.appendChild(frame);
  const d = frame.contentDocument, w = frame.contentWindow;
  const css = await Promise.all(['styles.css', 'play.css', 'kid.css', 'theme.css', 'collection.css'].map((f) => fetch(new URL('../' + f, import.meta.url)).then((r) => { if (!r.ok) throw new Error(f + ' introuvable'); return r.text(); })));
  d.open(); d.write('<style>' + css.join(' ') + '</style><body data-x=""><main class="page" id="page"></main></body>'); d.close();
  d.documentElement.dataset.kind = 'enfant';
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant'); store.grant('voyante'); store.setCompanion('voyante');
  sessionStorage.setItem('octave2.greeted', '1');
  const ctx = { store, kid: () => true, say() {}, voice: { hush() {} }, refresh() {}, reveal: async () => {},
    input: { source: () => 'ecran', label: () => 'Clavier à l’écran' } };
  const cleanup = home.render(d.getElementById('page'), ctx);
  const fig = d.querySelector('.scene svg.fig'), boule = d.querySelector('.scene .boule');
  ok(fig, 'le compagnon est là');
  const fh = fig.getBoundingClientRect().height, bh = boule.getBoundingClientRect().height;
  ok(fh <= 200, 'figure de ' + Math.round(fh) + ' px de haut, 200 au plus');
  ok(fh > bh, 'plus grand que Boule (' + Math.round(fh) + ' contre ' + Math.round(bh) + ')');
  ok(d.documentElement.scrollWidth <= d.documentElement.clientWidth, 'la page déborde : ' + d.documentElement.scrollWidth + ' pour ' + d.documentElement.clientWidth);
  cleanup(); frame.remove();
});
test('accueil enfant : en partant, la révélation ouverte est fermée', async () => {
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant'); store.grant('hurlo');
  const ctx = { store, kid: () => true, say() {}, voice: { hush() {} }, refresh() {},
    input: { source: () => 'ecran', label: () => 'Clavier à l’écran' } };
  sessionStorage.setItem('octave2.greeted', '1');
  const cleanup = home.render(document.createElement('div'), ctx);
  await new Promise((r) => setTimeout(r, 5));
  eq(document.body.querySelectorAll('.reveal').length, 1, 'la vraie révélation est ouverte');
  cleanup();
  eq(document.body.querySelectorAll('.reveal').length, 0, 'fermée au départ');
});

/* 2.22 : l'avatar à l'accueil */
test('accueil : avatar enfant', () => {
  const { root } = show('enfant', (s) => { pass(s, 'L1'); s.grant('hurlo'); s.setCompanion('hurlo'); });
  ok(root.querySelector('a.avatar[href="#atelier"] svg.av-head'), 'pastille = tête de l’avatar');
  const kids = [...root.querySelector('.scene').children].filter((n) => n.tagName.toLowerCase() === 'svg');
  ok(kids.length <= 3 && kids.length === 3, 'trois figures au plus');
  ok(kids[0].classList.contains('boule'), 'Boule d’abord');
  eq(kids[1].getAttribute('aria-label'), 'Ton avatar'); ok(!kids[2].classList.contains('boule'), 'le compagnon ensuite');
  const k = show('enfant', (s) => pass(s, 'L1')).root.querySelectorAll('.scene > svg');
  ok(k[2].classList.contains('kaze'), 'ou Kaze');
  ok(root.querySelector('#avatar-card[href="#atelier"]'), 'carte tant que l’avatar n’est pas fait');
  ok(/Crée ton avatar/.test(root.querySelector('#avatar-card').textContent), 'texte');
  ok(root.querySelector('#avatar-card') .compareDocumentPosition(root.querySelector('#dojo-card')) & 4, 'avant le dojo');
  ok(!show('enfant', (s) => s.setAvatar({ hair: 'ras' })).root.querySelector('#avatar-card'), 'plus de carte après setAvatar');
});
test('accueil : adulte sans avatar', () => {
  const { root } = show('adulte');
  eq(root.querySelector('span.avatar').textContent, 'A');
  ok(!root.querySelector('.av-head') && !root.querySelector('#avatar-card') && !root.querySelector('a.avatar'), 'rien');
});
