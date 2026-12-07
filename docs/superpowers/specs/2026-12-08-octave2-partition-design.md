# Octave 2.16 : le mode Partition et le métronome réglable

Demande d'Axel (7 et 8 décembre 2026) : sur la page du morceau, la partition seule, sans notes qui tombent, avec un métronome réglable. Deux façons de la lire :
- **Défilement** : la partition avance toute seule au tempo ;
- **Pages** : la partition en page complète, comme sur papier ; on tourne les pages soi-même.

Pour travailler librement, surtout sur la tablette.

## Où
- La page du morceau a un troisième choix, « Partition » (adulte seulement : Léonard ne lit pas encore la partition).
- Il ouvre la route plein écran `#partition-ID` (`screens/partition.js`). Il n'y a ni étoiles ni jugement : c'est un pupitre, on joue sur le Casio.

## Mise en page (`play/sheet.js`, logique pure)
- `layout(tl, perLine)` : la partition est coupée en lignes de `perLine` mesures ; la levée va avec la première ligne. Chaque ligne a `s0` et `s1` (en temps), `from` et `to` (les mesures).
- `beatUnits(tl)` : la place d'un temps suit la plus petite valeur du morceau (de 22 à 56 unités), pour que les croches et leurs noms ne se touchent pas.
- `perLineFor(width, tl, zoom)` : autant de mesures qu'il en tient (1,05 px par unité sur le téléphone, 1,5 sur la tablette). En 4/4 et en noires : 3 mesures sur le téléphone, 4 sur la tablette en portrait, 8 en paysage. Réglage « Taille » (Petite, Moyenne, Grande).
- `lineSvg(tl, line, opts)` : chaque ligne a sa clé, les numéros de mesure et une barre de fin. Le papier est ivoire, avec les noms des notes (réglage) et les doigtés.
- `paginate(lines, perPage)` découpe les lignes en pages ; `linesPerPage(height, ratio, width)` dit combien de lignes tiennent.
- `cursorAt(lines, tBeats)` donne la ligne et la position (de 0 à 1) du curseur.

## Défilement
- Lecture, pause et « Recommencer ». Le décompte du métronome précède le départ.
- Le curseur avance au tempo, et la ligne en cours reste dans le tiers haut de l'écran (défilement doux).
- La pause fige tout ; la reprise repart de la mesure en cours, avec le décompte.

## Pages
- Une page remplit l'écran : autant de lignes que la hauteur le permet.
- Pour tourner les pages :
  - les boutons « ‹ » et « › » ;
  - toucher le bord gauche ou droit de la page ;
  - balayer ;
  - le clavier : flèches, Page suivante / Page précédente, Espace. Les pédales tourne-page Bluetooth envoient ces touches.
- « Page 2 sur 5 » est affiché. Le métronome peut tourner pendant que tu lis.

## Métronome réglable (`play/metronome.js`)
- `start(atMs, beatMs, perBar, { count, accent, volume })` :
  - `count` : mesures de décompte (0 à 4, 1 par défaut) ;
  - `accent` : le premier temps plus aigu (oui par défaut) ;
  - `volume` : de 0 à 1.
- Les anciens appels ne changent pas.
- **Tempo** : de 30 à 200 BPM, avec un curseur et − / +. Le tempo du morceau est proposé par défaut, et « Tempo du morceau » y revient.

## Réglages (feuille « Réglages » du pupitre)
- Mode (Défilement / Pages), version (Original, Facile, Très facile), tempo, métronome (oui / non), décompte, accent, volume, noms des notes.
- **Sauvegarde** : `profile.sheet = { mode, lvl, metro, count, accent, volume, names, bpm: { id: n } }`. Ce sont des valeurs par défaut sans migration, comme `free`. `store.sheetPrefs()` et `setSheetPrefs(patch)` refusent les valeurs hors limites. Le tempo est gardé morceau par morceau.

## Tests d'abord
- **sheet** : lignes et levée, nombre de mesures par largeur, pages, curseur, SVG d'une ligne (clé, barres, numéros).
- **metronome** : décompte de 0 à 2 mesures, accent, volume.
- **store** : `sheetPrefs`.
- **Écran** :
  - les deux modes et les pages (boutons, touches, bords) ;
  - lecture et pause du défilement ;
  - les réglages gardés ;
  - le bouton « Partition » de la page du morceau (absent pour l'enfant).
- **main / sw** : la route `partition`, les nouveaux fichiers.
