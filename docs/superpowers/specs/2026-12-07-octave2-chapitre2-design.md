# Octave 2 · Chapitre 2 « Lire et compter » (2.10)

Livraison 3 de la demande du 7 décembre 2026 (étape 5 du plan, `refonte.md` § 7.1). Contenu validé par Axel le 7 décembre 2026.

## Contenu
Chapitre 2 « Lire et compter », pour l'enfant « La salle des fêtes ». Six leçons, L8 à L13, numérotées à la suite du chapitre 1. Les notes restent entre 48 et 72.

| Leçon | Notions | Morceau |
|---|---|---|
| L8 La, Si, Do | La, Si, Do aigu ; l'octave ; la position de Fa (pouce sur Fa) | « L'ascenseur » (Création Octave) |
| L9 Lire de Do à Do | Lignes et interlignes, notes repères, lecture sans les noms | « Ah ! vous dirai-je, maman » (traditionnel) |
| L10 Les silences | Soupir, demi-pause, pause | « Stop ! » (Création Octave, groove pop) |
| L11 Trois temps | Blanche pointée, mesure à 3 temps, levée | « Berceuse » (d'après Brahms, domaine public), 3 temps, levée de 2 temps |
| L12 Pas et sauts | Seconde, tierce, quinte ; lire par écart | « Frère Jacques » (traditionnel), « din dan don » partagé avec la main gauche |
| L13 Le concert | Silences, octave, mains chacune son tour | « Pas glissés » (Création Octave, groove pop) |

- **Adulte** : même forme qu'au chapitre 1 (Découvrir ; Technique, Lecture, Rythme, Théorie ; Jouer en 3 étapes).
- **Enfant** : 3 défis courts, puis Kaze. Au plus 3 notes nouvelles par leçon (La et Si en L8). Les mots portée, mesure et octave apparaissent.

## Code
- `lessons/kit.js` :
  - noms de La et Si ;
  - position de Fa `FA` : les doigts de La, Si et Do aigu viennent de cette position ;
  - `play()` accepte `bar` et `pickup`.
- `ui/step-views.js` : un exercice joué transmet `bar` et `pickup` à la timeline.
- `lessons/index.js` :
  - `CHAPTERS` reçoit `kid` (nom enfant) et `ids` ;
  - `chapterOf(id)` et `chapterLessons(ch)` sont ajoutés ;
  - `LESSONS` va de L1 à L13.
- `screens/home.js` :
  - l'accueil montre le chapitre de la leçon à faire (pastilles ou tournée de ce chapitre, compte « sur 6 ») ;
  - pour l'enfant, le titre du chapitre est son nom enfant ;
  - la dernière leçon d'un chapitre annonce le chapitre suivant ;
  - quand tout est fini, « Chapitre 2 terminé » et « Rejouer le concert » (L13).
- La sauvegarde ne change pas (leçons rangées par identifiant).
- `sw.js` : les 6 nouveaux fichiers ; `version.js` : 2.10 (nouvelle numérotation, qui remplace 2.0.0-a10).

## Tests (écrits d'abord)
- `tests/lessons.test.js` :
  - 13 leçons et 2 chapitres (7 + 6), `chapterOf` et `chapterLessons`, `nextLesson('L7')` → L8 ;
  - pour le chapitre 2, des mesures complètes (morceau et exercices, levée comprise) ;
  - la Berceuse est à 3 temps avec une levée ;
  - auteurs autorisés : la liste du chapitre 1, plus « Brahms (domaine public) ».
- `tests/lessons.test.js`, aussi : noms de La et Si, doigts en position de Fa, `play({ bar, pickup })`.
- `tests/home.test.js` : chapitre 2 affiché après le chapitre 1, tournée du chapitre 2, fin du cours.
- `tests/lesson-screen.test.js` : un exercice à 3 temps arrive à la vue avec `bar = 3`.
