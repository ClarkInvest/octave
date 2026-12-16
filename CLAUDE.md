# Octave : contexte pour Claude Code

Ce fichier donne le contexte du projet. Il a été écrit à la fin d'une longue série de sessions de développement (v0.1 → v0.20.0, novembre-décembre 2026).

## Le projet
Octave est une appli web progressive (PWA) d'apprentissage du piano, pour un usage **familial et privé**.
- **Utilisateurs.** Axel (adulte débutant, connaît les premières notes, ne lit pas vraiment la partition) et son fils Léonard (7 ans, « mode enfant »).
- **Matériel.**
  - Téléphone Pixel 9a et tablette Galaxy Tab A9+, dans Chrome sur Android.
  - Clavier Casio LK-110 (61 touches lumineuses, prises MIDI IN/OUT seulement), relié en USB-C par un câble CME C2MIDI Pro.
  - Entrée possible aussi au micro ou au clavier à l'écran.
- **Hébergement.** Dépôt github.com/ClarkInvest/octave, servi sur https://clarkinvest.github.io/octave/. Un push sur `main` publie le site en environ 1 minute.
- **Esprit.** Une alternative gratuite à Simply Piano et Flowkey : moderne, chic, très graphique (style « Studio Nuit », noir adouci, thèmes de couleurs). Le mode enfant doit être attractif sans faire « bébé » : Léonard veut un look « grand garçon ». La mascotte doit rester cool dans les deux modes.
- **Goûts musicaux.** Léonard est fan de Michael Jackson ; Axel aime la musique électronique (techno, EDM, downtempo).

## Règles de travail demandées par Axel
0. **Signalements d'abord (depuis 2.14).** Au début de chaque développement, lire les signalements du dossier `debug/` (chaque `.json`, puis son `.jpg`). Corriger ou noter chacun, puis déplacer les fichiers traités dans `debug/lus/`. Ce dossier n'est jamais publié (`.gitignore`).
1. **Avant de coder** : vérifier les skills disponibles, présenter le plan et **attendre sa validation**.
2. **Démarche superpowers** :
   - brainstorming ;
   - court document de design dans `docs/superpowers/specs/` ;
   - tests écrits d'abord ;
   - vérification réelle (tests + captures d'écran) avant d'annoncer un succès.
3. **Progressions.** Le 3 décembre 2026, Axel a accepté de perdre les sauvegardes de l'ancienne appli : la v2 démarre à neuf, sans reprendre les anciennes données. **Dans la v2**, on ne perd plus jamais une progression. Toute évolution du format de sauvegarde passe par une migration (`schema` + `migrate()` dans `v2/store.js`).
4. **Droit d'auteur.**
   - Les morceaux livrés avec l'appli (écrits par Claude, publiés sur un site public) restent des créations originales (« Création Octave ») ou du domaine public.
   - Le 4 décembre 2026, Axel a accepté l'**import de morceaux protégés** par la famille, pour son usage privé : c'est une fonction prévue plus tard (fichiers MIDI, puis peut-être partitions).
5. **Voix** : on garde la voix actuelle de lecture à voix haute.
6. **Langue** : appli et échanges en français. Axel est toujours ouvert aux suggestions.
7. **Version** : la monter à chaque livraison, au même numéro à trois endroits : `VERSION` (app.js), `BUILD` (diag.js) et `CACHE` (sw.js). Tout nouveau fichier doit aussi être ajouté à la liste `FILES` de sw.js et à index.html.

## Architecture (JavaScript sans framework, sans build, sauf les mains 3D)
- **Organisation.** Chaque fichier est un module IIFE qui s'accroche à `window` ; l'ordre de chargement est fixé dans index.html.
- **Routeur par hash** `#ecran-param` (app.js `route()` coupe au premier `-`).
  - Un écran se déclare avec `A.screens.x = fn`.
  - Utilitaires : `A.shell(onglet, html)`, `A.onLeave(fn)`, `A.save()`, `A.prof()`.
- **Sauvegarde.** localStorage, clé `octave.v1`, qui contient `profiles`, `input`, `duel`, `duels`, `challenges`, `dev`, `devAll` et `backupAt`.
  - Profil : `songs`, `practice[id]`, `path`, `mods`, `qrev`, `tiers`, `coach`, `stats`, `lessons`, `ladder`, `avent`, `trophies`…
- **Événement `octave:done`** (detail.kind = song, exo, quiz, impro, passage, daily, course, ear). Le coach, l'entraînement du jour, les paliers, l'Avent et les trophées l'écoutent.
- **Format des morceaux** (music.js) : `rh`/`lh` en texte, par exemple `"C4:2 r:1 C3+E3+G3:4 Bb4"`.
  - Convention française : C4 = Do3 = Do du milieu (MIDI 60).
  - Champs : `bar`, `key`, `fing`, `mod` (morceau de module), `pack`, `simple`/`base`.
  - Les versions simplifiées `id~f1` et `id~f2` sont générées par simplify.js.
- **Fichiers principaux** :
  - game.js : écran de jeu (notes qui tombent + partition, modes Tranquille/Défi, étapes par morceau, résultat).
  - path.js : parcours en mondes.
  - learn.js : leçons et quiz.
  - modules.js : modules par palier.
  - tiers.js : paliers Débutant → Expert.
  - coach.js : conseils d'après le jeu.
  - daily.js : séance de 10 minutes.
  - course.js : « Apprendre ce morceau ».
  - duel.js, avent.js.
  - rewards.js : boutique, trophées.
  - engine.js : entrées MIDI/micro/écran et synthé.
  - hands.js : mains 3D (esbuild `src/hands3d.mjs` → `vendor/hands3d.min.js`).
- **Mode développeur** : 7 appuis sur le numéro de version (Réglages) ouvrent tout.

## Tests
`qa/` contient les tests Playwright (Python) des fonctions récentes. Depuis la racine du dépôt : `sh qa/run_all.sh`.
- Prérequis : `pip install playwright` et Google Chrome (variable `CHROME` si le chemin diffère de /usr/bin/google-chrome).
- Ils servent le site sur le port 8770 et écrivent leurs captures dans `qa/out/`.
- Les anciens tests forcent les morceaux en « Libre » pour tester l'ancien comportement.
- Faire aussi `node --check` sur chaque .js modifié.

## Historique des grandes décisions
Le détail est dans `docs/superpowers/specs/`.
- Parcours en 5 mondes (clavier, clé de sol, main gauche, deux mains, plus loin), test de niveau, carte de tournée en mode enfant.
- Paliers Débutant / Intermédiaire / Avancé / Expert : morceaux et modes de jeu à débloquer, achat avec des pièces possible.
- 14 modules thématiques (3 Débutant, 4 Intermédiaire, 4 Avancé, 3 Expert) avec leçons, quiz, exercices et morceaux originaux.
- Lexique musical et révision espacée des questions ratées.
- Coach hors ligne, entraînement du jour, duel, calendrier de l'Avent, espace parent avec de vrais cadeaux.
- Vitesse propre à chaque morceau, par pas de 5 %. Versions Facile et Très facile de chaque morceau.
- **v0.20.0 : étapes par morceau.**
  - Deux mains : main droite lente, main gauche lente, deux mains lentes, en rythme (Défi 85 %), défi final (100 %, sans aides).
  - Une main : version facile, lent, en rythme, défi final.
  - Plus « Libre » dans les deux cas.
  - Réglage unique « Aides » (Toutes / Quelques-unes / Aucune).
  - « Plus de réglages » replié (version, métronome, accompagnement, Travailler).

## Octave 2 (reconstruction en cours, depuis le 3 décembre 2026)
- **Pourquoi.** L'évaluation (`docs/evaluation.md`) et la proposition (`docs/refonte.md`) ont conclu qu'il fallait reconstruire. Axel a choisi de **tout reconstruire à neuf**.
- **Où.**
  - La nouvelle appli est dans `v2/`, publiée sur https://clarkinvest.github.io/octave/v2/.
  - L'ancienne appli reste à la racine, inchangée, jusqu'à ce qu'Axel juge la v2 meilleure.
  - **Ne plus faire évoluer l'ancienne appli**, sauf un bug bloquant.
- **Ce qui est repris.** `engine.js` et `music.js` (puis `simplify.js`), copiés tels quels. Les sons de `sounds/` et la voix fr-FR de Chrome sont aussi repris.
- **Architecture.**
  - Modules JavaScript natifs, sans compilation.
  - Un fichier par rôle, 400 lignes au plus par fichier.
  - Le contenu des leçons est écrit comme des données, dans `v2/lessons/`.
- **Principes** (`refonte.md` § 2) :
  - un seul bouton à l'accueil ;
  - des leçons en trois temps (Découvrir, Essayer, Jouer) ;
  - une seule échelle d'étoiles (finie, puis 80 %, puis 95 %) ;
  - l'appli choisit les réglages, avec un seul bouton « Plus lent » ;
  - tutoiement partout.
- **Version.** Elle est écrite à un seul endroit, `v2/version.js`, lu par l'appli et par `v2/sw.js`. La règle des trois endroits ne concerne que l'ancienne appli.
  - **Numérotation simplifiée (7 décembre 2026, demande d'Axel)** : après 2.0.0-a9, on passe à **2.10**, puis 2.11, 2.12… à chaque livraison ; un correctif ajoute un troisième chiffre (2.10.1). Les anciens numéros « 2.0.0-aN » de ce fichier correspondent à 2.N.
- **Tests.**
  - `v2/tests.html`, à ouvrir dans le navigateur, sans rien installer.
  - Parcours dans le navigateur en 412×915 et en tablette.
  - Liste à cocher sur le vrai Casio.
- **Plan.** `refonte.md` § 7.1, revu le 3 décembre 2026 et complété le 4 décembre avec les idées tirées de Piano LED (§ 9) :
  1. socle et leçon 1 (fait, 2.0.0-a1) ;
  2. chapitre 1 et écran de jeu (fait, 2.0.0-a2, 4 décembre 2026) ;
  3. Morceaux, en deux livraisons : 3a (fait, 2.0.0-a5, 7 décembre 2026) catalogue, chants de Noël, lumières éteintes petit à petit ; 3b (fait, 2.0.0-a7, 7 décembre 2026) boucle sur un passage, enregistrement, courbe de progression, boss en direct ;
  4. mode enfant et Famille, avec le mode Studio (jeu libre) et une couleur par main ;
  5. chapitres suivants (chapitre 2 en 2.10, chapitre 3 en 2.18) ;
  6. bascule à la racine.
  - Plus tard : import de morceaux (MIDI).
- **Specs.** Une par étape, dans `docs/superpowers/specs/2026-12-03-octave2-*`. Plans dans `docs/superpowers/plans/`.
- **Étape 2, ce qui existe.**
  - Un seul programme, deux traitements :
    - adulte, exigeant : Découvrir, puis Essayer (technique, lecture, rythme, théorie), puis Jouer en 3 étapes (attente, 85 %, 100 %) ; les noms des notes restent affichés partout depuis 2.13.1 (demande d'Axel) : seules les lumières diminuent ;
    - enfant (Léonard, TDAH) : des défis courts, puis le boss (attente, puis 85 % réussi deux fois), avec des pièces. On garde les vrais termes.
  - **Leçons.** `v2/lessons/ch1/L1.js` à `L7.js`, écrites avec les fabriques de `v2/lessons/kit.js`. Les notes restent entre 48 et 72 pour le clavier du téléphone. `tests/lessons.test.js` vérifie le contenu.
  - **Jeu.** Dans `v2/play/` : la timeline, le juge de rythme (±150 / ±300 ms, +100 ms au micro), le métronome, la chute et la partition. Le professeur est `v2/teacher.js`.
  - **Écrans.** `screens/lesson.js` (orchestration ; l'affichage des pas est dans `ui/step-views.js`), `screens/play.js` (route `#jeu-ID`), `screens/home.js`.
  - **Sauvegarde.** Schéma 2 : `stage`, `passes` et `part` par leçon ; `coins` et `weak` par profil.
  - **Attention.** Ne jamais monter une vue de jeu pendant la distribution d'un événement de l'Engine (il transmet l'événement aux auditeurs ajoutés en cours de route) : monter au tick suivant.
- **Univers de Léonard (fait, 2.0.0-a3, 5 décembre 2026, avant l'étape 3).** Spec `docs/superpowers/specs/2026-12-05-octave2-univers-enfant-design.md`.
  - **Personnages** (`v2/ui/characters.js`, dessins SVG en couleurs plates, animés en CSS dans `v2/kid.css`) :
    - Boule, une boule jaune **sans bras** (le choix de Léonard), humeurs calme, contente et oups ;
    - Kaze, chat sabreur original (mèche argent, cicatrice légère, écharpe rouge, un katana rouge), humeurs calme, defi et salut. C'est le boss ; il arrive à l'accueil après une leçon à 2 étoiles.
    - **Droit d'auteur.** Léonard est fan de Roronoa Zoro, mais Kaze ne doit jamais lui ressembler : pas de mèche verte, pas de bandeau, pas de trois sabres.
  - **Où ils apparaissent** : accueil (scène et carte de tournée, `v2/ui/tour.js`), intermède « Défi réussi ! » entre deux défis, Boule « oups » dans le bandeau « Presque ! », carte de duel avant le boss, fête au résultat.
  - **Règles.**
    - Rien n'apparaît ni ne bouge pendant un essai, ni au-dessus du clavier (TDAH).
    - « Animations réduites » arrête tout.
    - Le mode adulte et le format de sauvegarde ne changent pas.
- **Profils (2.0.0-a3.1).** « Moi » liste les autres profils (« Passer à … ») et propose « Ajouter un profil », qui ouvre l'écran d'accueil sur la route `#nouveau` (avec « Annuler »). `store.switchProfile(id)` change `current`, sans changer le format. Pas encore de protection du profil adulte (à prévoir dans Famille).
- **Câble MIDI (2.0.0-a4).** Spec `docs/superpowers/specs/2026-12-05-octave2-cable-midi-design.md`.
  - Écran `#cable` (`v2/screens/cable.js`), ouvert depuis « Moi » et depuis le lien « Le câble ne marche pas ? » de l'accueil (quand le câble n'est pas capté). Quatre étapes : autorisation de Chrome, câble vu, notes reçues, lumières (sortie, canaux droite et gauche, test sur le Do du milieu).
  - `input.js` fournit `retry`, `permission`, `diag`, `setOut`, `setChannels`, `testLight`, `lastNote` et `watch`. engine.js n'a pas changé.
  - **Canaux.** À la réception, le canal ne compte pas (engine.js masque le canal). Pour les lumières, le Casio allume les touches reçues sur son canal de guidage. Sur le LK-110 d'Axel, c'est le **canal 1** qui marchait dans l'ancienne appli : c'est le défaut depuis 2.0.0-a6.
  - La sortie choisie est retenue par son nom dans `input.out` (ajouté aux valeurs par défaut, sans migration).
  - **Câble retravaillé (2.0.0-a6, 7 décembre 2026).** Axel signalait que « Rechercher le câble » ne faisait rien et que rien n'était réglable.
    - `input.retry({ timeout = 8000 })` ne reste plus bloqué : si Chrome ne répond pas (demande d'autorisation invisible dans l'appli installée), on remet `Engine.midi.pending` à `null`, et la recherche suivante refait une vraie demande. `diag().search = { result, at }` garde la réponse (ready, nodevice, denied, timeout, unsupported), affichée sous le bouton.
    - Les réglages des lumières (canaux, sortie) sont toujours visibles. Une sortie sans entrée suffit pour tester les lumières. « Trouver le canal » fait clignoter Do-Mi-Sol (`input.chord`) canal par canal, dans l'ordre 1, 4, 3, 2, 5…16.
    - Un « Relevé » en bas de l'écran montre l'autorisation, l'état, les entrées, les sorties, les canaux, la dernière note et la dernière recherche.
    - Sauvegarde, schéma 4 : `to4` passe les anciens défauts (4 et 3) au canal 1 ; un autre réglage est gardé.
    - **Cause trouvée (2.0.0-a6.1)** grâce au Relevé d'Axel : « Autorisation : pas encore demandée », « aucun appareil ». La demande d'autorisation partait au pointerdown : la fenêtre de Chrome s'ouvrait sous le doigt et se fermait quand on le levait. Elle part maintenant au click. Sans autorisation, 
etry oublie l'ancien Engine.midi.access (vide) pour que Chrome repose la question, et l'écran le dit (« La fenêtre d'autorisation de Chrome s'est fermée avant ta réponse »). À confirmer sur le téléphone (points 45 à 50 de CASIO.md).
- **Morceaux, étape 3a (2.0.0-a5).** Spec `docs/superpowers/specs/2026-12-07-octave2-morceaux-design.md`, plan `docs/superpowers/plans/2026-12-07-octave2-morceaux.md`.
  - **Catalogue.** `v2/songs/index.js` (`allSongs`, `songById`, `advice`, `listSections`) réunit `Music.SONGS` (intact) et `v2/songs/noel.js` (6 chants du domaine public, arrangements de Claude, main droite entre 55 et 76). Noël en tête du 1er novembre au 6 janvier.
  - **Étapes** (`lessons/stages.js`, `songStagesFor`) : adulte attente, 85 %, `first85` (une lumière par mesure, `firstOfBars`), `lecture` (« en rythme, sans lumières » ; les noms restent depuis 2.13.1 ; sans chute jusqu'à 2.0.0-a8, avec chute depuis) ; enfant attente puis boss 85 % deux fois, défi bonus `first85` (+5 pièces, étoiles inchangées).
  - **Écrans.** `screens/songs.js` (onglet, route `#morceaux`), `screens/song-play.js` (route `#morceau-ID`). `screens/play.js` exporte `renderPiece(root, ctx, piece)`, partagé par les leçons et les morceaux. `result.js` distingue un morceau par `last.song`.
  - **Vue.** Options `lightsMode` (`all`, `first`, `none`) et `fall`. Sans chute, la partition glisse d'une mesure à la fois et montre la levée.
  - **Sauvegarde.** Schéma 3 : `songs[id] = { stage, passes, stars, best, at, tries }` (30 essais au plus). Les mesures ratées d'un morceau ont la clé `morceau:ID`.
- **Lumières à la façon du Casio (2.0.0-a6.2).** `ui/lights.js` `show(notes, hand, soon, blink)` n'envoie que les changements. En attente, la note suivante clignote (300 ms) puis reste allumée à son arrivée ; en rythme, la touche s'allume 0,25 temps avant la note et reste allumée tant qu'elle dure (`play/view.js` `guide`). Le Casio joue les notes qu'il reçoit : les lumières partent en vélocité 1 (presque muettes), réglage `input.lightSound` (écran Câble, « Son des lumières »). Sur le Casio, le clignotement n'a lieu qu'en lumières muettes. Limite connue : en rythme, deux notes identiques de suite gardent la touche allumée sans coupure.
- **Morceaux, étape 3b (2.0.0-a7).** Spec `docs/superpowers/specs/2026-12-07-octave2-morceaux-3b-design.md`, plan `docs/superpowers/plans/2026-12-07-octave2-morceaux-3b.md`.
  - **Travailler** (lien de l'écran de morceau, `screens/song-tools.js`) : feuille avec trois routes plein écran, chacune son module (main.js ne passe que l'id) : `#boucle-ID` (`screens/loop.js`), `#ecoute-ID` et `#progres-ID` (exports `ecoute`, `progres`).
  - **Boucle** (`play/loop.js`) : départ à 70 %, +5 % après une réussite (2 étoiles), −5 % après deux ratés de suite, entre 50 et 100 %. Ne change ni étoiles ni étapes ; les mesures ratées vont dans `weak` avec le vrai numéro de mesure. Enfant : une pièce tous les 3 passages réussis, 5 au plus.
  - **Enregistrement** (`play/recorder.js`) : chaque essai en rythme du morceau entier, `[[midi, débutMs, finMs]]`, rangé à part dans localStorage, clé `octave2.rec` (`{ pid: { sid: { last, best } } }`, 40 au plus ; une clé abîmée repart à vide sans toucher `octave2`). Réécoute au son de l'appli, jamais sur le Casio.
  - **Courbe** (`ui/progress-chart.js`) : un point par essai, lilas, repères 80 et 95, échelle à partir de 50 %. Les essais gardent la vitesse `f` (schéma 5, `to5` ne fait que monter le numéro).
  - **Boss en direct** (`ui/boss.js`) : pendant le duel, dans l'en-tête, Kaze immobile, sa vie (corail) qui baisse à chaque bonne note et les manches gagnées. Rien d'autre ne bouge pendant l'essai.
- **Demande d'Axel du 7 décembre 2026, en quatre livraisons** (plan validé) :
  1. pause partout et étape 4 avec les notes qui tombent (fait, 2.0.0-a8) ;
  2. « Apprendre » ou « Jouer » un morceau, avec le choix de la version Très facile ou Facile (fait, 2.0.0-a9) ;
  3. les chapitres de leçons suivants (étape 5) : chapitre 2 fait (2.10), les suivants restent à faire ;
  4. apprendre un morceau par parties (migration), des versions plus riches (Complète, deux mains, plus longues), de nouveaux morceaux du domaine public et des Créations Octave. Axel a aussi proposé un catalogue à télécharger depuis l'appli, propre à chaque profil, classé par genre, difficulté et auteur.
  - L'import MIDI reste pour plus tard. Les cours passent avant.
- **Pause (2.0.0-a8).** Spec `docs/superpowers/specs/2026-12-07-octave2-pause-design.md`.
  - **Vue** (`play/view.js`) : `pause()`, `resume()` et `paused()`. En rythme, la reprise repart au début de la mesure d'avant la pause, avec le décompte du métronome ; les notes déjà jugées restent jugées et ne se rallument pas (`judged`). Appli cachée pendant un essai en rythme : `onPause('hidden')`, qui remplace l'ancien `onAbort`. Option `metroOn()`.
  - **Feuille** (`ui/pause.js`, `openPause`) : « Pause » pendant un essai, « Réglages » entre deux essais. Cet essai : vitesse (50 à 120 %, par 5 %), lumières (Toutes, Une par mesure, Aucune), noms. Toujours : lumières du Casio, notes qui tombent, métronome (`input.fall` et `input.metro`, vrais par défaut, sans changer le schéma). Un réglage changé remplace « Reprendre » par « Recommencer avec ces réglages ». Enfant : Plus lent / Plus vite et les lumières du Casio seulement.
  - **Plus d'aides que l'étape** (`stages.js` `helped`) : l'essai devient un entraînement, il ne valide pas l'étape (« Essai d'entraînement » au résultat). Les réglages « cet essai » repartent à zéro à l'étape suivante. Un essai mis en pause n'est pas enregistré.
  - **Où** : morceaux et leçons (`screens/play.js`), exercices joués des leçons (`screens/lesson.js`, bouton dans `lessonFrame`), boucle (`screens/loop.js`, `pace.set`, vitesse jusqu'à 120 %).
  - **Étape 4** (`lecture`) : « en rythme, sans aides », garde les notes qui tombent ; la partition seule devient un réglage.
  - **CSS.** `v2/practice.css` réunit les feuilles qui montent du bas, les outils d'un morceau et la feuille de pause (styles.css restait sous 400 lignes).
- **Apprendre ou Jouer (2.0.0-a9).** Spec `docs/superpowers/specs/2026-12-07-octave2-apprendre-jouer-design.md`.
  - **Routes.** `#morceau-ID` est la page du morceau (`screens/song-page.js` : Apprendre, Jouer, Travailler, records du jeu libre). Les étapes passent sur `#apprendre-ID` (`screens/song-play.js` ; le résultat et le défi bonus y mènent). Le jeu libre est sur `#jouer-ID` (`screens/free.js`).
  - **Versions** (`songs/simplify.js`, port de l'ancien simplify.js) :
    - `simplify(song, lvl)` donne Facile (`ID~f1`) ou Très facile (`ID~f2`), au format texte, calé sur les mesures et la levée ;
    - `versions(song)` ne garde une version que si elle a au plus 85 % des notes de la précédente ;
    - `versionLabel(lvl, kid)` donne Original (Normal pour l'enfant), Facile ou Très facile.
    - Tous les morceaux actuels ont au moins Très facile.
  - **Jeu libre.** Version, mains, mode, vitesse, lumières et noms, gardés par profil dans `profile.free` (`store.freePrefs()` / `setFreePrefs()`, sans migration). Enfant : version et mode seulement, 70 % en attente et 85 % en rythme, pas de pièces.
  - **Ce qui est enregistré.** Une version simplifiée a son record sous `songs['ID~fN']`. L'original, les deux mains, en rythme, entre dans la courbe (`stage: 'libre'`), les mesures ratées et la réécoute. Les étapes et les étoiles du morceau ne changent jamais.

- **Chapitre 2 « Lire et compter » (2.10).** Spec `docs/superpowers/specs/2026-12-07-octave2-chapitre2-design.md`. Enfant : « La salle des fêtes ».
  - Six leçons `v2/lessons/ch2/L8.js` à `L13.js` : La, Si, Do et l'octave ; lire de Do à Do ; les silences ; trois temps (blanche pointée, levée) ; pas et sauts (seconde, tierce, quinte) ; concert « Pas glissés ».
  - Morceaux : « L'ascenseur », « Stop ! » et « Pas glissés » (Créations Octave), « Ah ! vous dirai-je, maman » et « Frère Jacques » (traditionnels), « Berceuse » d'après Brahms (3 temps, levée de 2).
  - `kit.js` : noms de La et Si, position de Fa `FA` (doigts par défaut de La, Si, Do aigu), `play({ bar, pickup, fingers })` ; `fingers: {}` laisse `Music.fingers` choisir les doigts quand la main se déplace.
  - `lessons/index.js` : `CHAPTERS` a `kid` et `ids`, plus `chapterOf(id)` et `chapterLessons(ch)`. L'accueil montre le chapitre de la leçon à faire ; la dernière leçon d'un chapitre annonce le suivant.
  - Les chapitres 1 et 2 ont un nom enfant (« Le garage », « La salle des fêtes »), affiché dans le titre de l'accueil enfant.

- **Livraison 4, découpée en quatre (validé le 7 décembre 2026)** : 2.11 apprendre par parties (fait), 2.13 nouveaux morceaux (fait), 2.12 catalogue à télécharger (fait ; fichier par morceau avec genre, difficulté, auteur, versions ; filtres ; « Ajouter » télécharge pour le hors ligne, liste « Mes morceaux » par profil, migration), 2.13 nouveaux morceaux (domaine public et Créations Octave, électro pour Axel, groove pop pour Léonard), 2.14 version Complète (deux mains, forme longue).
- **Apprendre par parties (2.11).** Spec `docs/superpowers/specs/2026-12-07-octave2-parties-design.md`.
  - `songs/parts.js` : `partsOf` coupe toutes les 4 mesures (la levée va avec la partie 1, une mesure seule rejoint la précédente, rien sous 7 mesures ; `song.parts` = coupures à la main), `learnPlan(song, kind)`, `planIndex` / `planProgress`.
  - Adulte : chaque partie lente puis 85 %, enchaînements 1 à N, puis le morceau entier sans l'attente (85 %, une lumière par mesure, sans aides). Enfant : chaque partie lente, puis attente et Kaze. Lien « Passer les parties ».
  - `renderPiece` : une étape peut porter `part`, `from`, `to`, `group` ; pastilles par groupe. `slice(tl, from, to, { keep: true })` garde les vrais numéros de mesure (`barBase` pour la partition) et la levée.
  - Sauvegarde, schéma 6 : `songs[id].part` (pas de parties réussis, garde le maximum) ; `to6` met 99 aux morceaux déjà commencés (étape ou étoiles). `stage` garde son sens. Les essais des parties n'entrent pas dans la courbe.
- **Catalogue à télécharger (2.12).** Spec `docs/superpowers/specs/2026-12-07-octave2-catalogue-design.md`.
  - **Fichiers.** `v2/catalogue/index.json` (entrées : genre, difficulté 1 à 4, auteur, mains, fichier, `source`, `licence`, `arrangement`) et un fichier JSON par morceau. Les 6 chants de Noël y sont passés (`songs/noel.js` supprimé, mêmes ids). Les 12 morceaux de music.js restent dans l'appli ; leurs genre, auteur et licence sont dans `songs/catalog.js` (`BUILTIN`).
  - **`songs/catalog.js`** : `checkSong` (seuls les champs connus sont gardés, ids `[a-z0-9]`), `checkEntry`, `fetchIndex`, `download`, `entries`, `filterEntries`, `options`, `missingIds` et `syncMissing`. Genres : Classique, Traditionnel, Noël, Électro, Groove pop, Exercices.
  - **Tiroir.** `songs/library.js` range les morceaux téléchargés dans localStorage, clé `octave2.songs`, commune aux profils et indépendante du service worker. Un tiroir abîmé repart à vide. `songs/index.js` : `allSongs(lib)` = music.js + le tiroir ; `listSections(date, ids, lib)`.
  - **Sauvegarde, schéma 7.** `profile.mine` (« Mes morceaux ») ; `to7` y met `STARTER` (les 18 morceaux de départ) plus les morceaux commencés. `store.mine()`, `addMine`, `removeMine` ; retirer garde la progression.
  - **Écrans.** `#morceaux` = « Mes morceaux », avec le bandeau des morceaux à télécharger. `#catalogue` (`screens/catalogue.js`) : filtres Genre / Difficulté / Auteur, Genre seul en enfant ; « Ajouter ». Page du morceau : « Retirer de mes morceaux » ou « Ajouter à mes morceaux ». Au démarrage, `main.js` télécharge sans bruit ce qui manque.
  - **Suite décidée** : 2.13 remplit le catalogue, puis l'import MIDI dans l'appli, qui se branchera sur la même liste.
- **Nouveaux morceaux (2.13).** Spec `docs/superpowers/specs/2026-12-07-octave2-nouveaux-morceaux-design.md`.
  - **Catalogue : 32 morceaux.**
    - Classique : antre, menuet, gymno, canon, prelude (Expert).
    - Traditionnel : greensleeves, amazing, korobeiniki.
    - Électro, Créations Octave pour Axel : neon, brume, pulsar.
    - Groove pop, Créations Octave pour Léonard : claque, basse, boulevard. Aucune mélodie de Michael Jackson.
  - **Arrangements.** Ils ont été écrits par Claude à partir des œuvres, pas téléchargés : télécharger un fichier sur un site extérieur demande l'accord d'Axel, fichier par fichier.
  - **Règles testées sur tout le catalogue** : mesures pleines, mains qui finissent ensemble, main droite entre 48 et 81, main gauche entre 36 et 62, au moins une version simplifiée, licence (« Création Octave » + « Écrit pour Octave », sinon « Domaine public »).
  - **Convertisseur** `songs/midi.js` : `parseMidi` (formats 0 et 1, running status) et `toOctave` (grille, mains par piste ou coupure à 60, accords, silences, `top`, `transpose`). Page outil `v2/qa/convert.html` (hors appli, hors service worker), qui sort le JSON d'un fichier du catalogue. L'import MIDI dans l'appli le réutilisera.

- **Demande d'Axel du 7 décembre 2026, soir (plan validé, « Oui, dossier debug/ »).**
  - Ordre des livraisons :
    1. 2.13.1 : les noms restent ;
    2. 2.14 : signalement et parcours ;
    3. maquette du design « futuriste » à valider ;
    4. 2.15 : le nouveau design, plus les tris avec libellé (par genre, par difficulté, par auteur, de A à Z, par progression) et les vues compacte et cartes, dans Mes morceaux et le catalogue ;
    5. 2.16 : le mode Partition sur la page du morceau (partition seule, sans chute), avec un métronome réglable (BPM, mesures de décompte, accent sur le 1er temps, volume) ;
    6. ensuite : la version Complète, l'import MIDI, le chapitre 3.
  - **2.13.1.** Les noms des notes restent à toutes les étapes. L'étape 4 s'appelle « en rythme, sans lumières ».
- **Signaler un problème et parcours (2.14).** Spec `docs/superpowers/specs/2026-12-07-octave2-signalement-parcours-design.md`.
  - **Journal** (`signal/journal.js`) : les 30 dernières actions (écrans, clics) et les 10 dernières erreurs (`error`, `unhandledrejection`, `console.error`). `main.js` le lance au démarrage.
  - **Capture** (`signal/snapshot.js`) : le DOM est cloné dans un SVG `foreignObject`, puis dessiné sur un canvas en JPEG.
    - Les canvas deviennent des images.
    - `[data-nocapture]` et `[hidden]` sont retirés.
    - Les polices Google ne suivent pas.
    - En cas d'échec : `null`, et on joint une capture d'Android, réduite à 720 px (`shrinkImage`).
  - **Signalements** (`signal/reports.js`) :
    - `buildReport` : texte, écran, version, type de profil (jamais le prénom), appareil, état MIDI, journal, progression ;
    - rangement à part, clé `octave2.debug`, 6 au plus (si la place manque, les images des plus anciens partent d'abord) ;
    - `share(id)` : Web Share de deux fichiers, `signalement-AAAA-MM-JJ-HHhMM-SS.json` et `.jpg`, sinon téléchargement.
  - **Où le signaler** (`ui/report.js`, `setupReport(ctx)`, `reportProblem()`) :
    - le bouton rond `.bug` des écrans à onglets ;
    - « Moi », section Signalements (Envoyer, Supprimer) ;
    - la feuille Pause, lien « Signaler un problème » : la feuille se cache pendant la capture, l'essai reste en pause.
  - **Parcours** (`screens/parcours.js`, route `#parcours`, onglet Cours) :
    - tous les chapitres : terminé (étoiles), en cours, à venir (grisé) ;
    - chaque leçon avec ses étoiles. « Refaire » remet `part` à 0 (les étoiles et l'étape restent, `redo`) ; ▶ ouvre `#jeu-ID` ; les leçons à venir n'ont pas de bouton ;
    - enfant : « Ta tournée », une carte par chapitre dont les arrêts se touchent (`tourClicks`, aussi sur l'accueil).
  - L'accueil a un lien « Tout le parcours ».

- **Nouveau design, tris et vues (2.15).** Spec `docs/superpowers/specs/2026-12-08-octave2-design-tris-design.md`. Maquette validée : `v2/qa/maquette.html`.
  - **`v2/theme.css`**, chargé en dernier, redéfinit la palette (nuit #05040A, ultraviolet #7B5CFF ou magenta #FF3DCB pour l'enfant, ambre, cyan glacier #62E6E8, ivoire, brume) ; styles.css n'a pas changé de structure.
  - **Aurore** : `.aurora` dans index.html, hors de `#app` ; cachée pendant un essai par `body:has(.app.lesson)` ; immobile avec les animations réduites.
  - **Verre** : `.glass` (bord lumineux par un `::before` masqué), seulement pour la carte de la leçon et « À découvrir ». Clavier de verre noir (mini-clavier et jeu). Onglets flottants. Titre de l'accueil : `.ch-n` (« Chapitre 2 ») puis `.ch-name` en très grand ; le h2 garde « Chapitre 2, lire et compter » en aria-label.
  - **Notes qui tombent** (`play/fall.js`) : faisceaux en dégradé avec halo, ambre (main droite) et cyan (main gauche).
  - **`ui/cover.js`** : `cover(song)` (pochette SVG par genre, tirée de l'id ; ids de dégradé `cvN` uniques), `glowOf`.
  - **`songs/sort.js`** : `SORTS`, `sortsFor(where, kid)`, `groupList(list, sort, { date, progress })` (Noël en tête du 1er novembre au 6 janvier), `searchEntries` (sans accents), `featured` (un morceau hors de la liste, stable dans la journée), `withMeta`.
  - **Écrans.** `screens/songs.js` exporte `sortBar`, `viewBar`, `groupHead`, `levelDots`, réutilisés par `screens/catalogue.js`. Les filtres du catalogue ont été remplacés par la recherche et les tris. Vues : `.cards` (grille) ou `.compact` dans Mes morceaux ; `.rail` (rangée par groupe) ou `.compact` dans le catalogue.
  - **Sauvegarde** : `profile.lists = { mine, cat }` (`sort`, `view`), lus avec des valeurs par défaut, sans migration (`store.listPrefs`, `setListPrefs` refuse une valeur inconnue). Un tri non permis à l'enfant revient à « par genre ».
  - **Suite** : 2.16 le mode Partition et le métronome réglable (fait), 2.17 la version Complète (fait), puis l'import MIDI, le chapitre 3.

- **2.15.1 (demande d'Axel).** Groupes repliables dans Mes morceaux et le catalogue : le titre est un bouton `.g-toggle` (`groupHead(g, key, open)`, `toggleGroup` dans `screens/songs.js`), la clé « tri:titre » va dans `lists.<where>.closed` ; pendant une recherche, tout est ouvert. Catalogue : coche `#hide-mine` (« Cacher les morceaux de ma liste », `lists.cat.hideMine`). Accueil : « Voir tout le parcours » devient un bouton (`a.btn.quiet.to-path`).

- **Pupitre, mode Partition (2.16).** Spec `docs/superpowers/specs/2026-12-08-octave2-partition-design.md`.
  - Page du morceau : bouton « Partition » (`#score`, adulte seulement) vers la route plein écran `#partition-ID` (`screens/partition.js`, classe `.app.score`, sans aurore). Pas de jugement : on joue sur le Casio.
  - **Pages** : papier ivoire, lignes de N mesures, autant de lignes que la hauteur permet ; on tourne avec ‹ ›, le bord gauche/droit de la page, un balayage, ou le clavier (flèches, Page suivante/précédente, Espace : les pédales tourne-page Bluetooth). Métronome libre (bouton ♩ BPM).
  - **Défilement** : lecture / pause / recommencer, décompte, curseur au tempo, la ligne en cours remonte au tiers haut ; la reprise repart du début de la mesure.
  - **`play/sheet.js`** : `beatUnits`, `perLineFor(width, tl, zoom)`, `layout`, `lineBox`, `lineSvg` (via `Music.staff`), `paginate`, `linesPerPage`, `cursorAt`.
  - **Métronome** : `start(atMs, beatMs, perBar, { count, accent, volume })` (décompte 0 à 4 mesures ; anciens appels inchangés).
  - **Réglages** (`ui/sheet-settings.js`) : lecture, version, tempo (30–200, par morceau), métronome, décompte, accent, volume, noms, taille. Sauvegarde `profile.sheet` (`store.sheetPrefs` / `setSheetPrefs`, sans migration).
  - Dans le navigateur de Claude, requestAnimationFrame peut s'arrêter quand le volet est en arrière-plan : le défilement se vérifie sur le téléphone ou la tablette.

- **Version Complète (2.17).** Spec `docs/superpowers/specs/2026-12-08-octave2-complete-design.md`, plan `docs/superpowers/plans/2026-12-08-octave2-complete.md`.
  - **Format.** `full = { lead?, sections: { A: { rh, lh }, … }, form: 'A A B A', tempo?, level? }` : dans le fichier du catalogue, ou dans `songs/full-builtin.js` (`FULL`) pour music.js (intact). Chaque section a les deux mains, de même durée, en mesures pleines ; `lead` = la levée, jouée une fois. On garde le tempo du morceau.
  - **`songs/full.js`** : `checkFull`, `spansOf`, `expand`, `fullOf(song)` → le morceau `ID~c` (`base`, titre « … · Complète », `spans`, level +1). Parties : une par section à sa première apparition ; une variante (A2, même lettre) n'en refait pas ; plus de 8 mesures = coupée par 4. `learnPlan` prend `song.spans`.
  - **Partout.** `songById('ID~c')` ; `baseId`, `songPage` (songs/index.js) pour les retours ; `versions()` met `{ lvl: -1 }` en tête, libellé « Complète » ; Jouer (courbe, mesures ratées et réécoute de `ID~c`), pupitre (`sheet.lvl` -1), page du morceau : « Apprendre la version Complète » (adulte), progression `songs['ID~c']`. L'enfant l'a dans Jouer seulement.
  - **12 Complètes** : elise, joie, lune, jingle (appli) ; menuet, greensleeves, amazing, korobeiniki, wish, neon, claque, boulevard (catalogue, `rev: 2`). « Mon beau sapin » attend : sa partie B n'était pas assez sûre.
  - **Synchronisation.** `rev` dans l'index et le fichier ; `syncMissing` retélécharge un morceau du tiroir plus ancien que l'index (tiroir vide et rien qui manque = pas de réseau).
  - **Sauvegarde, schéma 8** : `to8` ne fait que monter le numéro.
  - **Signalements** : le rapport part en `.txt` (Chrome Android refuse `application/json` au partage). À lire comme les `.json` dans `debug/`.

- **Chapitre 3 « Deux mains » (2.18).** Spec `docs/superpowers/specs/2026-12-08-octave2-chapitre3-design.md`. Enfant : « Le festival ». Le 8 décembre 2026, Axel a mis de côté l'import MIDI (trop lourd pour l'instant) ; le mode enfant (Studio, une couleur par main, Famille) suit en 2.19, à brainstormer d'abord.
  - Six leçons `v2/lessons/ch3/L14.js` à `L19.js` : la clé de fa (« Le pas de l'ours », mélodie à gauche) ; les mains se répondent (« Écho ») ; une note tenue, la ronde (« Lumière tenue ») ; la basse (« Au clair de la lune » à deux mains, traditionnel) ; les croches (« Trotte-menu ») ; concert « Groove du festival » (groove pop). Créations Octave sauf la lune.
  - **Étapes `md` et `mg`** (`lessons/stages.js`, `hands: 'd' | 'g'`, attente à 70 %, noms et doigtés) : main droite seule, puis main gauche seule. L14, L15 : adulte `attente, r85, r100`, enfant `attente, r85`. L16 à L19 (mains ensemble) : adulte `md, mg, attente, r85, r100`, enfant `mg, attente, r85`.
  - `renderPiece` (`screens/play.js`) : une étape avec `hands` joue `buildTimeline(song, { hands })` (mémorisée par main), aussi pour les parties.
  - `songs/index.js` `advice` : « Conseillé après le chapitre N » va jusqu'à 3. Pas de changement de sauvegarde.
  - Tests : `tests/chapitre3.test.js` (étapes, mesures pleines, mains de même longueur, mains qui jouent ensemble, clé de fa, croches, étape `mg`) ; `lessons.test.js` couvre les 19 leçons.

- **Réglage du décalage (2.18.1).** Spec `docs/superpowers/specs/2026-12-08-octave2-decalage-design.md`. Axel jouait pile mais plafonnait à 90–96 % en rythme.
  - Écran `#decalage` (`screens/latency.js`, depuis « Moi », onglet Moi) : métronome à 80 BPM, une mesure de décompte, 8 notes ; au clavier à l'écran, un pavé « Touche ici ». « Garder ce réglage », « Recommencer », « Remettre à zéro ».
  - `play/latency.js` : `measureOffset` (médiane des écarts à 350 ms au plus, 5 notes au moins, bornée à ±250 ms, `spread`), `latencyLabel`.
  - Sauvegarde : `input.latency = { midi?, micro?, ecran? }` (un réglage par source), ajouté aux valeurs par défaut sans migration ; `store.latency(src)`, `store.setLatency(src, ms)`.
  - `mountPlayView({ latency })` : en rythme, le juge reçoit `now() - t0 - latency` (appuis, relâchés, fermeture, fin). Chute, lumières et métronome inchangés. Branché dans play, free, loop et lesson (via `renderPlay`).
- **Le dojo de Kaze (2.19).** Spec `docs/superpowers/specs/2026-12-08-octave2-dojo-design.md`. Léonard s'ennuyait dans les exercices et voulait 100 % : un morceau devient un jeu.
  - **Ligne de frappe remontée, partout** (`play/fall.js` `lineOf(H)` = H − max(36, 18 % de H)) : les notes tombent jusqu'à la ligne, puis s'effacent dans la marge du bas.
  - **Notation douce pour l'enfant** (`play/judge.js`) : fenêtres ±200 / ±350 ms (`WINDOWS.kid`), la durée tenue ne compte pas. `mountPlayView({ kid })`, passé par play, free, loop et lesson.
  - **Dojo** (route `#dojo-ID`, `screens/dojo.js`, plein écran, `dojo.css`) : bouton « Dojo » de la page du morceau, carte « Le dojo de Kaze » à l'accueil enfant (`dojoPick` : dernier morceau joué au dojo, sinon la ferme, sinon le premier non-exercice). Réglages : version, mains (Droite / Les deux), Entraînement (attente, décompte 3-2-1-Go à l'écran) ou Combat (rythme, vitesse 50–120 %, décompte du métronome écrit sur le canvas).
  - `play/dojo-fall.js` (`createDojoFall`, branché par l'option `makeFall` de la vue) : cibles en losange (ambre / cyan), une bonne note lance un shuriken puis un éclat ; tir doré = « juste » en rythme, du premier coup en attente. Annonces des couplets (`cues`) dites à voix haute.
  - `play/dojo-score.js` : 100 points (150 doré) × multiplicateur de série (×2 dès 10, ×3 dès 20, ×4 dès 30) ; Kaze est vaincu à 60 % des cibles (sa vie dans l'en-tête). Ni pourcentage ni étoiles ; la progression du morceau ne change pas.
  - Sauvegarde, sans migration : `profile.dojo = { prefs, best: { id: { points, combo, won } } }` (`store.dojoPrefs`, `setDojoPrefs`, `dojoBest`, `recordDojo`).
  - **« Dans la ferme de Mathurin »** (`catalogue/ferme.json`, traditionnel) : la version de base = premier couplet (la vache) ; la Complète enchaîne les quatre couplets cumulatifs (vache, cochon, canard, mouton, 88 mesures). `full.say` donne les annonces, `expand` les place, `checkSong` garde `cues`.
  - **2.19.1** : les groupes repliables (2.15.1) ne se repliaient pas, car `.cards`, `.compact` et `.rail` (grille ou flex) l'emportaient sur `hidden`. `theme.css` a maintenant `[hidden] { display: none !important; }`. Le test charge les vraies feuilles de style dans une iframe et lit `getComputedStyle` (tests.html ne charge aucun CSS : un test sur l'attribut `hidden` seul ne suffit pas).
  - **Mis de côté** (demande d'Axel) : le compagnon / avatar coach qui suit les touches. Puis le mode Studio et Famille.
- **Clavier cadré sur le morceau (2.20).** Spec `docs/superpowers/specs/2026-12-08-octave2-clavier-cadre-design.md`. Axel trouvait les touches trop petites au téléphone.
  - `ui/keyboard.js` `fitRange(midis, { min: 10, cap: 15 })` : de la note la plus grave à la plus aiguë (une note noire prend sa blanche voisine), une touche blanche de marge de chaque côté tant que le clavier garde au plus 15 blanches, au moins 10 blanches, entre 21 et 108 ; `null` sans notes (ancien cadre 48–72 / 36–84).
  - Décision d'Axel : cadré sur le **morceau entier** (version choisie, deux mains), pas sur l'étape. `mountPlayView({ span })` : play.js et loop.js passent la timeline entière, free.js et dojo.js la version choisie aux deux mains. Leçons : `lessonMidis(parts)` (expect, light, demo, rh/lh de tous les pas) pour le clavier de la leçon et ses exercices joués (`renderPlay` reçoit `span`).
  - Au téléphone : Au clair de la lune 10 touches de 41 px (avant 15 de 27) ; la leçon 1 (deux octaves) ne change pas. Rien ne change pour les lumières, le juge ni la sauvegarde.
- **Check-up et correctifs (2.20.1).** Spec `docs/superpowers/specs/2026-12-08-octave2-correctifs-2201-design.md`. Ordre validé par Axel : 2.20.1, puis le brainstorming de Famille et du mode Studio, avant la bascule.
  - **Pupitre** (`play/sheet.js`) : `beatUnits(tl, names)` donne 26 unités à la plus petite note avec les noms (16 sans), entre 22 et 104 par temps ; `perLineFor` et `layout` prennent `names`. Chaque ligne a sa vraie largeur (`lineWidth`) à la même échelle : la dernière ne garde que ses mesures, la première (levée) a une mesure de moins et se place à droite (retrait). Une ligne d'une portée fait 112 de haut (les noms des notes graves ne touchent plus les têtes).
  - **Bouton « Signaler »** : en haut à droite des écrans à onglets, en `position: absolute` (il défile avec la page) ; `.top` et `.songs-head` lui laissent 44 px (choix d'Axel).
  - `ui/dom.js` exporte `seg` et `prow` (avant, quatre copies dans free, dojo, pause et réglages du pupitre). La ligne Version passe en `stack` dès trois versions.
  - **`play.css`** (nouveau, chargé juste après styles.css) : l'écran de jeu, sorti de styles.css (399 → 328 lignes).
  - Code mort retiré : `hasFull`, `filterEntries`, `options`, `listSections`.
  - `qa/CASIO.md` : points périmés corrigés et une liste courte « Avant la bascule » (A à H) en tête. Aucun point n'était coché : demander à Axel de cocher.
  - **Attention** : dans le navigateur, un changement d'écran par le hash ne recharge pas les modules ; recharger la page après une modification de JS avant de faire une capture.
- **Collection de Léonard (2.21), livraison 1 sur 3.** Spec `docs/superpowers/specs/2026-12-08-octave2-collection-design.md`, plan `docs/superpowers/plans/2026-12-08-octave2-collection.md`. Livraison 2 : l'avatar de Léonard (fait, 2.22). Livraison 3 : l'espace parent, les vrais cadeaux, le code parent. Ensuite les mini-jeux (mode Gamer, échecs), puis la synchronisation et les défis.
  - **Enfant seulement.** Onglet Collection (`#collection`, album par séries) à la place de Famille, et boutique (`#boutique`, rayons Personnages, Couleurs, Mini-jeux « bientôt »). Adulte : rien ne change ; `#collection` et `#boutique` renvoient à l'accueil.
  - **Mannequin en blocs** (`ui/rig.js`, `figure(look, { mood, locked, label })`) : emplacements tête, chapeau, haut, jambes, chaussures, dos, main ; trois tons, contour `#17132B`, SVG sans id, silhouette verrouillée. Les pièces sont dans `ui/parts*.js`.
  - **36 personnages en 7 séries** (`rewards/collection.js` : `PRICE`, `RARITY`, `SERIES`, `CHARACTERS`, `portrait`), dont les 12 pièces d'échecs, à gagner au futur mini-jeu d'échecs (« bientôt »). Prix : commune 25, rare 60, couleur 40. Les légendaires ne s'achètent jamais : on les gagne en jouant (`rewards/earn.js`, `CONDITIONS`, `checkEarned`).
  - Boule et Kaze sont les Fondateurs : toujours possédés, jamais compagnon.
  - **Révélation** (`ui/reveal.js`, `revealNew`) à l'accueil, au résultat et dans l'album ; une seule à la fois.
  - **Compagnon** : il remplace Kaze sur la scène de l'accueil. **Couleur de l'appli** (enfant) : `data-accent` sur `<html>` (magenta, lave, glacier, jungle, or), `accentOf(store)` dans rewards/shop.js, règles dans theme.css. La pastille de pièces de l'accueil mène à la boutique.
  - **Pièces du dojo** (`rewards/shop.js`, `dojoCoins(points, firstWin, mode)`).
    - Combat (mode « rythme ») : `min(10, floor(points / 1000))` + 5 à la première victoire en Combat sur un morceau.
    - Entraînement (mode « attente », rien ne se rate) : `min(3, floor(points / 1000))`, jamais la prime.
    - `store.recordDojo(id, { …, mode })` garde `wonCombat` et `comboCombat` (champs facultatifs, lus avec des valeurs par défaut, sans migration). Alpha (`kaze-dojo`) et Lumen (`serie-dojo`, série de 30) ne se gagnent qu'en Combat : un ancien record de la 2.19 n'accorde rien.
  - **Couleur** : `accentOf(store)` est dans `rewards/shop.js` ; la boutique l'applique sur place (`data-accent`), sans `ctx.refresh()` qui remonterait la page.
  - **Sauvegarde, schéma 9** : `profile.collect = { owned, seen, companion, accent }` (`store-collect.js`, `to9`). « Remettre à zéro » efface aussi les pièces et la collection (l'écran Moi le dit).
  - **Respiration** des personnages seulement sur la scène, la feuille du compagnon et la révélation ; « Animations réduites » arrête tout.
- **L'avatar de Léonard (2.22).** Spec `docs/superpowers/specs/2026-12-14-octave2-avatar-design.md`, plan `docs/superpowers/plans/2026-12-14-octave2-avatar.md`. Enfant seulement ; l'adulte ne voit rien (son profil reçoit quand même `avatar`).
  - **Recette** : `profile.avatar = { skin, hair, hairColor, eyes, glasses, wear: { hat, top, legs, shoes, back, hand }, made }`, `wear[slot]` = null ou `{ key, color? }`. Sauvegarde schéma 10 (`to10`, `store-avatar.js` : réparation à la lecture, `setAvatar`).
  - **Garde-robe** (`rewards/wardrobe.js`) : pièces de départ + pièces prêtées par les personnages possédés (clé du premier prêteur ; exclusions tour, cheval, queue, pattes). `avatarLook` vérifie la possession à l'affichage : une pièce perdue retombe sur celle de départ, la clé reste sauvegardée. Rien ne s'achète dans l'atelier.
  - **Dessin** : `ui/avatar.js` (visage toujours humain, `avatarFigure(store, opts)`).
  - **Atelier** : route `#atelier` (`screens/atelier.js`, `ui/wardrobe-tiles.js`, `atelier.css`) ; un adulte est renvoyé à l'accueil.
  - **Où il apparaît** : pastille et scène de l'accueil, carte « Crée ton avatar » tant que `made` est faux, fête du résultat, en-tête du dojo (immobile, en miroir, face à Kaze), carte « Toi » de l'album, ligne « Mon avatar » de Moi. « Remettre à zéro » efface l'avatar. Rien ne bouge pendant un essai ; « Animations réduites » arrête tout.
- **Le morceau t'attend (2.23).** Spec `docs/superpowers/specs/2026-12-16-octave2-attente-design.md`, plan `docs/superpowers/plans/2026-12-16-octave2-attente.md`. Axel décrochait quand l'appli continuait sans lui.
  - **Gel** : en rythme, deux groupes de notes ratés de suite (un accord compte pour un) figent l'essai. Bandeau « Je t'attends : joue Mi » (`.tcard.stall`), touches attendues allumées (même si les lumières sont réduites), puis reprise au début de la mesure d'avant, avec le décompte, quand la bonne note (tout l'accord) est jouée. « Reprendre » de la Pause ferme aussi le gel ; « Plus lent » relance l'essai plus lentement. Les notes ratées restent ratées.
  - **Juge** : `missRun(since)` et `upcoming()`. **Vue** : options `waitOn`, `onStall`, `onStallEnd` ; `res.stalls = [{ bar }]`.
  - **Où** : étapes en rythme sous 100 % (`stallAllowed`), leçons et morceaux, adulte et enfant. Jamais à 100 % (`r100`, `lecture`), ni en retravail, au dojo, en boucle ou en jeu libre. Un essai figé n'est pas enregistré.
  - **Réglage** `input.wait` (« M'attendre si je me trompe », feuille Pause, adulte, d'appareil comme `fall` et `metro`, sans migration). L'enfant est toujours attendu.
  - **Bilan** : « Je t'ai attendu N fois », remarque du professeur (`stalledBars`, kind `stalled`), mesure faible, bouton « Travailler la mesure N » et, pour un morceau, lien « Travailler en boucle » (`#boucle-ID`).
  - **Étape `r70`** (rythme à 70 %) : morceaux adulte `attente, r70, r85, first85, lecture` ; leçons L16 à L19 adulte `md, mg, attente, r70, r85, r100`. Sauvegarde **schéma 11** (`to11`) : chez l'adulte, les étapes déjà passées avancent d'un cran (morceaux `stage >= 2`, L16–L19 `stage >= 4`) ; personne ne recule.

## Points ouverts
- À tester sur les vrais appareils : câble MIDI, duel, lié/détaché.
- **Git et publication.** Le dépôt est cloné dans `Desktop\Cowork IA\Octave`. Git vient de GitHub Desktop (`%LOCALAPPDATA%\GitHubDesktop\app-*\resources\app\git\cmd\git.exe`) .
  - Depuis le 4 décembre 2026, Claude peut aussi pousser (`git push origin main`). Axel est connecté à GitHub CLI (`C:\Program Files\GitHub CLI\gh.exe`, compte ClarkInvest), et le `~/.gitconfig` global utilise `gh auth git-credential` pour github.com.
  - Pousser sur `main` publie le site : demander l'accord d'Axel avant chaque publication.
  - Si le push échoue pour des identifiants, Axel relance `gh auth login` ; sinon il publie avec « Push origin » dans GitHub Desktop.
- **Serveur local sans cache** pour développer la v2 : `python v2/qa/serve.py`, puis http://localhost:8770/v2/.
- Le navigateur intégré de Claude refuse les service workers. Le mode hors ligne se vérifie donc sur le téléphone (voir `v2/qa/CASIO.md`).
