# Octave 2.14 : signaler un problème, et le parcours des leçons

Demande d'Axel du 7 décembre 2026 (plan validé : « Oui, dossier debug/ »).

## 1. Signaler un problème

**But.** Axel voit un bug sur le téléphone : il appuie sur un bouton, l'appli prend une capture et il décrit le problème. Le signalement est gardé dans l'appli, Axel l'envoie sur le PC dans le dossier `debug/` du dépôt, et Claude le lit au début de chaque développement.

**Où est le bouton.**
- Sur les écrans à onglets : un petit bouton rond, discret, en bas à droite, juste au-dessus des onglets.
- Dans « Moi » : une ligne « Signaler un problème ».
- Dans la feuille Pause : un lien « Signaler un problème ».
- Jamais pendant un essai : les écrans de jeu n'ont pas le bouton, seule la feuille Pause le propose.

**Ce qui se passe.**
1. Capture automatique de l'écran, sans bibliothèque. Le DOM est cloné avec ses styles dans un SVG `foreignObject`, puis dessiné sur un canvas, en JPEG.
   - Les canvas de la page deviennent des images.
   - Le bouton et la feuille de pause sont retirés de la capture.
   - Les polices Google ne sont pas reprises : la capture utilise la police par défaut.
   - Si la capture échoue, la feuille le dit, et on peut **joindre une capture d'Android** (sélecteur d'image, réduite à 720 px de large).
2. Une feuille « Signaler un problème » s'ouvre : la miniature, « Joindre une capture d'écran », un champ « Qu'est-ce qui ne va pas ? », puis « Enregistrer » ou « Annuler ».
3. Une fois enregistré : « Envoyer maintenant » ou « Fermer ».

**Ce qui est joint automatiquement.**
- L'écran (`#route`), la version et le type de profil (jamais le prénom).
- L'appareil : user agent, taille, densité, appli installée ou non, en ligne ou non.
- L'état du câble MIDI (`input.diag()` et la source).
- Les 30 dernières actions : écrans ouverts et boutons touchés.
- Les 10 dernières erreurs : `error`, `unhandledrejection` et `console.error`.
- La progression du profil : étapes, étoiles et parties des leçons et des morceaux.

**Rangement.**
- Les signalements sont rangés à part, dans localStorage, clé `octave2.debug` : `{ v: 1, list: [...] }`.
  - On en garde 6 au plus, le plus récent d'abord.
  - Si la place manque, les images des plus anciens sont retirées d'abord.
  - Une clé abîmée repart à vide, sans toucher `octave2`.
- Dans « Moi », la section « Signalements » liste chaque signalement (date, début du texte, écran) avec « Envoyer » et « Supprimer ».

**Envoi.**
- Deux fichiers sont envoyés avec le partage d'Android (Web Share, fichiers) : `signalement-AAAA-MM-JJ-HHhMM.json` et le `.jpg` du même nom.
- Axel les envoie vers son PC (Drive, Gmail…), puis les dépose dans `debug/`.
- Sans partage de fichiers (ordinateur), les deux fichiers sont téléchargés.

**Dépôt.**
- `debug/` est ignoré par git, sauf `debug/README.md` : les captures montrent des prénoms et le dépôt est public.
- Règle ajoutée à CLAUDE.md : au début de chaque développement, lire `debug/` (JSON + image), traiter ou noter chaque signalement, puis le déplacer dans `debug/lus/`.

**Fichiers.**
- `signal/journal.js` : `createJournal`, `watch`.
- `signal/snapshot.js` : `snapshot`.
- `signal/reports.js` : `createReports`, `buildReport`, `reportFiles`, `shareReport`.
- `ui/report.js` : `setupReport`, `reportProblem`, la feuille.
- `main.js` : le journal, le bouton.
- `me.js` et `ui/pause.js`.

## 2. Le parcours des leçons

**But.**
- Voir où on en est dans le cours.
- Voir tous les chapitres : passés, en cours et à venir.
- Refaire une leçon d'avant.

**Écran `#parcours`** (onglet Cours allumé).
- Titre « Parcours » (enfant : « Ta tournée »), puis le total : leçons réussies sur 13, et les étoiles.
- Une carte par chapitre :
  - « Terminé » avec ses étoiles ;
  - « En cours · N leçons réussies sur M » ;
  - « À venir », grisé.
- L'enfant voit le nom enfant du chapitre et sa carte de tournée. Les dates jouées et la date du jour se touchent.
- Chaque leçon montre son numéro, son titre, sa notion et ses étoiles.
  - **Réussie** : « Refaire » remet la leçon au début (`part = 0` : les étoiles et l'étape restent), puis ouvre `#lecon-ID` ; « Morceau » ouvre `#jeu-ID`.
  - **Leçon à faire** : « Commencer » ou « Reprendre ».
  - **À venir** : grisée, sans bouton. Rien n'est verrouillé ailleurs : on suit l'ordre du cours.
- En bas : « Chapitre 3 en préparation. »

**Accueil.**
- Sous le compte du chapitre, un lien « Tout le parcours ».
- Enfant : les dates jouées et la date du jour de la carte de tournée se touchent aussi (refaire, ou commencer).

**Fichiers.**
- `screens/parcours.js`, ajouté à la route `parcours` et à `TAB_OF`.
- Styles dans `practice.css`.

## Tests (écrits d'abord)
- **journal** : 30 actions au plus, 10 erreurs au plus ; clic → libellé (aria-label, id ou texte court) ; changement d'écran ; `console.error` capté puis rendu.
- **reports** :
  - `buildReport` : champs, pas de prénom ;
  - rangement : 6 au plus, une clé abîmée repart à vide, une place pleine fait retirer les images ;
  - `reportFiles` : noms et types ;
  - `shareReport` : partage avec `canShare`, sinon téléchargement.
- **snapshot** : rend une image JPEG d'une petite page ; un élément `data-nocapture` est retiré.
- **ui/report** : la feuille, l'enregistrement, « Annuler » qui n'enregistre rien.
- **me** : la section Signalements, envoyer et supprimer.
- **pause** : le lien cache la feuille pendant le signalement, puis la remontre.
- **parcours** :
  - adulte : états des chapitres et des leçons ;
  - « Refaire » remet `part` à 0 et garde les étoiles ;
  - les leçons à venir n'ont pas de lien ;
  - enfant : les tournées et les arrêts qui se touchent.
- **accueil** : le lien « Tout le parcours », et l'arrêt de tournée touché qui refait la leçon.
- **routeur, sw** : les nouveaux fichiers.
