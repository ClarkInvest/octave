# Le coach — design (validé le 30/11/2026)

## Intention
Axel veut un coach qui l'aide vraiment, sans IA payante : il regarde comment il joue, propose
l'exercice utile, peut changer la séance du jour, et accepte un « non » en demandant pourquoi.

## Ce qu'il fait
- **Journal** (`p.coach.log`, 80 entrées) : chaque activité terminée (`octave:done` song, exo, quiz,
  passage, impro, ear) avec précision, erreurs par main, notes confondues, avance/retard moyen.
- **Règles locales**, par ordre d'importance : main faible (≥ 1,8× plus d'erreurs et ≥ 15 %),
  notes confondues (≥ 3 fois), tempo (écart moyen > 55 ms en Défi), morceau qui résiste
  (3 essais < 70 %), lecture à vue faible (< 65 %), trop facile (3 étoiles répétées → morceau du
  niveau au-dessus), retour après 3 jours.
- **Séance du jour** : la proposition du coach remplace l'échauffement (pas le passage à réviser).
  Le lien arrive avec ses réglages préparés (main seule, vitesse, boucle, métronome).
- **« Pas cet exercice »** → Pourquoi ? *Pas envie* (mis de côté 3 jours, autre proposition),
  *Trop dur* (une main en Tranquille, puis 2 mesures en boucle lentement, puis relire la leçon),
  *Trop facile* (Défi à 110 % ou lecture à vue). La séance prend la nouvelle proposition.
- **Résultat d'un morceau** : une bulle, sauf si l'écran propose déjà de travailler un passage
  difficile (un seul conseil à la fois).
- **Bilan du dimanche** sur l'accueil ; bilan permanent dans l'espace parent pour chaque joueur.
- Ton : tutoiement et mascotte pour l'enfant, vouvoiement sobre pour l'adulte.

## Non-objectifs
IA en ligne, notifications, synchronisation entre appareils.

## Approches écartées
- IA générative (coût, réseau). - Score global unique (moins actionnable qu'une règle précise).
