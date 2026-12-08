# Octave 2.17 : la version Complète

Validé par Axel le 8 décembre 2026.

## Pourquoi
Les morceaux d'Octave sont courts : souvent une seule main, et la forme ramenée à son thème. Axel veut jouer de « vrais » morceaux : les deux mains, la forme entière (reprises, couplets, partie B). La Complète s'ajoute à Original, Facile et Très facile. Elle marche partout : Apprendre (avec les parties), Jouer, Travailler et le pupitre.

## Buts, non-buts
- But : une Complète pour 12 morceaux, écrite par Claude (domaine public et Créations Octave) : elise, joie, lune, jingle (dans l'appli), menuet, greensleeves, amazing, korobeiniki, wish, neon, claque, boulevard (catalogue). « Mon beau sapin » a été remplacé par Jingle Bells (couplet « Dashing through the snow » et refrain) : sa partie B n'était pas assez sûre.
- But : aucune progression perdue ; les morceaux déjà téléchargés reçoivent leur Complète sans rien faire.
- Non-but : les signes de reprise sur la partition (la forme est déroulée, on lit de gauche à droite) ; la Complète des autres morceaux (plus tard, au fil de l'eau).
- Anti-but : une Complète qui casse l'original, ses étoiles ou ses étapes.

## Approches
1. **Complète = un morceau à part, `ID~c`** (retenu). `songById('menuet~c')` la rend : Apprendre, les parties, Travailler, la courbe et la réécoute marchent tels quels, avec leur propre progression `songs['menuet~c']`.
2. Une 4ᵉ « étape » après l'original : mélange deux morceaux dans une même progression, compliqué pour les parties et la courbe.
3. Un fichier séparé par Complète dans le catalogue : double les entrées et la synchronisation.

## Le format
Dans un fichier du catalogue, un champ `full` :
```json
"full": { "lead": { "rh": "D4", "lh": "r" }, "sections": { "A": { "rh": "…", "lh": "…" }, "B": { … } }, "form": "A A B A", "tempo": 100, "level": 3 }
```
- `lead` : la levée, jouée une seule fois au début (sa durée = `pickup` du morceau). Sans levée, pas de `lead`.
- Chaque section a les deux mains, de même durée, en mesures pleines.
- `form` : les sections dans l'ordre, séparées par des espaces (40 au plus).
- `tempo` et `level` facultatifs (par défaut : ceux du morceau, et une difficulté de plus, 4 au plus).
- Les morceaux de music.js (intact) ont leur `full` dans `songs/full.js`.

`fullOf(song)` (songs/full.js) déroule la forme et rend le morceau `ID~c` : `base`, titre « … · Complète », `rh`, `lh`, `pickup`, `tempo`, `level`, et `spans`, les parties à apprendre.

## Les parties
Une partie par section **à sa première apparition** (A A B A → A, puis B) ; une variante (A2, A3 : même lettre, une autre fin) ne refait pas de partie. On n'apprend pas deux fois la même chose ; les enchaînements et le morceau entier couvrent les reprises. La levée va avec la première partie. Une section de plus de 8 mesures est coupée toutes les 4 mesures. `learnPlan` prend `song.spans` quand il existe.

## Où elle apparaît
- `versions(song)` la met en tête : `{ lvl: -1, song }`, libellé « Complète » (aussi pour l'enfant).
- **Jouer** : choix « Complète ». En rythme, deux mains : l'essai entre dans la courbe de `ID~c`, ses mesures ratées et sa réécoute.
- **Pupitre** : choix « Complète » (`sheet.lvl` accepte -1).
- **Page du morceau (adulte)** : un 2ᵉ bouton « Apprendre la version Complète » avec son état et ses étoiles ; conseil « Conseillé après l'original » tant que l'original n'est pas terminé. Rien n'est verrouillé. L'enfant a la Complète dans Jouer, pas dans Apprendre (défis courts).
- Les retours (×, « Retour au morceau ») d'un écran `ID~c` mènent à la page de `ID`.

## Synchronisation
Une entrée de l'index et son fichier ont `rev` (entier, 1 par défaut). Au démarrage, l'appli lit l'index et retélécharge sans bruit les morceaux du tiroir dont `rev` est plus ancien, en plus de ceux qui manquent. Sans réseau, rien ne change.

## Sauvegarde
Schéma 8 : `to8` ne fait que monter le numéro (les clés `songs['ID~c']` sont nouvelles, rien à transformer ; `to7` retirait déjà le `~`). Rien n'est perdu.

## Règles testées (toutes les Complètes)
Deux mains ; plus longue que l'original ; mesures pleines ; mains de même durée dans chaque section ; main droite 48–81, main gauche 36–62 ; licence comme l'original ; `rev` de l'index = `rev` du fichier.

## Au passage
Le partage d'un signalement joignait un `.json`, que Chrome sur Android refuse : il passe en `.txt` (même contenu).
