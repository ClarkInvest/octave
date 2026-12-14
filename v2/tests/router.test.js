import { test, eq } from './harness.js';
import { parse, resolve, ROUTES, TABS } from '../main.js';

test('routeur : lecture du hash', () => {
  eq(parse('#lecon-L1'), { name: 'lecon', arg: 'L1' });
  eq(parse(''), { name: 'accueil', arg: '' });
  eq(parse('#moi'), { name: 'moi', arg: '' });
  eq(parse('#resultat-L1'), { name: 'resultat', arg: 'L1' });
  eq(parse('#jeu-L2'), { name: 'jeu', arg: 'L2' });
});

test('routeur : sans profil, toujours le premier lancement', () => {
  const none = { current: () => null };
  eq(resolve('accueil', none), 'bienvenue');
  eq(resolve('lecon', none), 'bienvenue');
});

test('routeur : route inconnue = accueil, profil présent', () => {
  const me = { current: () => ({ id: 'p1' }) };
  eq(resolve('nimportequoi', me), 'accueil');
  eq(resolve('bienvenue', me), 'accueil');
  eq(resolve('moi', me), 'moi');
});

test('routeur : ajouter un profil quand il y en a déjà un', () => {
  eq(resolve('nouveau', { current: () => ({ id: 'p1' }) }), 'nouveau');
  eq(resolve('nouveau', { current: () => null }), 'bienvenue');
  eq(ROUTES.nouveau, ROUTES.bienvenue);
});

test('routeur : écrans et onglets', () => {
  eq(Object.keys(ROUTES).sort(), ['accueil', 'apprendre', 'atelier', 'bienvenue', 'boucle', 'boutique', 'cable', 'catalogue', 'collection', 'decalage', 'dojo', 'ecoute', 'famille', 'jeu', 'jouer', 'lecon', 'moi', 'morceau', 'morceaux', 'nouveau', 'parcours', 'partition', 'progres', 'resultat']);
  eq(TABS.map((t) => t.name), ['accueil', 'morceaux', 'famille', 'moi']);
});
