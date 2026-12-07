# Octave 2 · 2.12 : le catalogue à télécharger

Validé par Axel le 7 décembre 2026 (livraison 4, deuxième des quatre).

## But
- Chaque profil a **sa liste « Mes morceaux »**. L'onglet Morceaux ne montre plus que cette liste.
- Un écran **Catalogue** (`#catalogue`) montre tous les morceaux disponibles. On les filtre par genre, difficulté et auteur, et on les ajoute à sa liste.
- Les morceaux qui ne sont pas dans l'appli se **téléchargent**, un fichier par morceau. Ensuite, ils marchent hors ligne.
- Chaque morceau garde une trace de son origine (`source`, `licence`, `arrangement`). L'import MIDI pourra ainsi se brancher plus tard sur la même liste.

## Données
- **`v2/catalogue/index.json`** : `{ "version": 1, "songs": [entrée…] }`. Une entrée contient : `id`, `title`, `by`, `author`, `genre`, `level` (1 à 4), `hands` (1 ou 2), `file`, `source`, `licence` et, au besoin, `arrangement`.
- **`v2/catalogue/<id>.json`** : le morceau au format de music.js (`rh`, `lh`, `tempo`, `bar`, `pickup`, `key`, `desc`, `season`, `kind`, `parts`), avec les mêmes champs que l'entrée.
- **Les 12 morceaux de music.js** restent dans l'appli (music.js n'est pas modifié). Leur genre, leur auteur et leur licence sont écrits dans `songs/catalog.js` (`BUILTIN`).
- **Les 6 chants de Noël** quittent `songs/noel.js`, qui est supprimé, et deviennent 6 fichiers du catalogue. Leurs identifiants ne changent pas : les progressions sont gardées.
- **Genres** : Classique, Traditionnel, Noël, Électro, Groove pop, Exercices.
- **Difficultés** : Débutant, Intermédiaire, Avancé, Expert (les mots des paliers).
- **Validation** (`checkSong`) :
  - l'identifiant est en `[a-z0-9]`, de 2 à 40 caractères (pas de `-` ni de `~`, réservés aux routes et aux versions) ;
  - le titre est présent ;
  - `rh` se lit avec `Music.parse` et contient au moins une note, et `lh` se lit aussi s'il est présent ;
  - le tempo va de 30 à 240, la mesure de 2 à 6 temps, la levée est plus courte qu'une mesure, la difficulté va de 1 à 4 ;
  - le genre est connu, la source et la licence sont présentes.
  - Seuls les champs connus sont gardés. Un fichier refusé n'est jamais rangé.

## Rangement dans le téléphone
- **Tiroir `octave2.songs`** (`songs/library.js`) : `{ v: 1, songs: { id: morceau } }`, commun aux profils. Il est lu de façon synchrone, et `songById` y trouve les morceaux téléchargés.
- **Tiroir abîmé** : il repart à vide sans toucher `octave2`. Un morceau abîmé à l'intérieur est ignoré.
- **Pourquoi pas le service worker** : il ne marche pas dans le navigateur de Claude. Le tiroir marche partout, et on peut le vérifier.
- `catalogue/index.json` est ajouté à la liste `FILES` de sw.js : le catalogue s'ouvre hors ligne avec la dernière liste.

## Sauvegarde, schéma 7
- `profile.mine` est la liste des identifiants, dans l'ordre d'ajout.
- `to7` donne à chaque profil les 18 morceaux de départ (`STARTER`), plus tout morceau déjà commencé (`songs`, sans le `~fN` des versions simplifiées).
- Un nouveau profil reçoit aussi `STARTER`. « Recommencer à zéro » garde la liste.
- `store.mine()`, `addMine(id)` (sans doublon) et `removeMine(id)`.
- Retirer un morceau ne touche pas à sa progression : s'il est ajouté à nouveau, on retrouve tout.

## Écrans
- **Mes morceaux** (`#morceaux`) :
  - titre « Mes morceaux » et bouton **Catalogue** ;
  - sections comme avant (Noël en tête pendant la saison), limitées à la liste du profil ;
  - les morceaux de la liste pas encore téléchargés sont annoncés (« 6 morceaux à télécharger »), avec le bouton **Télécharger** ; hors ligne, un message le dit ;
  - liste vide : « Ta liste est vide », avec le lien vers le catalogue.
- **Catalogue** (`#catalogue`, onglet Morceaux) :
  - adulte : trois rangées de filtres (Genre, Difficulté, Auteur), « Tous » par défaut, seulement les valeurs présentes ;
  - enfant : le filtre Genre seulement ;
  - une carte par morceau : titre, auteur, genre, difficulté, une ou deux mains, licence, et le bouton **Ajouter** (« Téléchargement… », puis « Dans mes morceaux », un lien vers la page du morceau) ;
  - les morceaux de l'appli s'affichent tout de suite ; ceux du catalogue en ligne arrivent ensuite. Hors ligne, et sans liste en cache, on voit le message « Connecte-toi pour voir tout le catalogue ; tes morceaux marchent sans réseau ».
  - En cas d'échec d'un ajout, on voit le message « Pas de réseau, réessaie » et rien n'est ajouté.
- **Page d'un morceau** : un lien **Retirer de mes morceaux**, qui retire puis revient à `#morceaux`. S'il est dans la liste, il est retiré.
- **Au démarrage**, en ligne, l'appli télécharge sans bruit les morceaux des listes qui manquent (`syncMissing`). Si l'onglet Morceaux est ouvert, il se rafraîchit.

## Modules
- `songs/library.js` (le tiroir), `songs/catalog.js` (genres, `BUILTIN`, `checkSong`, `fetchIndex`, `download`, `entries`, `filterEntries`, `options`, `missingIds`, `syncMissing`) et `screens/catalogue.js`.
- `songs/index.js` : `allSongs(lib)` = music.js + le tiroir ; `listSections(date, ids)`.

## Tests (écrits d'abord)
- `catalog.test.js` :
  - `checkSong` accepte les bons fichiers et refuse les mauvais ;
  - téléchargement avec un faux réseau : rangé, refusé, réseau coupé ;
  - fusion et filtres ;
  - `missingIds` et `syncMissing` ;
  - les vrais fichiers de `v2/catalogue/` se lisent et respectent les règles des chants de Noël.
- `store.test.js` : migration 6 → 7, nouveau profil, ajout et retrait, profils séparés.
- `songs.test.js` et `songs-screen.test.js` : la liste du profil, les morceaux à télécharger, la liste vide.
- `catalogue-screen.test.js` : filtres adulte et enfant, Ajouter (morceau de l'appli et morceau téléchargé), échec réseau.
- `song-page.test.js` : Retirer de mes morceaux.
- `sw.test.js` : nouveaux fichiers, noel.js retiré.
