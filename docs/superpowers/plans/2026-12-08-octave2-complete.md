# Octave 2.17, la version Complète : plan

> Exécution native (Claude dans la session, sans agents), tests d'abord, dans `v2/tests.html`.

**But :** une version Complète (`ID~c`, deux mains, forme longue) pour 12 morceaux, dans Apprendre, Jouer, Travailler et le pupitre.
**Architecture :** `songs/full.js` déroule `song.full` en un morceau `ID~c` que `songById` rend ; le reste de l'appli le traite comme un morceau.
**Spec :** `docs/superpowers/specs/2026-12-08-octave2-complete-design.md`

## Contraintes
- 400 lignes au plus par fichier ; music.js intact ; tutoiement ; version dans `v2/version.js` seulement (2.17).
- Main droite 48–81, main gauche 36–62 ; licences « Domaine public » ou « Création Octave » + « Écrit pour Octave ».

## Points d'attention
- Un morceau du tiroir sans `full` (téléchargé avant 2.17) : pas de Complète, pas d'erreur ; il est retéléchargé si l'index a un `rev` plus grand.
- `songById('rien~c')`, `songById('lune2~c')` (pas de full) : `null`, l'écran revient à `#morceaux`.
- Préférences gardées `free.lvl = -1` ou `sheet.lvl = -1` sur un morceau sans Complète : retour à l'original.
- Un `full` abîmé (section inconnue dans `form`, mains de durées différentes) : `checkSong` le retire, le morceau reste.
- Retour depuis `#apprendre-ID~c`, `#boucle-ID~c`, `#ecoute-ID~c` : la page de `ID`.

### Tâche 1 : `songs/full.js`, `checkSong`, `songById`, `versions`
- Tests (`tests/full.test.js`) : `expand` déroule A A B A avec la levée ; `spans` = premières apparitions, levée dans la 1ʳᵉ, section > 8 mesures coupée par 4 ; `fullOf` → id `x~c`, `base`, titre « · Complète », level +1 ; `checkSong` garde un `full` correct, retire un `full` abîmé, garde `rev` ; `songById('lune~c')` ; `versions(s)[0].lvl === -1` et `versionLabel(-1) === 'Complète'` ; `baseId`, `songPage`.
- Code : `expand(song)`, `fullOf(song)`, `FULL` (music.js), `checkFull(raw)` dans full.js ; `checkSong` appelle `checkFull` ; `songById` et `baseId`/`songPage` dans songs/index.js ; `versions` dans simplify.js.

### Tâche 2 : parties, sauvegarde, synchronisation
- Tests : `learnPlan(full)` suit `spans` ; `migrate` schéma 7 → 8 sans rien changer d'autre ; `setSheetPrefs({lvl:-1})` ; `syncMissing` retélécharge un morceau dont `rev` est plus ancien.
- Code : parts.js, store.js (`SCHEMA = 8`, `to8`), catalog.js (`checkEntry` garde `rev`, `syncMissing` lit toujours l'index quand le tiroir n'est pas vide).

### Tâche 3 : écrans
- Tests : page du morceau (adulte : bouton `#learn-full`, état, conseil ; enfant : pas de bouton) ; Jouer propose « Complète », essai en rythme → `addTry('x~c')` ; pupitre « Complète » ; `#apprendre-x~c` revient à `#morceau-x`.
- Code : song-page.js, free.js, partition.js, song-play.js, loop.js, song-tools.js ; partage des signalements en `.txt`.

### Tâche 4 : les arrangements
- Test « vraies Complètes » : les 12 morceaux ont leur Complète, avec les règles de la spec.
- Fichiers du catalogue (`full`, `rev: 2`), index (`rev: 2`), `FULL` de full.js.

### Tâche 5 : vérification et livraison
- `v2/tests.html` tout vert ; `node --check` sur chaque fichier modifié ; parcours en 412×915 et en tablette (captures) ; CLAUDE.md, CASIO.md, version 2.17 ; commit et push.
