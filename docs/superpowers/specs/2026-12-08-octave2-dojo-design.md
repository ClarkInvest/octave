# Octave 2.19 : le dojo de Kaze, la ligne remontée, la notation douce et la ferme de Mathurin

Validé par Axel le 8 décembre 2026 (« Partout » pour la ligne ; le compagnon est laissé de côté pour l'instant).

## Pourquoi
Léonard (7 ans) joue peu : il veut aller vite, que ce soit facile, s'énerve à chaque faute et veut 100 %. Le côté « exercice » l'ennuie ; il aime voir et entendre qu'il fait quelque chose. Il joue le premier couplet de « la ferme » et veut la suite.

## Buts, non-buts, anti-buts
- **Ligne de frappe remontée, partout** (leçons, morceaux, Jouer, boucle, dojo) : la ligne est tracée à 18 % de la hauteur de la chute au-dessus du clavier (au moins 36 px). Une note atteint la ligne à l'instant où il faut la jouer ; une note non jouée continue dans la marge en s'effaçant.
- **Notation douce pour l'enfant, partout** : en rythme, « juste » jusqu'à ±200 ms (au lieu de 150), « décalée » jusqu'à ±350 ms ; une note longue relâchée trop tôt n'est plus pénalisée. L'adulte ne change pas.
- **Le dojo de Kaze**, route `#dojo-ID`, pour l'enfant et l'adulte : bouton « Dojo » sur la page du morceau ; carte « Le dojo » sous la leçon à l'accueil enfant (petite exception assumée à « un seul bouton »).
- Non-buts : le compagnon (Boule qui tire) ; des pièces au dojo ; les animations au-dessus du clavier hors du dojo.
- Anti-but : un dojo où une faute « punit ». Une note ratée laisse passer la cible, rien d'autre.

## Le dojo
- **Réglages avant de jouer** (gardés par profil, `profile.dojo.prefs`) : version (Normal/Original, Facile, Très facile, Complète), mains (Droite, Les deux ; Droite par défaut, seulement si le morceau a deux mains), mode **Entraînement** (la cible attend sur la ligne, comme « attente ») ou **Combat** (en rythme), vitesse en Combat (Plus lent / Plus vite, 50 à 120 %, par 10 % ; 80 % par défaut pour l'enfant, 100 % pour l'adulte).
- **Décompte « 3, 2, 1, Go ! »** en grand. Combat : calé sur la mesure de décompte du métronome (les 4 temps d'une mesure à 4 temps affichent 3, 2, 1, Go !). Entraînement : 4 × 600 ms avant le départ.
- **Pendant la partie** (canvas de la chute, `play/dojo-fall.js`, même interface que `createFall`) : chaque note est une cible (lanterne ambre à droite, drone cyan à gauche) qui descend dans le couloir de sa touche. Une bonne note lance un shuriken depuis la ligne, dans le couloir de la touche, qui touche la cible : éclat et petit son. Tir doré : en Combat, note « juste » (grade good) ; en Entraînement, note juste du premier coup. Une note ratée : la cible passe en grisé.
- **Score** (`play/dojo-score.js`, pur) : 100 points par cible, 150 pour un tir doré, multipliés par la série : ×1, ×2 à partir de 10 de suite, ×3 à 20, ×4 à 30. Une cible ratée remet la série à zéro ; une fausse note ne la casse pas. Pas de pourcentage.
- **Kaze** dans l'en-tête (`ui/boss.js`, `bossBar` / `setLife`) : sa vie baisse à chaque cible touchée ; il est vaincu à 60 % des cibles touchées.
- **Fin** : score, meilleure série, tirs dorés, « Kaze est vaincu ! » ou « Kaze t'attend : reviens t'entraîner ! », « Nouveau record ! ». Boutons Rejouer, Réglages, Retour au morceau.
- **Pendant la partie, ça bouge exprès** (règle TDAH levée pour le dojo seulement). « Animations réduites » : cibles et éclats restent, sans secousse ni traînée.
- **Annonces** : un morceau peut porter `cues: [{ bar, text }]` ; le dojo les lit à voix haute au début de la mesure (ferme de Mathurin : « La vache ! »…).
- Pause : la feuille Pause habituelle n'est pas reprise ; le bouton pause fige la partie, « Reprendre » ou « Quitter ».

## La ferme de Mathurin
Version française de « Old MacDonald », traditionnelle (domaine public), arrangement de Claude, en sol majeur sans fa dièse (mélodie Ré 4 à Si 4), 4 temps, tempo 112. Catalogue, genre Traditionnel, difficulté 1, `rev: 1`. Original = le couplet de la vache (16 mesures, deux mains simples). Complète = quatre couplets cumulatifs (vache, cochon, canard, mouton) : sections A (8 mesures, jusqu'à « avec un »), X (un animal suivi d'un autre), Y (le dernier animal), Z (la fin, 4 mesures), forme `A Y Z A X Y Z A X X Y Z A X X X Y Z`. `full.cues` : une annonce par couplet, au début de chaque A.

## Sauvegarde
`profile.dojo = { prefs, best: { ID: { points, combo, won, at } } }`, lu avec des valeurs par défaut, sans migration (comme `free`, `lists`, `sheet`). `store.dojoPrefs`, `setDojoPrefs`, `dojoBest(id)`, `recordDojo(id, { points, combo, won })` (garde le meilleur score ; `won` reste vrai une fois gagné).

## Le code
- `play/fall.js` : ligne remontée (`lineY`). `play/judge.js` : `createRhythmJudge(tl, { kid })`, `grade(delta, src, kid)`, `noteScore(r, kid)`. `play/view.js` : options `kid` et `fall` (fabrique), relaie `kid` au juge ; `tBeats()` exposé.
- `play/dojo-score.js` (`createTally`, `multiplier`), `play/dojo-fall.js` (cibles, shurikens, éclats, décompte), `screens/dojo.js`, `dojo.css`.
- `songs/full.js` : `say` → `cues` de la Complète ; `songs/catalog.js` garde `cues`. `catalogue/ferme.json`, `index.json`.
- Page du morceau, accueil enfant, `main.js` (route `dojo`), `sw.js`, `index.html`.

## Tests
Notation douce (fenêtres, note longue) ; ligne remontée (une note à son instant est sur la ligne) ; compte des points et de la série ; Kaze vaincu à 60 % ; écran : réglages, décompte, partie jouée, record gardé ; la ferme : mesures pleines, couplets, annonces ; la route et le bouton.
