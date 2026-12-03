# Évaluation d'Octave v0.20.0

Rédigée le 3 décembre 2026, à la demande de `docs/PROMPT-evaluation-refonte.md`.

## Méthode et limites
- **Lu** : `CLAUDE.md`, les 7 documents de `docs/superpowers/specs/`, `app.js` en entier, les parties centrales de `game.js` (étapes, feuille avant de jouer, déroulement), l'en-tête de `path.js` (mondes et étapes), `daily.js`, les étapes de `course.js`, et des mesures sur tout le code (taille, écrans, sauvegarde).
- **Pas lu ligne à ligne** : `modules.js`, `learn.js`, `tiers.js`, `coach.js` et `music.js`. Je les ai jugés par leurs specs, leurs écrans et des recherches ciblées dans le code. Ce qui suit sur ces fichiers est donc moins sûr.
- **Appli lancée** : servie en local (`python -m http.server 8770`) et parcourue dans un navigateur en taille téléphone (412×915), avec un profil neuf, en adulte puis en enfant. Captures dans `docs/captures/`.
- **Pas fait** : Playwright et Chrome ne sont pas installés sur ce PC Windows, et `qa/run_all.sh` suppose `sh`, `python3` et `/usr/bin/google-chrome`. **La suite de tests n'a donc pas tourné.** Je n'ai pas fait de vue tablette complète, et je n'ai testé ni le câble MIDI ni le micro.

Gravité : **bloquant** (empêche de progresser ou de comprendre quoi faire), **gênant** (ralentit, déroute ou fait perdre du temps), **détail**.

---

## 1. Verdict en une phrase
Octave est riche, joli et techniquement débrouillard. Mais il a grandi par **empilement** : à chaque demande, on a ajouté un système (paliers, modules, cours, étapes, coach, séance du jour, duel, Avent…) sans en retirer un seul. On obtient **7 façons concurrentes de dire « voici quoi faire »**. Un débutant ne sait plus laquelle suivre, et c'est exactement le « pas assez simple à suivre » ressenti par Axel.

---

## 2. Pédagogie

### 2.1 Sept systèmes de progression qui se chevauchent — **bloquant**
| Système | Fichier | Ce qu'il dit à l'élève |
|---|---|---|
| Parcours (5 mondes, ~80 étapes) | path.js | « Étape 1 sur 17 : se repérer sur le clavier » |
| Paliers (Débutant → Expert, en %) | tiers.js | « Palier Débutant 0 % » |
| Modules (14 thèmes) | modules.js | des leçons, quiz et morceaux en plus, « hors du % des paliers » |
| Cours « Apprendre ce morceau » (~10 étapes) | course.js | « Écouter, repérer, phrases, main gauche, deux mains, tempo, concert » |
| Étapes du morceau (5 étapes + Libre) | game.js | « Main droite lente, main gauche lente, deux mains, en rythme, défi final » |
| Séance du jour (3 à 5 activités) | daily.js | « 0/3 : échauffement, étape du parcours, morceau à réviser » |
| Coach | coach.js | « Reprendre l'étape 2 : main gauche, lente » |

Il faut y ajouter les versions Facile / Très facile, les passages à revoir (revue.js), la révision espacée du solfège, la lecture à vue du jour, les concerts de fin de monde, le duel, les défis lancés et l'Avent.

**Preuve sur l'accueil adulte d'un profil neuf** (capture 01) : le premier écran montre **deux gros boutons « Commencer »** qui mènent à deux endroits différents, l'un au parcours (`#cours-clavier`) et l'autre à la séance (`#exo-libre`). Entre les deux s'intercalent une barre « Palier Débutant 0 % » et la case de l'Avent.

### 2.2 Deux échelles d'étapes différentes pour un même morceau — **bloquant**
Un morceau à deux mains peut s'apprendre de deux façons, avec des règles qui se contredisent :
- **course.js:31-52** compte environ 10 étapes. L'étape « deux mains » est validée à **75 %**, le morceau final à **60 %** en Défi.
- **game.js:7-22** compte 5 étapes. Chacune demande **2 étoiles (80 %)**, et le défi final **3 étoiles (95 %)**.
- Le **concert** du parcours se contente d'**1 étoile en Défi** (game.js:684).
- Et `docs/superpowers/specs/2026-11-30-etapes-morceau-design.md` précise qu'un cours n'a pas d'étapes : on joue donc soit l'un, soit l'autre.

« Savoir un morceau » a ainsi trois définitions (60 %, 80 % ou 95 %). L'élève ne peut pas s'en faire une idée claire.

### 2.3 La première leçon est un texte à lire, pas un geste — **gênant**
- **Adulte** (capture 03) : 4 paragraphes, et dès l'étape 1 les mots « octave », « Do3 », « C4 en anglais ». L'appli en sait déjà assez pour faire **jouer** un Do au bout de 10 secondes, et elle ne le fait pas.
- **Enfant** (capture 07) : la carte « Le clavier répète toujours le même motif de 12 touches : 7 blanches et 5 noires » reste abstraite pour un enfant de 7 ans, qui lit encore lentement. La première étape de la « tournée » de Léonard est littéralement « Lire » (capture 06).
- Monde 1 (path.js:24-42) : sur 17 étapes, **5 sont « lire »** et **3 sont des quiz** avant le premier vrai morceau d'ensemble. Simply Piano et Skoove, eux, font jouer une note dans la première minute (voir `refonte.md`).

### 2.4 La séance du jour propose de « réviser » un morceau jamais joué — **gênant (bug)**
**daily.js:17** : quand aucun morceau n'a été joué, le repli prend le premier morceau ouvert jamais joué. **daily.js:43** l'affiche ensuite sous le libellé « Morceau à réviser », et l'ouvre en `-libre`, c'est-à-dire **en contournant les étapes**. Capture 02 : un profil neuf voit « La gamme de Do · Morceau à réviser ».

Autres défauts de la séance du jour :
- Elle reprend aussi l'étape du parcours, déjà en gros sur l'accueil. On a donc deux portes vers la même chose.
- Son « Échauffement » est un « Entraînement adapté à vos notes », alors qu'un débutant n'a encore aucune note.

### 2.5 Les paliers en % découragent plus qu'ils ne guident — **gênant**
- Le calcul (70 % d'étapes, 30 % de morceaux à 2 étoiles) est invisible pour l'élève.
- « Débutant 0 % » affiché dès le premier jour démotive.
- Le palier verrouille des morceaux et des modes (game.js:60-64) que l'élève voit avec un cadenas, et qu'il peut aussi **acheter** avec des pièces. Un élève qui achète le palier saute la pédagogie, alors que la promesse était « tout se mérite ».
- Les modules sont « hors du % des paliers » (spec duel-modules) : encore une échelle de plus.

### 2.6 Ce qui est pédagogiquement bon
- L'ordre du monde 1 (Do-Ré-Mi, puis Fa-Sol, puis noire et blanche), puis du monde 2 (portée, durées, mesure, silences) est classique et juste.
- Les étapes de game.js (main droite lente → main gauche → deux mains lentes → en rythme → sans aides) sont **la meilleure idée de l'appli**. C'est ce que font les bons professeurs et Skoove. Il faut en faire la colonne vertébrale.
- Le mode Tranquille, où la musique attend la bonne note, équivaut au « Wait mode » de flowkey et Simply Piano, que les utilisateurs adorent.
- La révision espacée (questions ratées, passages difficiles), les versions simplifiées automatiques et la vitesse par pas de 5 % sont solides.
- Le doigté affiché et les lumières du Casio sont un vrai plus face aux applis du commerce : flowkey n'a pas de doigtés, d'après les avis cités dans `refonte.md`.

---

## 3. Facilité d'usage sur téléphone et tablette

### 3.1 Accueil surchargé — **gênant**
Mesuré sur un profil adulte neuf en 412×915 :
- page de **1 673 px de haut**, soit près de 2 écrans ;
- **17 liens ou boutons**, dont 2 « Commencer » ;
- contenu : carte étape, palier, Avent, séance du jour, duel, 5 raccourcis, bilan du coach, rappel de sauvegarde, astuce.

L'accueil enfant fait **1 838 px et 25 liens ou boutons**. Le bas de navigation compte aussi **5 onglets** (Accueil, Parcours, Morceaux, Mon clavier, Réglages), dont deux (« Parcours » et « Accueil ») mènent à la même progression.

### 3.2 La feuille avant de jouer : trop de décisions — **gênant**
Capture 04, « Au clair de la lune », profil neuf. Avant de toucher une note, l'écran propose :
- dans la barre du haut : Tranquille / Défi, vitesse − / +, Écouter, choix de vue, rotation ;
- sur la feuille : la frise des étapes (avec cadenas et « Libre »), la carte d'étape, les **Aides** (3 choix), « Mains animées » et sa **couleur de peau** (4 pastilles), Jouer, un avertissement « clavier non connecté », puis « Plus de réglages » replié.

Cela fait **une douzaine de commandes**. Les commandes du haut restent actives pendant une étape. Les toucher affiche « l'étape ne sera pas comptée » (game.js:693) : l'appli laisse faire, puis reproche.

### 3.3 L'écran de jeu en portrait — **gênant**
Capture 05 :
- la **barre de navigation reste visible pendant qu'on joue**, alors qu'elle ne sert à rien à ce moment et qu'elle mange environ 60 px ;
- la **main 3D animée couvre les touches à jouer** sur le petit clavier du téléphone ;
- la zone des notes qui tombent n'occupe qu'environ 1/4 de l'écran ;
- les doigtés « 1 » sont lisibles, c'est bien.

En paysage sur tablette, ce sera nettement mieux, mais l'appli ne le propose pas d'elle-même.

### 3.4 Tutoiement et vouvoiement mélangés en mode adulte — **détail**
L'accueil vouvoie (« Votre première étape »), puis la leçon 1 adulte tutoie (« ton clavier », « ton point de repère », capture 03).

### 3.5 Ce qui est réussi
- Le style « Studio Nuit » et les accueils : l'accueil enfant (capture 06) a vraiment un look « grand garçon », sans faire bébé.
- La mascotte et la voix.
- Le décompte avant de jouer.
- La bascule automatique vers le câble MIDI (app.js:688-727) : exactement ce qu'il faut, l'utilisateur n'a rien à régler.

---

## 4. Qualité technique

### 4.1 Taille et architecture — **gênant**
- **35 fichiers JS, 806 Ko de code source**, plus 590 Ko pour `vendor/hands3d.min.js`. On mesure **1 363 Ko de JavaScript chargés au démarrage**, en 36 balises `<script>` synchrones (index.html), même pour afficher « Qui joue ? ».
- `game.js` pèse 112 Ko ; sa fonction `Game()` tient sur **environ 1 070 lignes** (game.js:40 → ~1110) : une seule fermeture qui gère le jeu, les étapes, le duo, la feuille, le résultat et le travail en boucle.
- Le HTML est construit par concaténation de chaînes, avec des lignes de 500 à 1 248 caractères (rewards.js), et des `style="…"` en ligne partout (app.js:130-133). C'est illisible et très risqué à modifier.
- Les modules communiquent par `window.X` et par l'événement `octave:done`, écouté à 16 endroits. L'ordre de chargement dans index.html est donc une dépendance cachée.
- Il n'y a ni types ni tests unitaires. Les seuls tests sont Playwright, de bout en bout, et Linux seulement.

### 4.2 Sauvegarde — **gênant**
- **Aucun numéro de version du format** dans `octave.v1`. Les migrations sont ponctuelles et dispersées : app.js:21 (canaux du Casio), `p.tierKeep`, etc. La règle n° 3 de CLAUDE.md (« toute évolution passe par une migration ») n'a pas d'outil pour la faire respecter.
- `load()` (app.js:22-28) : si le JSON est corrompu, il revient **en silence à DEFAULT**, et la sauvegarde suivante écrase l'ancienne. **Une seule erreur et toute la progression des deux joueurs est perdue.** Il n'y a pas de copie de secours automatique en local (le rappel de sauvegarde existe, mais il dépend de l'utilisateur).
- **« Remettre à zéro » est incomplet** (app.js:470) : il efface `songs`, `lessons`, `path`… mais **ni `ladder`, `tiers`, `mods`, `coach`, `qrev`, `courses`, `avent` ou `daily`**. Après une remise à zéro, les étapes des morceaux restent validées et le coach se souvient de tout.
- Tout tient dans une seule clé localStorage, écrite en entier à chaque `save()`. Ça va pour l'instant, mais ça grossit (journal du coach, historique des paliers…).
- Bon point : `navigator.storage.persist()` est demandé (app.js:38).

### 4.3 Entrée MIDI — **plutôt réussi, à vérifier sur l'appareil**
- La bascule automatique, l'ignorance du micro quand le câble est actif (app.js:710) et la reprise de l'entrée précédente au débranchement sont bien pensées.
- **Risque** : la permission MIDI n'est demandée qu'au **premier toucher** si l'état est « prompt » (app.js:720-726). C'est correct, mais si l'utilisateur refuse une fois, `midiDenied` bloque toute nouvelle demande jusqu'à ce qu'il réactive à la main « Choix automatique » dans *Mon clavier*. Il faut un message clair pour s'en sortir.
- Le canal des lumières est à régler (4 par défaut, avec la main gauche en dessous). C'est juste pour le LK-110, mais l'écran *Mon clavier* expose canal, force des lumières, sortie et écho. C'est trop pour un utilisateur qui veut seulement « que ça marche ».
- `E.midi.light()` est appelé note par note, sans regroupement. Ça ne pose pas de problème à 61 touches, c'est à surveiller.

### 4.4 Performances sur un Android moyen — **gênant, probable**
- 1,36 Mo de JS à analyser à chaque ouverture, plus un canvas animé et une main 3D Three.js (vendor/hands3d.min.js) activée par défaut quand l'entrée n'est pas l'écran (game.js:57, `hands: … source !== 'ecran'`). Sur un Galaxy Tab A9+ (puce d'entrée de gamme), la main 3D est le premier suspect en cas de saccades : un compteur d'images existe dans Diagnostic, c'est donc mesurable.
- Le premier affichage dépend de Google Fonts, avec 4 familles chargées depuis le réseau. Hors ligne, le service worker les met en cache seulement après une première visite.

### 4.5 Petits défauts relevés
- **Détail** : `if (DB.input.outId) E.midi.outId = …` est écrit deux fois (app.js:684 et 717).
- **Détail** : le libellé « Niveaux au clavier » des Réglages (app.js:449) ajoute une **cinquième notion de niveau** (niveau du morceau, palier, niveau d'exercice, « NIVEAU N » des pièces en mode enfant, monde).
- **Gênant** : les tests ne tournent pas sous Windows (`run_all.sh`, chemin de Chrome Linux).

### 4.6 Ce qui est réussi techniquement
- La PWA hors ligne fonctionne, avec un cache des sons séparé et persistant (sw.js).
- Le moteur de jeu canvas, les versions simplifiées générées automatiquement (simplify.js, 68 lignes, élégant) et le format texte des morceaux (`"C4:2 r:1 C3+E3+G3:4"`), compact et lisible.
- Le Web MIDI avec lumières du Casio sur deux canaux est un vrai savoir-faire, difficile à refaire.
- Le respect du droit d'auteur : créations originales et domaine public.

---

## 5. Ce qu'il faut absolument garder
1. **Les étapes du morceau** (game.js) : main droite → main gauche → deux mains → en rythme → sans aides.
2. **Le mode Tranquille** (la musique attend) et le **Défi** (en rythme).
3. **Le câble MIDI automatique** et les **lumières du Casio**.
4. **Les doigtés** et les **versions simplifiées automatiques**.
5. **La révision espacée** (questions ratées, passages difficiles).
6. **Le style visuel**, les mascottes, la voix et le look enfant « grand garçon ».
7. **Le catalogue de morceaux** (originaux et domaine public) et son format texte.
8. **L'espace parent** et ses vrais cadeaux, qui motivent Léonard.
9. **Toutes les progressions** enregistrées.

## 6. Ce qui pose le plus problème, par ordre
1. Trop de systèmes de progression : on ne sait pas quoi faire (§ 2.1, 2.2).
2. L'accueil et la feuille avant de jouer, trop chargés (§ 3.1, 3.2).
3. Des cours qui commencent par du texte, sans geste (§ 2.3).
4. Une sauvegarde fragile : pas de version, perte totale si le JSON est corrompu, remise à zéro incomplète (§ 4.2).
5. Le poids du code et le démarrage : 1,36 Mo de JS, fichiers géants (§ 4.1, 4.4).
