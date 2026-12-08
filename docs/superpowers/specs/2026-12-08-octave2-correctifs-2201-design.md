# Octave 2.20.1 : correctifs du check-up

Le check-up du 8 décembre 2026 (493 tests verts, parcours en 412×915 et en tablette) a relevé quelques défauts. Axel a validé : 2.20.1 d'abord, puis le brainstorming de Famille et du mode Studio.

## 1. Pupitre : noms qui se chevauchent, mesures vides
- **Cause.** `beatUnits` donnait 14 unités à la plus petite note (28 par temps pour des croches), alors qu'un nom (« Ré », « Sol♯ ») en demande plus de 20. De plus, le plafond de 56 unités par temps écrasait les doubles croches.
- **Correction.** La plus petite note reçoit 26 unités avec les noms, 16 sans (`beatUnits(tl, names)`), entre 22 et 104 par temps. `perLineFor(width, tl, zoom, names)` en tient compte : moins de mesures par ligne, mais lisibles.
- **Dernière ligne.** Elle ne garde que ses mesures (`per` et `s1` raccourcis), comme sur une partition papier : la ligne est plus courte (`width` en %, même hauteur), et il n'y a plus de mesures vides avant la barre de fin. Le curseur du défilement suit, car il lit `per` et `s1` de chaque ligne.

## 2. Bouton « Signaler un problème »
Choix d'Axel : il quitte le bas de l'écran et va **en haut à droite** des écrans à onglets, sans être fixé : il défile avec la page et ne cache plus rien. Les en-têtes qui avaient déjà quelque chose à droite (pièces de l'enfant, bouton Catalogue) se décalent pour lui laisser la place. On le trouve toujours aussi dans Moi et la feuille Pause.

## 3. Mises en page au téléphone
- **Réglages de Jouer et du dojo.** La ligne Version passe sous son titre, avec ses boutons sur une seule ligne (`stack`), aussi pour l'enfant.
- **Code en double.** Les quatre copies de `seg` (free, dojo, pause, réglages du pupitre) et les deux de `row` sont réunies dans `ui/dom.js` (`seg`, `prow`).
- **Apprendre.** Au téléphone, les liens du bas (« Travailler », « Passer les parties ») vont sur leur propre ligne, sous « Écouter d'abord » et « Jouer ».

## 4. Auteur
La carte du catalogue en rangée affichait `author` (court, pour le tri : « Pierpont ») au lieu de `by` (« J. Pierpont (1857) »), comme partout ailleurs.

## 5. Ménage
- Code mort retiré : `hasFull` (songs/full.js), `filterEntries` et `options` (songs/catalog.js, anciens filtres d'avant 2.15), `listSections` (songs/index.js), avec leurs tests.
- `styles.css` (399 lignes) : les styles des écrans de jeu passent dans un nouveau fichier `play.css`, ajouté à index.html et au service worker.
- `qa/CASIO.md` : points périmés corrigés (canal 1, recherche à la place des filtres, 33 morceaux, étape 4 avec chute), et une liste courte « Avant la bascule » en tête.

## Ce qui ne change pas
Sauvegarde (pas de migration), juge, lumières, contenu des morceaux.
