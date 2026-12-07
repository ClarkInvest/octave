# Octave 2 · étape 3a (Morceaux) : plan de travail

> Exécution en ligne (executing-plans), tests d'abord à chaque tâche. Cases à cocher pour le suivi.

**But.** L'onglet Morceaux avec les chants de Noël et des étapes où les lumières s'éteignent jusqu'à la partition seule (2.0.0-a5).

**Architecture.** Le catalogue est dans `v2/songs/` : `Music.SONGS` reste intact, et `songs/noel.js` s'y ajoute. `screens/play.js` exporte `renderPiece(root, ctx, piece)` : une leçon et un morceau deviennent chacun un « morceau à jouer ». La vue de jeu reçoit deux options, `lights` et `fall`. La sauvegarde passe au schéma 3.

**Spec.** `docs/superpowers/specs/2026-12-07-octave2-morceaux-design.md`

## Contraintes globales
- Modules ES natifs, sans compilation, 400 lignes au plus par fichier ; `engine.js` et `music.js` ne sont pas modifiés.
- Tutoiement, français ; morceaux livrés du domaine public ou « Création Octave ».
- Aucune progression perdue : schéma 3 par `migrate()`.
- Tout nouveau fichier va dans `sw.js` FILES, `tests/sw.test.js` EXPECTED, et son test dans `tests.html`.
- Rien n'apparaît ni ne bouge pendant un essai en mode enfant.

## Points à surveiller (non couverts par une tâche seule)
1. Une sauvegarde schéma 2 avec des leçons commencées : après migration, les leçons sont identiques et `songs` vaut `{}`.
2. La première note d'une mesure qui est un accord ou deux mains ensemble : toutes ses notes s'allument en mode `first`.
3. Un morceau avec levée (`pickup`, « Lettre à Élise ») : la mesure 0 compte comme une mesure pour `first`.
4. Le défi bonus enfant d'un morceau ne doit pas réécrire les étoiles ni l'étape du morceau.
5. Les ids de leçons (`L1`…) et de morceaux (`lune`…) ne se mélangent pas dans le résultat (`#resultat-ID`).

---

### Tâche 1 : catalogue et chants de Noël
**Fichiers :** créer `v2/songs/noel.js`, `v2/songs/index.js`, `v2/tests/songs.test.js`.
- Produit : `NOEL` (tableau au format de `music.js`, avec `season: 'noel'`), `allSongs()`, `songById(id)`, `advice(song)` → `''` | `'Conseillé après le chapitre 1'` | `'Conseillé après le chapitre 2'`, `listSections(date)` → `[{ title, songs }]` (Noël en tête du 1er novembre au 6 janvier, à la fin sinon ; les autres par `level` croissant).
- Tests : 18 morceaux, ids uniques ; chaque `rh`/`lh` se lit avec `Music.parse` ; mesures pleines (la durée totale moins la levée est un multiple de `bar`) ; main droite des chants de Noël entre 55 et 76 ; `advice` par niveau ; `listSections(new Date(2026, 11, 7))[0].title === 'Noël'` et `listSections(new Date(2027, 2, 1))` place Noël en dernier.
- Les mélodies sont vérifiées sur une source publique avant d'être écrites.

### Tâche 2 : sauvegarde, schéma 3
**Fichiers :** `v2/store.js`, `v2/tests/store.test.js`.
- Produit : `SCHEMA = 3`, `to3(data)` (ajoute `songs: {}` à chaque profil), `store.song(id)` → `{ stage, passes, stars, best, at, tries }`, `setSongProgress(id, { stage, passes })` (stage garde le max), `recordSong(id, { stars, best })` (garde le meilleur), `addTry(id, { acc, stage })` (30 au plus, le plus récent en premier). `resetProfile` remet `songs` à `{}`.
- Tests : migration 2 → 3 (leçons identiques, `songs` vide) ; un nouveau profil a `songs: {}` ; `tries` limité à 30 ; `recordSong` garde le meilleur ; les tests existants de schéma 2 sont adaptés (venue du futur = schéma 4).

### Tâche 3 : étapes et vue de jeu
**Fichiers :** `v2/lessons/stages.js`, `v2/play/view.js`, `v2/styles.css`, `v2/tests/play-view.test.js`, `v2/tests/songs.test.js`.
- Produit : `STAGES.first85 = { mode: 'rythme', factor: 0.85, names: true, fingers: false, lights: 'first', label: 'en rythme, une lumière par mesure' }`, `STAGES.lecture = { mode: 'rythme', factor: 1, names: false, fingers: false, lights: 'none', fall: false, label: 'partition seule' }`, `songStagesFor(kind)` → adulte `attente, r85, first85, lecture`, enfant `attente, r85`. `firstOfBars(tl)` → ensemble des indices `i` des notes qui commencent leur mesure.
- Vue : options `lights = 'all'` et `fall = true`. En `first`, `lightUp` ne garde que les notes de `firstOfBars` (liste vide = tout éteint). En `none`, rien ne s'allume. Sans chute, pas de `.fall-box` ni de canvas, classe `.play.no-fall` (la partition prend la hauteur libre).
- Tests : `firstOfBars` sur un morceau 4/4 simple, avec accord et avec levée ; vue `first` (lumières factices : seules les notes de début de mesure sont montrées) ; vue `none` (aucun `show` non vide) ; `fall: false` (pas de canvas, essai qui se termine quand même).

### Tâche 4 : écran de jeu généralisé, route et résultat
**Fichiers :** `v2/screens/play.js`, créer `v2/screens/song-play.js`, `v2/screens/result.js`, `v2/main.js`, `v2/tests/song-play.test.js`, `v2/tests/router.test.js`.
- Produit : `renderPiece(root, ctx, piece)` avec `piece = { id, song, stages, bonusStages, need, progress(), setProgress(p), weakKey, onTry(acc, stageIndex), finish(stars, acc), exit }`. `render(root, ctx, id)` (leçons) construit cette pièce sans changer son comportement. `song-play.js` construit la pièce d'un morceau : étapes `songStagesFor`, bonus enfant `[STAGES.first85]`, `weakKey 'morceau:ID'`, `onTry` → `store.addTry` (hors retravail), `finish` → `recordSong`, `sessionStorage octave2.last = { id, song: true, stars, accuracy }`, puis `#resultat-ID` ; `exit = '#morceaux'`.
- `result.js` : si `last.song`, titre « Morceau réussi » / « Parfait », bouton « Retour aux morceaux », lien « Rejouer » vers `#morceau-ID`, et pour l'enfant « Défi bonus : lumières éteintes ».
- Route `morceau` (plein écran) dans `main.js`.
- Tests : les tests de `play-screen.test.js` passent sans changement ; un morceau adulte valide l'étape 1 dans `songs` (pas dans `lessons`) et ajoute un essai ; l'étape 4 monte la vue avec `lights: 'none'` et `fall: false` ; la croix ramène à `#morceaux` ; enfant : bonus = une étape `first85`, +5 pièces, étoiles inchangées ; résultat d'un morceau ; routeur.

### Tâche 5 : écran Morceaux
**Fichiers :** créer `v2/screens/songs.js`, `v2/main.js` (`morceaux: songs`), `v2/styles.css`, `v2/tests/songs-screen.test.js`.
- Produit : liste par sections (`listSections(ctx.now?.() || new Date())`), carte = lien `#morceau-ID` avec titre, auteur, conseil, étoiles, « Étape N sur M » si commencé, « Maîtrisé » (adulte, dernière étape validée et `best >= 0.95`).
- Tests : section Noël en tête en décembre ; carte commencée ; « Maîtrisé » ; lien.

### Tâche 6 : vérification, version, documentation, commit
- Tests complets dans `tests.html`, parcours à 412×915 et 1340×800 (liste, morceau à l'étape « partition seule », résultat), captures dans `v2/qa/captures/morceaux/`.
- Version 2.0.0-a5, points de CASIO.md, note dans CLAUDE.md, commit. Demander à Axel avant de publier.
