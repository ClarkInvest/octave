# Octave 2 · l'univers de Léonard : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** donner au mode enfant son univers (Boule, Kaze le chat sabreur, carte de tournée, duel, fête) sans rien changer au mode adulte ni à la sauvegarde.

**Architecture :** deux modules d'affichage purs (`ui/characters.js`, `ui/tour.js`) qui renvoient du SVG en texte, une feuille `kid.css` pour les styles et animations, et des ajouts ciblés dans les quatre écrans enfant (accueil, leçon, jeu, résultat).

**Tech Stack :** modules JavaScript natifs, SVG, CSS ; tests dans `v2/tests.html` (harness `test` / `eq` / `ok` / `fakeStorage`).

**Spec :** `docs/superpowers/specs/2026-12-05-octave2-univers-enfant-design.md`

## Global Constraints
- Français, tutoiement. Textes exacts : « Défi réussi ! », « Kaze te défie : joue le morceau deux fois sans faute ! », « Pas mal… Encore une fois ! », « Kaze s'incline. ».
- Aucun personnage pendant un essai ni au-dessus du clavier.
- `@media (prefers-reduced-motion: reduce)` arrête toutes les animations de `kid.css`.
- Mode adulte inchangé ; sauvegarde inchangée (pas de nouveau champ, pas de migration).
- Kaze : contour clair, mèche argent, cicatrice légère sur un œil, écharpe rouge, un seul katana rouge. Jamais : vert, bandeau, trois sabres, boucles d'oreilles.
- 400 lignes au plus par fichier. Version `2.0.0-a3` dans `v2/version.js` seulement. Tout nouveau fichier dans `FILES` de `v2/sw.js`, `EXPECTED` de `tests/sw.test.js` et, pour un test, `FILES` de `tests.html`.
- Ne jamais monter une vue de jeu pendant la distribution d'un événement de l'Engine.

## Review Focus
1. **Mouvement réduit** : un appareil réglé « moins d'animations » ne voit rien bouger. Test : `kid.css` contient la règle `prefers-reduced-motion` qui coupe `animation` sur `.char *`, `.tour`, `.cheer`, `.party` (tâche 1).
2. **Rien ne bouge pendant l'essai** : la carte de duel disparaît dès « Jouer ». Test tâche 5.
3. **Adulte inchangé** : aucun `.char` à l'accueil, au jeu ni au résultat adultes. Tests tâches 3 et 5.
4. **Quitter pendant l'intermède** : pas d'erreur, pas de défi suivant affiché après la sortie. Test tâche 4.
5. **Kaze ne rejoint la troupe qu'après une vraie victoire** (2 étoiles). Test tâche 3.

---

### Task 1 : les personnages

**Files :**
- Create : `v2/ui/characters.js`, `v2/kid.css`, `v2/tests/characters.test.js`
- Modify : `v2/index.html` (lien `kid.css` après `styles.css`), `v2/tests.html` (`FILES` + `'characters'`, et le lien `kid.css` si la page charge `styles.css`)

**Interfaces :**
- Produces : `boule(mood = 'calme'): string`, `kaze(mood = 'calme'): string`, `KAZE = 'Kaze'`.
  - SVG racine : `<svg class="char boule m-<mood>" viewBox="0 0 200 200" role="img" aria-label="Boule">` ; Kaze : `class="char kaze m-<mood>"`, `viewBox="0 0 200 220"`, `aria-label="Kaze, le chat sabreur"`.
  - Humeurs : Boule `calme | contente | oups`, Kaze `calme | defi | salut`. Humeur inconnue → `calme`.
  - Chaque appel produit des `id` internes uniques (dégradés éventuels), pour pouvoir afficher deux fois le même personnage.

- [ ] **Step 1 : tests qui échouent** (`characters.test.js`)
  - `personnages : Boule, trois humeurs` : pour chaque humeur, le SVG parsé a `char`, `boule`, `m-<humeur>` et `aria-label="Boule"`.
  - `personnages : humeur inconnue → calme` : `boule('xyz')` a `m-calme` ; `kaze()` a `m-calme`.
  - `personnages : Kaze, ses signes à lui` : pour chaque humeur, le SVG contient `.meche` (`fill="#F2F0FF"`), `.cicatrice`, exactement un `.katana`, et aucun élément `.bandeau`.
  - `personnages : deux Boule à l'écran, ids distincts` : les `id` de deux appels ne se recouvrent pas.
  - `personnages : mouvement réduit coupe les animations` : `fetch('kid.css')` contient `prefers-reduced-motion` et, dans ce bloc, `animation: none`.
- [ ] **Step 2 :** ouvrir `tests.html`, vérifier que ces tests échouent (module introuvable).
- [ ] **Step 3 :** écrire `characters.js` d'après les croquis validés (Boule : contour d'encre `#231B3D`, jaune `#FFD23F`, sans bras ; Kaze : contour clair `#C9C2F2`, pelage `#2E2E3A`, kimono `#3A3E7E`, ceinture `#E2554B`, katana `#D4283C`, mèche `#F2F0FF`, cicatrice `#E7A6B8`). Groupes nommés : `.corps`, `.yeux`, `.bouche`, et pour Kaze `.queue`, `.echarpe`, `.meche`, `.cicatrice`, `.katana`. Humeur `salut` : tête inclinée, yeux fermés ; `defi` : sourcils froncés, katana tenu devant.
- [ ] **Step 4 :** écrire `kid.css` : tailles `.char`, animations par humeur (rebond écrasé-étiré, saut, dandinement, clignement, queue, écharpe), et le bloc `prefers-reduced-motion`. Lier dans `index.html`.
- [ ] **Step 5 :** tests verts dans `tests.html`.
- [ ] **Step 6 : commit** `v2: Boule et Kaze, les personnages de l'univers enfant`.

### Task 2 : la carte de tournée

**Files :**
- Create : `v2/ui/tour.js`, `v2/tests/tour.test.js` ; Modify : `v2/kid.css`, `v2/tests.html` (`'tour'`)

**Interfaces :**
- Produces : `tourMap(lessons: {id,n,title}[], state: (lesson) => 'done' | 'now' | 'next'): string`.
  - `<svg class="tour" role="img" aria-label="Tournée : D dates jouées sur N">`, une `<g class="stop <état>" data-id="<id>">` par leçon, numérotée `n` ; la dernière a aussi la classe `concert` et le texte « Concert ».

- [ ] **Step 1 : tests qui échouent**
  - `tournée : 7 dates, états` : avec les 7 leçons, L1-L2 `done`, L3 `now` → 7 `.stop`, 2 `.done`, 1 `.now`, `aria-label` « Tournée : 2 dates jouées sur 7 ».
  - `tournée : la dernière date est le concert` : `.stop:last-of-type` a `concert` et contient « Concert ».
- [ ] **Step 2 :** vérifier l'échec. **Step 3 :** écrire `tour.js` (route en courbe, arrêts en cercles, salle de concert à la fin) et ses styles. **Step 4 :** tests verts.
- [ ] **Step 5 : commit** `v2: carte de tournée du chapitre (mode enfant)`.

### Task 3 : l'accueil enfant

**Files :** Modify : `v2/screens/home.js`, `v2/kid.css`, `v2/tests/home.test.js`

**Interfaces :** Consumes `boule`, `kaze`, `tourMap`.

- [ ] **Step 1 : tests qui échouent** (dans `home.test.js`)
  - `accueil enfant : Boule et la tournée` : `.scene .boule.m-calme` présent, `.tour` présent, pas de `.steps`.
  - `accueil enfant : Kaze après une leçon réussie` : profil neuf → pas de `.kaze` ; après `pass(s, 'L1')` → `.scene .kaze` présent ; après `recordLesson('L1', {stars: 1, best: 0.6})` seul → pas de `.kaze`.
  - `accueil adulte : inchangé` : pas de `.char`, pas de `.tour`, `.steps` présent.
- [ ] **Step 2 :** vérifier l'échec. **Step 3 :** en mode enfant, remplacer `.steps` par `tourMap(LESSONS, état)` et placer `<div class="scene">` (Boule, Kaze si au moins une leçon à 2 étoiles) au-dessus de la carte de leçon. Styles de scène dans `kid.css` (projecteurs sobres, sans animation près du bouton). **Step 4 :** tests verts.
- [ ] **Step 5 : commit** `v2: accueil enfant en scène de concert`.

### Task 4 : la leçon enfant

**Files :** Modify : `v2/screens/lesson.js`, `v2/ui/step-views.js`, `v2/kid.css`, `v2/tests/lesson-screen.test.js`

**Interfaces :**
- Produces : `retryBanner(stage, msg, onRetry, label = 'Encore une fois', art = '')` (`art` : HTML inséré avant le message).
- `ctx.cheerMs` (défaut `1500`) : durée de l'intermède, réglable par les tests.

- [ ] **Step 1 : tests qui échouent**
  - `leçon enfant : intermède entre deux défis` : avec `cheerMs: 0`, `tap(48); tap(60)` → `.cheer .boule.m-contente` et « Défi réussi ! » ; après `await tick(10)` → `.defis span.now` = « Copie-moi ». Adapter le test existant `pièce par défi` (attendre l'intermède avant `tap(62)`).
  - `leçon enfant : quitter pendant l'intermède` : `cheerMs: 50`, finir le défi 1, `cleanup()`, `await tick(80)` → aucune erreur, `root` ne contient pas « Copie-moi ».
  - `leçon enfant : Boule « oups » si l'exercice est à refaire` : leçon de test dont le 2e défi est un `play` en attente ; un `onDone` raté (vue factice via `ctx.playView`) → `.retry .boule.m-oups`.
  - `leçon adulte : pas de personnage` : parcours adulte existant → aucun `.char`.
- [ ] **Step 2 :** vérifier l'échec. **Step 3 :** dans `progressed()`, quand la partie change en mode enfant (et que ce n'est pas la dernière) : `partDone`, puis afficher l'intermède dans `#stage` (clavier masqué), `busy = true`, et `later(() => { busy = false; enterStep(); }, ctx.cheerMs ?? 1500)`. Dans `retry()`, en mode enfant, passer `boule('oups')` comme `art`. **Step 4 :** tests verts ; `lesson.js` reste sous 160 lignes.
- [ ] **Step 5 : commit** `v2: Boule réagit entre les défis`.

### Task 5 : le duel et la fête

**Files :** Modify : `v2/screens/play.js`, `v2/screens/result.js`, `v2/kid.css`, `v2/tests/play-screen.test.js`

**Interfaces :** Consumes `kaze`, `boule`, `KAZE`.

- [ ] **Step 1 : tests qui échouent**
  - `jeu enfant : Kaze te défie avant le boss` : `setup('enfant', { stage: 1 })` → `.tcard.duel .kaze.m-defi` et le texte exact ; `click('go')` → plus de `.duel` ni de `.char` dans `root`.
  - `jeu enfant : première victoire → « Pas mal… Encore une fois ! »` : après `finish(res('rythme', 0.9))`, `.tcard .kaze` et le texte exact (remplace « Encore une fois pour battre le boss ! » dans le test `boss deux fois`).
  - `jeu enfant : pas de duel à la première étape` : `setup('enfant')` → pas de `.duel`.
  - `jeu adulte : pas de personnage` : `setup('adulte', { stage: 2 })` → aucun `.char`.
  - `résultat enfant : la fête` : `.party` avec au moins 10 `.confetti`, `.boule.m-contente`, `.kaze.m-salut`, « Kaze s'incline. ». `résultat adulte` : aucun `.char`, pas de `.party`.
- [ ] **Step 2 :** vérifier l'échec. **Step 3 :** `play.js` : dans `intro()`, si enfant, dernière étape, pas de retravail ni de bonus, insérer la carte de duel ; voix « Kaze te défie ! ». Dans `card()`, si `r.again`, la ligne Kaze remplace le texte du boss. `result.js` : bloc `.party` en mode enfant. **Step 4 :** tests verts ; `play.js` reste sous 200 lignes.
- [ ] **Step 5 : commit** `v2: le duel contre Kaze et la fête de fin`.

### Task 6 : livraison 2.0.0-a3

**Files :** Modify : `v2/version.js`, `v2/sw.js`, `v2/tests/sw.test.js`, `v2/qa/CASIO.md`, `CLAUDE.md` ; Create : `v2/qa/captures/univers/`

- [ ] **Step 1 :** `sw.test.js` : ajouter `./kid.css`, `./ui/characters.js`, `./ui/tour.js` à `EXPECTED` ; vérifier l'échec ; les ajouter à `FILES` de `sw.js` ; version `2.0.0-a3`. Tous les tests verts.
- [ ] **Step 2 : vérification réelle** en 412×915 et en tablette (1340×800), profil enfant : accueil (neuf et après L1), intermède, duel, fête ; profil adulte : accueil inchangé. Captures dans `v2/qa/captures/univers/`. Vérifier aussi le rendu « mouvement réduit » (émulation).
- [ ] **Step 3 :** `CASIO.md` : section « Univers de Léonard » (version 2.0.0-a3 ; Boule, tournée, intermède, duel, fête ; ressenti de Léonard). `CLAUDE.md` : la ligne « univers visuel enfant » devient « fait, 2.0.0-a3 » avec les règles (Kaze, rien pendant le jeu).
- [ ] **Step 4 : commit** `v2: univers de Léonard (2.0.0-a3)`, puis demander à Axel l'accord pour publier.
