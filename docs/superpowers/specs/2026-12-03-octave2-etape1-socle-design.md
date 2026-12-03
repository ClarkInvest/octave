# Octave 2 · Étape 1 : le socle et la première leçon

Date : 3 décembre 2026. Références : `docs/evaluation.md` et `docs/refonte.md` (§ 2 principes, § 3 structure, § 4 première semaine).

## Pourquoi
Axel trouve que les cours d'Octave ne sont pas assez simples à suivre. L'évaluation montre la cause : sept systèmes qui disent chacun quoi faire.

Décision d'Axel du 3 décembre 2026 : **reconstruire l'appli à neuf**. Les anciennes sauvegardes peuvent être perdues, il n'y a donc pas de migration.

L'étape 1 pose le socle de la nouvelle appli. Elle livre aussi **une vraie leçon jouable de bout en bout sur le Casio**, pour juger tout de suite si la nouvelle forme de leçon est plus simple.

## Objectifs de l'étape 1
1. **Premier lancement court.** On choisit un prénom et « adulte » ou « enfant », puis on arrive directement sur l'accueil.
2. **Accueil « Cours » avec un seul gros bouton** : « Leçon 1 · Do, Ré, Mi ».
3. **Leçon 1 jouable en trois temps** (Découvrir, Essayer, Jouer), avec :
   - la voix ;
   - les touches du Casio qui s'allument ;
   - le clavier à l'écran en repli.
4. **Écran de résultat** avec 1 à 3 étoiles, enregistrées dans le profil.
5. **Entrée automatique.**
   - Si le câble MIDI est branché, il est utilisé, avec les lumières.
   - Sinon, c'est le clavier à l'écran.
   - Le micro s'active à la main dans « Moi ».
6. **Sauvegarde neuve et robuste**, avec un numéro de version.
7. **Appli installable et utilisable sans réseau** (PWA), publiée à côté de l'ancienne.

## Hors de l'étape 1
Ces éléments arrivent aux étapes suivantes de `refonte.md` § 7 :
- l'écran des notes qui tombent et la partition (étape 2) ;
- le catalogue de morceaux et les étapes du morceau (étape 3) ;
- le look enfant complet, la mascotte et l'onglet Famille (étape 4) ;
- les leçons 2 et suivantes (étapes 2 et 5) ;
- la boutique, les trophées, le duel, l'Avent et l'export de la sauvegarde.

**À ne pas faire :**
- recréer un écran de réglages avant de jouer ;
- ajouter un deuxième chemin vers « quoi faire » ;
- reprendre du code d'écran de l'ancienne appli.

## Contraintes
- Chrome sur Android : Pixel 9a en portrait, Galaxy Tab A9+ en portrait et en paysage.
- Casio LK-110 par câble CME. Lumières sur le canal 4, main gauche sur le canal 3, comme aujourd'hui.
- Gratuit et privé : pas de compte, pas de serveur.
- Aucune mélodie protégée. La mélodie de la leçon 1 est une création Octave.
- La même voix qu'aujourd'hui : synthèse vocale de Chrome en français (fr-FR), un peu plus lente pour l'enfant (0,92).
- Tout en français.

## Approches envisagées
- **A. Restructurer l'ancien code.** Écartée : plus de travail pour garder ce qu'on veut supprimer.
- **B. Framework avec compilation** (Svelte ou React + Vite). Écartée : il faudrait installer et entretenir les outils de compilation et automatiser la publication. Pour une appli familiale, ce n'est pas utile.
- **C. Appli neuve en JavaScript moderne, sans compilation, en réutilisant le moteur.** C'est l'option **retenue par Axel**.

## Ce qui est décidé

### Emplacement pendant la reconstruction
- La nouvelle appli vit dans un dossier `v2/` du même dépôt, donc à l'adresse https://clarkinvest.github.io/octave/v2/.
- L'ancienne appli reste à la racine et marche comme avant : Léonard n'est pas privé de piano.
- La nouvelle appli a sa propre clé de sauvegarde, son propre service worker (portée limitée à `v2/`) et son propre manifeste, donc son icône sur l'écran d'accueil. Les deux applis ne se gênent pas.
- Le jour où Axel la juge meilleure, la v2 passe à la racine (étape finale, hors de ce document).

### Ce qui est réutilisé tel quel
Les fichiers sont copiés dans `v2/` sans modification et chargés comme aujourd'hui (script classique qui s'accroche à `window`) :
- `engine.js` : MIDI, lumières, micro, clavier à l'écran, son.
- `music.js` : lecture des notes et catalogue, qui servira à l'étape 3.

Les sons de piano sont partagés : `v2/` les lit dans `../sounds/`, sans les copier.

**Point à régler par le constructeur :** `engine.js` charge `sounds/…` en chemin relatif. Il faut ajouter un lien `v2/sounds` ou un réglage du chemin, en touchant le moins possible au fichier copié. Si une modification est inévitable, elle doit tenir en une ligne et être signalée en commentaire.

### Organisation du code neuf
- Modules JavaScript natifs (`import`/`export`), un fichier par rôle, sans compilation. Les types sont notés en commentaires JSDoc.
- Fichiers prévus :
  - `v2/index.html`
  - `v2/version.js` : la seule source du numéro de version, lue par l'appli et par le service worker.
  - `v2/main.js` : démarrage et routeur par hash.
  - `v2/store.js` : la sauvegarde.
  - `v2/input.js` : le choix automatique de l'entrée, au-dessus d'`engine.js`.
  - `v2/voice.js`
  - `v2/ui/keyboard.js` : le clavier à l'écran, avec les doigts et l'allumage.
  - `v2/screens/` : `welcome.js` (premier lancement), `home.js`, `lesson.js`, `result.js`, `me.js`.
  - `v2/lessons/lesson1.js` : le contenu de la leçon.
  - `v2/lessons/score.js` : le calcul des étoiles.
  - `v2/styles.css`, `v2/sw.js`, `v2/manifest.webmanifest`.
- **Aucun fichier de plus de 400 lignes, aucune fonction de plus de 60 lignes.**
- Le contenu des leçons est **des données** : les textes, les notes et les étapes sont décrits dans `lessons/`. Le moteur de leçon les lit. Ajouter une leçon ne doit pas demander de toucher à `lesson.js`.

### Sauvegarde (`store.js`)
- Clé localStorage : `octave2`. Forme :
  ```js
  { schema: 1, current: 'p1',
    profiles: { p1: { id, name, kind: 'adulte'|'enfant', createdAt,
                      lessons: { L1: { stars: 0-3, best: 0-1, at } },
                      voice: true } },
    input: { source: 'auto'|'midi'|'ecran'|'micro', channel: 4, leftChannel: 3, lights: true, volume: 0.6 } }
  ```
- `schema` monte à chaque changement de forme. Une fonction `migrate(data)` passe d'un numéro au suivant. Elle est vide pour l'instant, mais testée.
- **Si la sauvegarde est illisible**, on ne repart pas en silence :
  1. on garde le texte brut sous `octave2.corrupt` ;
  2. on repart sur une sauvegarde neuve ;
  3. on affiche un message clair (« Ta sauvegarde était abîmée, une copie a été gardée »).
- Une seule fonction d'écriture, `save()`. « Remettre à zéro » efface tout le profil d'un coup : il n'y a plus de liste de champs à oublier.

### Entrée (`input.js`)
- Elle reprend la logique qui marche aujourd'hui (ancien `app.js`, lignes 684 à 727) :
  - on demande l'accès MIDI dès que Chrome l'a déjà accordé, sinon au premier appui sur l'écran ;
  - on bascule sur le câble dès qu'un clavier est branché ou joue une note ;
  - on revient au clavier à l'écran quand il est débranché ;
  - le micro est ignoré tant que le câble est branché.
- Elle règle aussi `Engine.midi.channel = 4` et `Engine.midi.lchannel = 3`.
- Un seul état est montré à l'utilisateur, en bas de l'accueil : « Câble MIDI ● connecté », ou « Clavier à l'écran ».
- Corrections par rapport à l'ancien code :
  - `outId` n'est réglé qu'une fois, avec la sortie retenue ;
  - si Chrome refuse l'accès MIDI, l'appli dit comment le réautoriser au lieu de se taire.

### Voix (`voice.js`)
- `say(text)` coupe la phrase en cours et lit la nouvelle, avec la voix fr-FR choisie comme aujourd'hui (ancien `app.js`, lignes 276 à 289).
- La voix lit automatiquement chaque consigne de la leçon. Un bouton haut-parleur, toujours au même endroit, la coupe ou la remet. Le réglage est gardé dans le profil.

### La leçon 1 : « Do, Ré, Mi »
Elle dure environ 3 minutes. Le texte est au tutoiement, pour l'adulte comme pour l'enfant (choix proposé : l'évaluation reprochait le mélange de « tu » et « vous »).

1. **Découvrir** (au plus 30 secondes)
   - La voix dit : « Les touches noires vont par deux et par trois. Le Do est la touche blanche juste à gauche des deux noires. »
   - Le Do du milieu (MIDI 60) s'allume sur le Casio et à l'écran.
   - La consigne : « Appuie sur le Do allumé. » On passe à la suite dès qu'il est joué.
2. **Essayer** (1 à 2 minutes), trois petits exercices qui s'enchaînent seuls :
   1. « Trouve un autre Do » : tous les Do s'allument, il faut en jouer 3 différents.
   2. « Pouce sur Do, puis Ré, puis Mi » : les doigts 1, 2 et 3 sont affichés sur les touches, et chaque note s'allume quand c'est son tour.
   3. « Do Ré Mi, puis Mi Ré Do », deux fois.
   - L'appli attend la bonne note. Une erreur fait un petit son et la bonne touche clignote. Il n'y a pas d'échec possible.
3. **Jouer** (1 à 2 minutes)
   - La mélodie « Trois notes », une création Octave sur Do, Ré et Mi, d'environ 16 notes avec quelques blanches.
   - Elle est jouée en mode « attente » : la note suivante s'allume, et l'appli attend qu'elle soit jouée.
   - En haut, une rangée de pastilles montre l'avancée. À l'étape 1, il n'y a pas encore de notes qui tombent.
   - Avant de jouer, l'appli fait **écouter** la mélodie une fois, en allumant les touches. Un bouton « Passer » permet d'écourter.
4. **Résultat** : les étoiles, puis le bouton « Continuer », qui ramène à l'accueil. Comme il n'existe pas encore de leçon 2, l'accueil propose de rejouer la leçon 1 et annonce « Leçon 2 bientôt ».

### Étoiles (`score.js`), la même règle pour toute l'appli
- **Mesure :** la part de notes justes du premier coup (`best`, entre 0 et 1), calculée sur la partie **Jouer**.
- **Barème :**
  - 1 étoile : la leçon est finie ;
  - 2 étoiles : au moins 80 % de notes justes du premier coup ;
  - 3 étoiles : au moins 95 %.
- La leçon suivante s'ouvrira dès 2 étoiles. Ces seuils seront repris tels quels par l'écran de jeu à l'étape 2.
- **Après deux essais sous 2 étoiles**, le résultat propose une seule chose : « On réessaie plus doucement ? ». La mélodie est alors rejouée avec la note suivante annoncée par la voix.

### Écrans et navigation
- **Barre du bas**, avec 4 onglets : Cours, Morceaux, Famille, Moi.
  - Morceaux et Famille affichent « Bientôt » à l'étape 1.
  - **Moi** contient :
    - l'état du clavier ;
    - le micro, à activer ;
    - la voix, oui ou non ;
    - le prénom et le type de profil ;
    - « Remettre à zéro » ;
    - le numéro de version.
- **La leçon est en plein écran**, sans barre du bas. En haut, une croix pour quitter, avec confirmation si la leçon a commencé, et l'indicateur « 1/3 ».
- **Routes :** `#accueil`, `#lecon-L1`, `#resultat-L1`, `#moi`, `#morceaux`, `#famille`, `#bienvenue`.
- **Maquettes :** celles de `refonte.md` § 3.2 (accueil, leçon, résultat).
- **Style :** la palette « Studio Nuit » et les polices de l'appli actuelle (Space Grotesk, Inter), mais dans un `styles.css` neuf et court.
- **Mode enfant à l'étape 1 :** le profil enfant change seulement le texte du bouton (« C'est parti ! ») et la vitesse de la voix. Le look enfant complet vient à l'étape 4.
- **Tablette en paysage :** le clavier à l'écran prend toute la largeur, et la consigne et les pastilles passent au-dessus. Pas de mise en page à deux colonnes à l'étape 1.

### Version et publication
- La version de départ est **2.0.0-a1**.
- `version.js` est l'unique endroit où elle est écrite. `sw.js` le lit avec `importScripts`, et le nom du cache en est tiré. **La règle des trois endroits de `CLAUDE.md` ne s'applique donc pas à la v2.**
- Tout nouveau fichier de `v2/` est ajouté à la liste des fichiers du service worker.
- La publication passe par un push sur `main`, comme aujourd'hui. Git n'est pas installé sur ce PC : soit Axel l'installe, soit on passe par son compte GitHub. Ce sera tranché au moment de publier.

### Tests
Ni Node ni Playwright ne sont installés sur ce PC. Les tests tournent donc **dans le navigateur, sans rien installer**.

**1. Page `v2/tests.html`**
Elle lance les tests de la logique pure et affiche vert ou rouge. Axel peut l'ouvrir lui aussi. Les tests sont écrits avant le code. Ils couvrent :
- `score.js` : les étoiles pour 0 %, 79 %, 80 %, 94 %, 95 % et 100 %, et une leçon non finie ;
- `store.js` :
  - une sauvegarde neuve ;
  - le rechargement ;
  - une sauvegarde abîmée (copie dans `octave2.corrupt` et message) ;
  - `migrate` sur `schema: 1` ;
  - la remise à zéro, qui ne laisse rien ;
- le moteur de leçon : l'enchaînement des étapes, l'attente de la bonne note, le comptage du « juste du premier coup » ;
- `input.js` : la bascule vers le câble et le retour, avec un faux `Engine.midi`.

**2. Parcours réel dans le navigateur intégré, en 412×915 puis en tablette**
Les notes sont simulées par `Engine.screen.down`. Le parcours : premier lancement, accueil, leçon 1 complète, résultat à 3 étoiles, puis rejouer avec des erreurs pour obtenir 2 étoiles puis 1. Les captures sont enregistrées dans `v2/qa/captures/`.

**3. Sur le vrai matériel, par Axel**
- Le câble branché, les touches du Casio s'allument pendant la leçon et le jeu est reconnu.
- Le câble débranché, l'appli repasse au clavier à l'écran.
- Une petite liste à cocher est fournie à la livraison.

## L'étape est terminée quand
- tous les tests de `tests.html` sont verts ;
- le parcours complet en 412×915 et en tablette est fait, avec des captures à l'appui ;
- depuis un profil neuf, il faut **au plus 3 appuis** avant la première note jouée : prénom, adulte ou enfant, « Jouer la leçon » ;
- l'ancienne appli à la racine est inchangée ;
- Axel a fait la liste à cocher sur le Casio.

## Laissé au constructeur
- Le détail du CSS et des animations.
- Les petits textes en dehors de ceux de la leçon. Ils restent courts, au tutoiement, et la voix les lit.
- Les notes exactes de la mélodie « Trois notes » : une création originale sur Do, Ré et Mi, avec des noires et des blanches, d'environ 16 notes.
- La manière de partager `../sounds/` (voir plus haut).

## Choix faits par Claude, à vérifier par Axel
1. La nouvelle appli vit dans `v2/` pendant la reconstruction, et l'ancienne reste en ligne.
2. Tutoiement partout, adulte compris.
3. À l'étape 1, la partie « Jouer » se fait en mode « attente » avec des pastilles. Les notes qui tombent arrivent à l'étape 2.
4. Les tests tournent dans le navigateur, sans installer Node ni Playwright.
5. Version de départ 2.0.0-a1, écrite à un seul endroit.
