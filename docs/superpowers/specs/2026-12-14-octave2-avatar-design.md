# Octave 2 : l'avatar de Léonard (2.22)

Date : 14 décembre 2026. Livraison 2 sur 3 de la collection de Léonard. La 1 était la collection (2.21), la 3 sera l'espace parent, les vrais cadeaux et le code parent.
Maquette validée par Axel : `v2/qa/maquette-avatar.html`, mise en page A, « la cabine ».

## Pourquoi

Léonard collectionne des personnages depuis la 2.21, mais il n'est représenté nulle part : l'accueil montre l'initiale de son prénom. Avec un avatar, il se dessine lui-même et s'habille avec les pièces des personnages qu'il a gagnés ou achetés. La collection gagne ainsi un deuxième usage : chaque nouveau personnage apporte de nouvelles pièces à porter, ce qui donne envie de jouer pour les obtenir.

## Ce qu'Axel a décidé

- **D'où viennent les pièces** : elles sont « prêtées par ses persos ». Une garde-robe de départ est gratuite, et chaque personnage possédé prête ses pièces.
- **Où l'avatar apparaît** :
  - sur l'accueil (pastille et scène) ;
  - au résultat ;
  - au dojo, face à Kaze, immobile ;
  - dans l'album, avec une carte « Toi » ;
  - dans l'atelier, depuis l'album et depuis « Moi ».
  - Il n'apparaît jamais pendant un essai.
- **La tête** est toujours un visage humain. Il n'y a pas de tête de loup, de robot, de golem ni de chat, et pas de masque.
- **L'atelier** suit la mise en page A, « la cabine » : l'avatar en grand en haut, puis des onglets et un plateau de pièces.
- **Construction** : la façon 1, « la recette ». La garde-robe est calculée à partir des personnages. La sauvegarde garde des choix (quelle pièce, prêtée par qui, quelle couleur), et l'avatar est redessiné à chaque affichage.

## Buts, non-buts, anti-buts

- **Buts.**
  - Léonard crée un avatar qui lui ressemble et l'habille avec ce qu'il possède.
  - Il voit d'un coup ce qu'il a et ce qui reste à gagner.
  - L'avatar l'accompagne dans les écrans de fête.
- **Non-buts.**
  - Pas d'avatar pour l'adulte : son écran ne change pas.
  - Rien ne s'achète dans l'atelier : pas de pièces à dépenser, pas de nouveau prix.
  - Pas de pièces de vêtement nouvelles : on réutilise celles de `ui/parts*.js`.
  - Pas d'animations nouvelles.
- **Anti-buts.**
  - Ce serait un échec si l'avatar bougeait ou apparaissait pendant un essai (règle TDAH).
  - Ce serait un échec si une pièce perdue restait portée.
  - Ce serait un échec si une progression était perdue à la migration.
  - Ce serait un échec si le look faisait « bébé ». Les couleurs et le cadre restent ceux du thème nuit.

## Approches considérées

1. **La recette (choisie).** La garde-robe est calculée à partir des tenues des personnages, avec une courte liste d'exclusions. La sauvegarde garde, pour chaque emplacement, le prêteur et la couleur. Le look est reconstruit à l'affichage, et une pièce dont le prêteur n'est plus possédé retombe sur la pièce de départ. Chaque futur personnage prête ses pièces sans rien écrire.
2. **Une liste écrite à la main.** Chaque personnage a la liste des pièces qu'il prête, avec un nom par pièce. Tout est maîtrisé, mais il faut 36 entrées à maintenir, plus une par futur personnage.
3. **Le dessin enregistré tel quel.** Le plus simple, mais rien ne vérifie la possession, et un changement de pièce dans l'appli ne suit pas.

## La garde-robe (`v2/rewards/wardrobe.js`, nouveau)

- **Visage (gratuit, toujours tout ouvert).**
  - Peau : 6 tons.
  - Coiffure : 8 styles (court, ras, houppe, boucles, pics, long, queue, aucun).
  - Couleur des cheveux : 8 couleurs.
  - Yeux : 4 couleurs.
  - Lunettes : aucune, lunettes, lunettes noires.
  - Les valeurs sont celles de la maquette.
  - *Mon choix* : pas de barbe, de moustache ni de cache-œil, car c'est l'avatar d'un enfant de 7 ans.
- **Pièces de départ (gratuites).**
  - Haut : tee, tee à manches longues, sweat.
  - Bas : pantalon, short.
  - Chaussures : baskets.
  - Coiffe, Dos et Objet : « Rien ».
- **Pièces prêtées.**
  - Pour chaque personnage qui a un `look` (pas Boule ni Kaze, dessinés à la main), chaque emplacement coiffe, haut, bas, chaussures, dos et objet de son look donne une pièce prêtée, avec les options de couleur d'origine du personnage.
  - Deux pièces identiques (même nom, mêmes options) ne comptent qu'une fois (*mon choix*, pour que la clé ne change jamais) :
    - la clé est celle du premier prêteur dans l'ordre de `CHARACTERS`, possédé ou non ;
    - la pièce est « à toi » dès qu'un de ses prêteurs est possédé, et l'étiquette montre alors le nom du premier prêteur possédé ;
    - sinon, elle est « à gagner » au nom du premier prêteur.
  - Comme la clé désigne un personnage et un emplacement, la pièce suit le personnage si son dessin change plus tard. Si ce personnage n'a plus rien à cet emplacement, l'avatar retombe sur la pièce de départ. Un test vérifie ce cas.
  - Les objets (épée, sabre, lance, bouclier, torche…) et les dos (capes, tapis) sont gardés (*mon choix*) : ils sont déjà dans l'album validé en 2.21, et ce sont des créations originales. Seule la queue du loup est exclue.
- **Exclusions** (liste `EXCLUDE` dans wardrobe.js) : les pièces qui cachent le visage ou ne vont pas sur une tête humaine.
  - Coiffes `tour` et `cheval`.
  - Dos `queue`.
  - Chaussures `pattes`.
  - Le constructeur vérifie à l'œil les 21 coiffes sur une tête humaine, et ajoute à la liste celles qui cachent le visage ou flottent mal (à vérifier en priorité : `cristaux`, `casque`).
- **Couleur.**
  - Une palette de 9 couleurs, plus « D'origine », change l'option `color` de la pièce portée. C'est gratuit.
  - La palette n'est proposée que pour les pièces dont le dessin change avec `color` : le constructeur établit la liste en dessinant chaque pièce avec deux couleurs et en comparant le SVG.
- **Fonctions.**
  - `wardrobe(owns)` renvoie, par emplacement : `{ mine: [pièces], toWin: [pièces] }`. Une pièce vaut `{ key, slot, part, opts, from }`, où `from` est `'depart'` ou l'id d'un personnage, et `key` est stable : `from + ':' + slot` pour une pièce prêtée, `'depart:' + nom` pour une pièce de départ.
  - `avatarLook(recipe, owns)` renvoie le `look` pour `figure()`. Les pièces non possédées, inconnues ou exclues retombent sur la pièce de départ : tee, pantalon, baskets, et rien pour coiffe, dos et objet.
  - `colorable(slot, part)` dit si la pièce accepte la couleur.

## La sauvegarde (schéma 10)

- **Format.**
  - `profile.avatar = { skin, hair, hairColor, eyes, glasses, wear: { hat, top, legs, shoes, back, hand }, made }`.
    - `glasses` vaut `null`, `'lunettes'` ou `'soleil'`.
  - `wear[slot]` vaut `null` (rien) ou `{ key, color? }`. Le `key` est celui de la garde-robe, et `color` est une couleur `#RRGGBB` qui remplace celle d'origine.
  - `made` vaut `false` tant que Léonard n'a rien changé dans l'atelier.
- **`v2/store-avatar.js` (nouveau, comme `store-collect.js`)** : `freshAvatar()`, `avatarOf(p)` (répare un avatar abîmé sans sauvegarder), et `avatarApi(store)`.
  - `avatar()` renvoie une copie.
  - `setAvatar(patch)` valide la forme et passe `made` à vrai.
  - Le magasin ne connaît pas les personnages : il garde des clés, et c'est `avatarLook` qui vérifie la possession à l'affichage.
- **`to10`** ajoute `freshAvatar()` à chaque profil, adulte compris (un seul format), quand `avatar` manque ou n'est pas un objet. Rien d'autre ne bouge.
- **« Remettre à zéro »** : `blank(p)` reçoit aussi `freshAvatar()`, et le texte de « Moi » dit « … la collection et l'avatar ».
- **Avatar de départ** (*mon choix*) :
  - peau `#E8B894`, coiffure « court » châtain, yeux bruns, sans lunettes ;
  - tee ultraviolet, pantalon nuit, baskets ivoire ;
  - `made: false`.
- **Tests** :
  - migration 9 → 10, idempotente, sans toucher aux progressions ;
  - avatar abîmé réparé ;
  - pièce d'un personnage plus possédé qui retombe sur la pièce de départ ;
  - `setAvatar` qui refuse une couleur ou une clé mal formée.

## L'atelier (route `#atelier`, `v2/screens/atelier.js`, `v2/atelier.css`)

- **Accès.** Enfant seulement ; un adulte est renvoyé à l'accueil (comme `#collection`). On y arrive depuis l'album, « Moi », la pastille de l'accueil et la carte « Crée ton avatar ». L'onglet actif est Collection (`TAB_OF`).
- **Mise en page** (maquette A, 412×915, à vérifier aussi en tablette) :
  - en-tête « Mon avatar » avec un bouton retour vers `#collection` ;
  - l'avatar en grand sur un halo de la couleur de l'appli ;
  - les onglets Visage, Coiffe, Haut, Bas, Chaussures, Dos et Objet, qui passent à la ligne ;
  - le plateau.
- **Plateau d'un emplacement.**
  - « À toi » : les pièces de départ (« De départ »), puis les pièces prêtées avec le nom du prêteur.
  - « Couleur » : la palette, si la pièce portée l'accepte.
  - « À gagner » : les pièces des personnages non possédés, en silhouette verrouillée.
  - Toucher une pièce « à gagner » affiche sous le plateau comment l'obtenir, avec les mêmes phrases que l'album (`HOW`, sorti de `screens/collection.js` vers `rewards/earn.js` pour être partagé). Un personnage qui s'achète montre son prix et un lien vers la boutique. Un personnage à gagner reste « ??? », et les pièces d'échecs disent « bientôt ».
- **Enregistrement.** Chaque toucher enregistre tout de suite (`setAvatar`) et redessine l'avatar. Il n'y a pas de bouton « Enregistrer » (*mon choix* : un enfant de 7 ans quitte l'écran sans valider).
- **Animation.** L'avatar respire dans l'atelier, comme les personnages sur la scène. « Animations réduites » arrête tout.

## Où l'avatar apparaît (enfant seulement)

- **`v2/ui/avatar.js` (nouveau).**
  - `avatarFigure(store, { mood })` renvoie le SVG de la figure entière.
  - `avatarHead(store)` renvoie la tête recadrée (viewBox `36 14 46 52`), pour la pastille.
- **Accueil (`screens/home.js`).**
  - La pastille `.avatar` montre `avatarHead` dans un lien vers `#atelier`. L'adulte garde l'initiale.
  - Sur la scène : Boule, l'avatar, puis le compagnon ou Kaze, comme aujourd'hui. Il y a toujours 3 figures au plus.
  - Tant que `made` est faux, une petite carte « Crée ton avatar » (même gabarit que la carte du dojo) mène à `#atelier`. Elle disparaît dès le premier changement. Le bouton principal reste la leçon.
- **Résultat (`screens/result.js`).** La fête montre Boule contente, l'avatar qui salue et Kaze qui salue.
- **Dojo (`screens/dojo.js`, `ui/boss.js`).**
  - Pendant le combat, l'en-tête du boss montre l'avatar immobile à gauche, sans respiration ni animation. Il est retourné en miroir par CSS (`scaleX(-1)`) pour faire face à Kaze, car `figure()` n'a pas d'option pour tourner.
  - À l'écran de fin, l'avatar salue en cas de victoire.
  - L'écran de réglages du dojo ne change pas.
- **Album (`screens/collection.js`).** Une carte « Toi », avant les séries, montre l'avatar et « Change ta tenue », et mène à `#atelier`.
- **Moi (`screens/me.js`).** Une ligne « Mon avatar » (enfant seulement), avec le bouton « Changer », mène à `#atelier`.

## Contraintes

- JavaScript natif en modules, sans compilation, 400 lignes au plus par fichier.
- Les nouveaux fichiers vont dans `FILES` de `v2/sw.js` et dans `v2/index.html` pour le CSS.
- La version passe à 2.22 dans `v2/version.js`.
- Tests écrits d'abord : `v2/tests/avatar.test.js`, ajouté à la liste de `v2/tests.html`. Les styles se vérifient en chargeant les vraies feuilles dans une iframe (leçon de la 2.19.1).
- Vérification réelle en 412×915 et en tablette, avec des captures de l'atelier, de l'accueil, du résultat, de l'en-tête du dojo et de l'album.
- Droit d'auteur : aucune ressemblance avec des personnages existants (Roblox, Minecraft…). On ne fait qu'assembler des pièces déjà originales.
- `qa/CASIO.md` : ajouter quelques points à cocher sur le téléphone et la tablette (atelier au doigt, avatar au dojo pendant un combat, rien qui bouge pendant l'essai).

## Laissé au constructeur

- L'ordre des pièces dans le plateau, au-delà de « départ d'abord, puis prêteurs dans l'ordre de `CHARACTERS` ».
- La liste exacte des coiffes exclues et celle des pièces qui acceptent la couleur, d'après les vérifications décrites plus haut.
- Le découpage du code entre `wardrobe.js`, `ui/avatar.js` et `screens/atelier.js`, du moment que chaque fichier reste sous 400 lignes.
- Les détails du CSS, dans le style de la maquette et du thème.
