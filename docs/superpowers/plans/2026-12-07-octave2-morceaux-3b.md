# Étape 3b (boucle, enregistrement, progression) et boss vivant : plan

> Exécution : superpowers:executing-plans, dans la session, tests d'abord.

**Objectif :** livrer la spec `docs/superpowers/specs/2026-12-07-octave2-morceaux-3b-design.md` en 2.0.0-a7.
**Architecture :** de la logique pure testée (`play/loop.js`, `play/recorder.js`, `ui/progress-chart.js`, `ui/boss.js`), puis deux écrans de route (`#boucle-ID` dans `screens/loop.js`, `#ecoute-ID` et `#progres-ID` dans `screens/song-tools.js`) et des branchements dans `screens/play.js` (lien « Travailler », enregistrement, bandeau de Kaze) par des options de `piece`.
**Tests :** `v2/tests.html` (navigateur). Nouveaux fichiers de test : `loop`, `recorder`, `progress`, `boss`, `song-tools`.

## Contraintes globales
- engine.js et music.js ne changent pas. 400 lignes au plus par fichier.
- Les nouveaux fichiers vont dans `sw.js` FILES, `tests/sw.test.js` EXPECTED et `tests.html` FILES. Version 2.0.0-a7 dans `v2/version.js`.
- Tutoiement et français partout. Règle TDAH : rien ne bouge pendant un essai, rien au-dessus du clavier.

## Tâches
1. **Sauvegarde, schéma 5.** `SCHEMA = 5`, `to5` qui ne change que le numéro. `addTry(id, { acc, stage, f })` garde `f` s'il est fourni. Tests : neuve = 5, futur = 6, migration 4 → 5 avec les essais intacts, `f` gardé. Le morceau passe `f` (le facteur de l'essai) à `onTry`.
2. **Boucle (`play/loop.js`).**
   - `createLoopPace({ start = 0.7 })` renvoie `{ factor(), after(stars) }` : +0,05 si 2 étoiles ou plus (au plus 1), −0,05 après deux ratés de suite (au moins 0,5).
   - `defaultPassage(tl, weak)` renvoie `{ from, to }` : la mesure la plus ratée du morceau et la suivante, bornées à `tl.bars`, sinon `{ 1, 2 }`.
   - `loopCoins(passes)` : 1 pièce par 3 passages réussis, 5 au plus.
3. **Enregistrement (`play/recorder.js`).**
   - `createRecorder({ engine, now })` renvoie `{ start(t0), stop() }`, qui donne les notes `[m, débutMs, finMs]` relatives à t0.
   - `createRecordings(storage)` renvoie `{ keep(pid, sid, rec), get(pid, sid) }`, sous la clé `octave2.rec`, avec le dernier et le meilleur essai, 40 au plus en tout (le plus ancien part).
   - `scheduleNotes(notes, { sound, kb, later })` renvoie la durée en ms.
4. **Courbe (`ui/progress-chart.js`).**
   - `progressSummary(tries, { kid })` : record, moyenne des 5 derniers contre les 5 d'avant (adulte), phrase simple (enfant), message pour moins de 2 essais.
   - `progressChart(tries)` : SVG, le plus ancien à gauche, repères 80 % et 95 %, un point par essai avec un `<title>` (« 82 % à 75 % du tempo »).
5. **Boss (`ui/boss.js`).** `bossBar(total, { wins, need })` renvoie le HTML (portrait fixe de Kaze, barre de vie, marques des manches) ; `setLife(el, hits, total)` règle la largeur sans transition. Branché dans `renderPiece` pour le duel enfant : il se met à jour à chaque note juste (`onNote`), et le bilan dit « Touché ! » ou « Pas encore… ».
6. **Écrans et branchements.**
   - `renderPiece` reçoit `piece.tools` (morceaux seulement) :
     - lien « Travailler », qui ouvre une feuille avec trois choix (`#boucle-ID`, `#ecoute-ID`, `#progres-ID`) ;
     - enregistrement de chaque essai en rythme du morceau entier, avec la vue qui expose `t0()` ;
     - lien « Réécouter » sur la carte de bilan.
   - `screens/loop.js` : sélecteurs de mesures, puis boucle en rythme ; « Arrêter » donne un bilan et ramène au morceau.
   - `screens/song-tools.js` : écoute (dernier, meilleur, le modèle puis moi) et progression (résumé et courbe).
   - Routes dans `main.js`.
7. **Vérification.** tests.html au vert, captures en 412×915 et en tablette, points du Casio dans `CASIO.md`, mise à jour de CLAUDE.md.
