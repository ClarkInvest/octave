# Octave 2 : la pause, et l'étape 4 avec les notes qui tombent (2.0.0-a8)

Axel, le 7 décembre 2026 : « pendant les morceaux, cours etc, on ne peut pas mettre en pause, pour quitter ou recommencer ou modifier une option ». Il trouve aussi « dommage » que l'étape 4 des morceaux retire les notes qui tombent.
C'est la première des quatre livraisons validées le même jour. Les suivantes sont : Apprendre / Jouer avec les versions faciles, puis les chapitres de cours, puis l'apprentissage par parties avec les nouvelles versions.

## But
- Pouvoir s'arrêter à tout moment d'un essai, puis reprendre, recommencer, changer un réglage ou quitter.
- Garder la chute à l'étape 4 des morceaux. « Partition seule » devient un réglage, au choix de chacun.

Hors sujet : le choix libre du niveau (livraison 2) et le format des morceaux.

## La pause
**Le bouton.** Un bouton dans l'en-tête, à droite :
- pendant un essai, une icône pause : l'essai se fige ;
- entre deux essais, une icône réglages : la même feuille s'ouvre, sans « Reprendre ».

**La feuille « Pause »** (ou « Réglages »), qui monte du bas (`ui/pause.js`) :
1. **Reprendre** : seulement si un essai est en pause et qu'aucun réglage de l'essai n'a changé.
2. **Recommencer** : l'essai repart du début. Si un réglage a changé, le bouton devient « Recommencer avec ces réglages » et prend la place de « Reprendre ».
3. **Cet essai** (morceaux, jeu des leçons, boucle) :
   - Vitesse : − / + par pas de 5 %, de 50 à 120 % ;
   - Lumières : toutes, une par mesure ou aucune ;
   - Noms des notes : oui ou non.
4. **Toujours** (gardé dans la sauvegarde, `input`) :
   - Lumières du Casio : oui ou non (`input.lights`, existe déjà) ;
   - Notes qui tombent : oui ou non (`input.fall`, nouveau, oui par défaut) ;
   - Métronome : oui ou non (`input.metro`, nouveau, oui par défaut).
5. **Quitter** : retour à la liste (leçon : à l'accueil ; boucle : le bilan).

**En enfant.** La feuille est plus courte : Reprendre, Recommencer, Plus lent / Plus vite, Lumières du Casio, Quitter. Pas de choix d'aides (règle TDAH : peu de choix, de gros boutons). La feuille n'apparaît que si Léonard la demande.

**Pendant une leçon** (`#lecon`, exercices joués) : Reprendre, Recommencer, la partie « Toujours », Quitter. Pas de « Cet essai » : l'exercice a son tempo.

## Reprendre un essai
La vue de jeu (`play/view.js`) gagne `pause()`, `resume()` et `paused()`.
- **En attente.** On reprend là où on était.
- **En rythme.**
  - On repart au début de la mesure qui précède la pause. Cette mesure sert de décompte, avec le métronome.
  - Les notes déjà jugées restent jugées : le juge n'accepte que les notes encore ouvertes.
  - Les touches déjà jouées ne se rallument pas.
- **Ce qui ne change pas.** Le tempo, le juge et la précision ne changent pas. Une pause ne fait ni gagner ni perdre de points.
- **Enregistrement.** Un essai mis en pause n'est pas enregistré pour « Réécouter » : l'enregistrement aurait un trou.
- **Arrière-plan.** L'appli passée en arrière-plan (écran éteint, autre appli) met l'essai en pause au lieu de l'annuler. L'écran montre la feuille à son retour (`onPause('hidden')` remplace `onAbort`).

## Aides en plus et validation
- Une étape a ses aides : lumières (toutes, une par mesure, aucune) et noms.
- Si tu choisis plus d'aides que l'étape, l'essai compte comme un entraînement : il ne valide pas l'étape. C'est déjà la règle quand on ralentit.
- La feuille le dit, et la carte de résultat aussi : « Essai d'entraînement : tu avais ajouté des aides. »
- Retirer des aides, ou jouer plus vite, ne bloque jamais la validation.
- Fonction pure : `helped(stage, { lights, names })` dans `lessons/stages.js`.
- Les choix « Cet essai » valent pour l'écran en cours et repartent aux aides de l'étape quand on passe à l'étape suivante. La vitesse aussi : à chaque étape, c'est celle de l'étape.

## L'étape 4 des morceaux
- `lecture` garde la chute : ni lumières, ni noms, ni doigtés, en rythme à 100 %. Son libellé devient « en rythme, sans aides ».
- « Notes qui tombent : non » (réglage « Toujours ») donne la partition seule, partout, à toutes les étapes.
- Les étapes de la sauvegarde ne changent pas : on garde le même rang.

## Fichiers
- `ui/pause.js` (nouveau) : la feuille.
- `play/view.js` : pause et reprise ; `opts.metroOn`.
- `play/metronome.js` : option `on()`.
- `lessons/stages.js` : `helped`, nouvelle `lecture`.
- `screens/play.js`, `screens/loop.js`, `screens/lesson.js` et `ui/step-views.js` : le bouton et la feuille.
- `play/loop.js` : `pace.set(f)`.
- `store.js` : `fall` et `metro` dans les réglages d'entrée par défaut. Ce sont des champs ajoutés : pas de changement de schéma.
- `practice.css` (nouveau) : `styles.css` dépasse 400 lignes. Les styles de « Travailler » et de la pause y vont, avec mise à jour de index.html, sw.js et du test du service worker.

## Tests
Vue :
- pause puis reprise en attente ;
- en rythme : reprise une mesure avant, notes déjà jouées non rejugées, précision juste ;
- arrière-plan = pause.

Le reste :
- `helped` ;
- `afterTry` avec aides en plus ;
- la feuille (adulte, enfant, leçon) ;
- l'écran de morceau : pause, reprise, recommencer avec une vitesse changée, quitter ;
- la boucle : pause, puis Arrêter = bilan ;
- les réglages gardés ;
- `lecture` avec chute.
