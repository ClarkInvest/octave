# Demande à Claude Code : évaluation et proposition de refonte d'Octave

Lis d'abord `CLAUDE.md`, puis les documents de `docs/superpowers/specs/`. Lis ensuite le code, en entier pour les fichiers centraux (app.js, game.js, path.js, learn.js, modules.js, course.js, tiers.js, coach.js, daily.js, music.js).

**Ne code rien pour l'instant.** Je veux deux livrables écrits, en français, puis on décidera ensemble.

## 1. Évaluation honnête du travail existant
Juge sans complaisance. Ce code a été écrit par une autre session de Claude, ne la ménage pas.
- **Pédagogie.** La progression est-elle claire pour un adulte débutant qui ne lit pas la partition, et pour un enfant de 7 ans ? Où se perd-on ? Qu'est-ce qui est redondant (parcours, modules, cours de morceau, étapes, entraînement du jour, coach, paliers) ?
- **Facilité d'usage sur téléphone et tablette.** Nombre d'écrans, d'options, de clics avant de jouer ; lisibilité ; ce qui déroute.
- **Qualité technique.** Architecture, dette, fichiers trop gros, bugs probables, performances sur un téléphone Android moyen, robustesse de la sauvegarde, fiabilité de l'entrée MIDI.
- **Ce qui est réussi** et doit être gardé.
- Pour chaque point : gravité (bloquant / gênant / détail) et preuve (fichier, ligne, ou capture d'écran prise en lançant l'appli).

Pour l'appli en vrai, sers-la en local (`python3 -m http.server 8770`), parcours-la avec Playwright en taille téléphone (412×915) et tablette, et regarde les captures. La suite de tests est dans `qa/`.

## 2. Proposition de refonte totale
Base-toi sur toutes les données trouvées et sur les applications d'apprentissage du piano du Play Store. Au minimum : Simply Piano, Flowkey, Yousician, Skoove, Piano Academy (Yokee), Playground Sessions, Pianote, Piano Marvel, Synthesia. Ajoute toute autre appli que tu juges pertinente, surtout pour les enfants. Fais de vraies recherches sur le web (fiches Play Store, avis d'utilisateurs, tests, vidéos de présentation) et cite tes sources.

Je veux :
- **Un comparatif** : comment chaque appli organise ses cours (premier lancement, première leçon, rythme de progression, une main puis deux mains, lecture de partition, gestion des erreurs, motivation, mode enfant). Et ce que les utilisateurs aiment ou détestent dans les avis.
- **Les principes à reprendre** pour qu'Octave devienne beaucoup plus simple et plus efficace. La priorité absolue est la **facilité des cours** : on ouvre l'appli et on sait tout de suite quoi faire, sans réglages, et on progresse vraiment.
- **Une nouvelle structure d'Octave** :
  - le parcours unique proposé ;
  - les écrans (avec des maquettes en texte ou en images) ;
  - ce qui disparaît, ce qui fusionne, ce qui est nouveau ;
  - le parcours détaillé de la première semaine pour un adulte débutant et pour Léonard.
- **Les contraintes à respecter** : gratuit et privé ; Chrome sur Android ; Casio LK-110 par câble MIDI (touches lumineuses), micro ou clavier à l'écran ; aucune mélodie protégée par le droit d'auteur (créations originales ou domaine public) ; garder toutes les progressions déjà faites ; garder la voix actuelle.
- **Le choix technique** : faut-il garder le code actuel et le restructurer, ou repartir sur une base neuve (et laquelle, avec quels outils) ? Avantages, risques et estimation de l'effort pour chaque option. Donne ta recommandation.
- **Un plan par étapes**, chaque étape livrable et testable, la plus utile en premier.

Écris l'évaluation dans `docs/evaluation.md` et la proposition dans `docs/refonte.md`, puis présente-m'en un résumé court. Pose-moi tes questions avant de trancher ce qui me revient.
