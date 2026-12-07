# Octave 2 · étape 3a : l'onglet Morceaux, Noël et les lumières qui s'éteignent

Version visée : 2.0.0-a5. C'est la première des deux livraisons de l'étape 3 (`refonte.md` § 7.1). La seconde (3b) apportera la boucle sur un passage, l'enregistrement et la courbe de progrès.

## Pourquoi
- L'onglet « Morceaux » affiche « Bientôt ». Axel et Léonard veulent jouer des morceaux en dehors des leçons, et **jouer des chants de Noël en famille avant le 25 décembre**.
- Le défaut principal de Piano LED : on recopie les lumières sans savoir quelle note on joue. Octave éteint donc les aides petit à petit, jusqu'à **la partition seule** (choix d'Axel du 7 décembre 2026).

## Objectifs
1. Un onglet Morceaux : la liste de tous les morceaux, jouables tout de suite. Rien n'est verrouillé.
2. Cinq chants de Noël du domaine public, en plus de « Jingle Bells ».
3. Des étapes par morceau, choisies par l'appli, où les lumières s'éteignent : toutes, puis la première note de chaque mesure, puis aucune, avec la partition seule à la fin.
4. La progression de chaque morceau est gardée, avec les 30 derniers essais (pour la courbe de 3b).

## Non-objectifs (pour cette livraison)
- Boucle, enregistrement, courbe, notes le plus souvent ratées à l'écran (3b).
- Filtres de la liste, import MIDI, mode « Libre » avec tous les réglages.
- Aucun changement des leçons, de l'accueil ni de l'univers enfant existant.

## Anti-objectifs
- Verrouiller un morceau, ou faire payer un morceau en pièces.
- Un morceau protégé livré avec l'appli (« Petit papa Noël », « Le petit renne au nez rouge », les paroles françaises de « Vive le vent » sont exclus).
- Une animation pendant un essai, en mode enfant (règle TDAH).
- Perdre une progression : le nouveau format passe par `migrate()`.

## Approches envisagées
- **A. Généraliser l'écran de jeu actuel (retenue).** `screens/play.js` reçoit un « morceau à jouer » (titre, partition, étapes, lecture et écriture de la progression, fin), fourni soit par une leçon, soit par le catalogue. Une seule logique de jeu, de cartes et de professeur. Coût : un petit adaptateur, et play.js doit rester sous 400 lignes.
- B. Un nouvel écran `screens/song.js`, copie adaptée de play.js. Plus rapide au début, mais deux logiques à maintenir et des corrections à faire deux fois. Écartée.
- C. Faire des morceaux de fausses leçons (dans `lessons/`). Mélange le cours et le jeu libre, et les étapes avec extinction des lumières n'ont rien à faire dans les leçons. Écartée.

## Ce qui est décidé

### Catalogue (`v2/songs/`)
- `songs/noel.js` : les nouveaux chants, au format de `music.js` (`id`, `title`, `by`, `level`, `tempo`, `rh`, `lh` facultatif, `bar`, `pickup`, `desc`, plus `season: 'noel'`).
  - « Douce nuit » (Franz Gruber, 1818), en 3/4, une version main droite et une version deux mains (basse simple).
  - « Il est né le divin enfant » (traditionnel).
  - « Mon beau sapin » (traditionnel), en 3/4.
  - « Les anges dans nos campagnes » (traditionnel).
  - « We Wish You a Merry Christmas » (traditionnel anglais), en 3/4.
  - Les mélodies sont transcrites par Claude depuis des airs du domaine public. Champ `by` : le compositeur avec l'année, ou « Traditionnel ».
- `songs/index.js` : le catalogue = `Music.SONGS` (les 12 morceaux existants, `music.js` n'est pas modifié) + `noel.js`. Fonctions `allSongs()`, `songById(id)`, `advice(song)`.
- **Tessiture.** Main droite entre Sol2 et Mi4 (MIDI 55 à 76, soit `G3` à `E5` dans la notation des morceaux) pour les nouveaux chants ; la vue de jeu élargit déjà le clavier du téléphone si un morceau dépasse 48–72.
- **Conseil de niveau.** `level` 1 : rien. 2 : « Conseillé après le chapitre 1 ». 3 : « Conseillé après le chapitre 2 ». Le morceau reste jouable.

### Écran Morceaux (`screens/songs.js`, route `#morceaux`)
- Section « Noël » en tête du 1er novembre au 6 janvier (ensuite, elle passe en fin de liste), puis les autres morceaux par niveau croissant.
- Chaque carte : titre, auteur, conseil de niveau éventuel, étoiles du morceau, et « Étape 2 sur 4 » si un morceau est commencé. Toucher la carte ouvre `#morceau-ID`.
- Même liste en mode enfant, avec le style enfant existant (pas de personnage animé dans la liste).

### Écran de jeu d'un morceau (route `#morceau-ID`, plein écran)
- C'est `screens/play.js` avec un adaptateur « morceau » (approche A). La croix ramène à `#morceaux`.
- **Étapes adulte** (nouvelles entrées de `lessons/stages.js`, ou un `songs/stages.js` qui les réutilise) :
  1. lent, en attente, toutes les lumières, noms et doigtés ;
  2. en rythme 85 %, toutes les lumières ;
  3. en rythme 85 %, **première note de chaque mesure** seulement (Casio et clavier à l'écran) ; noms et notes qui tombent gardés ;
  4. en rythme 100 %, **partition seule** : pas de lumières, pas de notes qui tombent, pas de noms ni de doigtés.
- **Étapes enfant** : 1. lent en attente ; 2. en rythme 85 %, le duel contre Kaze, à réussir deux fois (comme les leçons). Ensuite, « Défi bonus : lumières éteintes » = l'étape 3 adulte (première note de chaque mesure, 85 %), +5 pièces si réussie. La partition seule n'est pas proposée à Léonard pour l'instant.
- Validation d'une étape : comme les leçons, 2 étoiles au tempo prévu (le tempo ne compte pas en attente).
- **Étoiles du morceau** : celles de l'essai qui valide la dernière étape ; on garde le meilleur. En adulte, « Maîtrisé » = dernière étape validée à 95 % ou plus.
- La reprise : on revient à la dernière étape atteinte, comme dans les leçons.

### Vue de jeu (`play/view.js`)
- Nouvelle option `lights: 'all' | 'first' | 'none'` (défaut `'all'`). `'first'` : on n'allume que les notes qui commencent une mesure (le premier temps où une note démarre dans chaque mesure). `'none'` : rien ne s'allume, ni sur le Casio ni à l'écran.
- Nouvelle option `fall: true | false` (défaut `true`). Sans chute, la partition prend la place libérée.
- Le juge, le métronome et le professeur ne changent pas.

### Sauvegarde : schéma 3
- `migrate()` passe de 2 à 3 : chaque profil reçoit `songs: {}`. Rien n'est retiré.
- `songs[id] = { stage, passes, stars, best, at, tries }`, avec `tries` = les 30 derniers essais `{ at, acc, stage }` (le plus récent en premier).
- Les mesures ratées d'un morceau vont dans `weak` avec `lesson: 'morceau:ID'`.
- Nouvelles méthodes du store : `song(id)`, `setSongProgress(id, patch)`, `recordSong(id, { stars, best })`, `addTry(id, { acc, stage })`.

### Hors ligne et version
- Nouveaux fichiers dans `sw.js` (FILES), `tests/sw.test.js` (EXPECTED) et `tests.html`. Version 2.0.0-a5 dans `version.js`.

## Tests à écrire d'abord
- Catalogue : 18 morceaux, ids uniques, notes lisibles, tessiture des chants de Noël, `advice()`, ordre avec Noël en tête en décembre et à la fin en mars.
- Store : migration 2 → 3 sans perte, `tries` limité à 30, `recordSong` garde le meilleur.
- Étapes : 4 étapes adulte, 2 + bonus enfant, la dernière adulte sans lumières ni chute ni noms.
- Vue : `lights: 'first'` n'allume que les débuts de mesure ; `'none'` n'allume rien (Casio simulé compris) ; `fall: false` ne crée pas de canvas.
- Écran Morceaux : section Noël, carte commencée (« Étape 2 sur 4 »), lien vers `#morceau-ID`.
- Écran de jeu : la croix ramène à `#morceaux` ; une étape validée est sauvegardée dans `songs`, pas dans `lessons`.
- Routeur : `morceau` est une route plein écran.

## Laissé au constructeur
- Les transcriptions exactes des chants (tonalité choisie pour rester dans la tessiture) et les doigtés éventuels.
- Le détail visuel des cartes, dans le style existant (`.row`, `.lesson-card`, ivoire et ambre).
- Le découpage précis de play.js (adaptateur en paramètre ou petit module à part), tant qu'il reste sous 400 lignes.

## Choix de Claude, à vérifier par Axel
- La section Noël visible du 1er novembre au 6 janvier.
- Léonard n'a pas l'étape « partition seule » ; son défi bonus éteint les lumières sauf la première note de chaque mesure.
- « Maîtrisé » à 95 % sur la dernière étape.
