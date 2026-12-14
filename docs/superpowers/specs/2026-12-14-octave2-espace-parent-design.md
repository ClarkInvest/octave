# Octave 2 : l'espace parent, les vrais cadeaux et le code parent (livraison 3)

Date : 14 décembre 2026. Version visée : **2.22** (l'avatar, livraison 2, est mis en pause par Axel).

## Pourquoi

Léonard (7 ans, profil enfant, probablement TDAH) gagne des pièces et les dépense depuis la 2.21 en personnages et en couleurs. C'est un collectionneur, et il aime recevoir de vrais cadeaux. Axel veut que ses pièces puissent aussi servir à quelque chose de vrai (choisir le dessert, une sortie…) tout en gardant la main sur ce qu'il obtient. Le code parent protège aussi le profil adulte, ce qui manquait depuis 2.0.0-a3.1.

## Objectifs

- Axel prépare une liste de **vrais cadeaux** avec un prix en pièces.
- Léonard les voit dans sa boutique, rayon **« Cadeaux »**, et en **demande** un. Ses pièces sont mises de côté tout de suite.
- Axel **valide plus tard, sur l'appareil de Léonard** (choix C d'Axel) : « C'est donné » ou « Refuser » (les pièces sont rendues).
- Un **code parent** à 4 chiffres protège l'espace parent, le passage au profil adulte, la remise à zéro d'un profil enfant et l'ajout d'un profil.

## Hors sujet

- Tout ce qui circule entre appareils : pas de synchronisation, pas de validation à distance (approches A et B écartées par Axel, voir plus bas). La synchronisation reste un chantier à part, plus tard.
- Un tableau de bord (minutes jouées, progrès) : Axel ne veut rien d'autre que les cadeaux et le code (« Rien d'autre »).
- Des cadeaux réservés à un enfant précis : la liste vaut pour tous les profils enfants de l'appareil.
- L'avatar (livraison 2, en pause) et les mini-jeux (chantier suivant). Le rayon « Mini-jeux » reste « bientôt ».
- Le mode adulte ne gagne pas de pièces et n'a pas de boutique : rien ne change pour lui, sauf l'onglet Famille.

## Ce qui serait un échec

- Léonard qui entre dans l'espace parent ou dans le profil d'Axel sans le code (par exemple en créant un profil adulte, ou parce qu'aucun code n'existe encore et qu'il en crée un lui-même).
- Des pièces perdues : une demande refusée ou annulée rend exactement ce qu'elle avait pris.
- Une progression perdue : la sauvegarde passe au schéma 10 par une migration.
- Le code parent qui apparaît en clair quelque part (signalement, écran, partage).
- Quelque chose qui apparaît pendant un essai (TDAH) : rien de cette livraison ne s'affiche dans l'écran de jeu.

## Contraintes

- Modules JavaScript natifs, sans compilation ; 400 lignes au plus par fichier ; tout nouveau fichier dans `FILES` de `v2/sw.js` (et dans `index.html` pour un CSS).
- Version dans `v2/version.js` seulement (2.22).
- Tests écrits d'abord dans `v2/tests.html`, puis vérification dans le navigateur en 412×915 et en tablette, avec captures ; points à cocher ajoutés à `v2/qa/CASIO.md`.
- Tutoiement, en français. La voix lit les textes de l'enfant comme ailleurs.

## Approches

Pour valider « plus tard, ailleurs », trois façons ont été proposées à Axel :

| | Approche | Pour | Contre |
|---|---|---|---|
| A | Message + code de validation à 4 chiffres, appareils reliés une fois par QR | Validation à distance, sans serveur | Aller-retour message / code |
| B | Vraie synchronisation par Internet (service en ligne, compte famille) | Automatique, pastille « 1 » | Gros chantier, compte, données chez un tiers |
| **C (choisie par Axel)** | **Validation plus tard, sur l'appareil de l'enfant, avec le code parent ; un message prévient seulement** | La plus simple | Il faut reprendre l'appareil de l'enfant |

Pour la construction, une seule façon raisonnable (validée par Axel) : comme la collection en 2.21, un module de sauvegarde à part, branché par `store.js`, un écran pour l'espace parent et un rayon dans la boutique existante. Écartées : recopier `parent.js` de l'ancienne appli (architecture IIFE / `A.*` incompatible ; on n'en garde que les idées) et ranger les cadeaux parmi les objets de la collection (un vrai cadeau a des états et un remboursement).

## Le design

### 1. Sauvegarde, schéma 10

- **Au niveau de l'appareil** : `data.parent = { pin: null | { salt, hash }, gifts: Gift[] }`.
  - `Gift = { id, title, price, icon, active, at }` ; `title` 60 caractères au plus, `price` entier de 1 à 9999, `icon` parmi les icônes connues, `active` faux = « en pause » (invisible pour l'enfant).
- **Par profil** : `profile.claims = Claim[]`.
  - `Claim = { id, gift, title, price, icon, status: 'pending' | 'done' | 'refused' | 'cancelled', at, doneAt? }`. Le titre, le prix et l'icône sont recopiés au moment de la demande : modifier ou supprimer le cadeau ne change pas une demande déjà faite.
  - On garde les 30 dernières demandes terminées ; les demandes en attente ne sont jamais coupées.
- **`to10`** ajoute `data.parent` vide (sans code, sans cadeaux) et `claims: []` à chaque profil, adulte compris (un seul format). Rien d'autre ne bouge.
- **`blank()`** (remise à zéro et nouveau profil) donne `claims: []`. Une remise à zéro d'un profil enfant efface tout, pièces comprises, comme aujourd'hui : ses demandes en attente partent avec, sans remboursement (l'écran de confirmation le dit).
- **Le code** est gardé haché (SHA-256 du sel et du code, par `crypto.subtle`), jamais en clair. `buildReport` (signalements) n'emporte ni `data.parent` ni les demandes (il n'emporte déjà que leçons, morceaux et pièces : un test le vérifie).
- Le code de la sauvegarde va dans un fichier à part, `v2/store-parent.js` (`parentApi(store)`), comme `store-collect.js`.

### 2. Le code parent

- **Quatre chiffres**, sur un pavé numérique à l'écran (grosses touches, pas le clavier du téléphone).
- **Création** : seulement depuis un **profil adulte**, à la première ouverture de l'onglet Famille. On le tape deux fois. Tant qu'aucun code n'existe, rien n'est protégé (comme aujourd'hui), et depuis un profil enfant l'espace parent dit seulement : « Demande à un parent de créer le code depuis son profil. »
- **Demandé**, dès qu'un code existe, pour :
  - ouvrir l'espace parent, **même depuis un profil adulte** (sinon Léonard pourrait créer un profil adulte pour entrer) ;
  - passer d'un profil enfant à un profil adulte (« Passer à … » dans « Moi ») ;
  - ajouter un profil depuis un profil enfant ;
  - « Remettre à zéro » un profil enfant.
- Une fois le bon code tapé, il n'est plus redemandé pendant **5 minutes** (en mémoire seulement ; recharger l'appli oublie).
- Trois erreurs de suite : le pavé se bloque 30 secondes.
- **Code oublié** (choix A d'Axel) : lien « Code oublié ? », qui pose un calcul d'adulte, une multiplication de deux nombres de deux chiffres tirés au hasard (de 12 à 99, par exemple 37 × 24), différente à chaque fois. Une bonne réponse efface le code (les cadeaux et les demandes restent), puis on en crée un nouveau. Une mauvaise réponse tire un nouveau calcul et compte comme une erreur de code (blocage de 30 secondes après trois).
- Depuis l'espace parent : « Changer le code » (ancien code, puis le nouveau deux fois).

### 3. L'espace parent (route `#parent`, `v2/screens/parent.js`)

- **Où** : l'onglet **Famille** d'un profil adulte ouvre l'espace parent (le « bientôt » disparaît ; la phrase sur les défis entre vous reste pour plus tard). Dans un profil enfant, « Moi » a un lien discret « Espace parent », en bas.
- **Demandes en attente**, en tête : « Léonard demande : Choisir le dessert · 60 pièces · mardi 15 décembre », avec **« C'est donné »** et **« Refuser »**. Refuser rend les pièces au profil de l'enfant, même si ce n'est pas le profil en cours.
- **Cadeaux à gagner** : la liste, avec pour chacun Modifier (titre, prix, icône), Mettre en pause / Réactiver, Supprimer (confirmation).
- **Ajouter un cadeau** : titre, prix, icône (cadeau, écran, friandise, sortie, étoile, livre, comme l'ancienne appli).
- **Idées de départ** proposées quand la liste est vide (un toucher les ajoute, on peut ensuite les modifier) : une histoire de plus le soir, choisir le dessert, choisir le film du week-end, 30 min d'écran en plus, une sortie au parc, un petit jouet. Prix de départ à caler sur les gains réels (environ 10 à 20 pièces par séance, personnage commun à 25) : de l'ordre de 40 pour une histoire jusqu'à 400 pour un jouet. Les chiffres exacts sont laissés au constructeur, d'après le calcul des gains.
- **Historique** : les dernières demandes terminées (donnée, refusée, annulée), par enfant.
- **Réglages** : « Changer le code ».
- Sans profil enfant sur l'appareil, l'espace parent le dit en haut : les demandes se font sur l'appareil de l'enfant.

### 4. Côté Léonard : le rayon « Cadeaux » de la boutique

- Rayon ajouté à `#boutique`, après Personnages et Couleurs (Mini-jeux reste « bientôt », en dernier). Il ne montre que les cadeaux actifs.
- Une carte par cadeau : icône, titre, prix, puis « Demander » ou « Encore N pièces » (même règle que les personnages, pas de bouton grisé).
- **Demander** : confirmation (« Demander Choisir le dessert pour 60 pièces ? Papa ou maman le validera. »), puis les pièces sont retirées et la carte affiche « En attente ». Une seule demande en attente par cadeau.
- **Prévenir papa** : juste après la demande, un bouton propose d'envoyer un message tout prêt (« Léonard a demandé un cadeau dans Octave : Choisir le dessert (60 pièces). ») par le partage d'Android (Web Share, texte seul), comme les signalements. Facultatif ; s'il n'y a pas de partage, le bouton ne s'affiche pas.
- **Annuler ma demande** sur une carte en attente : les pièces reviennent.
- Une demande donnée apparaît une fois à l'accueil enfant (« Ton cadeau Choisir le dessert est validé ! »), puis dans un petit historique en bas du rayon (« reçu », « refusé, pièces rendues »).
- Liste vide : « Pas encore de cadeaux. Demande à papa ou maman d'en préparer. »

### 5. Fichiers

- Nouveaux : `v2/store-parent.js`, `v2/screens/parent.js`, `v2/ui/pin.js` (pavé et feuille du code), `v2/parent.css` si besoin, tests `v2/tests/parent.test.js` et `v2/tests/parent-screen.test.js`.
- Modifiés : `store.js` (schéma 10, `to10`, `blank`, branchement), `main.js` (route `parent`, Famille de l'adulte), `screens/shop.js` (rayon), `screens/me.js` (code pour passer à un adulte, ajouter un profil, remettre à zéro un enfant ; lien Espace parent), `screens/home.js` (annonce du cadeau validé), `screens/soon.js` si Famille n'en a plus besoin, `sw.js`, `version.js`, `qa/CASIO.md`.

## Ce qui est laissé au constructeur

- Les prix exacts des idées de départ, d'après les gains réels.
- La mise en page du pavé et des cartes, dans le style de la boutique 2.21.
- Le découpage exact des fichiers, tant qu'aucun ne dépasse 400 lignes.

## Précisions après relecture

- **Les pièces sont vraiment débitées** à la demande : `profile.coins` baisse du prix, et la demande garde `price`. Refuser ou annuler ajoute exactement `price` au profil de la demande ; si ce profil n'existe plus, rien ne se passe.
- **La protection est au routeur** (`main.js`), pas seulement aux boutons : dès qu'un code existe, les routes `#parent` et `#famille`, et `#nouveau` ouverte depuis un profil enfant, passent d'abord par le pavé. Le passage d'un profil enfant à un profil adulte (`switchProfile`, appelé par « Moi ») passe aussi par le pavé.
- **Avant que le code existe** : le risque est accepté (rien n'est protégé aujourd'hui), mais il est réduit. Un profil adulte voit à l'accueil une carte « Protège ton profil : crée le code parent » tant qu'un profil enfant existe sur l'appareil et qu'aucun code n'existe.
- **Appareil sans profil adulte** : l'écran le dit (« Ajoute un profil adulte depuis Moi, puis crée le code dans Famille »). L'ajout d'un profil reste libre tant qu'aucun code n'existe.
- **Validation** : l'espace parent déverrouillé suffit (pas de code de plus pour « C'est donné »).
- **Remise à zéro d'un enfant** : l'écran de confirmation dit combien de demandes en attente seront effacées.
- **Historique** : 30 demandes terminées au plus par profil ; l'espace parent les montre toutes ensemble, de la plus récente à la plus ancienne, avec le prénom.
- **Erreurs de code** : le compteur et le blocage de 30 secondes sont gardés dans `sessionStorage` (recharger la page ne les efface pas) ; le déverrouillage de 5 minutes reste en mémoire.
- **Hachage** : `crypto.subtle` (https et localhost) ; les tests passent par le serveur local.

## Décisions prises par Claude (à vérifier par Axel)

- Le code est demandé même depuis un profil adulte pour ouvrir l'espace parent.
- Il n'est pas redemandé pendant 5 minutes ; 30 secondes de blocage après trois erreurs.
- Léonard peut annuler sa propre demande en attente.
- Une seule demande en attente par cadeau.
- La remise à zéro d'un profil enfant efface aussi ses demandes en attente, sans rendre les pièces (elles sont effacées avec le reste).
