# Octave 2 : Apprendre ou Jouer un morceau (livraison 2, 2.0.0-a9)

Validé par Axel le 7 décembre 2026.

## Pourquoi
Axel : « pouvoir choisir le niveau, sans forcément avoir besoin de s'améliorer, j'aimerai juste jouer la musique ». Aujourd'hui, toucher un morceau ouvre directement les étapes.

## Objectifs
- Une page par morceau avec deux boutons : **Apprendre** (les étapes actuelles) et **Jouer** (tout au choix, rien à débloquer).
- Des versions plus simples, **Très facile** et **Facile**, portées de l'ancien `simplify.js`.

## Hors champ
Versions plus riches, deux mains ajoutées, apprentissage par parties, nouveaux morceaux, catalogue à télécharger : livraison 4.

## Anti-objectifs
- Jouer ne doit jamais changer les étapes ni les étoiles d'Apprendre.
- Pas de pièces en jeu libre : le boss et les défis restent le moyen d'en gagner.
- Aucun changement de format de sauvegarde (pas de migration).

## Approches
1. **Page du morceau avec Apprendre / Jouer (choisie).** C'est plus clair : on choisit avant d'entrer.
2. Un lien « Jouer librement » sous les étapes. C'est plus rapide, mais on tombe toujours d'abord dans les étapes.

## Ce qui est décidé
- **Routes.**
  - `#morceau-ID` devient la page du morceau. Les cartes de l'onglet, la boucle, la réécoute et la progression y ramènent.
  - Les étapes passent sur `#apprendre-ID`. Le résultat, le défi bonus et la croix des étapes y mènent ou en partent.
  - Le jeu libre est sur `#jouer-ID`.
- **Page du morceau** (`screens/song-page.js`) :
  - titre, auteur et étoiles ;
  - « Apprendre », avec l'état : « Étape N sur M », « Maîtrisé » ou « Terminé » ;
  - « Jouer » ;
  - « Travailler » ;
  - les records du jeu libre par version simplifiée.
- **Versions** (`songs/simplify.js`).
  - Facile (`ID~f1`) : une note par temps à droite (la plus haute), une basse par mesure à gauche (la plus basse).
  - Très facile (`ID~f2`) : une seule main (la droite si elle existe) :
    - en 4/4 et en 2/4, deux notes par mesure ;
    - en 3/4, une note par mesure.
  - Les segments suivent les mesures, levée comprise.
  - Une version n'est proposée que si elle a au plus 85 % des notes de la précédente.
  - Le résultat est un morceau au format texte `rh` / `lh`, lu par `buildTimeline` comme les autres. Les doigtés écrits ne sont pas repris.
- **Jeu libre** (`screens/free.js`, sur le modèle de `screens/loop.js`).
  - Réglages, adulte :
    - Version ;
    - Mains (Droite / Gauche / Les deux), seulement si la version a deux mains ;
    - Mode (En attente / En rythme) ;
    - Vitesse (50 à 120 %, par 5 %) ;
    - Lumières (Toutes / Une par mesure / Aucune) ;
    - Noms (Oui / Non).
  - Réglages, enfant : la version (« Très facile », « Facile », « Normal ») et le mode seulement. La vitesse est fixe : 70 % en attente, 85 % en rythme.
  - Les choix sont gardés par profil dans `profile.free`. Il n'y a pas de migration : on lit avec des valeurs par défaut.
  - Après l'essai : étoiles, précision et remarque du professeur. Boutons « Rejouer » et « Réglages », plus « Réécouter » après un essai en rythme sur la version originale, les deux mains.
  - La pause marche comme ailleurs, sans l'avertissement « aides ».
- **Ce que le jeu libre enregistre.**
  - Sur la version originale, les deux mains, en rythme : l'essai (dans la courbe, avec `stage: 'libre'`), l'enregistrement et les mesures ratées.
  - Sur une version simplifiée : un record propre sous `songs['ID~fN']` (étoiles et meilleure précision).
  - Les étapes et les étoiles du morceau ne changent jamais.

## Laissé au constructeur
La mise en page exacte et le texte des boutons secondaires, dans le style des feuilles existantes (`practice.css`).
