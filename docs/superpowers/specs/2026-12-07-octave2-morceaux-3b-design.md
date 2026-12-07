# Octave 2 : étape 3b (boucle, enregistrement, progression) et boss vivant

7 décembre 2026. Suite de `2026-12-07-octave2-morceaux-design.md` (étape 3a, 2.0.0-a5).
Axel a validé les trois idées de la 3b et la proposition pour le boss, et m'a laissé les détails (« lance l'étape 3b avec tes propositions »). Les choix marqués *(mon choix)* sont à corriger s'ils ne lui vont pas.

## Pourquoi

- **Boucle.** Un débutant bute toujours sur les deux ou trois mêmes mesures. Rejouer tout le morceau pour les retravailler use la patience. Il faut pouvoir répéter un passage, de plus en plus vite.
- **Enregistrement.** S'écouter, c'est entendre ce qu'on ne remarque pas en jouant (le rythme qui se presse, une note qui traîne). Pour Léonard, c'est aussi amusant.
- **Courbe de progression.** Voir qu'on progresse donne envie de continuer. Les essais sont déjà gardés (30 par morceau), mais on ne les montre nulle part.
- **Boss.** Pendant le duel contre Kaze, rien ne se passe à l'écran : le duel n'en a que le nom.

## Objectifs, et ce qu'on ne fait pas

- Objectifs : les trois outils sur chaque morceau de l'onglet Morceaux, adulte et enfant ; un boss qu'on sent pendant le jeu.
- Pas dans cette étape : les leçons (les outils viendront plus tard si utile), l'enregistrement audio du micro, le partage d'un enregistrement, l'import de MIDI.
- À éviter absolument :
  - perdre une progression : la sauvegarde passe au schéma 5 par `migrate()` ;
  - casser la règle TDAH : rien n'apparaît ni ne bouge au-dessus du clavier pendant un essai ;
  - des outils qui encombrent l'écran de jeu : un seul lien de plus.

## Où ça se trouve

À l'écran d'un morceau, avant de jouer, un lien **« Travailler »** à côté de « Écouter » ouvre une feuille avec trois choix :
1. **Boucle sur un passage** ;
2. **Réécouter mon essai** (grisé tant qu'aucun essai n'est enregistré) ;
3. **Ma progression**.

*(mon choix : une feuille plutôt que trois boutons, pour garder le pied de l'écran à un seul bouton principal.)*

## 1. Boucle sur un passage

- **Choisir le passage.** Deux sélecteurs « De la mesure … à la mesure … », réglés au départ sur la mesure la plus ratée du morceau, plus la suivante (d'après `weak`), sinon les mesures 1 et 2. La partition montre le passage choisi. *(mon choix : des sélecteurs plutôt que toucher la partition, trop petite sur le téléphone.)*
- **Jouer en boucle.**
  - En rythme, avec un décompte d'une mesure au premier passage seulement. Ensuite, le passage reprend tout de suite après une mesure de silence compté.
  - Les lumières, les noms et la chute sont ceux de l'étape en cours du morceau.
  - En haut : « Passage 3 · 82 % · vitesse 75 % ».
- **Vitesse qui monte.** Départ à 70 % du tempo. +5 % après chaque passage réussi (au moins 2 étoiles), jusqu'à 100 %. −5 % après deux passages ratés de suite, jamais sous 50 %. Le bouton « Plus lent » reste là.
- **Arrêter.** Le bouton « Arrêter » ramène à l'écran du morceau, avec un bilan : nombre de passages, meilleure précision, vitesse atteinte.
- **Effets.** La boucle ne change ni les étoiles ni les étapes. Les mesures ratées vont dans `weak`, comme d'habitude. Les passages ne comptent pas dans la courbe, qui suit le morceau entier.
- **Enfant.** C'est « Entraînement en boucle ». Même fonctionnement, avec 1 pièce tous les 3 passages réussis (5 au plus par séance) *(mon choix)*.

## 2. Enregistrement

- **Ce qui est enregistré.** Chaque essai en rythme d'un morceau entier : les notes jouées (hauteur, début et fin en ms depuis le premier temps), quelle que soit l'entrée (câble, écran, micro). On ne garde pas le son du micro.
- **Ce qui est gardé.**
  - Pour chaque profil et chaque morceau : **le dernier essai** et **le meilleur** (meilleure précision).
  - 40 enregistrements au plus en tout ; au-delà, le plus ancien part.
  - Ils sont rangés dans une clé à part, `octave2.rec`, pas dans la sauvegarde principale : ce ne sont pas des progressions, et cela évite de grossir la sauvegarde. *(mon choix)*
- **Réécouter.**
  - Le synthé de l'appli rejoue l'essai au tempo où il a été joué. Les touches de l'écran s'allument en même temps ; celles du Casio restent éteintes, pour ne pas le faire jouer par-dessus.
  - Deux boutons : « Mon dernier essai » et « Mon meilleur essai ».
  - Un troisième, « Le modèle puis moi », joue le morceau juste puis ton essai, pour comparer.
- **Où.** La feuille « Travailler », et la carte de bilan après un essai (lien « Réécouter »).

## 3. Courbe de progression

- **Contenu.**
  - Un graphique de la précision de chaque essai du morceau entier (les 30 derniers, le plus ancien à gauche).
  - Deux lignes repères : 80 % (2 étoiles) et 95 % (3 étoiles).
  - Une couleur par étape *(mon choix)*.
- **Résumé au-dessus.** Par exemple : « Ton record : 92 %, mardi. Sur tes 5 derniers essais : 84 % en moyenne, contre 71 % pour les 5 d'avant. »
- **Vitesse.** Chaque essai garde aussi sa vitesse, `f` (0,5 à 1). Le point affiche « 82 % à 75 % du tempo » quand on le touche. Les anciens essais sans `f` n'affichent pas de vitesse.
- **Enfant.** Même courbe, avec une phrase simple (« Tu joues de mieux en mieux ! » ou « Continue, ça vient ! »), sans moyenne chiffrée.
- **Moins de 2 essais.** « Joue le morceau deux fois pour voir ta courbe. »
- **Sauvegarde, schéma 5.** Les essais gagnent le champ facultatif `f`. `to5` ne change pas les données (les anciens essais restent sans `f`) : il passe seulement le numéro de schéma, pour respecter la règle des migrations. Test : une sauvegarde schéma 4 rechargée garde ses essais intacts.

## 4. Boss vivant (enfant, duel contre Kaze)

- **Pendant l'essai**, dans le bandeau du haut (loin du clavier) :
  - un petit portrait **fixe** de Kaze ;
  - sa **barre de vie**, qui se vide d'un cran à chaque bonne note. Elle se vide d'un coup, sans animation, comme le compteur de série ;
  - deux marques pour les deux manches à gagner.
- **Après chaque manche :**
  - manche gagnée (85 %), une marque est cochée et Kaze dit « Touché ! » sur la carte de bilan ;
  - manche perdue, Kaze dit « Pas encore… », et la barre se remplit pour la manche suivante.
- **Au deuxième succès**, Kaze s'incline (humeur `salut`) sur la carte de bilan, puis c'est la fête habituelle au résultat.
- **Règles gardées :**
  - aucune animation pendant l'essai ;
  - une fausse note ne fait rien au boss, pour ne pas punir ;
  - « Animations réduites » ne change rien, puisque rien ne bouge.

## Ce qui reste au constructeur

- Le nom des fichiers et la répartition, en gardant 400 lignes au plus par fichier. Probablement :
  - `play/loop.js` (logique de vitesse de la boucle) ;
  - `play/recorder.js` (enregistrer et rejouer) ;
  - `screens/song-tools.js` (feuille, boucle, réécoute) ;
  - `ui/progress-chart.js` (courbe en SVG) ;
  - `ui/boss.js` (bandeau de Kaze).
- Tests d'abord pour la logique (vitesse de la boucle, choix des enregistrements gardés, résumé de la courbe, migration 5, barre de vie), puis parcours dans le navigateur en 412×915 et en tablette.
- Nouveaux fichiers dans `sw.js`, `tests/sw.test.js` et `tests.html`. Version 2.0.0-a7.
