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
1. **Avant de coder** : vérifier les skills disponibles, présenter le plan et **attendre sa validation**.
2. **Démarche superpowers** :
   - brainstorming ;
   - court document de design dans `docs/superpowers/specs/` ;
   - tests écrits d'abord ;
   - vérification réelle (tests + captures d'écran) avant d'annoncer un succès.
3. **Ne jamais perdre une progression déjà faite** : profils, records, parcours, pièces, trophées. Toute évolution du format de sauvegarde passe par une migration.
4. **Droit d'auteur** : aucune mélodie protégée. Uniquement des créations originales (« Création Octave ») ou le domaine public.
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

## Points ouverts
- À tester sur les vrais appareils : câble MIDI, duel, lié/détaché.
- Axel trouve encore les cours pas assez simples à suivre. Prochaine étape envisagée : évaluation complète et proposition de refonte (voir `docs/PROMPT-evaluation-refonte.md`).
