# L'avatar de Léonard (2.22) : plan de mise en œuvre

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**But.** Léonard se crée un avatar au visage humain et l'habille avec les pièces de départ et celles que ses personnages lui prêtent. L'avatar apparaît sur l'accueil, au résultat, au dojo, dans l'album et dans « Moi ».

**Architecture.**
- **La recette.** `profile.avatar` garde des choix : visage, puis une clé et une couleur par emplacement.
- **La garde-robe.** `rewards/wardrobe.js` la calcule à partir de `CHARACTERS`. `avatarLook()` la transforme en `look` pour `figure()` de `ui/rig.js`, en vérifiant la possession à chaque affichage.
- **L'atelier.** C'est un écran plein, `#atelier`. Les autres écrans affichent l'avatar avec `ui/avatar.js`.

**Technique.** Modules JavaScript natifs, sans compilation, SVG. Les tests tournent dans `v2/tests.html` (harnais `tests/harness.js` : `test`, `eq`, `ok`, `fakeStorage`). Ils se lancent avec le serveur local `python v2/qa/serve.py`, puis http://localhost:8770/v2/tests.html.

**Spec.** `docs/superpowers/specs/2026-12-14-octave2-avatar-design.md`, à lire avec ce plan. Maquette : `v2/qa/maquette-avatar.html`, mise en page A, dont on reprend les valeurs.

## Contraintes générales

- Tout le texte de l'appli est en français, et l'appli tutoie l'enfant.
- **L'avatar existe pour l'enfant seulement.** Pour l'adulte, rien ne change à l'écran, mais son profil reçoit quand même un `avatar` (format unique).
- **Jamais pendant un essai.**
  - Rien n'apparaît ni ne bouge pendant un essai.
  - Dans l'en-tête du dojo, l'avatar est immobile.
  - « Animations réduites » arrête tout.
- Le visage est toujours humain (`head: ['humain', …]`). On ne propose ni barbe, ni moustache, ni cache-œil.
- Rien ne s'achète dans l'atelier. Le visage et les couleurs sont gratuits.
- Sauvegarde : schéma 10, migration `to10` dans `v2/store.js`, sans toucher aux progressions.
- Fichiers de 400 lignes au plus. Chaque nouveau fichier JS ou CSS va dans `FILES` de `v2/sw.js`, et chaque CSS dans `v2/index.html`.
- Version : `2.22` dans `v2/version.js`, le seul endroit.
- **Avant chaque capture**, recharger la page (le hash ne recharge pas les modules).
- **Tests de style.** Un test qui dépend du CSS charge les vraies feuilles dans une iframe et lit `getComputedStyle`. `tests.html` ne charge aucun CSS.
- Commit par chemin, avec la ligne `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Pousser sur `main` publie le site : jamais sans l'accord d'Axel.

## Points à surveiller à la relecture

1. **Pièce perdue.** Un personnage n'est plus possédé (« Remettre à zéro », changement de profil) alors que l'avatar porte sa pièce. L'avatar retombe sur la pièce de départ, sans erreur, et la clé reste dans la sauvegarde. Tests : tâches 2 et 3.
2. **Deux profils enfants.** Chacun a son avatar. Passer de l'un à l'autre montre le bon avatar à l'accueil. Test : tâche 3.
3. **Sauvegarde abîmée.** Si `avatar.wear` manque, si une couleur n'est pas `#RRGGBB` ou si une clé est inconnue, l'avatar est réparé à la lecture et rien ne plante. Tests : tâches 1 et 2.
4. **Animations réduites.** L'avatar de l'atelier et celui de la scène ne respirent pas, et celui du dojo ne bouge jamais. Test des règles CSS (media `reduce`) : tâche 4.
5. **Adulte.** `#atelier` renvoie un adulte à l'accueil. Son accueil, son résultat, son dojo et « Moi » restent sans avatar. Tests : tâches 4 et 5.

---

### Tâche 1 : sauvegarde de l'avatar (schéma 10)

**Fichiers :**
- Créer : `v2/store-avatar.js`
- Modifier :
  - `v2/store.js` : `SCHEMA = 10`, `to10`, `migrate`, `blank`, `Object.assign(store, avatarApi(store))` près de `collectApi` ;
  - les typedefs `Profile`.
- Tests :
  - créer `v2/tests/avatar.test.js` ;
  - ajouter `'avatar'` en fin de `FILES` dans `v2/tests.html` ;
  - mettre à jour les assertions `SCHEMA` de `v2/tests/store.test.js` (ligne 11) et `v2/tests/full.test.js` (ligne 105) : 9 devient 10.

**Interfaces :**
- Produit :
  - `Avatar = { skin: string, hair: string, hairColor: string, eyes: string, glasses: null|'lunettes'|'soleil', wear: { hat, top, legs, shoes, back, hand }, made: boolean }`.
  - Chaque `wear[slot]` vaut `null` ou `{ key: string, color?: string }`.
  - `WEAR_SLOTS = ['hat','top','legs','shoes','back','hand']`.
  - `freshAvatar(): Avatar`.
  - `avatarOf(p: Profile): Avatar` répare sur place, sans sauvegarder.
  - `avatarApi(store)` renvoie :
    - `avatar(): Avatar` (une copie profonde) ;
    - `setAvatar(patch: Partial<Avatar>): boolean`. `patch.wear` fusionne emplacement par emplacement, puis `made` passe à `true` et on sauvegarde.
- **Avatar de départ** (valeurs exactes) :
  - `skin '#E8B894'`, `hair 'court'`, `hairColor '#3B2A20'`, `eyes '#3A2A1E'`, `glasses null` ;
  - `wear = { hat: null, top: { key: 'depart:tee', color: '#7B5CFF' }, legs: { key: 'depart:pantalon', color: '#1B1830' }, shoes: { key: 'depart:baskets', color: '#F4F1FF' }, back: null, hand: null }` ;
  - `made: false`.
- **Validation** (dans `setAvatar` et `avatarOf`). Le magasin ne connaît pas les personnages, il ne contrôle que la forme :
  - couleurs `/^#[0-9A-Fa-f]{6}$/` ;
  - `hair` `/^[a-z]+$/` ;
  - clé `/^[a-z0-9]+:[a-z0-9-]+$/` ;
  - emplacements limités à `WEAR_SLOTS` ;
  - `glasses` vaut `null`, `'lunettes'` ou `'soleil'`.
- Comportements :
  - `setAvatar` refuse tout le patch (renvoie `false`, ne sauvegarde pas) dès qu'une valeur est mal formée.
  - `avatarOf` remplace chaque valeur mal formée par celle de `freshAvatar()`, et garde les autres.

- [ ] **Étape 1 : écrire les tests qui échouent**, dans `tests/avatar.test.js`, à partir de la fixture `V8()` de `store.test.js` (recopiée en `V9` avec `schema: 9` et un `collect`) :
  - `avatar : schéma 9 → 10` :
    - `st.data.schema === 10` ;
    - le profil enfant et le profil adulte ont `avatar` égal à `freshAvatar()` ;
    - pièces, étoiles (`lesson('L1').stars === 2`) et `collect.owned` sont inchangés.
  - `avatar : migrate idempotent` : `migrate(migrate(V9()))`, puis un avatar existant `{…, made: true}` est gardé tel quel.
  - `avatar : sauvegarde de schéma 2 jusqu'au 10` : avec `V2` de `store.test.js`, pas de `notice`, et un avatar présent.
  - `avatar : setAvatar` :
    - `setAvatar({ hair: 'pics' })` vaut `true`, puis `avatar().hair === 'pics'` et `avatar().made === true` ;
    - `setAvatar({ wear: { hat: { key: 'cubo:hat' } } })` garde `wear.top` ;
    - `avatar()` renvoie une copie : la modifier ne change pas le magasin.
  - `avatar : setAvatar refuse` les cas suivants, et chacun laisse l'avatar inchangé :
    - `{ skin: 'red' }` ;
    - `{ wear: { top: { key: 'Cubo hat' } } }` ;
    - `{ wear: { tete: null } }` ;
    - `{ glasses: 'or' }` ;
    - `{ wear: { top: { key: 'depart:tee', color: '#12345' } } }`.
  - `avatar : réparé à la lecture` : un profil avec `avatar: { skin: 42, wear: null, made: true }`, chargé par `createStore`, donne `skin` et `wear` de départ, et `made === true`.
  - `avatar : remettre à zéro` : après `setAvatar({ hair: 'pics' })` puis `resetProfile()`, `avatar()` est égal à `freshAvatar()`.
- [ ] **Étape 2 : vérifier l'échec.** Ouvrir http://localhost:8770/v2/tests.html : les tests `avatar :` échouent (module introuvable).
- [ ] **Étape 3 : écrire le code.**
  - `v2/store-avatar.js`, sur le modèle de `store-collect.js`.
  - Dans `store.js` :
    - `to10(data)` met `freshAvatar()` sur chaque profil-objet dont `avatar` manque ou n'est pas un objet, puis `schema = 10`.
    - Ajouter `if (data.schema < 10) data = to10(data);`.
    - `blank(p)` reçoit `avatar: freshAvatar()`.
- [ ] **Étape 4 : vérifier la réussite.** Recharger tests.html : le résumé affiche « 0 échec ».
- [ ] **Étape 5 : commit.** `node --check` sur les deux fichiers JS, puis commit par chemin : « Avatar : sauvegarde, schéma 10 ».

### Tâche 2 : la garde-robe (`rewards/wardrobe.js`) et `howToGet`

**Fichiers :**
- Créer : `v2/rewards/wardrobe.js`.
- Modifier :
  - `v2/rewards/earn.js` : ajouter `howToGet` ;
  - `v2/screens/collection.js` : utiliser `howToGet` au lieu de `HOW` et `SOON_TEXT`.
- Test : `v2/tests/avatar.test.js`.

**Interfaces :**
- Consomme :
  - `CHARACTERS`, `characterById` (`rewards/collection.js`) ;
  - `figure` (`ui/rig.js`) ;
  - `WEAR_SLOTS` (tâche 1).
- **Constantes** (valeurs de la maquette, lignes 81 à 93) :
  - `FACE = { skins, hairs, hairColors, eyes, glasses: [null, 'lunettes', 'soleil'] }`.
  - `PALETTE` : les 9 couleurs `COLORS` de la maquette.
  - `STARTER` :
    - `top` : `depart:tee` (`tee`, `{}`), `depart:tee-long` (`tee`, `{ long: true }`), `depart:sweat` (`sweat`, `{}`) ;
    - `legs` : `depart:pantalon`, `depart:short` ;
    - `shoes` : `depart:baskets`.
  - `EXCLUDE = { hat: ['tour', 'cheval'], back: ['queue'], shoes: ['pattes'] }`, complétée à l'étape 5.
- **Type `Piece`** : `{ key, slot, part, opts, from, lenders: string[] }`.
  - `from` vaut `'depart'` ou l'id du premier prêteur possédé (sinon du premier prêteur).
  - `lenders` liste, dans l'ordre de `CHARACTERS`, les personnages qui prêtent cette pièce identique.
- **Fonctions :**
  - `wardrobe(owns: (id) => boolean): { [slot]: { mine: Piece[], toWin: Piece[] } }`.
    - `mine` = les pièces de départ, puis les pièces prêtées d'au moins un prêteur possédé.
    - `toWin` = les autres pièces prêtées.
  - `pieceByKey(key: string): Piece | null`. Elle ignore la possession, et renvoie `null` pour une clé inconnue ou exclue.
  - `avatarLook(avatar: Avatar, owns): look`.
    - `head: ['humain', { hair, color: hairColor, eyes, glasses?, shades? }]`. `'lunettes'` donne `glasses: '#2A2545'`, `'soleil'` donne `shades: '#120C0A'`.
    - `skin` : la peau de l'avatar.
    - Par emplacement :
      - la pièce de `wear[slot].key`, si elle existe et qu'un de ses prêteurs est possédé (ou si c'est une pièce de départ) ;
      - avec `{ ...opts, color }` quand `wear[slot].color` existe et que `colorable(slot, part)` est vrai ;
      - sinon la pièce de départ `tee` / `pantalon` / `baskets` (avec la couleur demandée) ;
      - et rien pour coiffe, dos et objet.
  - `colorable(slot, part): boolean`. Elle dessine la pièce avec `color: '#111111'` puis `'#EEEEEE'` et compare les SVG. Le résultat est mémorisé.
  - `howToGet(c): { text: string, price: number | null }` dans `earn.js`. Ce sont les phrases actuelles de `HOW` et `SOON_TEXT`. `price` est le prix d'un personnage achetable (`get.buy` sans `soon`), sinon `null`.
- **Déduplication** : `key` = `idDuPremierPrêteur + ':' + slot`, pris dans l'ordre de `CHARACTERS` et calculé sur tous les personnages.

- [ ] **Étape 1 : écrire les tests qui échouent.**
  - `garde-robe : rien que le départ` :
    - avec `owns = () => false`, `wardrobe(owns).top.mine` donne `['depart:tee', 'depart:tee-long', 'depart:sweat']` (clés) ;
    - `hat.mine` est vide ;
    - toutes les pièces prêtées sont dans `toWin`.
  - `garde-robe : pièce prêtée` :
    - avec `owns = (id) => id === 'vigie'`, `hat.mine` contient la clé `vigie:hat` et `from === 'vigie'` ;
    - la pièce n'est plus dans `toWin`.
  - `garde-robe : exclusions` : aucune pièce de `mine` ou de `toWin` n'a `part` dans `EXCLUDE[slot]`, et `pieceByKey` d'une clé exclue vaut `null`.
  - `garde-robe : doublon`. Construire le cas à partir des données : chercher deux personnages qui prêtent la même pièce identique au même emplacement. S'il n'y en a pas, tester la fonction interne exportée `dedupe(list)` sur une liste factice.
    - Une seule clé, celle du premier prêteur.
    - Possédé par le second seulement, la pièce est dans `mine` avec `from` = le second.
  - `garde-robe : avatarLook` :
    - pour `freshAvatar()` avec `owns = () => false`, `look.head[0] === 'humain'` et `look.top` vaut `['tee', { color: '#7B5CFF' }]` ;
    - `unknownParts(look)` est vide ;
    - `look.hat` vaut `undefined`.
  - `garde-robe : pièce perdue` : un avatar avec `wear.hat = { key: 'vigie:hat' }` et `owns = () => false` donne `look.hat` `undefined`, et `figure(look)` ne lève pas d'erreur.
  - `garde-robe : clé inconnue` : `wear.top = { key: 'zzz:top' }` retombe sur `tee`.
  - `garde-robe : couleur` :
    - `colorable('top', 'tee') === true` ;
    - pour `wear.top = { key: 'depart:sweat', color: '#FF3DCB' }`, `look.top[1].color === '#FF3DCB'`.
  - `garde-robe : lunettes` : `glasses: 'soleil'` donne `look.head[1].shades === '#120C0A'`, et le résultat n'a pas de `glasses`.
  - `howToGet` :
    - `howToGet(characterById('alpha')).text === 'Bats Kaze au dojo'` ;
    - un personnage d'échecs donne `'Se gagne au mini-jeu d’échecs (bientôt)'` et `price === null` ;
    - `hurlo` donne `price === 60`.
- [ ] **Étape 2 : vérifier l'échec** dans tests.html.
- [ ] **Étape 3 : écrire le code.** Écrire `wardrobe.js` et `howToGet`. Brancher `screens/collection.js` sur `howToGet`, sans changer les textes affichés (les tests existants de `collection-screen` doivent passer).
- [ ] **Étape 4 : vérifier la réussite** : « 0 échec ».
- [ ] **Étape 5 : vérification à l'œil des coiffes.**
  - Écrire une page jetable `v2/qa/planche-coiffes.html`, sans commit, qui dessine chaque coiffe prêtée sur une tête humaine.
  - L'ouvrir dans le navigateur. Ajouter à `EXCLUDE.hat` les coiffes qui cachent le visage ou flottent mal (regarder d'abord `cristaux` et `casque`).
  - Garder une ligne de commentaire au-dessus de `EXCLUDE` avec la raison.
- [ ] **Étape 6 : commit.** `node --check`, puis commit par chemin : « Avatar : garde-robe et pièces prêtées ».

### Tâche 3 : dessiner l'avatar (`ui/avatar.js`)

**Fichiers :**
- Créer : `v2/ui/avatar.js`.
- Test : `v2/tests/avatar.test.js`.

**Interfaces :**
- Consomme :
  - `store.avatar()`, `store.owns(id)` ;
  - `avatarLook` (tâche 2) ;
  - `figure` (`ui/rig.js`).
- Produit :
  - `avatarFigure(store, { mood = 'calme' } = {}): string`. C'est le SVG de `figure` avec `label: 'Ton avatar'`.
  - `avatarHead(store): string`. C'est le même SVG avec `viewBox="36 14 46 52"` à la place de `0 0 120 220`, et la classe supplémentaire `av-head`.

- [ ] **Étape 1 : écrire les tests qui échouent.**
  - `avatar : figure` : `avatarFigure(store)` contient `aria-label="Ton avatar"` et `class="fig m-calme"`, et `{ mood: 'salut' }` donne `m-salut`.
  - `avatar : tête` : `avatarHead(store)` contient `viewBox="36 14 46 52"` et `av-head`.
  - `avatar : deux profils`. Créer deux profils enfants, faire `setAvatar({ skin: '#5A3A28' })` sur le premier, puis `switchProfile` vers le second : `avatarFigure` ne contient pas `#5A3A28`. Revenir au premier : elle le contient.
  - `avatar : pièce perdue au dessin` :
    - `grant('vigie')`, puis porter `vigie:hat` : le SVG contient la couleur de son bandana ;
    - après `resetProfile()`, le dessin ne plante pas et l'avatar est celui de départ.
- [ ] **Étape 2 : vérifier l'échec.**
- [ ] **Étape 3 : écrire le code.**
- [ ] **Étape 4 : vérifier la réussite.**
- [ ] **Étape 5 : commit.** `node --check`, puis commit : « Avatar : dessin de l'avatar et de sa tête ».

### Tâche 4 : l'atelier (`#atelier`)

**Fichiers :**
- Créer :
  - `v2/screens/atelier.js` ;
  - `v2/atelier.css`, ajouté dans `v2/index.html` après `collection.css`.
- Modifier `v2/main.js` :
  - ajouter `atelier` à `ROUTES` ;
  - `TAB_OF.atelier = 'collection'` ;
  - dans `resolve`, `atelier` sans enfant donne `accueil`, comme `collection`.
- Test : créer `v2/tests/atelier-screen.test.js` et l'ajouter à `FILES` dans `tests.html`. Réutiliser la fonction `mount` de `collection-screen.test.js`, recopiée.

**Interfaces :**
- Consomme :
  - `wardrobe`, `pieceByKey`, `FACE`, `PALETTE`, `colorable`, `STARTER` (tâche 2) ;
  - `howToGet` (tâche 2) ;
  - `avatarFigure` (tâche 3) ;
  - `store.avatar` / `setAvatar` (tâche 1) ;
  - `figure` pour les vignettes (recadrage `CROP` de la maquette, ligne 87).
- **Contrat du DOM** (pour les tests et le CSS) :
  - `render(root, ctx)` renvoie une fonction de nettoyage ;
  - `.atelier` → `header.at-head` avec `a.icon-btn[href="#collection"]` et le titre « Mon avatar » ;
  - `.at-fig` contient l'avatar ;
  - onglets `button[data-tab]`, valeurs `visage|hat|top|legs|shoes|back|hand`, libellés Visage, Coiffe, Haut, Bas, Chaussures, Dos, Objet, avec `aria-selected` ;
  - onglet ouvert au départ : `visage` si `made` est faux, sinon `top`.
- **Plateau d'un emplacement :**
  - « À toi » : `button.tile[data-key]` ;
  - `button.tile[data-none]` « Rien », pour coiffe, dos et objet ;
  - la vignette portée a la classe `.on` ;
  - sous chaque vignette, `span.who` donne « De départ » ou le nom du prêteur ;
  - « Couleur » : `button.sw[data-color]`, avec `data-color=""` pour « D'origine ». La section n'est affichée que si `colorable` est vrai pour la pièce portée ;
  - « À gagner » : `button.tile.lock[data-key]`, dessiné `locked`.
- **Plateau Visage :** `[data-skin]`, `[data-hair]`, `[data-hc]`, `[data-eyes]`, `[data-glasses]`, avec les valeurs `''`, `lunettes` et `soleil`.
- **`#at-how`** (ligne d'aide, `aria-live="polite"`), remplie quand on touche une pièce à gagner :
  - personnage achetable : « Cette pièce est à {nom}. Il est à la boutique : {prix} pièces. » suivi de `a[href="#boutique"]` ;
  - sinon : `howToGet(c).text` (« ??? » pour le nom).
- **Comportements :**
  - Chaque toucher appelle `setAvatar` puis redessine `.at-fig` et le plateau.
  - Changer de pièce garde la couleur choisie si la nouvelle pièce l'accepte, sinon la retire.
  - « D'origine » retire `color`.

- [ ] **Étape 1 : écrire les tests qui échouent.**
  - `atelier : route` :
    - `resolve('atelier', kid)` vaut `'atelier'` pour un enfant et `'accueil'` pour un adulte (suivre la forme des tests existants de `resolve`) ;
    - `ROUTES.atelier` existe.
  - `atelier : première visite`. Un enfant neuf ouvre l'onglet Visage (`[data-tab="visage"][aria-selected="true"]`). Cliquer `[data-hair="pics"]` donne `store.avatar().hair === 'pics'` et `made === true`, et `.at-fig svg` est redessiné.
  - `atelier : porter une pièce prêtée`. Avec `grant('vigie')`, onglet `hat` : la tuile `[data-key="vigie:hat"]` affiche « Mira la vigie ». La cliquer donne `wear.hat.key === 'vigie:hat'` et la tuile prend la classe `.on`. Cliquer `[data-none]` donne `wear.hat === null`.
  - `atelier : à gagner`. Sans `hurlo`, onglet `top` : cliquer la tuile verrouillée de Hurlo écrit dans `#at-how` « Hurlo » et « 60 pièces », avec un lien `#boutique`. L'avatar ne change pas.
  - `atelier : couleur`. Onglet `top`, cliquer `[data-color="#FF3DCB"]` donne `wear.top.color === '#FF3DCB'`. Puis `[data-color=""]` retire `color`.
  - `atelier : animations réduites`. Les animations réduites passent par `@media (prefers-reduced-motion: reduce)` (voir `kid.css`, ligne 98), ce qu'une iframe ne simule pas.
    - Charger `atelier.css` dans une iframe et parcourir `cssRules`.
    - Chaque règle qui anime `.at-fig` doit être neutralisée par une règle placée dans un `CSSMediaRule` dont `conditionText` contient `reduce` et dont le sélecteur couvre `.at-fig` (`animation: none`).
- [ ] **Étape 2 : vérifier l'échec.**
- [ ] **Étape 3 : écrire le code.** Écrire `atelier.js` (moins de 400 lignes : si besoin, sortir les vignettes dans `ui/wardrobe-tiles.js`) et `atelier.css`, dans le style de la maquette. La respiration réutilise la règle des personnages de la scène.
- [ ] **Étape 4 : vérifier la réussite.**
- [ ] **Étape 5 : commit.** `node --check`, puis commit : « Avatar : l'atelier ».

### Tâche 5 : l'avatar dans l'appli

**Fichiers à modifier :**
- `v2/screens/home.js`, `v2/screens/result.js`, `v2/screens/dojo.js`, `v2/ui/boss.js`, `v2/screens/collection.js`, `v2/screens/me.js` ;
- le CSS dans `atelier.css`, ou dans `kid.css` / `collection.css` / `dojo.css` si c'est plus naturel, en restant sous 400 lignes.
- Tests : `v2/tests/home.test.js`, `boss.test.js`, `dojo.test.js`, `collection-screen.test.js`, et un nouveau test « Moi » dans `atelier-screen.test.js`.

**Interfaces :**
- Consomme : `avatarFigure`, `avatarHead` (tâche 3), `store.avatar().made`.
- `bossBar(total, { wins, need, me = '' })` : le nouveau paramètre `me` est placé avant Kaze dans `.boss`, sous la forme `<span class="boss-me">` + me + `</span>`. Sans `me`, la sortie reste identique à aujourd'hui.

- [ ] **Étape 1 : écrire les tests qui échouent.**
  - **`accueil : avatar enfant`** :
    - `a.avatar[href="#atelier"] svg.av-head` ;
    - la scène `.scene` contient dans l'ordre Boule, `[aria-label="Ton avatar"]`, puis le compagnon ou Kaze, avec au plus 3 `svg` enfants directs ;
    - `#avatar-card[href="#atelier"]` est présent tant que `made` est faux, et absent après `setAvatar`.
  - **`accueil : adulte`** : `span.avatar` contient l'initiale ; il n'y a ni `.av-head` ni `#avatar-card`.
  - **`résultat : fête`** : l'enfant a 3 figures dans `.party-cast`, celle du milieu `[aria-label="Ton avatar"].m-salut`. L'adulte n'a pas de `.party`.
  - **`boss : moi`** :
    - `bossBar(10, { me: '<svg class="x"></svg>' })` contient `.boss-me svg.x` avant le Kaze ;
    - `bossBar(10)` est identique à la sortie actuelle.
  - **`dojo : enfant`** : pendant un combat, `.dj-boss .boss-me [aria-label="Ton avatar"]` est présent. Pour un adulte, il n'y a pas de `.boss-me`. Suivre la mise en place des tests de dojo existants.
  - **`dojo : miroir`** : test CSS par iframe, `.boss-me svg` a une transformation `matrix(-1, 0, 0, 1, 0, 0)` et pas d'animation.
  - **`album : carte Toi`** : `a.toi-card[href="#atelier"]` est placé avant la première `.serie` et contient l'avatar et « Change ta tenue ».
  - **`moi : avatar`** :
    - pour l'enfant, `#avatar-open` mène à `#atelier`, et le texte de remise à zéro contient « et l'avatar » ;
    - pour l'adulte, il n'y a pas de `#avatar-open`, et le texte de remise à zéro est inchangé.
- [ ] **Étape 2 : vérifier l'échec.**
- [ ] **Étape 3 : écrire le code.**
  - **Accueil.** La pastille de l'enfant devient `<a class="avatar" href="#atelier" aria-label="Mon avatar">` avec la tête dedans. Le reste de l'accueil :
    - la scène affiche `boule('calme') + avatarFigure(store) + (mate || kaze…)` ;
    - `#avatar-card` reprend le gabarit `dojo-card` : avatar, puis « Ton avatar », « Crée ton avatar », « Choisis ton visage et ta tenue ». Il se place juste avant la carte du dojo.
  - **Résultat.** Dans `party(me)`, l'avatar se place entre Boule et Kaze.
  - **Dojo.** Passer `me: avatarFigure(store)` à `bossBar` quand `ctx.kid()`. À l'écran de fin gagné, `avatarFigure(store, { mood: 'salut' })` s'affiche à côté de Kaze.
  - **Album.** La carte « Toi » s'affiche avant les séries.
  - **Moi.** Pour l'enfant, ajouter la ligne « Mon avatar » (« Ton visage et ta tenue. ») avec le bouton `#avatar-open` « Changer ». Les textes de remise à zéro (ligne et feuille de confirmation) ajoutent « et l'avatar » pour l'enfant.
  - **CSS.**
    - `.avatar svg` tient dans le rond de 42 px ;
    - `.boss-me svg { transform: scaleX(-1) }`, sans animation ;
    - la scène garde sa hauteur de 168 px sans débordement à 412 px de large.
- [ ] **Étape 4 : vérifier la réussite**, y compris tous les anciens tests.
- [ ] **Étape 5 : commit.** `node --check`, puis commit : « Avatar : sur l'accueil, au résultat, au dojo, dans l'album et dans Moi ».

### Tâche 6 : livraison 2.22 et vérification réelle

**Fichiers à modifier :**
- `v2/version.js` : `2.22`.
- `v2/sw.js` : ajouter à `FILES` `./store-avatar.js`, `./rewards/wardrobe.js`, `./ui/avatar.js`, `./screens/atelier.js`, `./atelier.css` (et `./ui/wardrobe-tiles.js` s'il existe).
- `v2/qa/CASIO.md` : ajouter une section 2.22 avec trois points :
  - l'atelier au doigt sur le téléphone et la tablette ;
  - l'avatar au dojo pendant un combat, immobile ;
  - rien qui bouge pendant un essai.
- `CLAUDE.md` : ajouter un paragraphe « Avatar de Léonard (2.22) » à la suite de celui de la collection, avec le format, le schéma 10, les fichiers et les routes.

- [ ] **Étape 1 : tests.** `sw.test` vérifie que les fichiers existent : la liste doit passer. Lancer tests.html : « 0 échec ».
- [ ] **Étape 2 : captures en 412×915**, page rechargée avant chacune, enregistrées dans `v2/qa/out/`, profil enfant qui possède quelques personnages :
  - l'atelier sur les onglets Visage, Haut et Objet ;
  - l'accueil (pastille, scène, carte « Crée ton avatar ») ;
  - le résultat ;
  - l'en-tête du dojo pendant un combat ;
  - l'album (carte « Toi ») ;
  - « Moi ».
  Refaire en tablette (800×1280) pour l'atelier et l'accueil. Regarder chaque capture : pas de débordement, une tête lisible dans la pastille, l'avatar tourné vers Kaze.
- [ ] **Étape 3 : vérifier l'adulte.** Son accueil, son résultat et « Moi » sont inchangés, et `#atelier` renvoie à l'accueil.
- [ ] **Étape 4 : commit par chemin** : « Octave 2.22 : l'avatar de Léonard ». Ne pas pousser : demander l'accord d'Axel pour publier.
