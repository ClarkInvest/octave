# Octave 2.23 : le morceau t'attend (design court)

Demande d'Axel (16 décembre 2026) : « ça va parfois trop vite ; quand je n'y arrive pas, l'appli continue sans m'attendre et j'ai envie d'arrêter jusqu'à la fin du morceau ». Piste 3A validée.

## Intention
Une étape en rythme ne doit pas laisser l'élève décrocher. Quand il se perd, le morceau s'arrête, lui montre la bonne note, puis repart. Le pourcentage reste honnête : les notes ratées restent ratées.

## Comportement
- En rythme, **2 notes ratées de suite** (jugées `miss`) figent l'essai, comme la Pause (`view.pause()`).
- Un bandeau dit « Je t'attends : joue Mi » (noms des notes attendues). Les touches s'allument à l'écran et sur le Casio.
- Quand la bonne note (ou le bon accord) est jouée, `view.resume()` repart au début de la mesure, avec le décompte du métronome. Les notes déjà jugées ne se rallument pas.
- Si le même problème se répète sur une mesure (2 attentes ou plus), le résultat propose de la travailler en boucle (boucle existante, `screens/loop.js`).
- Le résultat garde le nombre d'attentes et les mesures concernées (`res.stalls = [{ bar }]`) ; le professeur (`teacher.js`) s'en sert pour sa remarque.

## Où elle s'applique
- **Active** : étapes en rythme des leçons, des morceaux, des parties ; enfant comme adulte.
- **Désactivée** : défi final à 100 % (étape `r100`), Combat du dojo, boucle (elle règle déjà sa vitesse).
- Réglage « M'attendre si je me trompe » dans la feuille de Pause, activé par défaut, gardé par profil (`input.wait`, ajouté aux valeurs par défaut, sans migration).

## Progression plus fine
Une étape à **70 %** s'ajoute entre « attente » et 85 % pour les morceaux (adulte), et pour les leçons à deux mains (chapitre 3). Les étoiles ne changent pas ; `stages.js` ajoute l'étape, `songStagesFor` la place. La sauvegarde garde `stage` : une migration renumérote si l'ordre des étapes change (schéma 10).

## Hors périmètre
Pas de baisse automatique du tempo (piste 3B), pas de mode « arrêt à la première erreur » (3C).

## Tests
- Juge : deux `miss` de suite déclenchent le gel ; une réussite entre deux ratés remet le compteur à zéro.
- Vue : gel, bandeau, reprise à la bonne mesure, notes jugées intactes ; rien en 100 %, en Combat, ni réglage coupé.
- Étapes : la 70 % s'insère au bon endroit ; migration sans perte d'étoiles.
- Capture 412 px du bandeau (rien ne bouge au-dessus du clavier : règle TDAH).
