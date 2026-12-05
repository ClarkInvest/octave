# Octave 2 · l'univers de Léonard (2.0.0-a3)

Validé par Axel le 5 décembre 2026. Livré seul, avant les Morceaux, pour que Léonard joue au plus vite.

## Pourquoi
Le mode enfant du chapitre 1 marche (défis, boss, pièces), mais il a encore le style adulte. Léonard (7 ans, TDAH) a besoin d'un monde à lui pour avoir envie d'y revenir. Il veut un look « grand garçon ». Il aime Boule (boule jaune, de préférence sans bras), les chats, et le personnage de Zoro (One Piece).

## Les personnages
- **Boule, le guide.** Boule jaune sans bras, contour d'encre, grands yeux brillants, joues roses. Trois humeurs :
  - `calme` : rebondit en s'écrasant et en s'étirant, cligne des yeux ;
  - `contente` : saute, yeux en arc, bouche ouverte, étincelles ;
  - `oups` : se dandine, sourcils inquiets, goutte de sueur.
- **Kaze, le chat sabreur** (nom provisoire : « le vent » en japonais ; Léonard pourra le renommer plus tard).
  - Chat noir au **contour clair** (lisible sur fond sombre), yeux d'ambre, **mèche argent**, **cicatrice légère** qui traverse un œil, **écharpe rouge**, **un seul katana rouge** à la ceinture, kimono indigo, ceinture corail.
  - Trois humeurs : `calme` (queue qui balance, écharpe qui flotte, clignement), `defi` (sourcils froncés, sabre en avant), `salut` (il s'incline, yeux fermés).
  - **Interdit** (trop proche de Zoro) : mèche ou cheveux verts, bandeau sur la tête, trois sabres, boucles d'oreilles, ceinture-haramaki.
- Les croquis validés sont ceux de la conversation du 4-5 décembre (Boule ; chat A, version 2, mèche argent).

## Ce que Léonard voit
1. **Accueil enfant, une scène de concert.**
   - Boule en grand, `calme`, à côté de la carte de la leçon.
   - Kaze à côté de Boule dès qu'une leçon est réussie (il a rejoint la troupe).
   - Le chapitre 1 en **carte de tournée** : une route de 7 dates (une par leçon), faites / en cours / à venir, la 7e est le **grand concert**. Elle remplace la rangée de pastilles en mode enfant.
   - Le reste ne change pas (pièces, mission lue à voix haute, bouton « C'est parti ! »).
2. **Leçon enfant.**
   - Défi réussi : un court intermède dans la zone du milieu (Boule `contente`, « Défi réussi ! », +1 pièce), environ 1,5 s, puis le défi suivant tout seul.
   - Exercice à refaire : Boule `oups` dans le bandeau « Presque ! ».
3. **Le boss devient un duel contre Kaze** (écran de jeu, dernière étape enfant).
   - Avant de jouer : carte de duel, Kaze `defi`, « Kaze te défie : joue le morceau deux fois sans faute ! ».
   - Après la première victoire : Kaze `defi`, « Pas mal… Encore une fois ! ».
   - La carte disparaît dès qu'on appuie sur « Jouer ».
4. **Fin de leçon, une fête** (écran de résultat enfant) : Boule `contente`, confettis, Kaze `salut`, « Kaze s'incline. », les pièces.

## Règles
- **TDAH : rien ne bouge pendant qu'il joue.** Les personnages n'apparaissent qu'à l'accueil, entre les défis, avant et après un essai, et au résultat. Jamais pendant un essai, jamais au-dessus du clavier.
- **Mouvement réduit** : si l'appareil le demande, toutes les animations s'arrêtent (dessins fixes).
- **L'adulte ne change pas.**
- **Sauvegarde inchangée** : « Kaze a rejoint la troupe » se déduit des leçons réussies (2 étoiles ou plus). Pas de nouveau champ, pas de migration.
- La voix garde la voix française habituelle.

## Approches envisagées
- **SVG dessinés à la main et animés en CSS (retenue).** Léger, sans bibliothèque ni compilation, hors ligne, comme `mascots.js` de l'ancienne appli et les croquis validés.
- Animation Lottie ou vidéo : bibliothèque ou fichiers lourds, contraire au « sans compilation » de la v2.
- 3D : trop lourd pour le téléphone, hors de proportion.

## Fichiers
- `v2/ui/characters.js` : `boule(mood)` et `kaze(mood)` renvoient un SVG.
- `v2/ui/tour.js` : `tourMap(...)` renvoie la carte de tournée.
- `v2/kid.css` : styles et animations de l'univers enfant (styles.css est déjà à 322 lignes).
- Modifiés : `screens/home.js`, `screens/lesson.js`, `screens/play.js`, `screens/result.js`, `index.html`, `sw.js`, `version.js` (`2.0.0-a3`).

## Laissé au réalisateur
- Le dessin exact (proportions, couleurs fines), dans l'esprit des croquis.
- Le tracé de la route de la tournée et le décor de scène (projecteurs, rideau), tant que c'est sobre.

## Plus tard
- Mélo, le chat pianiste, à gagner avec les pièces (il faut une boutique).
- Renommer Kaze (choix de Léonard, nouveau champ de sauvegarde donc migration).
