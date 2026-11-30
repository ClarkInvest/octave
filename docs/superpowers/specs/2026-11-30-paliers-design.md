# Paliers de progression et nouvel accueil — design (validé le 30/11/2026)

## Intention
Axel veut voir où il en est (débutant, intermédiaire…, en %) et que l'appli se débloque au fil
des progrès : « tout se mérite ». Il garde deux raccourcis : acheter un palier avec des pièces
d'or, ou un mode développeur. Les progressions déjà faites ne bougent pas. L'accueil doit être
rangé et facile à parcourir.

## Les 4 paliers
| Palier | Mondes | Morceaux | Atteint quand |
|---|---|---|---|
| Débutant | 1 et 2 | niveau 1 | dès le départ |
| Intermédiaire | 3 et 4 | niveau 2 | les mondes 1 et 2 sont terminés |
| Avancé | 5 | niveau 3 | les mondes 3 et 4 sont terminés |
| Expert | défis de maîtrise | niveau 4 | le monde 5 est terminé |

- **%** d'un palier : 70 % étapes principales de ses mondes, 30 % morceaux de ses niveaux joués
  avec au moins 2 étoiles. Expert : moyenne de 6 défis de maîtrise (3 étoiles en Défi sur 5
  morceaux, niveau 4 à 2 étoiles, 10 lectures à vue réussies, un morceau « Sans lumières »,
  20 séances du jour complètes, 30 jours de pratique).
- **Progression globale** (courbe) : moyenne des 4 paliers, notée une fois par jour (`p.tierHist`).

## Ce qui se débloque
- Toujours ouvert : Tranquille et **Défi** (les concerts du parcours l'exigent dès le monde 1),
  cours, quiz, oreille, rythme, métronome, entraînement adapté, révisions, coach, import MIDI,
  accompagnement piano.
- Intermédiaire : lecture à vue du jour, improviser avec le groupe, accompagnement « Groupe ».
- Avancé : accompagnement « Orchestre », vitesse au-delà de 100 %, réécouter son jeu.
- Expert : mode « Sans lumières » (aucune touche guidée, ni doigtés, ni zones, ni lumières du Casio).
- Un morceau reste toujours jouable s'il est demandé par une étape ouverte du parcours, déjà joué,
  importé, ou gagné dans le calendrier de l'Avent.

## Raccourcis
- Pièces : 300 / 600 / 1 000, seulement pour le palier suivant ; le code parent est demandé en mode
  Enfant. Débloque modes et morceaux, pas les étapes du parcours.
- Mode développeur : 7 appuis sur le numéro de version (Réglages) ; interrupteur « Tout débloquer »
  qui ne modifie aucune progression.

## Ne rien reprendre
À la première ouverture de cette version, ce que chaque joueur a déjà utilisé reste ouvert
(`p.tierKeep`) : lecture à vue déjà jouée, impro déjà lancée, style d'accompagnement déjà choisi.
Étapes, étoiles et pièces ne bougent pas.

## Écrans
- Parcours : bandeau des 4 paliers (nom, %, cadenas) et courbe de progression.
- `#palier-N` : en-tête avec % et état (atteint / condition / acheter), onglets Leçons, Morceaux,
  Modes (et Défis pour Expert).
- Morceaux : cadenas sur les morceaux et cartes fermés, avec le palier qui les ouvre.
- Accueil (adulte et enfant) : reprendre l'étape, bandeau du palier, séance du jour, Avent en
  décembre, grille de raccourcis (Morceaux, Entraînement, Trophées, Boutique, Parents) ; bilan
  du dimanche, rappel de sauvegarde et astuce en bas. La liste « Vos morceaux » disparaît.
- Espace parent : la courbe de chaque joueur.

## Décisions prises en cours de route (à signaler)
- Défi reste ouvert dès le début (exigé par le concert du monde 1).
- Pendant la saison de l'Avent, les chants de Noël sont ouverts à tous et la lecture à vue est prêtée
  le jour où la case 7 la demande : sinon un débutant ne pourrait pas relever les défis du calendrier.
- Pour l'enfant, l'en-tête affiche le niveau (Débutant…) et son %, au lieu de l'ancien « NIVEAU 5 » des pièces,
  pour qu'il n'y ait qu'un seul sens au mot « niveau ».
- « Marathon » retiré de la liste Expert (pas encore construit) ; remplacé par les défis de maîtrise.

## Non-objectifs
Nouvelles leçons pour Expert, duel (lot suivant), synchronisation.
