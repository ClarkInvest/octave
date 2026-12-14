/* 2.22 : l'atelier de l'avatar (#atelier), enfant seulement. */
import { test, eq, ok, fakeStorage } from './harness.js';
import { createStore } from '../store.js';
import { resolve, ROUTES } from '../main.js';
import * as atelier from '../screens/atelier.js';
import { howLine } from '../screens/atelier.js';
import { pieceTile, whoOf } from '../ui/wardrobe-tiles.js';
import { CHARACTERS } from '../rewards/collection.js';
import { wardrobe, colorable, PALETTE } from '../rewards/wardrobe.js';

/* monte un écran avec un profil enfant (ou adulte) ; copie de collection-screen.test.js */
function mount(screen, { prep = () => {}, kind = 'enfant' } = {}) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léo' : 'Axel', kind);
  prep(store);
  const calls = {};
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush() {} }, refresh() { calls.refresh = (calls.refresh || 0) + 1; }, go() {} };
  const root = document.createElement('div');
  const cleanup = screen.render(root, ctx);
  return { root, store, ctx, calls, text: () => root.textContent, cleanup };
}
const $ = (root, sel) => root.querySelector(sel);
const tab = (root, name) => $(root, '[data-tab="' + name + '"]').click();

test('atelier : route', () => {
  const kid = { current: () => ({ id: 'p1', kind: 'enfant' }) }, adult = { current: () => ({ id: 'p2', kind: 'adulte' }) };
  eq(resolve('atelier', kid), 'atelier');
  eq(resolve('atelier', adult), 'accueil');
  eq(resolve('atelier', { current: () => null }), 'bienvenue');
  ok(ROUTES.atelier === atelier, 'route');
});

test('atelier : en-tête, avatar, sept onglets', () => {
  const { root, cleanup } = mount(atelier);
  ok(typeof cleanup === 'function', 'nettoyage');
  ok($(root, '.atelier header.at-head a.icon-btn[href="#collection"]'), 'retour vers l’album');
  ok($(root, '.at-head').textContent.includes('Mon avatar'), 'titre');
  ok($(root, '.at-fig svg.fig'), 'avatar');
  eq([...root.querySelectorAll('button[data-tab]')].map((b) => b.dataset.tab), ['visage', 'hat', 'top', 'legs', 'shoes', 'back', 'hand']);
  eq([...root.querySelectorAll('button[data-tab]')].map((b) => b.textContent.trim()), ['Visage', 'Coiffe', 'Haut', 'Bas', 'Chaussures', 'Dos', 'Objet']);
  ok($(root, '#at-how[aria-live="polite"]'), 'ligne d’aide');
  cleanup();
});

test('atelier : première visite', () => {
  const { root, store } = mount(atelier);
  ok($(root, '[data-tab="visage"][aria-selected="true"]'), 'onglet Visage ouvert');
  eq(root.querySelectorAll('[aria-selected="true"]').length, 1);
  for (const sel of ['[data-skin]', '[data-hair]', '[data-hc]', '[data-eyes]']) ok($(root, sel), sel);
  eq([...root.querySelectorAll('[data-glasses]')].map((b) => b.dataset.glasses), ['', 'lunettes', 'soleil']);
  const before = $(root, '.at-fig svg');
  $(root, '[data-hair="pics"]').click();
  eq(store.avatar().hair, 'pics');
  eq(store.avatar().made, true);
  const after = $(root, '.at-fig svg');
  ok(after && after !== before, 'avatar redessiné');
  ok($(root, '[data-hair="pics"]').classList.contains('on'), 'coiffure choisie');
  $(root, '[data-glasses="soleil"]').click(); eq(store.avatar().glasses, 'soleil');
  $(root, '[data-glasses=""]').click(); eq(store.avatar().glasses, null);
  $(root, '[data-skin="#8D5A3B"]').click(); eq(store.avatar().skin, '#8D5A3B');
  $(root, '[data-hc="#B5562A"]').click(); eq(store.avatar().hairColor, '#B5562A');
  $(root, '[data-eyes="#3A5A9A"]').click(); eq(store.avatar().eyes, '#3A5A9A');
});

test('atelier : avatar déjà fait = onglet Haut', () => {
  const { root } = mount(atelier, { prep: (s) => s.setAvatar({ hair: 'ras' }) });
  ok($(root, '[data-tab="top"][aria-selected="true"]'), 'onglet Haut');
  ok($(root, '[data-tab="visage"][aria-selected="false"]'), 'Visage fermé');
  ok($(root, 'button.tile[data-key="depart:tee"]').classList.contains('on'), 'tee porté');
  ok($(root, 'button.tile[data-key="depart:tee"] span.who').textContent.includes('De départ'), 'de départ');
  eq($(root, 'button.tile[data-none]'), null, 'pas de « Rien » pour le haut');
});

test('atelier : porter une pièce prêtée', () => {
  const { root, store } = mount(atelier, { prep: (s) => s.grant('vigie') });
  tab(root, 'hat');
  ok($(root, '[data-tab="hat"][aria-selected="true"]'), 'onglet Coiffe');
  const t = $(root, 'button.tile[data-key="vigie:hat"]');
  ok(t && !t.classList.contains('lock'), 'à toi');
  ok(t.querySelector('span.who').textContent.includes('Mira la vigie'), t.textContent);
  ok($(root, 'button.tile[data-none]').classList.contains('on'), 'rien sur la tête au départ');
  t.click();
  eq(store.avatar().wear.hat.key, 'vigie:hat');
  ok($(root, 'button.tile[data-key="vigie:hat"]').classList.contains('on'), 'portée');
  ok(!$(root, 'button.tile[data-none]').classList.contains('on'), 'plus « Rien »');
  $(root, 'button.tile[data-none]').click();
  eq(store.avatar().wear.hat, null);
});

test('atelier : à gagner', () => {
  const { root, store } = mount(atelier, { prep: (s) => s.setAvatar({ hair: 'ras' }) });
  const before = JSON.stringify(store.avatar());
  ok($(root, '[data-tab="top"][aria-selected="true"]'), 'onglet Haut');
  const t = $(root, 'button.tile.lock[data-key="hurlo:top"]');
  ok(t, 'tuile de Hurlo verrouillée');
  ok(t.querySelector('svg.locked'), 'silhouette');
  eq($(root, '#at-how').textContent.trim(), '');
  t.click();
  const how = $(root, '#at-how');
  ok(how.textContent.includes('Cette pièce est à Hurlo, en vente à la boutique : 60 pièces.'), how.textContent);
  ok(!how.textContent.includes('Il est'), 'phrase neutre');
  ok(how.querySelector('a[href="#boutique"]'), 'lien vers la boutique');
  eq(JSON.stringify(store.avatar()), before, 'l’avatar ne change pas');
  /* un personnage à gagner garde son nom caché */
  const alpha = $(root, 'button.tile.lock[data-key="alpha:top"]');
  ok(alpha.querySelector('span.who').textContent.includes('???'), 'nom caché');
  alpha.click();
  eq(how.textContent, 'Cette pièce est à un personnage mystère : bats Kaze au dojo.');
  eq(how.querySelector('a[href="#boutique"]'), null);
});

test('atelier : une pièce prêtée par deux personnages nomme le même prêteur partout', () => {
  const piece = { key: 'alpha:top', slot: 'top', part: 'tee', opts: {}, from: 'alpha', lenders: ['alpha', 'hurlo'] };
  const { root } = mount(atelier);
  const tile = document.createElement('div');
  tile.innerHTML = pieceTile({}, piece, { locked: true });
  eq(tile.querySelector('span.who').textContent, 'Hurlo', 'la vignette nomme le prêteur qui s’achète');
  eq(whoOf(piece, true), howLine(piece).includes('Hurlo') ? 'Hurlo' : '?');
  const mystery = { key: 'alpha:top', slot: 'top', part: 'tee', opts: {}, from: 'alpha', lenders: ['alpha'] };
  eq(whoOf(mystery, true), '???');
  eq(howLine(mystery), 'Cette pièce est à un personnage mystère : bats Kaze au dojo.');
});

test('atelier : couleur', () => {
  const { root, store } = mount(atelier, { prep: (s) => s.setAvatar({ hair: 'ras' }) });
  ok($(root, 'button.sw[data-color=""]'), 'D’origine');
  $(root, 'button.sw[data-color="#FF3DCB"]').click();
  eq(store.avatar().wear.top, { key: 'depart:tee', color: '#FF3DCB' });
  ok($(root, 'button.sw[data-color="#FF3DCB"]').classList.contains('on'), 'choisie');
  /* changer de pièce garde la couleur si la nouvelle l'accepte */
  $(root, 'button.tile[data-key="depart:sweat"]').click();
  eq(store.avatar().wear.top, { key: 'depart:sweat', color: '#FF3DCB' });
  $(root, 'button.sw[data-color=""]').click();
  eq(store.avatar().wear.top, { key: 'depart:sweat' });
  ok($(root, 'button.sw[data-color=""]').classList.contains('on'), 'D’origine choisie');
});

test('atelier : la couleur part avec une pièce qui ne l’accepte pas, et la palette se cache', () => {
  const { root, store } = mount(atelier, { prep: (s) => { CHARACTERS.forEach((c) => s.grant(c.id)); s.setAvatar({ hair: 'ras' }); } });
  /* un emplacement qui a une pièce coloriable et une qui ne l'est pas */
  const w = wardrobe((id) => store.owns(id));
  const slot = ['top', 'hat', 'hand', 'back', 'legs', 'shoes'].find((s) => w[s].mine.some((p) => colorable(s, p.part)) && w[s].mine.some((p) => !colorable(s, p.part)));
  ok(slot, 'un emplacement mixte');
  const yes = w[slot].mine.find((p) => colorable(slot, p.part)), no = w[slot].mine.find((p) => !colorable(slot, p.part));
  tab(root, slot);
  $(root, 'button.tile[data-key="' + yes.key + '"]').click();
  ok(root.querySelectorAll('button.sw[data-color]').length > 1, 'palette');
  $(root, 'button.sw[data-color="#3DDC84"]').click();
  eq(store.avatar().wear[slot], { key: yes.key, color: '#3DDC84' });
  $(root, 'button.tile[data-key="' + no.key + '"]').click();
  eq(store.avatar().wear[slot], { key: no.key }, 'couleur retirée');
  eq(root.querySelectorAll('button.sw[data-color]').length, 0, 'pas de palette');
});

test('atelier : la vignette d’une pièce prêtée portée montre la couleur choisie', () => {
  const { root, store } = mount(atelier, { prep: (s) => { CHARACTERS.forEach((c) => s.grant(c.id)); s.setAvatar({ hair: 'ras' }); } });
  const w = wardrobe((id) => store.owns(id));
  let slot = null, p = null;
  for (const s of ['top', 'hat', 'legs', 'shoes', 'back', 'hand']) {
    p = w[s].mine.find((x) => x.from !== 'depart' && colorable(s, x.part));
    if (p) { slot = s; break; }
  }
  ok(p, 'une pièce prêtée coloriable');
  tab(root, slot);
  $(root, 'button.tile[data-key="' + p.key + '"]').click();
  const html = () => $(root, 'button.tile[data-key="' + p.key + '"]').innerHTML.toUpperCase();
  const color = PALETTE.find((c) => !html().includes(c.toUpperCase()));
  ok(color, 'une couleur absente de la vignette');
  $(root, 'button.sw[data-color="' + color + '"]').click();
  eq(store.avatar().wear[slot], { key: p.key, color });
  ok(html().includes(color.toUpperCase()), 'la vignette prend la couleur ' + color + ' (' + p.key + ')');
});

test('atelier : une pièce plus possédée retombe sur la pièce de départ, sans erreur', () => {
  const { root, store } = mount(atelier, { prep: (s) => s.setAvatar({ wear: { top: { key: 'hurlo:top', color: '#FF3DCB' } } }) });
  ok($(root, 'button.tile[data-key="depart:tee"]').classList.contains('on'), 'le tee de départ est porté');
  eq(store.avatar().wear.top.key, 'hurlo:top', 'la clé reste');
});

test('atelier : animations réduites (vraies feuilles de style)', async () => {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:absolute;left:-9999px;width:412px;height:915px;border:0';
  document.body.appendChild(frame);
  const d = frame.contentDocument, w = frame.contentWindow;
  const css = await Promise.all(['collection.css', 'atelier.css'].map((f) => fetch(new URL('../' + f, import.meta.url), { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(f + ' introuvable'); return r.text(); })));
  d.open(); d.write('<style>' + css[0] + '</style><style>' + css[1] + '</style><body></body>'); d.close();
  const { root } = mount(atelier);
  d.body.innerHTML = root.innerHTML;
  const corps = d.querySelector('.at-fig svg.fig .corps');
  ok(corps, 'avatar dans l’atelier');
  eq(w.getComputedStyle(corps).animationName, 'fig-souffle', 'l’avatar respire');
  const tile = d.querySelector('.tile svg.fig .corps');
  ok(tile, 'vignette');
  eq(w.getComputedStyle(tile).animationName, 'none', 'les vignettes ne respirent pas');
  /* chaque règle qui anime l'avatar est neutralisée par une règle @media (prefers-reduced-motion: reduce) */
  const all = [...d.styleSheets].flatMap((s) => [...s.cssRules]);
  const style = (r) => r instanceof w.CSSStyleRule;
  const animates = all.filter((r) => style(r) && corps.matches(r.selectorText) && r.style.animationName && r.style.animationName !== 'none');
  ok(animates.length > 0, 'une règle anime l’avatar');
  const calm = all.filter((r) => r instanceof w.CSSMediaRule && r.conditionText.includes('reduce'))
    .flatMap((m) => [...m.cssRules]).filter((r) => style(r) && corps.matches(r.selectorText) && r.style.animationName === 'none');
  ok(calm.length > 0, 'neutralisée par les animations réduites');
  frame.remove();
});

/* « Moi » : la ligne de l'avatar et le texte de remise à zéro */
import * as me from '../screens/me.js';
function mountMe(kind) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léo' : 'Axel', kind);
  const went = [], sheets = [];
  const input = { label: () => 'Clavier', deniedHelp: () => '', source: () => 'ecran' };
  const ctx = { store, input, kid: () => kind === 'enfant', go: (x) => went.push(x), refresh() {}, voice: {}, say() {} };
  const root = document.createElement('div'); document.body.appendChild(root);
  self.OCTAVE_VERSION = self.OCTAVE_VERSION || 'test';
  me.render(root, ctx);
  return { root, went, store };
}
test('moi : avatar enfant', () => {
  const { root, went } = mountMe('enfant');
  const b = root.querySelector('#avatar-open'); ok(b, 'bouton'); b.click(); eq(went, ['#atelier']);
  ok(/Ton visage et ta tenue/.test(root.textContent), 'ligne');
  eq(root.querySelector('#reset').closest('.row').querySelector('small').textContent, 'Efface les leçons, les étoiles, les pièces, la collection et l’avatar de Léo.');
  root.remove();
});
test('moi : avatar adulte', () => {
  const { root } = mountMe('adulte');
  ok(!root.querySelector('#avatar-open'), 'pas de bouton');
  eq(root.querySelector('#reset').closest('.row').querySelector('small').textContent, 'Efface les leçons, les étoiles, les pièces et la collection de Axel.');
  root.remove();
});
test('moi : la feuille de remise à zéro cite l’avatar pour l’enfant', async () => {
  const { root } = mountMe('enfant');
  root.querySelector('#reset').click();
  await new Promise((r) => setTimeout(r, 0));
  const sheet = document.body.querySelector('.sheet');
  ok(sheet && sheet.querySelector('p').textContent === 'Les leçons, les étoiles, les pièces, la collection et l’avatar de Léo seront effacés. On ne peut pas revenir en arrière.', 'texte exact');
  sheet?.querySelector('button')?.click(); document.body.querySelectorAll('.sheet').forEach((s) => s.remove()); root.remove();
});
