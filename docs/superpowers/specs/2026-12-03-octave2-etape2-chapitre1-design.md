# Octave 2 · étape 2 : le chapitre 1, l'écran de jeu et le professeur

*Design, 3 décembre 2026. Suite de `2026-12-03-octave2-etape1-socle-design.md`. Le plan général est dans `docs/refonte.md` § 7.*

## Intention
Axel veut une appli **tournée vers l'apprentissage**, presque un cours particulier, qui fasse tout pour que l'élève apprenne vraiment le piano.
- **Adulte** : une méthode traditionnelle et exigeante, précise et complète.
- **Enfant** : captiver et amuser, pour qu'il ait envie de rester et de s'entraîner, sans que ce soit vécu comme un travail.
- **Léonard est probablement TDAH.** On en tient compte partout dans sa version.
- **On n'infantilise pas.** Léonard connaît déjà des vrais termes et veut apprendre le nom des choses. Les mots justes (portée, noire, blanche, mesure, clé de sol) sont employés dans les deux versions.

## Décisions d'Axel
1. **Un seul programme, deux façons de l'enseigner** (approche A ci-dessous). Les deux profils voient les mêmes notions dans le même ordre, avec les mêmes morceaux.
2. **L'univers visuel enfant** (mascotte, décor) viendra à l'étape 3 ou 4. À l'étape 2, la version enfant est complète sur le fond, avec le style actuel.
3. **Axel teste d'abord seul la version adulte**, puis la version enfant sans les visuels, pour valider la technique.

## Approches envisagées
- **A. Un programme commun, deux traitements (retenue).** Chaque leçon décrit une notion, puis deux déroulés : adulte et enfant. Vous avancez en parallèle, ce qui garde les duels et les morceaux communs possibles. En contrepartie, le rythme de Léonard reste lié au programme commun.
- **B. Deux cours séparés.** C'est la plus grande liberté côté enfant, mais il faut écrire deux fois plus de contenu, et il n'y a plus de morceaux partagés.
- **C. Le même cours avec un habillage enfant.** C'était le plan d'origine. Il ne répond pas à la demande d'une vraie méthode exigeante d'un côté et d'un jeu de l'autre.

## Objectifs
1. **Les 7 leçons du chapitre 1**, chacune écrite en version adulte et en version enfant.
2. **Un écran de jeu** pour les morceaux :
   - notes qui tombent et partition (portée) ;
   - deux modes, « attente » (l'appli attend la bonne note) et « en rythme » (métronome, le temps avance) ;
   - un seul bouton visible, « Plus lent ».
3. **Le jugement du rythme.** Chaque note jouée « en rythme » est notée juste ou fausse, et à temps, un peu tôt / tard ou ratée. Avec le câble ou le clavier à l'écran, la **durée tenue** est aussi vérifiée (on sait quand la touche est relâchée).
4. **Le professeur.** Après chaque essai :
   - il dit l'erreur principale en une phrase précise ;
   - il fait retravailler le passage le plus raté, plus lentement ;
   - il replace ensuite ce passage dans le morceau.
5. **Les étapes du morceau** : la progression est imposée par l'appli, sans réglage à choisir.
6. **Une progression exigeante pour l'adulte.** La leçon suivante s'ouvre seulement quand le morceau est réussi **en rythme** (2 étoiles à l'étape « en rythme »).

## Hors de l'étape 2
- L'univers visuel enfant (mascotte, décor « studio »), à l'étape 3 ou 4.
- Le catalogue « Morceaux » et le mode Libre.
- La révision glissée dans la leçon du jour. On enregistre déjà les passages ratés pour la préparer.
- Le premier lancement guidé (test de niveau) et l'onglet Famille.
- Les chapitres 2 et suivants.

## À éviter absolument
- **Une version enfant qui fait « bébé »** : pas de mots déformés, pas de ton niais. Les vrais termes, expliqués simplement.
- **Une version enfant qui demande de longues attentes** : pas d'écoute imposée, pas de longs textes, pas d'écran sans action.
- **Un professeur vague** (« Continue tes efforts ! »). Chaque remarque désigne une note, une mesure ou un geste précis.
- **Promettre ce que l'appli ne peut pas voir.** Elle ne voit ni les doigts ni la posture. Elle les **enseigne** (texte, voix, numéros sur les touches) et les rappelle quand une erreur le suggère, mais elle ne les note pas.

## Le programme du chapitre 1 · « Premiers pas »

| Leçon | Notion | Morceau de fin |
|---|---|---|
| L1 | Le clavier, la posture, le Do (au clavier et sur la portée) | « Trois notes » (Création Octave), en attente |
| L2 | Do Ré Mi, doigts 1-2-3, la noire (1 temps, on compte) | « Trois notes », en rythme |
| L3 | Fa et Sol, la position de Do, la blanche (2 temps) | « Les cinq doigts » (exercice) |
| L4 | La mesure à 4 temps, la ronde, le métronome | « Au clair de la lune » (traditionnel) |
| L5 | Lire Do à Sol sur la portée sans les noms | « La marche des notes » (Création Octave) |
| L6 | La main gauche : Do grave, la clé de fa, la position de Do à gauche | « Les deux mains se répondent » (nouvelle Création Octave, mains chacune leur tour) |
| L7 | Concert du chapitre | « Ode à la joie » (Beethoven, domaine public), version à mains alternées |

**À propos de L1.** La leçon L1 de l'étape 1 est réécrite. Elle garde l'identifiant `L1`, donc ses étoiles déjà gagnées sont conservées.

### Une leçon adulte (environ 10 minutes)
Le cadre reste en trois temps, mais chaque temps est plus fourni.
1. **Découvrir** (≤ 1 min). La notion du jour, avec le geste correspondant. Un rappel de posture est glissé à chaque leçon : dos droit, poignets souples, main arrondie, doigts courbés.
2. **Essayer** (3 à 4 min). Des blocs dans un ordre fixe :
   - **Technique** : un exercice de doigts court, en mode attente puis en rythme.
   - **Lecture** : des notes affichées sur la portée, à jouer. À partir de L5, sans le nom de la note.
   - **Rythme** : frapper le rythme sur une touche, en comptant. La voix compte « 1, 2, 3, 4 ».
   - **Théorie** : 2 ou 3 questions courtes (QCM), par exemple « Combien de temps dure une blanche ? ».
3. **Jouer** (4 à 5 min). Le morceau, par étapes :
   - étape 1, **lent, en attente**, avec les noms et les doigtés ;
   - étape 2, **en rythme à 85 %** ;
   - étape 3, **en rythme à 100 %**, sans les noms.

   Les étoiles de la leçon sont celles de l'étape 3.

   **Exception, L1.** Le rythme n'est pas encore enseigné : le morceau se joue seulement en attente, et les étoiles viennent de cette étape, comme à l'étape 1.

   **Si l'élève a ralenti** avec « Plus lent », son essai est noté et le professeur le commente, mais l'étape n'est validée qu'au tempo prévu. Le résultat le dit simplement : « Réussi à 80 % du tempo. Prochain essai un peu plus vite. »

Le ton : **tutoiement partout** (règle de l'étape 1), sobre et précis, comme un professeur.

### Une leçon enfant (5 à 7 minutes), pensée pour un enfant TDAH
Mêmes notions, mêmes morceaux, mais un découpage en **missions courtes** :
- **Des défis de 30 à 90 secondes**, jamais plus. Une barre de pastilles montre où on en est dans la leçon : on voit la fin.
- **Une action dans les 5 secondes** de chaque défi. La consigne tient en une phrase, dite par la voix, et l'action commence pendant qu'elle parle.
- **Un retour immédiat à chaque note** : un son et un éclat visuel pour une note juste, un signal neutre et bref pour une erreur, jamais de son « d'échec ».
- **Des séries visibles** (« 5 de suite ! ») et des pièces gagnées tout de suite, pas seulement à la fin.
- **De la variété** : le format change d'un défi à l'autre (copie-moi, chasse aux notes, rythme à frapper, devinette sur la portée, morceau).
- **Une structure prévisible** : toujours le même ordre (mission, défis, boss), pour réduire l'effort de démarrage.
- **Pas de distraction pendant le jeu** : aucune animation décorative près du clavier.
- **Arrêter proprement à tout moment.** On garde ce qui est gagné et on reprend au défi suivant.
- **Le boss**, c'est le morceau, en deux étapes : lent en attente, puis en rythme à 85 % du tempo. L'étape en rythme doit être réussie **deux fois** (2 étoiles ou plus, pas forcément d'affilée) avant de passer, comme le prévoit `refonte.md`. Le 100 % reste un défi bonus.
- **Les vrais termes** sont nommés et expliqués en une phrase (« la blanche dure deux temps : tu comptes 1, 2 »).

## L'écran de jeu
```
┌────────────────────────────────────┐
│ ✕  Au clair de la lune             │
│    Étape 2 sur 3 · en rythme 85 %  │
│ ┌────────────────────────────────┐ │
│ │ partition : 2 mesures, curseur │ │
│ ├────────────────────────────────┤ │
│ │ notes qui tombent              │ │
│ ├────────────────────────────────┤ │
│ │ clavier (lumières du Casio)    │ │
│ └────────────────────────────────┘ │
│   1 · 2 · 3 · 4        [Plus lent] │
└────────────────────────────────────┘
```
- **La partition** est dessinée avec `Music.staff` (déjà présent). Elle défile par groupes de 2 mesures, avec un curseur. Une note jouée prend une couleur : ambre si juste, corail si fausse.
- **Les notes qui tombent** sont dessinées sur un canvas, alignées sur les touches du clavier à l'écran. Leur longueur correspond à la durée. Les touches du Casio s'allument comme à l'étape 1.
- **Mode attente** : la chute s'arrête sur la note attendue tant qu'elle n'est pas jouée.
- **Mode en rythme** : une mesure de décompte au métronome, puis le temps avance. Le métronome est audible ; les temps sont aussi affichés.
- **« Plus lent »** : −10 % de tempo, jusqu'à 50 % au plus bas. Ce bouton ne fait jamais perdre l'étape.
- **En tablette paysage**, la partition passe à gauche et les notes qui tombent à droite (`refonte.md` § 3.2).

### Le jugement du rythme
- On compare l'instant où la note est jouée à l'instant prévu, mesuré avec `performance.now()` à la réception de l'événement.
- **Fenêtres** (câble et clavier à l'écran) :
  - **à temps** : ±150 ms ;
  - **un peu tôt / tard** : ±300 ms ;
  - **au-delà**, ou si aucune note n'est jouée : ratée.
- **Au micro**, les deux fenêtres sont élargies de 100 ms, à cause de la latence de la détection.
- **Note d'une étape « en rythme »** :
  - juste et à temps : 1 ;
  - juste mais décalée, ou relâchée avant 60 % de sa durée (blanches et plus longues, câble et écran seulement) : 0,5 ;
  - fausse ou ratée : 0.

  La précision vaut la somme divisée par le nombre de notes. Les seuils d'étoiles ne changent pas : 2 étoiles à partir de 80 %, 3 étoiles à partir de 95 %.
- **Une note fausse jouée en plus** d'une note juste ne retire rien, mais elle est comptée pour le professeur.
- **En rythme, le temps ne s'arrête pas.** Après une fausse note, la note attendue reste jouable tant que sa fenêtre est ouverte. Les touches du Casio s'allument un peu avant le moment de jouer.

### Le professeur
Après chaque essai, il analyse les notes et choisit **une seule** remarque, la plus utile. Dans l'ordre de priorité :
1. **Toujours la même note fausse** (au moins 2 fois sur la même note du morceau, sur l'essai et le précédent) : « En mesure 3, c'est Ré, pas Mi : ton index, doigt 2. » Le doigt vient des doigtés du morceau.
2. **Une tendance de rythme** (au moins 3 notes du même côté) : « Tu pars trop tôt après les blanches : compte 1, 2 jusqu'au bout. »
3. **Des notes longues écourtées** (câble et écran) : « Tiens la blanche deux temps entiers. »
4. **Des notes ratées en série** : il propose « Plus lent ».
5. **Rien de notable** : il nomme ce qui est réussi (« Rythme régulier sur tout le morceau. »).

**Le retravail.** Si une mesure concentre les erreurs, l'appli propose « Travaillons la mesure 3 ».
- On la joue à 70 % du tempo, en boucle, jusqu'à 2 réussites d'affilée (au plus 5 essais).
- Puis on la rejoue avec la mesure d'avant et celle d'après.
- Puis on revient au morceau entier.

**Côté enfant**, la remarque est plus courte et formulée comme un défi (« Défi : la mesure 3, deux fois sans faute ! »).

Les **mesures ratées** sont enregistrées dans la sauvegarde, pour la révision des étapes suivantes.

## Sauvegarde
- Le schéma passe de **1 à 2**, avec une migration dans `migrate()` testée sur une sauvegarde d'étape 1.
- **Ajouts par profil** :
  - `lessons[id].stage` : le nombre d'étapes du morceau validées ;
  - `lessons[id].passes` : le nombre de réussites de la dernière étape (enfant) ;
  - `lessons[id].part` : l'endroit où reprendre une leçon interrompue ;
  - `coins` : les pièces gagnées (affichées pour l'enfant ; la boutique viendra plus tard) ;
  - `weak` : la liste des mesures ratées `{lesson, bar, misses, at}`, limitée aux 50 plus récentes.
- **Rien n'est perdu** : les étoiles de l'étape 1 restent attachées aux mêmes identifiants.

## Organisation du code
Les règles de l'étape 1 s'appliquent : modules ES natifs, 400 lignes au plus par fichier, fonctions courtes, logique pure séparée de l'affichage et testée.
- **`v2/play/`**, l'écran de jeu :
  - `timeline.js` : la suite des notes à partir d'un morceau, avec mesures et temps (logique pure) ;
  - `judge.js` : le jugement du rythme et le calcul de la précision (logique pure) ;
  - `fall.js` : les notes qui tombent (canvas) ;
  - `score-view.js` : la partition qui défile ;
  - `metronome.js`.
- **`v2/teacher.js`** : l'analyse d'un essai, la remarque choisie et la mesure à retravailler (logique pure).
- **`v2/lessons/ch1/`** : un fichier par leçon. Chacun contient la notion, la version `adulte` et la version `enfant`.
- **Nouveaux types de pas** dans le runner : `rythme` (frapper), `quiz` (QCM), `lecture` (note sur la portée) et `morceau` (renvoie à l'écran de jeu).
- **`v2/screens/lesson.js`** est découpé, sa fonction `render` dépassant 60 lignes. L'écran de jeu est `v2/screens/play.js`.

## Vérification
- Tests dans `v2/tests.html`, écrits d'abord pour :
  - le jugement : fenêtres, micro, précision, notes tenues ;
  - le professeur : chaque règle, la priorité, le retravail ;
  - la timeline ;
  - la migration 1 → 2 ;
  - les nouveaux pas du runner ;
  - la lecture de chaque leçon (adulte et enfant), qui doit pouvoir se dérouler jusqu'au bout.
- Parcours complet dans le navigateur en 412×915 et en tablette, avec captures des deux versions.
- Ajouts à `v2/qa/CASIO.md` : le rythme au câble (les fenêtres paraissent-elles justes ?), les notes tenues, le métronome.

## Ce qui reste au constructeur
- **Le texte exact des leçons**, en suivant ce programme et ces règles de ton.
- **La nouvelle Création Octave de L6** et la version à mains alternées de l'« Ode à la joie ».
- **Les détails visuels de l'écran de jeu**, dans la charte « Lumière de touche » de l'étape 1.

## Mes choix, à vérifier par Axel
1. Les **fenêtres de rythme** : ±150 ms à temps, ±300 ms un peu tôt / tard, +100 ms au micro.
2. Une note décalée ou écourtée **compte pour moitié**.
3. **Adulte** : passage à la leçon suivante seulement avec 2 étoiles en rythme à 100 %. **Enfant** : 2 étoiles à 85 %, et le boss réussi deux fois.
4. « Plus lent » : **−10 % par appui**, jusqu'à 50 %.
5. Le **retravail** se fait à 70 %, jusqu'à 2 réussites d'affilée, 5 essais au plus.
6. La **clé de fa** est montrée dès L6 pour vous deux.
7. Les **morceaux** du chapitre, listés dans le tableau.
8. Un essai **ralenti** est commenté mais ne valide pas l'étape : il faut la réussir au tempo prévu.
