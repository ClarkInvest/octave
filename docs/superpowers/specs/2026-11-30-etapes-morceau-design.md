# Étapes par morceau et feuille allégée (v0.20.0)

Validé par Axel le 30/11/2026 (« Je valide l'ensemble »).

## Pourquoi
Les réglages avant de jouer étaient trop nombreux, certains sans effet visible (position des mains, noms sur la partition). Et rien ne guidait la progression d'un morceau, de la main seule jusqu'au morceau maîtrisé.

## Ce qui est fait
- **Étapes**, choisies en haut de la feuille avant de jouer (pastilles numérotées + carte de l'étape en cours).
  - Deux mains : main droite lente (Tranquille 70 %), main gauche lente, deux mains lentes, deux mains en rythme (Défi 85 %, quelques aides), défi final (Défi 100 %, aucune aide).
  - Une main : version facile (si elle existe, Tranquille 85 %), lent avec aides, en rythme, défi final.
  - « Libre » : les réglages de la personne, comme avant.
- Une étape est réussie à 2 étoiles, réglages respectés (main, mode, vitesse au moins celle de l'étape, morceau entier, sans boucle). Le défi final demande 3 étoiles et donne la mention « Maîtrisé » (badge dans la liste des morceaux). L'étape suivante s'ouvre ; toute étape ouverte peut être rejouée.
- Modifier un réglage pendant une étape affiche « l'étape ne sera pas comptée » avec un bouton pour revenir à l'étape. Choisir une autre version soi-même passe en « Libre ».
- **Aides** : Toutes (doigtés, repères des mains bien visibles, noms sur la partition pour l'enfant) / Quelques-unes (noms des notes seulement) / Aucune (ni noms, ni doigtés, ni touches guidées, ni lumières du Casio). Remplace Doigtés, Position des mains, Noms sur la partition et Sans lumières. « Aucune » est ouvert à tous (n'est plus un déblocage Expert ; le défi de maîtrise Expert « un morceau sans aides à 2 étoiles » reste).
- « Mains animées » reste à part. « Plus de réglages » (replié) : version, métronome, accompagnement, Travailler.
- **Coach** : parle en étapes quand le morceau en a (« Reprendre l'étape 2 : main gauche, lente »). « Trop dur » → étape précédente (ou version facile), « Trop facile » → étape suivante. Un conseil réglé à la main passe le morceau en « Libre ».

## Ce qui n'a pas d'étapes
Cours guidés, révisions de passages, lecture à vue, concert, duo, manche de duel, morceaux générés et morceaux des modules (ils ont leurs propres exigences).

## Données
`p.ladder[idMorceauDeBase] = { done: { étape: meilleur % }, cur, open, mastered }`. Rien d'existant n'est modifié : records, parcours et réglages par morceau restent tels quels. Les étapes main droite / main gauche ne touchent pas au record du morceau.

## Effet à connaître
Pour un morceau à deux mains du parcours, l'étape du parcours se valide quand on joue les deux mains (étape 3 ou plus, ou en « Libre »).
