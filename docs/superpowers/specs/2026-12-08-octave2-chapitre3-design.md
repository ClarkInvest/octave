# Octave 2.18 : le chapitre 3, « Deux mains » (enfant : « Le festival »)

Validé par Axel le 8 décembre 2026 (« Oui, deux mains »). L'import MIDI est mis de côté ; le mode enfant suit en 2.19.

## Pourquoi
Les chapitres 1 et 2 font jouer les mains chacune son tour. Pour les morceaux à deux mains (dont les Complètes de la 2.17), il faut apprendre à jouer **ensemble** : d'abord en lisant la clé de fa, puis une main tient pendant que l'autre joue, puis une basse sous une mélodie, puis les croches.

## Buts, non-buts
- Six leçons L14 à L19, même forme que les autres (adulte : Découvrir, Technique, Lecture, Rythme, Théorie ; enfant : 3 défis courts puis le morceau).
- Principe de la refonte (§ 2, point 5) : **main droite, puis main gauche, puis les deux**. Deux nouvelles étapes de morceau : `md` (main droite seule, lente, en attente) et `mg` (main gauche seule, idem).
- Non-but : dièses et bémols, position qui bouge à gauche, clé de fa au-delà de Do–Sol grave (chapitres suivants).
- Anti-but : une leçon enfant trop longue ou deux mains ensemble trop tôt (L14 et L15 restent en alternance).

## Les leçons
| Leçon | Titre | Notion | Morceau (Création Octave sauf mention) | Termes |
|---|---|---|---|---|
| L14 | La clé de fa | lire Do à Sol graves ; une mélodie à la main gauche | « Le pas de l'ours » (main gauche, la droite conclut) | clé de fa |
| L15 | Les mains se répondent | question à droite, réponse à gauche | « Écho » | phrase |
| L16 | Une note tenue | la gauche tient une ronde, la droite joue des noires | « Lumière tenue » | ronde |
| L17 | La basse | blanches Do, Mi, Sol à gauche sous la mélodie | « Au clair de la lune » à deux mains (traditionnel) | basse |
| L18 | Les croches | deux notes par temps, « ti-ti » | « Trotte-menu » | croche |
| L19 | Le concert | croches et basse, deux mains ensemble | « Groove du festival » (groove pop) | croche, basse |

- Étapes. L14, L15 : adulte `attente, r85, r100`, enfant `attente, r85`. L16 à L19 (mains ensemble) : adulte `md, mg, attente, r85, r100` ; enfant `mg, attente, r85` (la droite est déjà connue ; le boss reste la dernière étape).
- Notes entre 48 et 72 (clavier du téléphone) : main gauche en position de Do grave (petit doigt sur Do, `LH`), main droite en position de Do (`RH`).
- Enfant : au plus 3 nouvelles notes par leçon (aucune ici), phrases de 120 caractères au plus, vrais termes.

## Le code
- `lessons/stages.js` : `STAGES.md` et `STAGES.mg` (`hands: 'd' | 'g'`, attente, 70 %, noms et doigtés).
- `screens/play.js` (`renderPiece`) : une étape avec `hands` joue la timeline de cette main (`buildTimeline(song, { hands })`), aussi pour les parties.
- `lessons/ch3/L14.js` à `L19.js`, `lessons/index.js` (chapitre 3 « Deux mains », enfant « Le festival »).
- `songs/index.js` `advice` : « Conseillé après le chapitre N » va jusqu'au chapitre 3.
- Pas de changement de sauvegarde (les leçons ont déjà `stage`, `passes`, `part`).

## Tests
`tests/chapitre3.test.js` : étapes `md`/`mg`, ordre et noms du chapitre, mesures pleines, mains de même longueur, mains qui jouent ensemble (L16 à L19), lectures en clé de fa, croches, une étape `mg` ne monte que la main gauche. `tests/lessons.test.js` couvre les 19 leçons (termes, 48–72, robot qui finit chaque leçon) ; accueil et parcours passent à trois chapitres.
