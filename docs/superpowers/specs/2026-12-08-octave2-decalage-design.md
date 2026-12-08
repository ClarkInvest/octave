# Octave 2.18.1 : le réglage du décalage

Validé par Axel le 8 décembre 2026 (« Oui c'est parfait »), avant le dojo de Kaze (2.19).

## Pourquoi
Axel joue juste et pile, mais dépasse rarement 90 à 96 % en rythme. Une note jouée à plus de 150 ms de son instant ne compte que pour moitié. Or entre le doigt et l'appli, il peut y avoir un retard constant (câble, téléphone, son) qui décale toutes les notes du même côté. On le mesure une fois, puis on le retire avant de juger.

## Buts, non-buts
- Un écran « Décalage du jeu » (route `#decalage`, ouvert depuis « Moi ») : le métronome bat à 80 BPM, une mesure de décompte, puis on joue une note à chaque clic, 8 fois. L'appli calcule le décalage typique et le propose : « Garder ce réglage », « Recommencer », « Remettre à zéro ».
- Un réglage **par source** (Casio, micro, clavier à l'écran) : leurs retards ne sont pas les mêmes. Au clavier à l'écran, un grand pavé « Touche ici » sert de touche.
- La correction s'applique à tous les essais en rythme (leçons, exercices, morceaux, Jouer, boucle) : l'instant de chaque note est avancé du décalage avant d'être jugé. La chute, les lumières et le métronome ne bougent pas.
- Non-but : régler les fenêtres du juge (±150 / ±300 ms) ; la notation plus douce pour l'enfant vient avec le dojo (2.19). Le professeur dit déjà « Tu joues en avance / en retard » au résultat.

## Le calcul (`play/latency.js`)
`measureOffset(deltas)` : écarts en ms (note jouée moins clic). On écarte ceux de plus de 350 ms, il en faut au moins 5. Décalage = la médiane (insensible à une note ratée), arrondie, bornée à ±250 ms ; `spread` = écart médian à la médiane (si plus de 80 ms : « Tes notes étaient irrégulières, recommence pour un réglage plus sûr »). Positif = en retard.

## Sauvegarde
`input.latency = { midi?, micro?, ecran? }` en ms, ajouté aux valeurs par défaut (`{}`), sans migration ni changement de schéma, comme `input.out`. `store.latency(src)` (0 si absent ou abîmé), `store.setLatency(src, ms)` (arrondi, borné, 0 efface).

## Vue
`mountPlayView` prend `latency(src)` (0 par défaut). En rythme, le juge reçoit `now() - t0 - latency` pour les appuis, les relâchés, la fermeture des notes et la fin de l'essai.

## Tests
`tests/latency.test.js` : la médiane et ses limites ; le réglage par source ; une note jouée 100 ms en retard compte juste avec un décalage de 100 ms ; l'écran mesure 8 notes, garde le réglage et le remet à zéro.
