# Proposition de refonte d'Octave

Rédigée le 3 décembre 2026. À lire après `docs/evaluation.md`. **Rien n'est codé** : c'est une proposition à valider.

---

## 1. Ce que font les autres applis

### 1.1 Comparatif

| Appli | Premier lancement et première leçon | Rythme, mains, lecture | Erreurs | Motivation | Enfants |
|---|---|---|---|---|---|
| **Simply Piano** (Simply, ex-JoyTunes) | Quelques questions sur le niveau, puis on joue une note **dès la première minute**. Carte de cours visuelle. | Cours « Piano Basics » puis « Essentials » : numéros des doigts, rythme simple, quelques notes par main. **Main droite seule d'abord, puis la gauche, puis les accords** [1][2]. Deux voies au choix, « Soloist » et « Chords ». Notation dès le début. | Mode qui attend la bonne note. Exercices courts répétés jusqu'à un seuil. | Leçons de quelques minutes, victoires rapides, versions simplifiées d'un morceau puis plus complètes [avis Play Store, 5★]. | Jugé le meilleur dès 7 ans [3], mais « trop rapide » pour une enfant de 6 ans [4]. |
| **flowkey** | Choix d'un morceau dans une grande bibliothèque. | Peu de cursus : surtout des morceaux, à plusieurs niveaux de difficulté. **Vidéo des mains d'un vrai pianiste** et partition qui défile [5]. | « Wait mode » adoré quand il marche, boucle sur un passage, ralenti. | Le plaisir de jouer « son » morceau. | Peu adapté. |
| **Skoove** | Cours structuré dès le départ. | **Main droite, main gauche, puis synchronisation**, partition dès la première leçon. L'appli attend et **montre l'erreur pour qu'on se corrige soi-même** [6]. Courte vidéo d'un prof dans chaque leçon [7]. | Ralenti jusqu'à 30 %. | Moins « jeu », plus « cours ». | Recommandé aussi pour les enfants qui veulent vraiment lire [6]. |
| **Yousician** | Tutoriel court, puis presque tout est payant [avis Play Store]. | Notation au choix : barres de couleur ou vraie partition (une passerelle entre les deux) [6]. | Reconnaissance au micro, notes et rythme. | Le plus « jeu » : étoiles, séries de jours, classements hebdomadaires, rappel quotidien « pas trop insistant » [6][avis]. | Bon pour les enfants motivés par le jeu. |
| **Piano Academy** (Yokee) | Le plus simple pour démarrer sur téléphone [8]. | Cursus moins détaillé aux niveaux élevés [8]. | **Reconnaissance au micro très critiquée** : accords non reconnus, notes graves ratées [avis Play Store 2★]. | Morceaux, prix bas. | Utilisé par des familles. Un avis signale que la caméra s'allume pendant une leçon « posture » [avis]. |
| **Playground Sessions** | « Bootcamp » : les bases en vidéo avec de vrais profs [9]. | Niveaux Rookie, Intermédiaire, Avancé. Vraie notation. Branchement MIDI sans souci [10]. | Retour en temps réel. | Bibliothèque sous licence. Adultes très fidèles [11]. | Peu. |
| **Pianote** (Musora) | Vidéos de cours, sans retour automatique [6]. | Pédagogie humaine, technique, théorie. | Aucune notation automatique. | Communauté, questions-réponses en direct. | Non. |
| **Piano Marvel** | **Test de niveau** (SASR) : on mesure la lecture [12][13]. | « Method » organisée comme une méthode papier : petits pas notés, du début au répertoire classique [13]. | Note les notes **et** le rythme. | Mesurer ses progrès en lecture. | Avec un prof. |
| **Synthesia** | Aucun cours : un fichier MIDI et des notes qui tombent. | Notes qui tombent, main par main, attente de la note. N'importe quel fichier MIDI. | Mode qui attend. | Liberté totale. | Non. |
| *Piano Kids, ABC Piano* (jouets) | Pour les tout-petits. | Pas de vraie progression. | – | Couleurs, animaux. | Trop « bébé » pour Léonard. |

### 1.2 Ce que disent les avis (Play Store France, 2★ et 5★, et forums)
- **Le premier reproche, partout : le micro rate des notes**, surtout les accords et les graves. Exemples : « 50 % des notes justes comptées fausses » (Simply Piano), « accords impossibles » (Piano Academy). Le réglage le plus souvent conseillé est de **brancher un câble MIDI**. Octave a déjà ce câble, branché d'office : **c'est son avantage numéro un**.
- **Le deuxième : les abonnements**, essais gratuits pièges et contenus verrouillés. Octave est gratuit, donc rien à retenir ici, sauf ceci : **ne jamais verrouiller ce qui sert à apprendre** (aujourd'hui, Octave verrouille des morceaux par palier).
- **« L'appli m'a dit bravo alors que j'avais trébuché »** (flowkey) : il faut un seuil de réussite **clair et honnête**.
- **« Je voudrais pouvoir ralentir pendant les leçons »** (Simply Piano, 5★) : la vitesse doit rester accessible, mais en un seul geste.
- **« Trop rapide pour ma fille de 6 ans »** (Reddit) : pour un enfant, il faut des étapes encore plus petites et refaire plusieurs fois une étape réussie avant d'avancer.
- **Ce qu'on aime** : les leçons courtes, la carte de cours, jouer un **vrai morceau très vite**, les versions simplifiées puis complètes, et le mode qui attend.

### 1.3 Limites de cette recherche
- Les fiches et avis viennent du Play Store (données récupérées le 3/12/2026), de tests publiés et de forums.
- Je n'ai pas regardé les vidéos de présentation en entier, et je n'ai pas installé les applis.
- Les sources [5] à [7] sont des comparatifs, dont certains écrits par des concurrents (Songscription le dit lui-même).

**Sources** :
- [1] reddit.com/r/pianolearning/comments/1eb1ag7 (retour d'un débutant après un mois de Simply Piano)
- [2] pianodreamers.com/simply-piano-review
- [3] pianostartguide.com/best-piano-app-for-kids
- [4] reddit.com/r/pianolearning/comments/13gigqi (« trop rapide pour notre fille de 6 ans »)
- [5] preply.com/en/blog/best-piano-learning-apps
- [6] hackernoon.com/best-piano-learning-apps-in-2026-…
- [7] preply (Skoove)
- [8] fruitpunch.ai/review/piano-academy-by-yokee-music
- [9] pianodreamers.com/playground-sessions-review
- [10] reddit.com/r/pianolearning/comments/1udr9rf
- [11] trustpilot.com/review/playgroundsessions.com
- [12] pianomarvel.com/en/sight-reading
- [13] pianoers.com/piano-marvel-review
- Avis Play Store : com.joytunes.simplypiano, com.flowkey.app, com.yokee.piano.keyboard, com.skoove.piano, com.yousician.yousician.

---

## 2. Les principes à reprendre

1. **Un seul bouton.** On ouvre l'appli et l'écran dit **une** chose : « Leçon 4 · Jouer ». Tout le reste est secondaire (Simply Piano, Skoove).
2. **Jouer avant de lire.** Chaque leçon commence par un geste dans les 15 premières secondes. L'explication tient en une phrase, dite par la voix, et vient **pendant** qu'on joue, pas avant.
3. **Une leçon = 3 à 5 minutes = une seule idée nouvelle**, qui se termine par un petit morceau.
4. **Une seule échelle de réussite partout** : 1 étoile = joué, 2 étoiles = réussi (étape validée), 3 étoiles = maîtrisé. Avec les mêmes seuils partout.
5. **Main droite, puis main gauche, puis les deux, puis en rythme.** C'est l'échelle de game.js, appliquée à tout morceau à deux mains, et la seule manière d'apprendre un morceau.
6. **L'appli choisit les réglages, pas l'élève.** Mode, vitesse, aides et main sont décidés par l'étape. On garde un seul bouton visible pendant le jeu : **« Plus lent »**.
7. **Ralentir plutôt que punir.** Après deux échecs, l'appli propose d'elle-même plus lent, ou une main à la fois, ou la version facile. L'élève ne voit jamais « l'étape ne sera pas comptée ».
8. **Réviser sans le dire.** La révision espacée (passages, notes ratées) est **glissée dans la leçon du jour**. Elle n'a pas d'écran à elle.
9. **Rien ne se verrouille dans ce qui sert à apprendre.** Le cours avance tout seul. Les pièces achètent des récompenses (décors, objets, cadeaux du parent), pas des morceaux.
10. **Le câble d'abord.** Le MIDI et les lumières du Casio sont le chemin principal, le micro est un repli. C'est l'atout d'Octave face aux défauts que relèvent les avis.
11. **Enfant : même cours, en plus petit.** Étapes plus courtes, chaque morceau réussi deux fois avant de passer, la voix qui lit tout, aucun mot technique la première semaine.

---

## 3. La nouvelle structure

### 3.1 Le parcours unique : « Le cours »
Le cours est une seule liste de **leçons numérotées**, rangées en **chapitres** (on garde l'idée des mondes et de la tournée pour l'enfant). Chaque leçon a toujours la même forme :

```
1. Découvrir   (≤ 30 s)  une idée, dite par la voix, avec le clavier qui s'allume
2. Essayer     (1–2 min) exercice guidé au clavier (trouver, enchaîner, lire)
3. Jouer       (1–2 min) un petit morceau avec les étapes du morceau
4. (Réviser)   (≤ 1 min) un passage ou des notes ratées, si quelque chose est dû
```

À la fin, on obtient 1 à 3 étoiles, et la leçon suivante s'ouvre dès 2 étoiles.

Les **quiz** ne sont plus des étapes à part : 2 ou 3 questions sont glissées dans « Essayer ». Les **paliers** deviennent les **noms des chapitres** (« Chapitre 2 · Débutant »), sans pourcentage ni verrou.

Correspondance avec l'existant :

| Aujourd'hui | Demain |
|---|---|
| Mondes 1 à 5 (~80 étapes) | Chapitres 1 à 5, environ 40 leçons, en regroupant lire + clavier + quiz + morceau |
| Modules (14) | Chapitres 6 et suivants, à la suite des 5 premiers, même forme de leçon |
| Étapes du morceau (game.js) | **Le seul** moyen d'apprendre un morceau, partout |
| Cours « Apprendre ce morceau » (course.js) | **Supprimé**. Ses bonnes idées (écouter d'abord, repérer les pièges) deviennent l'étape 0 « Écouter » de l'échelle |
| Séance du jour | **Supprimée** comme écran. L'accueil propose « la leçon du jour », qui inclut la révision |
| Coach | **Fondu dans la leçon** : il choisit la révision et propose « plus lent » ou « une main ». Le bilan du dimanche reste dans l'espace parent |
| Paliers en % | Noms de chapitres. Le % disparaît |
| Achat de palier avec des pièces | Supprimé. Les pièces servent à la boutique et aux cadeaux |
| Lecture à vue du jour, oreille, rythme, impro | Rangés dans « Jouer librement > Exercices », ouverts à tous |
| Duel, défis lancés, Avent | **Gardés**, mais rangés dans « Famille » (duel, défis) et en carte saisonnière (Avent) |

### 3.2 Les écrans

**Quatre onglets au lieu de cinq** : **Cours**, **Morceaux**, **Famille**, **Moi**.
- Cours = l'accueil.
- Morceaux = jouer librement.
- Famille = duel, défis, espace parent.
- Moi = trophées, boutique, réglages, clavier.

**Accueil = Cours (adulte, téléphone)**
```
┌────────────────────────────────────┐
│ A   Bonsoir Axel        🔥 4 jours │
│                                    │
│  CHAPITRE 1 · PREMIERS PAS         │
│  ●●●●○○○○  leçon 5 sur 8           │
│                                    │
│ ┌────────────────────────────────┐ │
│ │  Leçon 5                       │ │
│ │  Fa et Sol : la main entière   │ │
│ │  4 min · un morceau à la fin   │ │
│ │                                │ │
│ │   [ ▶  Jouer la leçon ]        │ │   ← le seul gros bouton
│ └────────────────────────────────┘ │
│                                    │
│  Ensuite : Leçon 6 · La blanche    │
│                                    │
│  ── Petit plus ──────────────────  │
│  🎁 Case 3 de l'Avent              │   ← une carte maximum, saisonnière ou défi
│                                    │
│  Câble MIDI ● connecté             │
├────────────────────────────────────┤
│  Cours   Morceaux   Famille   Moi  │
└────────────────────────────────────┘
```

**Accueil enfant** : même structure, look « scène de concert », la mascotte en grand, le bouton « C'EST PARTI ». La voix lit automatiquement la leçon du jour au premier affichage.

**Leçon (déroulé, plein écran, sans barre de navigation)**
```
┌────────────────────────────────────┐
│ ✕                 Leçon 5 · 1/3    │
│                                    │
│  🔊 « Ton pouce est sur Do.        │
│      Le petit doigt va sur Sol. »  │
│                                    │
│  [ clavier : Do…Sol allumés,       │
│    numéros 1 2 3 4 5 sur les       │
│    touches ; les touches du Casio  │
│    s'allument aussi ]              │
│                                    │
│  Joue Do Ré Mi Fa Sol  ✓ ✓ ✓ ○ ○   │
└────────────────────────────────────┘
```

**Jouer un morceau (dans une leçon ou depuis Morceaux)**
```
┌────────────────────────────────────┐
│ ✕  Au clair de la lune             │
│    Étape 1/4 · main droite, lente  │
│    ● ○ ○ ○                         │
│ ┌────────────────────────────────┐ │
│ │  partition (2 mesures)         │ │
│ ├────────────────────────────────┤ │
│ │  notes qui tombent             │ │
│ │                                │ │
│ ├────────────────────────────────┤ │
│ │  clavier                       │ │
│ └────────────────────────────────┘ │
│     [ 🐢 Plus lent ]   [ ▶ Jouer ] │
└────────────────────────────────────┘
```
- Pas de barre de navigation, pas de choix Tranquille / Défi, pas d'« Aides » : l'étape décide.
- Seul « Libre », depuis l'écran Morceaux, rouvre les réglages complets, dans un panneau à part.
- En paysage (tablette), la partition passe à gauche et les notes qui tombent à droite.

**Résultat**
```
   ★ ★ ☆   Étape réussie !
   Prochaine : main gauche, lente
   [ ▶ Continuer ]        Rejouer
```
En cas d'échec, l'écran propose **une seule** suggestion : « On essaie plus lent ? » [Oui] [Rejouer pareil].

**Morceaux** : une liste filtrable (Pour moi · Mon niveau · Tous · Mes imports). Chaque carte montre ses étoiles et la mention « Maîtrisé ». Rien n'est verrouillé : un morceau trop dur affiche « Conseillé après le chapitre 3 », mais reste jouable.

**Moi > Mon clavier** : un seul état (« Câble MIDI connecté · lumières OK »). Les réglages fins (canal, force des lumières, sortie) passent sous « Réglages avancés ».

### 3.3 Ce qui disparaît, ce qui fusionne, ce qui est nouveau

| Disparaît | Fusionne | Nouveau |
|---|---|---|
| Cours « Apprendre ce morceau » (course.js) | Parcours + modules + paliers → **Le cours** | **Leçon en 3 temps** (Découvrir / Essayer / Jouer) |
| Séance du jour comme écran à part | Quiz → dans « Essayer » | **Révision glissée dans la leçon** |
| % des paliers, achat de palier | Coach → suggestions dans la leçon et bilan parent | **Bouton unique « Plus lent »** |
| Tranquille / Défi / Aides sur la feuille | Révision des quiz + passages → une seule boîte de révision | **Série de jours** (🔥), sans punition si on rate un jour |
| Choix de couleur de peau des mains avant chaque morceau | Duel + défis + espace parent → onglet **Famille** | **Premier lancement guidé** (voir § 4) |
| Barre de navigation pendant le jeu | Les 5 notions de « niveau » → **chapitre** et **étoiles** | **Copie de secours automatique** de la sauvegarde |

### 3.4 Premier lancement (nouveau)
1. **« Qui joue ? »** : les profils existants. Pour un nouveau profil : prénom, puis adulte ou enfant.
2. **« Branchez le câble ou posez le téléphone sur le pupitre »** : détection automatique (câble, micro ou écran). Si c'est le câble, un test des lumières du Casio : « Do s'allume, appuyez dessus ».
3. **« Vous avez déjà joué ? »** : *Jamais* (leçon 1), *Un peu* (petit test de 2 minutes, l'actuel niveau.js, pour placer la personne), *Je lis la partition* (chapitre 3).
4. Arrivée directe dans la leçon proposée.

Les profils existants (Axel, Léonard) **sautent ce premier lancement** : leur progression est reprise (voir § 5).

---

## 4. La première semaine

### 4.1 Axel (adulte débutant, ne lit pas la partition), environ 10 minutes par jour

| Jour | Leçon(s) | Ce qu'il fait concrètement | Morceau de fin |
|---|---|---|---|
| 1 | L1 « Le Do » · L2 « Do Ré Mi » | Trouve tous les Do, les lumières l'aident. Pouce sur Do, doigts 1-2-3. | Petite mélodie Do-Ré-Mi, création Octave |
| 2 | L3 « Fa et Sol » | Les cinq doigts, Do à Sol, en montant et en descendant | « Les cinq doigts » |
| 3 | L4 « Noire et blanche » | Tenir une note deux fois plus longtemps. Premier métronome doux. | « Au clair de la lune », étape 1 (main droite, lente) |
| 4 | Révision + L5 | La révision reprend 4 mesures ratées la veille. Puis la même mélodie, plus vite. | « Au clair de la lune », étape 2 (en rythme) |
| 5 | L6 « La portée » | Les mêmes 5 notes, cette fois sur la portée. Les noms s'effacent peu à peu. | « Marche », lue sur la portée |
| 6 | L7 « La main gauche » | Do grave avec le petit doigt de la main gauche, puis Do-Sol. | Morceau à 2 mains très simple, étapes 1 (MD) et 2 (MG) |
| 7 | Concert du chapitre 1 | Le morceau du chapitre en entier, en rythme, 2 étoiles. Trophée. | « Ode à la joie » (domaine public), version facile |

### 4.2 Léonard (7 ans), environ 5 à 7 minutes par jour

| Jour | Leçon(s) | Ce qu'il fait | Récompense |
|---|---|---|---|
| 1 | L1 « Le garage » | La mascotte : « Trouve la touche blanche à gauche des 2 noires ! » Chasse aux Do, la voix lit tout. | Pièces, mascotte qui danse |
| 2 | L2 « Do Ré Mi » | Trois touches, trois doigts, en jeu de « copie-moi » (l'appli joue, il répète). | Autocollant |
| 3 | L2 bis | **Le même morceau une deuxième fois**, plus vite. Il gagne sa 2e étoile. | Pièces |
| 4 | L3 « Fa et Sol » | Les 5 doigts, présentés comme « la main de super-héros ». | – |
| 5 | Révision + mini-défi | Rejouer son morceau préféré, puis défier papa (duel « Écho » simplifié). | Défi familial |
| 6 | L4 « Longue et courte » | Tenir une note (une fusée qui décolle tant qu'on tient). | Objet pour la mascotte |
| 7 | Concert du garage | Son premier concert, devant papa, avec la fête et le trophée. | Trophée, case du calendrier |

Règles enfant :
- jamais plus de 3 notes nouvelles par jour ;
- chaque morceau réussi **deux fois** avant de passer ;
- les mots « portée », « octave » ou « mesure » n'apparaissent pas avant le chapitre 2 ;
- le Michael Jackson du « look » se retrouve dans des **créations Octave au groove pop**, pas dans ses mélodies (droit d'auteur).

---

## 5. Les contraintes, et comment on les tient
- **Gratuit et privé** : pas de compte, pas de serveur, tout reste dans le téléphone. On garde l'export et l'import de la sauvegarde.
- **Chrome sur Android** : on reste une PWA. Web MIDI ne marche que dans Chrome : c'est assumé.
- **Casio LK-110** : on garde engine.js et sa logique des canaux 4 et 3 telle quelle (elle marche, voir l'évaluation § 4.3). Micro et clavier à l'écran restent des replis.
- **Droit d'auteur** : on garde le catalogue actuel. Tout nouveau morceau est une création Octave ou du domaine public.
- **Garder les progressions** : une **migration v1 → v2** écrite une fois et testée. Elle copie d'abord l'ancienne sauvegarde sous `octave.v1.backup`, puis convertit :
  - les étapes du parcours faites → leçons validées ;
  - les records, `ladder`, pièces, trophées, objets et cadeaux → repris tels quels ;
  - les cours (course.js) commencés → étape correspondante de l'échelle ;
  - les modules faits → leçons des chapitres 6 et suivants validées.

  On ajoute aussi un champ `version`, un test automatique de la migration sur de vraies sauvegardes d'Axel et de Léonard, et une copie de secours tournante en local.
- **La voix** : on garde `App.say` et la synthèse vocale actuelle, sans changement.

---

## 6. Le choix technique

### Option A : garder le code et le restructurer progressivement
- **Avantages** : rien à réécrire de ce qui marche (moteur de jeu, MIDI, sons, PWA, catalogue). Chaque étape est livrable tout de suite. Pas de nouvel outil.
- **Risques** : on garde des fichiers géants (game.js, 112 Ko), du HTML en chaînes et des dépendances par `window`. Chaque modification reste risquée, et la dette continue de coûter cher.
- **Effort** : de 4 à 6 sessions pour la refonte des parcours et des écrans, sans changer la technique.

### Option B : repartir de zéro (par exemple Svelte ou React avec Vite)
- **Avantages** : code propre, composants, typage, tests unitaires.
- **Risques** : il faut refaire **tout** ce qui marche (moteur, MIDI, lumières, mains 3D, 35 écrans), introduire un outil de build, et passer plusieurs semaines sans rien de livrable. Gros risque de régressions sur le MIDI, qu'on ne peut tester que sur les vrais appareils.
- **Effort** : de 15 à 25 sessions avant de retrouver le niveau fonctionnel actuel.

### Option C (recommandée) : nouveau socle léger, récupération du moteur
- On crée un **nouveau socle d'écrans** (accueil, leçon, jeu, morceaux, résultat) en **JavaScript moderne en modules ES** (`<script type="module">`), **sans build**. Les modules ES marchent nativement dans Chrome Android. Les écrans sont faits de petites fonctions qui produisent le HTML, avec un fichier par écran de moins de 300 lignes.
- **On récupère tel quel** :
  - engine.js (MIDI, micro, synthé) ;
  - music.js et simplify.js (catalogue et versions faciles) ;
  - le moteur de dessin de game.js, extrait en module `player/` : fosse, partition, détection des notes ;
  - les mascottes, les sons et les mains 3D ;
  - le contenu pédagogique des leçons et des modules, converti en données.
- **On met en retraite** : path.js, tiers.js, course.js, daily.js, et les parties « feuille de réglages » de game.js.
- On ajoute **JSDoc + `// @ts-check`** : un typage vérifié par l'éditeur, toujours sans build.
- La sauvegarde passe dans un module `store.js`, avec version, migrations, copie de secours et tests.
- **Effort** : de 8 à 12 sessions jusqu'à la version complète. La première version utilisable (accueil + leçons du chapitre 1 + jeu) arrive en 3 ou 4 sessions.
- **Risque principal** : bien extraire le moteur de game.js sans le casser. Les tests Playwright existants (`qa/`) servent de filet, et on les fait d'abord tourner sous Windows.

---

## 7. Le plan par étapes
Chaque étape est livrable, testée (tests + captures en 412×915 et sur la tablette) et monte la version.

1. **v0.21 · Sauvegarde sûre** (la plus utile, sans risque visible). Champ `version`, copie de secours automatique, `load()` qui ne perd plus rien si le JSON est abîmé, remise à zéro complète, migrations centralisées. Tests sur de vraies sauvegardes.
2. **v0.22 · Simplifier sans tout refaire** (gain immédiat dans le code actuel) :
   - un seul bouton sur l'accueil ;
   - suppression de la séance du jour comme carte ;
   - correction du « morceau à réviser » jamais joué ;
   - barre de navigation masquée pendant le jeu ;
   - feuille avant de jouer réduite à « Jouer » + « Plus lent » ;
   - les cours (course.js) redirigés vers l'échelle d'étapes.
3. **v0.30 · Nouveau socle** (option C) : `store.js`, routeur, onglets Cours / Morceaux / Famille / Moi, moteur de jeu extrait en module. Mêmes écrans de jeu, même contenu.
4. **v0.31 · Leçon en 3 temps, chapitre 1** : les 8 leçons du chapitre 1 réécrites (jouer d'abord, voix, quiz glissés), version adulte et version enfant. Premier lancement guidé. Migration du parcours.
5. **v0.32 · Chapitres 2 à 5** : conversion des mondes 2 à 5. Les paliers deviennent des noms de chapitres, sans verrous.
6. **v0.33 · Révision glissée et coach fondu** : la boîte de révision unique est intégrée aux leçons, avec les suggestions « plus lent / une main ».
7. **v0.34 · Modules → chapitres 6 et suivants**, plus l'écran Morceaux filtrable sans cadenas.
8. **v0.35 · Famille** (duel, défis, espace parent) et nettoyage final : retrait de path.js, tiers.js, course.js et daily.js. Allègement du chargement : mains 3D chargées seulement si elles sont activées.

### 7.1 Le plan d'Octave 2 (revu le 3 décembre 2026, complété le 4 décembre)
Axel a choisi de tout reconstruire dans `v2/`. La liste ci-dessus est remplacée par celle-ci :

1. **Socle et leçon 1** : fait (2.0.0-a1).
2. **Chapitre 1 et écran de jeu** : fait (2.0.0-a2).
3. **Morceaux.** En plus du catalogue et des étapes du morceau :
   - **Éteindre les lumières petit à petit** : toutes les lumières, puis la première note de chaque mesure, puis aucune. Sur le Casio comme à l'écran. C'est la réponse au défaut principal de Piano LED (« on recopie sans savoir quelle note on joue »).
   - **Boucle sur un passage** : choisir deux mesures, les répéter, +5 % de vitesse à chaque réussite.
   - **S'écouter** : enregistrer son jeu et le réécouter, à côté de la mélodie modèle.
   - **Suivi de progression visible** : courbe de précision par morceau et notes le plus souvent ratées (le profil garde déjà `weak`).
   - **Morceaux de Noël du domaine public**, pour jouer en famille (par exemple « Douce nuit », « Il est né le divin enfant »).
4. **Mode enfant et Famille.** En plus de l'univers visuel enfant :
   - **Mode Studio** (jeu libre) : on joue ce qu'on veut, l'écran réagit avec des animations et les touches du Casio s'allument sous les doigts. Récompense après une leçon.
   - **Une couleur par main à l'écran** (notes qui tombent, clavier, partition). Les lumières du Casio n'ont qu'une couleur.
5. **Chapitres suivants.**
6. **Bascule à la racine.**

**Plus tard** : **import de morceaux** (fichiers MIDI, puis peut-être partitions). Axel accepte l'import de morceaux protégés pour l'usage familial.

---

## 8. Questions pour Axel (ce qui te revient)
1. **Option technique** : C (nouveau socle léger, moteur récupéré), A (tout garder et restructurer) ou B (repartir de zéro) ?
2. **Paliers** : d'accord pour supprimer le % et l'achat de palier avec des pièces ? Tu tenais à « tout se mérite ». Dans la proposition, ça devient : le cours avance au mérite, mais aucun morceau n'est verrouillé.
3. **Notes qui tombent ou partition** : pour toi, l'objectif est-il de **lire la partition** au bout de quelques mois (on efface peu à peu les notes qui tombent, comme Skoove), ou de **jouer des morceaux** (on garde les notes qui tombent, comme Simply Piano) ?
4. **Séance du jour et coach** : d'accord pour qu'ils disparaissent comme écrans et soient fondus dans la leçon du jour ?
5. **Duel, défis, Avent** : on les garde dans l'onglet « Famille » ou on les met en pause pendant la refonte ?
6. **Ordre** : on commence par l'étape 1 (sauvegarde) et l'étape 2 (simplification rapide dans le code actuel) avant le nouveau socle ? C'est ma recommandation.

---

## 9. Piano LED App (étudiée le 4 décembre 2026)
L'appli qui pilote la bande lumineuse Piano LED Plus (4,2/5 sur Google Play, 269 notes). Non essayée : elle exige leur bande.

- **Ce qu'elle fait** : la touche s'allume et l'appli attend la bonne note ; notes qui tombent ou partition ; mains séparées (une couleur par main), ralenti, boucle, anticipation de la note suivante ; quelques leçons de gammes et d'accords ; jeu adaptatif, statistiques, enregistrement ; mode « Artiste » (jeu libre éclairé) ; 50 morceaux gratuits, plus de 5 000 sur abonnement, import MIDI.
- **Ce qui plaît** (avis App Store France, novembre 2026) : on progresse vite, c'est ludique, pas besoin de lire la musique, bon pour la famille.
- **Ce qui déplaît** : on recopie les lumières sans apprendre les notes ; pas de vraies leçons de mémoire ; pas de doigtés ; plantages et connexion fragile ; abonnement cher ; peu de morceaux gratuits (de Noël, par exemple).
- **Leçon pour Octave** : leur force (la lumière qui guide), Octave l'a déjà avec le Casio. Leur faiblesse (on n'apprend pas vraiment), Octave y répond par la lecture, la théorie, le rythme et le jeu sans aide. Les idées retenues sont dans le § 7.1.
- **Sources** : fiche Google Play `com.pianoled.piano_led_app` ; avis App Store France (appli 6468573666) ; article du blog pianoledshop.com « Applications des fabricants de pianos : que valent-elles ? » (26 octobre 2026).
