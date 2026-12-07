# Octave 2 · Apprendre un morceau par parties (2.11)

Première des quatre livraisons de la livraison 4 (demande d'Axel du 7 décembre 2026, découpage validé le même jour).

## Ce qui change pour l'élève
« Apprendre » un morceau (#apprendre-ID) commence par ses parties, puis passe au morceau entier.

- **Parties.** Le morceau est coupé en parties de 4 mesures (la levée va avec la partie 1, une dernière partie d'une seule mesure rejoint la précédente). Un morceau peut donner ses coupures à la main : `song.parts = [1, 7, 13]` (mesure de début de chaque partie). Un morceau de 6 mesures ou moins n'a pas de parties : rien ne change pour lui.
- **Adulte.** Pour chaque partie : lent en attente, puis en rythme à 85 %. À partir de la partie 2, on enchaîne aussi les parties 1 à N, en rythme à 85 % (sauf l'enchaînement complet, qui est l'étape suivante). Puis le morceau entier : 85 %, une lumière par mesure, sans aides (l'attente du morceau entier est sautée, les parties l'ont remplacée).
- **Enfant.** Chaque partie, lente en attente, est un défi court. Puis le morceau entier comme avant : attente, puis Kaze (85 %, deux fois).
- **En-tête.** « Partie 2 sur 4 · lent, en attente », « Parties 1 à 3 · en rythme, 85 % », puis « Étape 1 sur 3 · … ». Une pastille par partie, puis une par étape.
- **Passer les parties** (lien, adulte et enfant) : va directement au morceau entier.
- Dans une partie, les numéros de mesure restent ceux du morceau (remarques du professeur, mesures ratées, « Travailler la mesure 6 », numéros sur la partition).
- La page du morceau dit « 4 parties, puis 3 étapes », puis « Partie 2 sur 4 », puis « Étape 1 sur 3 ».

## Sauvegarde : schéma 6
- `songs[id].part` : nombre de pas de parties réussis (0 par défaut). `stage` garde son sens (étape du morceau entier).
- `to6` : un morceau déjà commencé (étape > 0 ou étoiles) reçoit `part = 99` : il n'a pas à refaire ses parties. Les autres morceaux, `part = 0`. Rien d'autre ne change.
- `setSongProgress({ part })` garde le maximum, comme `stage`.

## Code
- `songs/parts.js` (nouveau) : `partsOf(tl, starts)`, `learnPlan(song, kind)` (étapes des parties + étapes du morceau entier), `planIndex(plan, prog)` et `planProgress(plan, k)` (traduction entre l'indice de l'écran et la sauvegarde).
- `play/timeline.js` : `slice(tl, from, to, { keep: true })` garde les numéros de mesure et la levée (from = 0) ; `barBase` pour la partition.
- `screens/play.js` (`renderPiece`) : une étape peut porter `part`, `from`, `to`, `group` ; la vue, l'écoute, le bilan et les mesures ratées utilisent alors la partie ; option `skipParts`.
- `screens/song-play.js`, `screens/song-page.js` (`learnState`), `store.js` (schéma 6).
- Les leçons, le jeu libre, la boucle et le défi bonus ne changent pas.

## Tests (écrits d'abord)
- `tests/parts.test.js` : coupures (court, 16 mesures, 9 mesures, levée, coupures à la main), plan adulte et enfant, aller-retour indice ↔ sauvegarde, `slice` avec `keep`.
- `tests/store.test.js` : migration 5 → 6, `part` garde le maximum.
- `tests/song-play.test.js` : un morceau de 16 mesures commence par « Partie 1 sur 4 » avec 4 mesures à la vue ; une partie réussie avance ; la dernière partie mène au morceau entier (adulte : étape 1 sur 3) ; un morceau déjà commencé ne refait pas ses parties ; « Passer les parties » ; mesure ratée au vrai numéro.
- `tests/song-page.test.js` : textes de `learnState` avec parties.
