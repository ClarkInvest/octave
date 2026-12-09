# Octave 2 : la collection de Léonard, livraison 1 (boutique, album, premières séries)

Date : 8 décembre 2026. Version visée : 2.21.

## Pourquoi

Léonard (7 ans, profil enfant, probablement TDAH) gagne des pièces depuis 2.0.0-a3, mais il ne peut rien en faire : elles s'affichent seulement à l'accueil. C'est un collectionneur. Il aime acheter des personnalisations et des personnages, et recevoir de vrais cadeaux. Axel veut qu'il ait des choses à lui à débloquer : son appli, son personnage, du design et des personnages.

Ce chantier en compte quatre, dans l'ordre choisi par Axel (« le plaisir de Léonard d'abord ») :

1. **collection, livraison 1 (ce document)** : boutique, album, premières séries de personnages, compagnon d'accueil, couleur de l'appli ;
2. collection, livraison 2 : l'avatar de Léonard et ses équipements ;
3. collection, livraison 3 : l'espace parent, les vrais cadeaux et le code parent (il protège aussi le profil adulte) ;
4. puis le mode Gamer (mini-jeux au clavier, dont un jeu d'échecs qui fait gagner les pièces d'échecs), et enfin la synchronisation entre appareils et les défis chacun son tour (pastille « 1 » dans l'appli, sans notification du téléphone).

## Objectifs

- Les pièces servent enfin : une **boutique** où Léonard achète des personnages et des personnalisations.
- Un **album** qui donne envie de tout avoir : séries, cases vides « ??? », compteur « 12 sur 44 », rareté (Commune, Rare, Légendaire).
- Des personnages qui **ne s'achètent pas** et se gagnent en jouant (un boss battu, un chapitre fini, Kaze vaincu au dojo). Pour un collectionneur, ils comptent le plus.
- Un personnage de l'album peut devenir le **compagnon** de l'accueil, à côté de Boule.
- La **couleur de l'appli** (l'accent du mode enfant, magenta par défaut) s'achète.
- Le format est prêt pour la suite : avatar (livraison 2), mini-jeux à débloquer, synchronisation (tout est dans le profil).

## Hors sujet pour cette livraison

- L'avatar et ses équipements (livraison 2). Le mannequin est pourtant dessiné dès maintenant pour lui servir.
- Les vrais cadeaux, l'espace parent, le code parent (livraison 3).
- Les mini-jeux. La série « Échecs » est déjà dans l'album, avec ses 12 cases marquées « Se gagne au mini-jeu d'échecs (bientôt) ».
- Le mode adulte : rien ne change pour Axel (pas de pièces, pas de boutique).

## Ce qui serait un échec

- Des dessins « bébé » : Léonard veut un look de grand.
- Un personnage qui ressemble à un personnage existant (Roblox, Minecraft, One Piece, Amazing Digital Circus, Michael Jackson…). On s'inspire des **genres**, jamais des noms, des visages, des tenues emblématiques ni des silhouettes. Kaze ne ressemble toujours pas à Zoro.
- Quelque chose qui apparaît ou bouge pendant un essai (TDAH). La boutique et l'album ne s'ouvrent jamais pendant un essai, et rien ne s'achète depuis l'écran de jeu.
- Des pièces ou une progression perdues : la sauvegarde passe par une migration.
- Une économie où tout s'achète en deux jours, ou bien où rien ne s'achète la première semaine.

## Contraintes

- Modules JavaScript natifs, sans compilation ; 400 lignes au plus par fichier ; tout nouveau fichier dans `FILES` de `v2/sw.js` et dans `index.html` (pour les CSS).
- Version dans `v2/version.js` seulement (2.21).
- Tests dans `v2/tests.html` (écrits d'abord), puis vérification dans le navigateur en 412×915 et en tablette, avec captures.
- Tutoiement, en français, avec les vrais termes.
- « Animations réduites » arrête toute animation des personnages.

## Approches envisagées pour les dessins

| | Approche | Pour | Contre |
|---|---|---|---|
| A | Chaque personnage dessiné à la main en SVG, comme Boule et Kaze | Chacun est unique | Très cher par personnage ; rien en commun avec l'avatar |
| B | Images générées (PNG) | Rendu riche | Lourd, style irrégulier, pas d'animation fine, risque de ressemblance |
| **C (choisie)** | **Un mannequin commun en SVG, des pièces à assembler** | Collection qui grandit vite ; l'avatar (livraison 2) porte les mêmes pièces ; léger, hors ligne | Les personnages partagent une silhouette |

Axel a choisi C après deux maquettes (`v2/qa/maquette-persos.html`, puis `v2/qa/maquette-persos-2.html`, captures dans `v2/qa/captures/essai-personnages*.jpg`).

## Ce qu'Axel a décidé

- **Style « en blocs »**, dans l'esprit des jeux de blocs qu'aime Léonard, mais **plus grand et un minimum réaliste** : de meilleures proportions que la maquette 2, avec une tête autour d'un sixième de la hauteur, des épaules plus larges que les hanches et des membres plus longs. Les volumes sont en trois tons (dessus clair, face, côté sombre) et le contour est sombre. Les visages ont des sourcils, un nez suggéré par une ombre et des yeux plus fins que des points. Pas de textures en pixels (Minecraft), pas de silhouette R6 ni de tête jaune (Roblox).
- **Qualité « top »** : Axel fait confiance à Claude pour le soin du dessin.
- **Les deux** : un avatar qui le représente (livraison 2) et une collection de personnages à réunir.
- **Les personnages proposés plaisent** (loup-garou guitariste, pirate, acrobate, danseur au chapeau, robot bâtisseur…). Il ne faut pas seulement des pièces d'échecs.
- **Toutes les pièces d'échecs en personnages** : 6 blanches, puis les 6 noires (le camp de Kaze), à gagner au mini-jeu d'échecs.
- Les **mini-jeux se débloqueront aussi avec des pièces**, avec un ou deux gratuits au départ (livraison des mini-jeux).
- Les **vrais cadeaux** sont créés et validés par le parent (livraison 3).

## Le design

### 1. Le mannequin (`v2/ui/rig.js`)

- Un dessin en SVG de face (avec un léger trois quarts donné par les faces du dessus et du côté), dans un viewBox fixe (environ 0 0 120 220).
- Les blocs sont des boîtes à trois tons : `box(x, y, w, h, couleur, profondeur)`, avec une couleur éclaircie pour le dessus et assombrie pour le côté (`shade`).
- Ordre de dessin : ombre au sol, jambes, chaussures, dos (cape, queue, ailes), bras arrière, torse, motif du torse, bras avant, objet tenu, tête (ou tête spéciale), visage, coiffe.
- `figure(spec, { mood, size })` rend une chaîne SVG. Les humeurs : `calme`, `content`, `salut` (pour l'intermède et l'accueil). Les animations (respiration lente, salut) sont dans le CSS, désactivées par « Animations réduites ».
- **Sans id dans le SVG** (pas de dégradés à id), pour afficher plusieurs figures dans la même page, comme `characters.js`.

### 2. Les pièces (`v2/ui/parts.js`, découpé si besoin en `parts-*.js`)

Ce sont des familles de pièces paramétrables, chacune une fonction qui rend du SVG :
- tête (humaine, animale, robot) ;
- coiffure ou coiffe (casquette, tricorne, chapeau, couronnes, casque tour, mitre, tête de cheval…) ;
- haut, avec ses motifs (rayures, étoiles, damier, veste, sweat) ;
- bas, chaussures ;
- dos (cape, queue) ;
- objet tenu (guitare, bâton lumineux, épée, sceptre…).

Les couleurs sont des paramètres. Une pièce sert à plusieurs personnages, puis à l'avatar.

### 3. Les personnages et les séries (`v2/rewards/collection.js`, données seulement)

```js
{ id: 'hurlo', name: 'Hurlo', series: 'nuit', rarity: 'rare', line: 'Loup-garou guitariste. Hurle juste, toujours.',
  look: { head: ['loup', { fur: '#6E6A86' }], top: ['veste', {...}], hand: ['guitare', {...}], ... },
  get: { buy: 60 } }               // ou get: { earn: 'kaze-dojo' } ou get: { earn: 'echecs', soon: true }
```

Séries de la livraison 1 (Claude écrit et dessine les personnages ; noms et répliques originaux). Il y en a environ 20, plus les 12 cases d'échecs :

| Série | Genre d'inspiration | Exemples |
|---|---|---|
| Les Noctambules | loups-garous, jeu de rôles caché | Hurlo (loup-garou guitariste), la voyante au métronome, le chasseur de fausses notes |
| L'Équipage | pirates | Capitaine Clef, la vigie, le cuisinier batteur |
| Le Grand Chapiteau | cirque | Vira l'acrobate, le jongleur, le dompteur de basses |
| Les Bâtisseurs | jeux de blocs | Cubo le robot bâtisseur, la mineuse de cristaux, le golem de pierre |
| Le Dancefloor | danse, groove pop | Swing le danseur au chapeau, la DJ, le beatboxeur |
| Échecs | échecs | 6 blanches et 6 noires, toutes « bientôt » (mini-jeu d'échecs) |

Plus Boule et Kaze, déjà possédés, sous le nom « Les Fondateurs ». Ils restent dessinés à la main (`characters.js`).

Chaque série a au moins un personnage qui se gagne en jouant. Quelques exemples de conditions, toutes calculées à partir de la sauvegarde existante :
- `kaze-dojo` : Kaze vaincu au dojo **en Combat** sur un morceau (`dojo.best[*].wonCombat`) ;
- `chapitre-1`, `chapitre-2`, `chapitre-3` : toutes les leçons du chapitre à 2 étoiles ou plus ;
- `boss-5` : 5 morceaux validés (étoiles ≥ 2) ;
- `etoiles-30` : 30 étoiles au total (leçons et morceaux) ;
- `serie-dojo` : une série de 30 au dojo **en Combat** (`dojo.best[*].comboCombat`). Les champs `wonCombat` et `comboCombat` sont facultatifs (valeurs par défaut, sans migration) : un ancien record n'en a pas et n'accorde rien.

### 4. Les personnalisations (`v2/rewards/shop.js`, données)

- **Couleur de l'appli** (accent du mode enfant) : magenta (offerte), puis 4 à 6 couleurs à acheter (par exemple Lave, Glacier, Jungle, Or). Elle s'applique par `html[data-accent="…"]` dans `theme.css`. La couleur doit rester lisible sur la nuit (contraste vérifié).
- **Compagnon d'accueil** : n'importe quel personnage possédé peut prendre place sur la scène de l'accueil enfant, à côté de Boule (et de Kaze s'il est déjà là). Ce choix est gratuit une fois le personnage possédé.

### 5. Les écrans

**Navigation (enfant seulement).** Le 3e onglet, « Famille » (aujourd'hui « bientôt »), devient **« Collection »** pour le profil enfant (route `#collection`). Le profil adulte garde « Famille ». La pastille de pièces de l'accueil mène à la boutique.

**`#collection` (`screens/collection.js`), l'album :**
- en tête, les pièces et le compteur général (« 14 sur 44 ») ;
- une section par série : titre, compteur de la série, cartes en grille ;
- une carte possédée montre la figure, le nom, la rareté et la réplique ; la toucher ouvre une feuille avec la figure en grand (humeur `salut`) et le bouton « Mettre sur l'accueil » ;
- une case non possédée est une silhouette sombre « ??? », avec sa façon de l'obtenir : « 60 pièces », « Bats Kaze au dojo », « Se gagne au mini-jeu d'échecs (bientôt) ». Le nom d'un personnage à gagner reste caché jusqu'à ce qu'il soit gagné : c'est la surprise ;
- un bouton « Boutique ».

**`#boutique` (`screens/shop.js`) :**
- rayons : Personnages (ceux qui s'achètent), Couleurs de l'appli, et Mini-jeux (« bientôt »), puis plus tard Cadeaux ;
- chaque article montre son prix ; s'il est trop cher, on voit « Encore 12 pièces » sans bouton grisé ;
- acheter ouvre une feuille de confirmation (« Acheter Hurlo pour 60 pièces ? »), puis une **révélation** : la carte se retourne et le personnage salue. C'est la seule animation forte, et elle est coupée par les animations réduites.

**Gagner un personnage en jouant.** Quand une condition devient vraie, le personnage est ajouté à la prochaine visite de l'accueil, de l'album ou de l'écran de résultat, jamais pendant un essai. Une révélation « Nouveau personnage ! » s'affiche alors une seule fois, et le personnage est retenu dans `seen`.

### 6. L'économie

On garde les gains actuels : 5 pièces par passage réussi du boss (deux passages par morceau), jusqu'à 5 dans la boucle, 5 pour le défi bonus. **Le dojo rapporte aussi des pièces** : en Combat, `min(10, floor(points / 1000))` pièces par partie, plus 5 la première fois que Kaze est vaincu en Combat sur un morceau ; en Entraînement (rien ne se rate), `min(3, floor(points / 1000))`, jamais la prime.

Prix de départ, à ajuster par des tests de simulation :

| Article | Prix |
|---|---|
| Personnage commun | 25 |
| Personnage rare | 60 |
| Couleur de l'appli | 40 |

**Décision d'Axel : les légendaires ne s'achètent jamais.** Ce sont des trophées, gagnés seulement en jouant (Kaze vaincu, chapitre fini, échecs…). La boutique vend les communs, les rares et les couleurs. Chaque série a au moins un légendaire à gagner.

Une semaine normale (environ 3 morceaux validés et quelques parties de dojo) doit permettre d'acheter au moins un commun ; un rare demande environ deux semaines.

### 7. La sauvegarde (schéma 9)

```js
profile.collect = {
  owned: { hurlo: 1765200000000, ... },   // id → date d'obtention
  seen: ['hurlo', ...],                    // révélation déjà montrée
  companion: null,                         // id ou null
  accent: 'magenta'
}
```

- `to9` ajoute `collect` vide à chaque profil, avec Boule et Kaze dans `owned`, et ne touche à rien d'autre. Les pièces restent.
- Le magasin (`store.js`) gagne : `collection()`, `buy(id, price)` (refuse si les pièces manquent ou si l'objet est déjà possédé ; retire les pièces et ajoute l'objet en une seule sauvegarde), `grant(id)`, `markSeen(id)`, `setCompanion(id)` (seulement un personnage possédé), `setAccent(id)` (seulement une couleur possédée).
- `rewards/earn.js` : `earned(profile)` donne la liste des ids dont la condition est vraie ; `checkEarned(store)` accorde ceux qui manquent et rend les nouveaux (pour la révélation).
- Les profils adultes reçoivent aussi `collect`, vide, pour que le format reste le même partout (utile pour la synchronisation).

### 8. Tests (écrits d'abord)

- `rig.test.js` : `box` et `shade` ; `figure` rend un SVG sans id ; humeurs ; aucune pièce inconnue.
- `collection.test.js` : aucun légendaire avec `buy` ; ids uniques en `[a-z0-9]` ; chaque personnage a une série connue, une rareté, une réplique et une façon de l'obtenir ; chaque série (sauf Échecs) a au moins un personnage à gagner ; tous les `look` utilisent des pièces qui existent ; le compteur général est juste.
- `earn.test.js` : chaque condition, à partir de profils construits.
- `store.test.js` : `to9` (pièces gardées, `collect` créé, Boule et Kaze possédés, les données plus anciennes passent par toute la chaîne) ; `buy` (pièces insuffisantes, déjà possédé, succès) ; `setCompanion` et `setAccent` refusent un objet non possédé.
- `economy.test.js` : simulation d'une semaine type, au moins un commun achetable, mais pas tous les rares ; aucun légendaire n'a de prix.
- Écrans : l'onglet « Collection » seulement en enfant ; l'album montre les cases « ??? » avec leur condition ; acheter retire les pièces ; le compagnon apparaît sur l'accueil ; la couleur change `data-accent` ; rien de tout cela en profil adulte.
- Une vérification de CSS par `getComputedStyle` dans une iframe (leçon de 2.19.1) pour l'accent et pour `[hidden]`.

## Décisions prises par Claude après la relecture (à vérifier par Axel)

- **Boule et Kaze** apparaissent dans l'album avec leurs dessins de `characters.js`, mais ne peuvent pas être choisis comme compagnons, puisqu'ils sont déjà à l'accueil.
- **Scène de l'accueil** : trois figures au plus. Le compagnon choisi prend la place de Kaze sur la scène ; Kaze garde sa carte du dojo. Mise en page vérifiée en 412×915.
- **Emplacements fixes du mannequin**, pensés pour l'avatar : peau, tête, coiffe, haut, bas, chaussures, dos, main. Un `look` ne remplit que des emplacements ; une pièce ne déborde jamais sur un autre emplacement. La couleur de peau est un paramètre libre.
- **Le code de la collection dans le magasin** va dans un fichier à part (`store-collect.js`), branché par `store.js`, pour rester sous 400 lignes.
- **La couleur de l'appli** n'existe qu'en profil enfant. Passer au profil adulte retire `data-accent`. Elle change les accents de l'interface (`--uv` : boutons, onglet allumé, liens, pastilles), pas les couleurs fixes des mains (ambre et cyan). L'aurore, qui suit `--uv`, prend aussi la teinte choisie.
- **Pièces du dojo** : versées une fois, à la fin de la partie, au moment où `recordDojo` enregistre. La prime de première victoire (Combat seulement) se lit dans `best[id].wonCombat` **avant** l'enregistrement, pour ne jamais la verser deux fois.
- **`kaze-dojo`** : n'importe quel morceau, en Combat.

## Laissé au constructeur

- Le détail des pièces et des personnages (formes, couleurs, répliques), dans les règles ci-dessus, avec un vrai soin du dessin. Les essais visuels sont à montrer à Axel avant de finir la série.
- Le découpage exact des fichiers pour rester sous 400 lignes.
- L'animation de la révélation (carte qui se retourne), sobre et courte.
- Les nombres exacts de l'économie, tant que les tests de simulation passent.
