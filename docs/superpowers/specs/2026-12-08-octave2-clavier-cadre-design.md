# Octave 2.20 : un clavier cadré sur le morceau

## Pourquoi
Axel trouve les touches du clavier à l'écran trop petites sur le Pixel 9a. Le clavier montre toujours deux octaves au téléphone (15 touches blanches, environ 27 px chacune) et quatre à la tablette, même pour un morceau de cinq notes.

## Décision d'Axel
Le clavier est cadré sur le **morceau entier** : la version choisie, les deux mains, toutes les mesures. Il ne change pas d'une étape à l'autre (main droite seule, parties, boucle…). « Tant pis si c'est trop petit parfois. »

## Règle (`fitRange(midis, { min = 10 })` dans `ui/keyboard.js`)
- Bas : la touche blanche juste sous la note la plus grave, ou sous la touche blanche voisine si cette note est noire. Haut : même règle vers l'aigu. Il y a donc une touche blanche de marge de chaque côté.
- Au moins `min` = 10 touches blanches : on élargit d'une touche blanche vers l'aigu, puis vers le grave, à tour de rôle.
- Le clavier reste entre 21 et 108. Sans notes, il garde l'ancien cadre (48–72 au téléphone, 36–84 à la tablette).
- Pas de maximum : un morceau très étendu garde des touches serrées.

## Où
- `mountPlayView({ span })` : les notes servant au cadrage (par défaut, celles de `tl`).
- `screens/play.js` (leçons jouées et morceaux, parties et étapes à une main comprises) et `screens/loop.js` : la timeline du morceau entier.
- `screens/free.js` et `screens/dojo.js` : la version choisie, les deux mains.
- `screens/lesson.js` : le clavier de la leçon, cadré sur toutes les notes de ses pas (`expect`, `light`, `demo`, `rh`/`lh`), via `lessonMidis(parts)`.
- Les notes qui tombent suivent les touches : elles s'élargissent aussi.

## Ne change pas
Les lumières du Casio, le juge, la sauvegarde. Le pupitre n'a pas de clavier.

## Approches écartées
- Cadrer chaque étape sur ce qu'on y joue : touches plus grandes, mais le clavier bougerait d'une étape à l'autre (refusé par Axel).
- Clavier qui défile pour suivre les mains : livraison plus lourde, à voir plus tard.
