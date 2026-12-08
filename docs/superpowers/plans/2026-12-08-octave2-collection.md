# Collection de Léonard, livraison 1 : plan de travail (Octave 2.21)

> **Pour les agents :** sous-compétence requise : superpowers:subagent-driven-development (recommandé) ou superpowers:executing-plans. Les étapes se cochent (`- [ ]`).

**But.** Les pièces de l'enfant achètent enfin quelque chose : boutique, album de personnages en blocs (mannequin commun), personnages gagnés en jouant, compagnon d'accueil, couleur de l'appli.

**Architecture.**
- **Dessin.** Un mannequin SVG en boîtes à trois tons (`ui/rig.js`) assemble des pièces par emplacement (`ui/parts*.js`).
- **Données.** Personnages et séries dans `rewards/collection.js`, boutique et couleurs dans `rewards/shop.js`, conditions de gain dans `rewards/earn.js`.
- **Sauvegarde.** Schéma 9 : `profile.collect`, géré par `store-collect.js`.
- **Écrans.** `#collection` (album) et `#boutique`, pour l'enfant seulement ; révélation dans `ui/reveal.js`.

**Pile.** JavaScript natif (modules ES), sans compilation, SVG en chaînes, tests dans `v2/tests.html` (harnais `tests/harness.js` : `test`, `eq`, `ok`, `fakeStorage`).

**Spec.** `docs/superpowers/specs/2026-12-08-octave2-collection-design.md`, à lire en entier avant toute tâche.

**Modèles (demande d'Axel).** Haiku pour le simple, Sonnet pour le moyen, Opus pour le difficile ou le technique, **effort élevé pour tous**. Le modèle conseillé est indiqué en tête de chaque tâche.

## Contraintes générales

- 400 lignes au plus par fichier ; tout nouveau fichier va dans `FILES` de `v2/sw.js` **et** dans `EXPECTED` de `tests/sw.test.js` ; chaque CSS est aussi ajoutée dans `index.html` (après `dojo.css`) ; chaque fichier de test est ajouté à `FILES` dans `tests.html`.
- Version : `v2/version.js` → `'2.21'`.
- Tutoiement, français. Pas d'emoji dans l'interface.
- Les personnages s'inspirent de **genres**, jamais d'un personnage existant : pas de textures en pixels, pas de silhouette R6 ni de tête jaune, rien de One Piece, d'Amazing Digital Circus ou de Michael Jackson. Kaze ne ressemble pas à Zoro.
- Proportions « grand » : tête autour d'un sixième de la hauteur, épaules plus larges que les hanches, membres longs. Volumes à trois tons, contour sombre `#17132B`, visages avec sourcils et nez suggéré.
- Rien n'apparaît ni ne bouge pendant un essai. `prefers-reduced-motion` et la classe d'animations réduites arrêtent toute animation des figures et de la révélation (suivre le motif de `kid.css`).
- SVG sans `id` (plusieurs figures par page).
- Mode adulte inchangé : pas d'onglet Collection, pas de boutique, pas de `data-accent`.
- Les légendaires ne s'achètent **jamais**. Prix : commune 25, rare 60, couleur 40.
- **Tester** : `python v2/qa/serve.py` (port 8770), puis ouvrir http://localhost:8770/v2/tests.html dans le navigateur intégré, **recharger** la page et lire `#sum` (« N réussis · 0 échec »). Node n'est pas installé.
- Commits avec la ligne `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Git : `"$LOCALAPPDATA"/GitHubDesktop/app-*/resources/app/git/cmd/git.exe`. **Ne jamais pousser.**

## Points de vigilance

1. **Une sauvegarde de schéma 2 à 8** venue du téléphone d'Axel doit passer par toute la chaîne sans perdre une pièce ni une étoile → test dans la tâche 1.
2. **Acheter deux fois de suite très vite**, ou acheter avec pile le bon nombre de pièces : on ne descend jamais sous 0, et on ne paie jamais deux fois → test dans la tâche 1.
3. **Un profil adulte qui ouvre `#collection` ou `#boutique` par l'adresse** est renvoyé à l'accueil ; un enfant sur `#famille` est envoyé sur `#collection` → test dans la tâche 6.
4. **Un compagnon ou une couleur venus d'une ancienne sauvegarde mais plus possédés** (id inconnu) : on retombe sur aucun compagnon et sur magenta, sans planter → test dans la tâche 7.
5. **La prime de première victoire au dojo** n'est versée qu'une fois par morceau, même en rejouant et en regagnant → test dans la tâche 5.

---

### Tâche 1 : sauvegarde, schéma 9 (Opus)

**Fichiers**
- Créer : `v2/store-collect.js`
- Modifier : `v2/store.js` (SCHEMA 9, `to9`, `blank`, branchement)
- Tests : `v2/tests/store.test.js` (et les tests existants qui attendent `schema: 8`)

**Interfaces produites**
- `export const FOUNDERS = ['boule', 'kaze']`
- `export const freshCollect = (now = Date.now()) => ({ owned: { boule: now, kaze: now }, seen: ['boule', 'kaze'], companion: null, accent: 'magenta' })`
- `export function collectApi(store)` rend les méthodes suivantes, ajoutées à `store` par `Object.assign` :
  - `collection()` → copie de `profile.collect` (complétée par `freshCollect` si elle manque) ;
  - `owns(id)` → booléen ;
  - `buy(id, price)` → booléen : refuse si `price` n'est pas un entier positif, si l'objet est déjà possédé ou si les pièces manquent ; sinon retire les pièces et ajoute `owned[id]`, en **une seule** sauvegarde ;
  - `grant(id)` → booléen, vrai si l'objet est nouveau ;
  - `markSeen(id)` ;
  - `setCompanion(id | null)` → booléen : seulement un personnage possédé, hors `FOUNDERS` ; `null` est toujours accepté ;
  - `setAccent(id)` → booléen : `'magenta'`, ou un id possédé.
- `store.js` : `SCHEMA = 9` ; `to9(data)` donne à **chaque** profil (adulte aussi) un `collect` frais s'il n'en a pas ; `blank()` crée `collect: freshCollect()`.

Étapes :
- [ ] **Étape 1. Écrire les tests qui échouent** dans `store.test.js` :
  - `'collection : schéma 8 → 9, pièces et étoiles gardées'` : une sauvegarde de schéma 8 avec `coins: 37` et `lessons.L1.stars: 2` → `schema` vaut 9, `coins` vaut 37, `stars` vaut 2, `collect.owned` a `boule` et `kaze`, `collect.accent` vaut `'magenta'`, `collect.companion` vaut `null` ;
  - `'collection : sauvegarde de schéma 2 jusqu'au 9'` : reprendre la fixture de schéma 2 déjà présente dans le fichier, la faire migrer, puis vérifier `schema` 9, `collect` présent et les pièces conservées ;
  - `'collection : acheter'` : enfant avec 30 pièces → `buy('hurlo', 60)` est faux (30 pièces) ; `buy('capitaine', 25)` est vrai (5 pièces, possédé) ; un second `buy('capitaine', 25)` est faux (toujours 5) ; `buy('x', 0)` et `buy('x', -3)` sont faux ;
  - `'collection : pile le bon compte'` : 25 pièces, `buy('vira', 25)` est vrai → 0 pièce ;
  - `'collection : une seule sauvegarde par achat'` : on compte les `setItem` du `fakeStorage` emballé pendant `buy`, il doit y en avoir 1 ;
  - `'collection : compagnon et couleur'` : `setCompanion('kaze')` est faux ; `setCompanion('hurlo')` est faux si non possédé, vrai après `grant('hurlo')` ; `setCompanion(null)` est vrai ; `setAccent('lave')` est faux, puis vrai après `grant('lave')` ; `setAccent('magenta')` est vrai ;
  - `'collection : grant'` : vrai la première fois, faux la seconde ;
  - mettre à jour `'sauvegarde : neuve'` (`schema: 9`, `SCHEMA` 9) et tout autre test qui attend 8.
- [ ] **Étape 2.** Recharger tests.html : les nouveaux tests échouent.
- [ ] **Étape 3.** Écrire `store-collect.js`, puis brancher dans `store.js` (`to9` dans `migrate`, `blank`, `Object.assign(store, collectApi(store))` après la création de `store`). `store.js` doit rester sous 400 lignes.
- [ ] **Étape 4.** Recharger : 0 échec.
- [ ] **Étape 5. Commit** « Collection : sauvegarde schéma 9 (collect, achats, compagnon, couleur) ».

### Tâche 2 : le mannequin et les pièces (Opus)

**Fichiers**
- Créer : `v2/ui/rig.js`, `v2/ui/parts.js` (et, s'il le faut pour les 400 lignes, `v2/ui/parts-heads.js` et `v2/ui/parts-gear.js`, importés par `parts.js`), `v2/tests/rig.test.js`

**Interfaces produites (`rig.js`)**
- `export const INK = '#17132B'`
- `export function shade(hex, k)` → hex : `k > 0` éclaircit vers le blanc, `k < 0` assombrit.
- `export function box(x, y, w, h, color, depth = 6)` → SVG d'une boîte : face (`color`), dessus (`shade(color, .28)`), côté (`shade(color, -.32)`), contour `INK`.
- `export const SLOTS = ['head', 'hat', 'top', 'legs', 'shoes', 'back', 'hand']`. La peau (`look.skin`, une couleur) n'est pas un emplacement.
- Un look a la forme `{ skin: '#hex', head: ['humain', opts], hat: ['casquette', opts], top: [...], legs: [...], shoes: [...], back: [...], hand: [...] }`. Tous les emplacements sont facultatifs sauf `head`, `top`, `legs` et `shoes`.
- `export function figure(look, { mood = 'calme', locked = false, label = '' } = {})` → `<svg class="fig m-<mood>[ locked]" viewBox="0 0 120 220" role="img" aria-label="…">`.
  - `locked` dessine la silhouette entière en `#2A2545`, sans visage ni détail : c'est la case « ??? ».
  - Les humeurs sont `calme`, `content` et `salut`. Une humeur inconnue retombe sur `calme`.
  - Les groupes `.corps`, `.tete` et `.bras-avant` servent aux animations CSS (tâche 6).
- `export function unknownParts(look)` → liste des `slot:nom` qui n'existent pas dans `PARTS`.

**Interfaces produites (`parts.js`)**
- `export const PARTS = { head: { humain, loup, robot, … }, hat: {…}, top: {…}, legs: {…}, shoes: {…}, back: {…}, hand: {…} }`.
- Chaque pièce est `(opts, { mood, skin }) => string`. Les couleurs arrivent par `opts`, avec des valeurs par défaut.
- Il faut au minimum les pièces dont les séries de la tâche 3 ont besoin :
  - têtes humaines (plusieurs coiffures), loup, robot cube, golem de pierre ;
  - coiffes : casquette, tricorne, chapeau à bord, chignon, couronne, couronne à croix, casque tour, mitre, tête de cheval, casque de pion, bandana, casque audio ;
  - hauts : sweat, veste, marinière, justaucorps étoilé, damier, tablier, gilet de DJ, armure ;
  - bas, chaussures ;
  - dos : cape, queue ;
  - main : guitare, bâton lumineux, épée, sceptre, baguettes, platine, longue-vue, pioche, quilles, fouet de dompteur.

Étapes :
- [ ] **Étape 1. Écrire `tests/rig.test.js`** :
  - `'rig : shade'` : `shade('#808080', 1)` donne `'#ffffff'` ; `shade('#808080', -1)` donne `'#000000'` ; `shade('#808080', 0)` donne `'#808080'` ;
  - `'rig : box'` : la chaîne contient 3 formes et le contour `#17132B` ;
  - `'rig : figure sans id'` : pour un look complet, la chaîne ne contient pas ` id=` et commence par `<svg class="fig m-calme"` ;
  - `'rig : humeur inconnue'` : `mood: 'zz'` donne `m-calme` ;
  - `'rig : silhouette'` : avec `locked: true`, la chaîne contient `locked`, contient `#2A2545` et ne contient pas la couleur de peau du look ;
  - `'rig : pièces inconnues'` : `unknownParts({ head: ['zz', {}], top: ['sweat', {}] })` donne `['head:zz']` ;
  - `'rig : chaque pièce rend du SVG'` : chaque fonction de `PARTS` appelée avec `{}` rend une chaîne non vide, sans `id=`.
- [ ] **Étape 2.** Recharger : ces tests échouent.
- [ ] **Étape 3.** Écrire `rig.js` et `parts*.js`. L'ordre de dessin est celui de la spec, § 1. Viser la qualité « top » : proportions grandes, trois tons et visages expressifs selon l'humeur.
- [ ] **Étape 4.** Recharger : 0 échec.
- [ ] **Étape 5.** Créer `v2/qa/galerie.html`, une page hors appli et hors service worker. Elle affiche un mannequin nu et 6 looks d'essai en `calme`, `content` et `salut`, sur fond `#05040A`. Faire une capture en 412 px de large et l'enregistrer dans `v2/qa/captures/galerie-rig.jpg`.
- [ ] **Étape 6. Commit** « Collection : mannequin en blocs et pièces ».

### Tâche 3 : les personnages et les séries (Opus)

**Fichiers**
- Créer : `v2/rewards/collection.js`, `v2/tests/collection.test.js`
- Modifier : `v2/qa/galerie.html` (afficher toute la collection)

**Interfaces consommées.** `figure` et `unknownParts` (tâche 2), `PRICE` (défini ici puis réutilisé par la tâche 5).

**Interfaces produites**
- `export const PRICE = { commune: 25, rare: 60 }`
- `export const RARITY = { commune: { label: 'Commune', color: '#9AA0B8' }, rare: { label: 'Rare', color: '#62E6E8' }, legendaire: { label: 'Légendaire', color: '#FFB547' } }`
- `export const SERIES = [{ id, name }]`, dans cet ordre :
  - `fondateurs` · Les Fondateurs
  - `noctambules` · Les Noctambules
  - `equipage` · L'Équipage
  - `chapiteau` · Le Grand Chapiteau
  - `batisseurs` · Les Bâtisseurs
  - `dancefloor` · Le Dancefloor
  - `echecs` · Échecs
- `export const CHARACTERS = [{ id, name, series, rarity, line, look, get, special? }]`
  - `get` vaut `{ buy: PRICE[rarity] }`, `{ earn: '<condition>' }` ou `{ earn: 'echecs', soon: true }` ;
  - Boule et Kaze ont `look: null`, `special: 'boule' | 'kaze'`, `rarity: 'legendaire'`, `get: { earn: 'depart' }`.
- `export const characterById = (id) => …`
- `export const charactersOf = (seriesId) => …`
- `export function portrait(c, opts)` → le SVG : `boule()` ou `kaze()` de `ui/characters.js` pour un `special`, sinon `figure(c.look, { ...opts, label: c.name })`.

**Répartition fixée.** Les noms et répliques sont des propositions, le constructeur peut les améliorer. Les raretés, les façons d'obtenir et les conditions sont fixées.

| Série | Commune (achat 25) | Rare (achat 60) | À gagner |
|---|---|---|---|
| noctambules | voyante (La voyante au métronome), chasseur (Le chasseur de fausses notes) | hurlo (Hurlo, loup-garou guitariste) | alpha, légendaire, `kaze-dojo` |
| equipage | capitaine (Capitaine Clef), vigie | cuistot (le cuisinier batteur) | amirale, légendaire, `chapitre-2` |
| chapiteau | vira (acrobate), jongleur | dompteur (dompteur de basses) | fakir, légendaire, `etoiles-30` |
| batisseurs | cubo (robot bâtisseur), mineuse | architecte | golem, légendaire, `chapitre-1` |
| dancefloor | dj, beatbox | swing (danseur au chapeau) | etoile, légendaire, `serie-dojo` ; groove, rare, `boss-5` |
| equipage (en plus) | | | corsaire, rare, `chapitre-3` |
| echecs | pionb, pionn | tourb, cavalierb, foub, tourn, cavaliern, foun | reineb, roib, reinen, roin (légendaires) ; **les 12** ont `{ earn: 'echecs', soon: true }` |

Les blanches sont ivoire, les noires sont dans les tons de Kaze (nuit, argent, rouge).

Étapes :
- [ ] **Étape 1. Écrire `tests/collection.test.js`** :
  - `'collection : ids uniques en [a-z0-9]'` ;
  - `'collection : chaque personnage complet'` : série connue, rareté connue, `line` non vide, `get` avec `buy` ou `earn` ;
  - `'collection : aucun légendaire à acheter'` ;
  - `'collection : prix = PRICE[rareté]'` pour chaque `buy` ;
  - `'collection : chaque série (sauf échecs et fondateurs) a un personnage à gagner'` ;
  - `'collection : échecs = 12, tous bientôt'` ;
  - `'collection : looks valides'` : `unknownParts(look)` est vide pour tous, et `figure` rend une chaîne sans `id=` ;
  - `'collection : conditions connues'` : chaque `earn` est dans `['depart', 'kaze-dojo', 'chapitre-1', 'chapitre-2', 'chapitre-3', 'boss-5', 'etoiles-30', 'serie-dojo', 'echecs']` ;
  - `'collection : total'` : `CHARACTERS.length` vaut 2 + 22 + 12 = 36.
- [ ] **Étape 2.** Recharger : ces tests échouent.
- [ ] **Étape 3.** Écrire `collection.js` en ajoutant aux `PARTS` les pièces qui manquent. Les fichiers restent sous 400 lignes ; découper les looks dans `rewards/looks.js` si besoin.
- [ ] **Étape 4.** Recharger : 0 échec.
- [ ] **Étape 5.** Mettre à jour `galerie.html` avec les 36 personnages, groupés par série. Capturer en 412 px et en 1024 px, dans `v2/qa/captures/galerie-collection*.jpg`. **Arrêt : montrer les captures à Axel avant la tâche 6** (exigence de la spec).
- [ ] **Étape 6. Commit** « Collection : 36 personnages en 7 séries ».

### Tâche 4 : les personnages gagnés en jouant (Sonnet)

**Fichiers**
- Créer : `v2/rewards/earn.js`, `v2/tests/earn.test.js`

**Interfaces consommées.** `CHARACTERS` (tâche 3) ; `CHAPTERS` (`lessons/index.js`) ; `grant`, `collection` (tâche 1).

**Interfaces produites**
- `export const CONDITIONS = { 'kaze-dojo': (p) => bool, … }`, calculées sur le profil brut :
  - `kaze-dojo` : un `p.dojo.best[*].won === true` ;
  - `serie-dojo` : un `p.dojo.best[*].combo >= 30` ;
  - `chapitre-N` : toutes les leçons de `CHAPTERS[N-1].ids` ont `p.lessons[id].stars >= 2` ;
  - `boss-5` : au moins 5 morceaux distincts (id sans `~`) avec `stars >= 2` ;
  - `etoiles-30` : la somme des `stars` de `p.lessons` et de `p.songs` (toutes les clés) atteint au moins 30 ;
  - `echecs` est toujours faux (mini-jeu à venir).
- `export function earned(profile)` → les ids des personnages `get.earn` (hors `depart` et hors `soon`) dont la condition est vraie.
- `export function checkEarned(store)` → les ids nouvellement accordés (`grant`), `[]` pour un profil adulte.
- `export function unseen(store)` → les ids possédés absents de `seen`, dans l'ordre de `CHARACTERS`.

Étapes :
- [ ] **Étape 1. Tests**, avec des profils construits à la main :
  - un test par condition, vrai et faux ;
  - `'gains : chapitre 1 à 6 leçons sur 7 = faux'` ;
  - `'gains : boss-5 ne compte pas deux fois lune et lune~f1'` ;
  - `'gains : checkEarned accorde une fois'` : le deuxième appel rend `[]` ;
  - `'gains : adulte = rien'` ;
  - `'gains : unseen après grant'`, puis vide après `markSeen`.
- [ ] **Étape 2.** Recharger : ces tests échouent.
- [ ] **Étape 3.** Implémenter.
- [ ] **Étape 4.** Recharger : 0 échec.
- [ ] **Étape 5. Commit** « Collection : personnages gagnés en jouant ».

### Tâche 5 : boutique, couleurs et pièces du dojo (Sonnet)

**Fichiers**
- Créer : `v2/rewards/shop.js`, `v2/tests/shop.test.js`
- Modifier : `v2/theme.css` (règles `data-accent`), `v2/screens/dojo.js` (`finish`)

**Interfaces produites**
- `export const ACCENTS = [{ id, name, uv, ice, price }]` :
  - `magenta` : `'#FF3DCB'`, `'#3DF2FF'`, prix 0 ;
  - puis `lave`, `glacier`, `jungle` et `or`, à 40 pièces chacune (couleurs au choix du constructeur).
- `export const shelf = (store) => ({ characters, accents })` : les articles à vendre, chacun `{ id, kind: 'perso' | 'couleur', name, price, owned }`, dans l'ordre de `CHARACTERS` et `ACCENTS`. Les « soon » et les personnages à gagner n'en font pas partie.
- `export function priceOf(id)` → nombre ou `null`.
- `export const dojoCoins = (points, firstWin) => Math.min(10, Math.floor(points / 1000)) + (firstWin ? 5 : 0)`
- `theme.css` : `html[data-kind="enfant"][data-accent="lave"] { --uv: …; --ice: …; }`, et ainsi de suite pour chaque couleur payante. L'aurore suit `--uv` : c'est accepté.
- `dojo.js`, dans `finish()`, **avant** `recordDojo` : `const first = kid && s.won && !store.dojoBest(id).won;`. Après l'enregistrement, en enfant seulement : `const c = dojoCoins(s.points, first); if (c) store.addCoins(c);` puis une ligne `<p class="dj-coins">+N pièce(s)</p>`.

Étapes :
- [ ] **Étape 1. Tests** :
  - `'boutique : ids des couleurs distincts des personnages'` ;
  - `'boutique : couleurs lisibles'` : le contraste WCAG de `uv` sur `#05040A` est d'au moins 4,5 pour chaque couleur (fonction de contraste écrite dans le test) ;
  - `'boutique : shelf'` : pas de légendaire, pas de « soon », `owned` est juste après un `grant` ;
  - `'boutique : dojoCoins'` : `(0, false)` vaut 0 ; `(4300, false)` vaut 4 ; `(25000, false)` vaut 10 ; `(25000, true)` vaut 15 ;
  - `'économie : une semaine'` : 3 morceaux validés (2 passages × 5), 1 défi bonus (5) et 3 parties de dojo à 4000 points dont une première victoire. Le total (52) doit être au moins `PRICE.commune` et rester sous le prix total de `shelf(...).characters` ;
  - `'dojo : prime une seule fois'` : monter `screens/dojo.js` comme le fait `tests/dojo.test.js`, finir deux parties gagnées sur le même morceau, et vérifier que la seconde ne verse pas les +5. Si le montage complet est trop lourd, extraire `dojoReward(store, id, s, kid)` dans `shop.js`, le tester directement et l'appeler depuis `finish()` ;
  - `'boutique : CSS data-accent'` : charger `theme.css` dans une iframe avec `data-kind="enfant" data-accent="lave"`, lire `getComputedStyle(...).getPropertyValue('--uv')`, qui doit valoir la couleur de `lave`. Sans `data-kind="enfant"`, `--uv` doit valoir `#7B5CFF`. S'inspirer du test de 2.19.1 dans `tests/songs-screen.test.js`.
- [ ] **Étape 2.** Recharger : ces tests échouent.
- [ ] **Étape 3.** Implémenter.
- [ ] **Étape 4.** Recharger : 0 échec.
- [ ] **Étape 5. Commit** « Collection : boutique, couleurs de l'appli, pièces du dojo ».

### Tâche 6 : album, boutique, révélation et onglet (Sonnet)

**Fichiers**
- Créer : `v2/screens/collection.js`, `v2/screens/shop.js`, `v2/ui/reveal.js`, `v2/collection.css`, `v2/tests/collection-screen.test.js`
- Modifier : `v2/main.js` (routes, onglet, `resolve`), `v2/ui/dom.js` (`ICON.collection`), `v2/tests/router.test.js`

**Interfaces consommées.** Tâches 1, 3, 4 et 5.

**Interfaces produites**
- `main.js` :
  - `ROUTES.collection` et `ROUTES.boutique` ; `TAB_OF.boutique = 'collection'` ;
  - `export function tabsFor(kid)` rend `TABS`, avec, pour un enfant, `{ name: 'collection', label: 'Collection', icon: 'collection' }` à la place de `famille` ;
  - `resolve(name, store)` : un adulte sur `collection` ou `boutique` va à `accueil`, un enfant sur `famille` va à `collection`.
- `ui/reveal.js` : `export function reveal(ids, { title })` → Promise. Une feuille plein écran : la carte se retourne, le personnage passe en `salut`, puis s'affichent le nom, la rareté et la réplique, avec un bouton « Génial ! ». Les ids passent l'un après l'autre. Avec les animations réduites, pas de retournement.
- `export async function revealNew(ctx)` (dans `reveal.js`) : `checkEarned(ctx.store)`, puis `unseen`, puis `reveal(…, { title: 'Nouveau personnage !' })`, puis `markSeen` pour chacun. Ne fait rien en adulte.
- `screens/collection.js`, `render(root, ctx)` :
  - en-tête : pièces, compteur « N sur 36 », bouton `a.btn[href="#boutique"]` « Boutique » ;
  - une `section.serie` par série, avec son titre et son compteur, puis une grille de `.ccard` ;
  - une carte possédée contient `portrait(c)`, le nom, `.tag` de rareté et la réplique. La toucher ouvre une feuille : grand portrait en `salut`, puis bouton « Mettre sur l'accueil » (`setCompanion`) ou « Retirer de l'accueil » si c'est déjà le compagnon. Les Fondateurs n'ont pas ce bouton ;
  - une carte non possédée : `figure(look, { locked: true })` (ou une silhouette pour les spéciaux), « ??? », et la façon de l'obtenir : `« N pièces »` pour un achat, une phrase par condition pour un gain (`kaze-dojo` → « Bats Kaze au dojo », `chapitre-1` → « Finis le chapitre 1 », `boss-5` → « Réussis 5 morceaux », `etoiles-30` → « Gagne 30 étoiles », `serie-dojo` → « Fais une série de 30 au dojo »), et `soon` → « Se gagne au mini-jeu d'échecs (bientôt) ». Le nom d'un personnage à gagner reste caché ; celui d'un personnage à acheter est visible ;
  - appelle `revealNew(ctx)` au montage.
- `screens/shop.js`, `render(root, ctx)` :
  - rayons « Personnages » et « Couleurs de l'appli », plus un rayon « Mini-jeux », bientôt, sans article ;
  - un article trop cher affiche « Encore N pièces », sans bouton désactivé ;
  - sinon, « Acheter » ouvre `confirmSheet({ title: 'Acheter <nom> pour <prix> pièces ?', yes: 'Acheter', no: 'Pas maintenant' })`, puis `buy`, puis `reveal([id], { title: 'Il est à toi !' })` pour un personnage, puis `markSeen`. Une couleur achetée est appliquée tout de suite (`setAccent`) ;
  - une couleur possédée affiche « Choisir », ou « En cours » si c'est la couleur actuelle ;
  - lien retour vers `#collection`.
- `collection.css` : grilles (2 colonnes à 412 px, 4 en tablette), cartes avec un bord de la couleur de rareté, silhouettes, feuille de révélation, animations (respiration lente de `.fig.m-calme .corps`, salut de `.fig.m-salut .bras-avant`, retournement), toutes arrêtées par les animations réduites. Utiliser `var(--uv)` pour les accents.

Étapes :
- [ ] **Étape 1. Tests**, en montant les écrans comme le fait `tests/home.test.js` :
  - `'onglet : enfant = Collection, adulte = Famille'` (`tabsFor`) ;
  - `'routeur : adulte sur #boutique → accueil ; enfant sur #famille → collection'` ;
  - `'album : 36 cartes, 2 possédées au départ (Boule, Kaze), compteur 2 sur 36'` ;
  - `'album : case à gagner cachée'` : « ??? » et « Bats Kaze au dojo », sans le mot « Alpha » dans le texte ;
  - `'album : case à acheter'` : « Hurlo » et « 60 pièces » ;
  - `'album : compagnon'` : après `grant('hurlo')`, toucher sa carte puis « Mettre sur l'accueil » → `collection().companion === 'hurlo'` ;
  - `'boutique : trop cher'` : 10 pièces → « Encore 15 pièces » sur une commune, sans bouton Acheter ;
  - `'boutique : acheter'` : 30 pièces, on achète une commune en simulant le « oui » de `confirmSheet` → 5 pièces, possédée. Rendre `confirmSheet` et `reveal` injectables par `ctx` (`ctx.confirm`, `ctx.reveal`) pour le test ;
  - `'boutique : couleur'` : on achète `lave` → `collection().accent === 'lave'`.
- [ ] **Étape 2.** Recharger : ces tests échouent.
- [ ] **Étape 3.** Implémenter.
- [ ] **Étape 4.** Recharger : 0 échec.
- [ ] **Étape 5. Commit** « Collection : album, boutique, révélation, onglet Collection ».

### Tâche 7 : accueil, couleur appliquée, résultat (Sonnet)

**Fichiers**
- Modifier : `v2/screens/home.js`, `v2/main.js` (dans `route()`), `v2/screens/result.js`, `v2/tests/home.test.js`

**Interfaces consommées.** `collection`, `setCompanion`, `setAccent` (tâche 1) ; `portrait`, `characterById` (tâche 3) ; `ACCENTS` (tâche 5) ; `revealNew` (tâche 6).

À faire :
- **`main.js`, dans `route()`.** En enfant : `document.documentElement.dataset.accent = accentOf(store)`. Sinon : `delete document.documentElement.dataset.accent`. `accentOf` rend la couleur choisie si elle est possédée et existe dans `ACCENTS`, sinon `'magenta'`.
- **`home.js`.**
  - La pastille de pièces devient `<a class="coins" href="#boutique">`.
  - La scène affiche Boule, puis le compagnon (`portrait`, humeur `calme`) s'il existe, est possédé et n'est pas un Fondateur. Sinon, Kaze comme avant.
  - En enfant, appeler `revealNew(ctx)` au tick suivant le montage (`setTimeout(…, 0)`).
- **`result.js`.** En enfant, appeler `revealNew(ctx)` après le rendu.

Étapes :
- [ ] **Étape 1. Tests** (`home.test.js`) :
  - `'accueil enfant : pastille vers la boutique'` : `a.coins[href="#boutique"]` ;
  - `'accueil enfant : compagnon'` : après `grant('hurlo')` et `setCompanion('hurlo')`, la scène contient un `svg.fig` et aucun `svg.kaze` ;
  - `'accueil enfant : compagnon inconnu'` : on écrit directement `collect.companion = 'zzz'` dans la sauvegarde, puis on rend l'accueil. Ça ne plante pas, et la scène redevient celle d'avant (Boule, puis Kaze si une leçon est réussie) ;
  - `'couleur : ancienne valeur inconnue → magenta'` : tester `accentOf` (exporté par `main.js`) ;
  - `'accueil adulte : inchangé'` : pas de `.coins`, pas de `.fig`.
- [ ] **Étape 2.** Recharger : ces tests échouent.
- [ ] **Étape 3.** Implémenter.
- [ ] **Étape 4.** Recharger : 0 échec.
- [ ] **Étape 5. Commit** « Collection : compagnon d'accueil, couleur appliquée, révélation après un résultat ».

### Tâche 8 : branchements, version, documents (Haiku)

**Fichiers**
- Modifier : `v2/sw.js` (`FILES`), `v2/tests/sw.test.js` (`EXPECTED`), `v2/index.html` (`<link rel="stylesheet" href="collection.css">` après `dojo.css`), `v2/tests.html` (`FILES` : `rig`, `collection`, `earn`, `shop`, `collection-screen`), `v2/version.js` (`'2.21'`), `CLAUDE.md` (une entrée « Collection de Léonard (2.21) », au même format que les entrées 2.19 et 2.20, après la section 2.20.1), `v2/qa/CASIO.md` (une section 2.21 avec 4 à 6 points à vérifier sur la tablette : achat, révélation, compagnon, couleur, pièces du dojo, animations réduites)
- Fichiers à ajouter à `FILES` et à `EXPECTED` : `./store-collect.js`, `./ui/rig.js`, `./ui/parts.js` (et les `parts-*.js` créés), `./rewards/collection.js` (et `./rewards/looks.js` s'il existe), `./rewards/earn.js`, `./rewards/shop.js`, `./ui/reveal.js`, `./screens/collection.js`, `./screens/shop.js`, `./collection.css`. La galerie de `v2/qa/` n'y va pas.

Étapes :
- [ ] **Étape 1.** Ajouter les noms à `EXPECTED` dans `sw.test.js`, puis recharger tests.html : le test « sw.js liste tous les fichiers » échoue.
- [ ] **Étape 2.** Faire toutes les modifications ci-dessus.
- [ ] **Étape 3.** Recharger : 0 échec, y compris « chaque fichier listé existe ».
- [ ] **Étape 4.** Vérifier qu'aucun fichier modifié ou créé ne dépasse 400 lignes : `wc -l` sur chacun.
- [ ] **Étape 5. Commit** « Octave 2.21 : la collection de Léonard (boutique, album, personnages, compagnon, couleurs) ».

### Tâche 9 : vérification réelle (session principale)

- [ ] Relancer tests.html : 0 échec.
- [ ] Dans le navigateur, en 412×915 puis en tablette (800×1280), avec un profil enfant :
  1. accueil, avec la pastille de pièces ;
  2. album (« 2 sur 36 ») ;
  3. donner des pièces par la console (`store.addCoins`), puis acheter une commune : confirmation, puis révélation ;
  4. mettre ce personnage sur l'accueil ;
  5. acheter une couleur : l'interface change ;
  6. réussir des leçons par la console pour remplir `chapitre-1`, puis revenir à l'accueil : la révélation « Nouveau personnage ! » apparaît une seule fois ;
  7. partie de dojo finie : la ligne « +N pièces » apparaît ;
  8. profil adulte : onglet Famille, pas de pastille, `#boutique` renvoie à l'accueil.
- [ ] Faire des captures de chaque écran, puis recharger la page après chaque changement de JS.
- [ ] Revue de toute la branche par un agent neuf (Opus, effort élevé) avant d'annoncer la fin.
- [ ] Ne pas pousser : demander l'accord d'Axel.
