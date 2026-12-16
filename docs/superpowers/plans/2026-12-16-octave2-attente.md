# Octave 2.23 « le morceau t'attend » : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** En rythme, quand l'élève rate deux notes de suite, l'essai se fige, montre la bonne note, puis repart au début de la mesure ; une étape à 70 % rend la montée en difficulté plus progressive.

**Architecture:** Le juge sait compter les groupes de notes ratés de suite et dire quelle est la prochaine note à jouer. La vue (`mountPlayView`) fige l'essai avec `pause()`, écoute la bonne note et appelle `resume()`. L'écran de jeu (`screens/play.js`) affiche le bandeau, arrête l'enregistrement et propose de retravailler la mesure. L'étape `r70` s'ajoute à `stages.js`, avec la migration de sauvegarde (schéma 11).

**Tech Stack:** JavaScript en modules natifs, sans build. Tests dans `v2/tests/*.test.js`, lancés par `v2/tests.html`.

**Spec:** `docs/superpowers/specs/2026-12-16-octave2-attente-design.md`

**Commande de test (nommée « T » dans ce plan) :** `python v2/qa/serve.py` tourne sur le port 8770 (en arrière-plan), puis le script `run_tests.py` de la session ouvre `http://localhost:8770/v2/tests.html` dans Edge sans fenêtre et affiche le résumé. Départ : 649 réussis, 0 échec. Résultat attendu après chaque tâche : 0 échec. Sans le script, ouvrir la page dans le navigateur : le titre doit dire « 0 échec ».

## Global Constraints

- Réponses, textes de l'appli et messages de commit en français ; tutoiement dans l'appli.
- Le format de sauvegarde ne change que par une migration (`store.js`). Schéma actuel 10 → **11**.
- Rien n'apparaît ni ne bouge au-dessus du clavier pendant un essai (TDAH). Seul l'essai figé montre le bandeau.
- Le pourcentage reste honnête : les notes ratées restent ratées après la reprise (`judged`).
- Gel après **2 notes ratées de suite**. Active : étapes en rythme à moins de 100 % (leçons, morceaux, parties), adulte et enfant. Désactivée : étapes à 100 % (`r100`, `lecture`, défi bonus `r100`), retravail d'une mesure (`S.drill`), Combat du dojo, boucle, jeu libre, exercices des leçons.
- Réglage `input.wait` (« M'attendre si je me trompe »), vrai par défaut, sans migration. L'enfant n'a pas ce réglage : pour lui, le gel est toujours actif.
- Un fichier ne dépasse pas 400 lignes. Pas de nouveau fichier : `sw.js` et `tests.html` ne changent pas.
- Version : `v2/version.js` passe à `'2.23'` (un seul endroit).
- Aucun push sans l'accord d'Axel. Un commit par tâche, sans push, terminé par `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

Entrées que la spec laisse ouvertes et qui peuvent mal tourner (chacune a son test dans la tâche indiquée) :
1. Un accord de trois notes raté d'un coup compte pour **une** seule perte, pas trois : pas de gel immédiat (tâche 1).
2. Les deux dernières notes du morceau ratées, sans note à venir : pas de gel, l'essai se termine normalement (tâche 2).
3. Reprise par « Reprendre » de la feuille Pause au lieu de jouer la note : le bandeau disparaît et les mêmes ratés ne regèlent pas aussitôt (tâche 2).
4. Pendant le gel, une fausse note ou la moitié d'un accord ne relance pas l'essai (tâche 2).
5. Quitter, recommencer ou arrêter la vue pendant le gel : plus de bandeau ni d'écoute fantôme (tâches 2 et 5).

## Carte des fichiers

- `v2/play/judge.js` : `missRun`, `upcoming` (juge en rythme).
- `v2/play/view.js` : option `waitOn`, rappels `onStall` / `onStallEnd`, `res.stalls`. (226 lignes, reste sous 400.)
- `v2/teacher.js` : `stalledBars`, remarque « stalled ».
- `v2/lessons/stages.js` : `r70`, `stallAllowed`, liste adulte des morceaux.
- `v2/lessons/ch3/L16.js` à `L19.js` : liste adulte avec `r70`.
- `v2/store.js` : `input.wait`, schéma 11 et `to11`.
- `v2/ui/pause.js` : interrupteur « M'attendre si je me trompe ».
- `v2/screens/play.js` : branchement, bandeau, carte de résultat.
- `v2/play.css` : style du bandeau.
- `v2/version.js`, `CLAUDE.md`, `v2/qa/CASIO.md` : version et notes.

---

### Task 1: Le juge compte les ratés de suite

**Files:**
- Modify: `v2/play/judge.js` (`createRhythmJudge`)
- Test: `v2/tests/judge.test.js`

**Interfaces:**
- Produces, sur le juge en rythme :
  - `missRun(since = -Infinity): { n: number, t: number, bar: number }` : parmi les groupes de notes (mêmes temps `t`) dont le temps est strictement après `since`, le nombre de groupes **entièrement ratés** (`grade: 'miss'`) qui se suivent jusqu'au dernier groupe fermé ; `t` et `bar` sont ceux du dernier groupe raté de la série ; `{ n: 0, t: since, bar: 0 }` s'il n'y en a pas. Un groupe où une note au moins a été jouée remet la série à zéro ; un groupe encore ouvert arrête le décompte.
  - `upcoming(): TNote[]` : les notes encore ouvertes (ni jouées ni ratées) du premier groupe, dans l'ordre du temps, qui en a au moins une ; `[]` s'il n'en reste aucun.

- [ ] **Step 1: Écrire les tests (dans `judge.test.js`)**

Base : `const tl5 = () => buildTimeline({ rh: 'C4 D4 E4 F4 G4:2', tempo: 60 });`, juge à `beatMs: 1000`. Les notes tombent à 0, 1000, 2000, 3000, 4000 ms ; `close(ms)` rate une note quand `ms > t + 300`.

```js
test('juge : deux notes ratées de suite', () => {
  const j = createRhythmJudge(tl5(), { beatMs: 1000 });
  j.press(60, 0); j.close(1400);
  eq(j.missRun(), { n: 1, t: 1, bar: 1 }); j.close(2400);
  eq(j.missRun(), { n: 2, t: 2, bar: 1 });
  eq(j.upcoming().map((n) => n.m), [65]);
});
test('juge : une réussite entre deux ratés remet le compteur à zéro', () => {
  const j = createRhythmJudge(tl5(), { beatMs: 1000 });
  j.press(60, 0); j.close(1400); j.press(64, 2000); j.close(3400);
  eq(j.missRun().n, 1);
});
test('juge : missRun ne compte que ce qui suit « since »', () => {
  const j = createRhythmJudge(tl5(), { beatMs: 1000 });
  j.close(2400);                                  /* Do, Ré, Mi ratés */
  eq(j.missRun().n, 3); eq(j.missRun(1).n, 1);    /* après le temps 1 : seul Mi */
  eq(j.missRun(2), { n: 0, t: 2, bar: 0 });
});
test('juge : un accord raté d’un coup compte pour un seul groupe', () => {
  const j = createRhythmJudge(buildTimeline({ rh: 'C4+E4+G4 D4 E4:2', tempo: 60 }), { beatMs: 1000 });
  j.close(400);
  eq(j.missRun().n, 1); eq(j.upcoming().map((n) => n.m), [62]);
});
test('juge : plus de note à venir à la fin', () => {
  const j = createRhythmJudge(buildTimeline({ rh: 'C4 D4', tempo: 60 }), { beatMs: 1000 });
  j.close(2400);
  eq(j.missRun().n, 2); eq(j.upcoming(), []);
});
```

- [ ] **Step 2: Lancer T** — les 5 tests échouent (`missRun` n'existe pas).

- [ ] **Step 3: Implémenter** `missRun` et `upcoming` dans `createRhythmJudge`. Les groupes se calculent une fois (notes de même `t` à 1e-6 près, dans l'ordre du temps) ; la lecture se fait sur `res[n.i]`, ouvert = `open(n)`.

- [ ] **Step 4: Lancer T** — 0 échec.

- [ ] **Step 5: Commit** — `git add v2/play/judge.js v2/tests/judge.test.js` ; message « Juge : compter les groupes de notes ratés de suite (2.23) ».

---

### Task 2: La vue fige l'essai et attend la bonne note

**Files:**
- Modify: `v2/play/view.js`
- Test: `v2/tests/play-view.test.js`

**Interfaces:**
- Consumes: `judge.missRun(since)`, `judge.upcoming()` (tâche 1).
- Produces, options de `mountPlayView` :
  - `waitOn = () => false` : le gel est actif tant que la fonction rend vrai (lue à chaque image) ; seulement en mode `rythme`.
  - `onStall = ({ notes, names, bar }) => {}` : appelé au gel ; `notes` = les `TNote` attendues, `names` = leurs noms français (`n.name`), `bar` = la mesure où l'élève s'est perdu.
  - `onStallEnd = () => {}` : appelé quand le gel se termine (bonne note jouée, `resume()` ou `start()`), jamais par `stop()`.
- Produces : `onDone(res)` reçoit `res.stalls = [{ bar }]` (un élément par gel, `[]` s'il n'y en a pas) ; `paused()` est vrai pendant un gel ; `resume()` pendant un gel équivaut à jouer la bonne note.

- [ ] **Step 1: Écrire les tests (dans `play-view.test.js`)**

Fixture : `const T4 = () => buildTimeline({ rh: 'C4 D4 E4 F4', tempo: 60 });`. Dans `rig`, ajouter `stall: null, ends: 0` à `out` et brancher par défaut (avant `...extra`) `onStall: (i) => { out.stall = i; }, onStallEnd: () => { out.ends++; }`. `start()` à T = 0 : t0 = 4000, les notes tombent à 4000, 5000, 6000, 7000.

```js
test('vue : deux notes ratées de suite figent l’essai', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400);                       /* Do et Ré ratés */
  eq(r.v.paused(), true); eq(r.v.running(), false);
  eq(r.out.stall.names, ['Mi']); eq(r.out.stall.bar, 1); r.end();
});
test('vue : la bonne note reprend au début de la mesure, les notes jugées restent jugées', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400); tap(64);              /* Mi : reprise */
  eq(r.out.ends, 1); eq(r.v.paused(), false); eq(r.v.running(), true); eq(r.v.beats(), -4); eq(r.out.metro, 2);
  r.setT(11400); tap(64); r.setT(12400); tap(65); r.at(13500);   /* t0 = 9400 */
  eq(r.out.done.notes.map((n) => n.grade), ['miss', 'miss', 'good', 'good']);
  eq(r.out.done.stalls, [{ bar: 1 }]); ok(Math.abs(r.out.done.accuracy - 0.5) < 1e-9); r.end();
});
test('vue : pas de gel sans le réglage', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => false });
  r.v.start(); r.at(5400); eq(r.v.paused(), false); eq(r.out.stall, null); r.end();
});
test('vue : pas de gel en attente', () => {
  const r = rig('attente', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400); eq(r.v.paused(), false); eq(r.out.stall, null); r.end();
});
test('vue : fin de morceau sans note à venir, l’essai se termine', () => {
  const r = rig('rythme', { tl: buildTimeline({ rh: 'C4 D4', tempo: 60 }), waitOn: () => true });
  r.v.start(); r.at(7400);
  eq(r.out.stall, null); ok(r.out.done, 'essai fini'); eq(r.out.done.stalls, []); r.end();
});
test('vue : « Reprendre » de la feuille Pause ferme le gel sans le relancer', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400); r.v.resume();
  eq(r.out.ends, 1); eq(r.v.paused(), false);
  r.at(5400); eq(r.v.paused(), false, 'les mêmes ratés ne regèlent pas'); r.end();
});
test('vue : pendant le gel, une fausse note ou la moitié d’un accord ne reprend pas', () => {
  const r = rig('rythme', { tl: buildTimeline({ rh: 'C4 D4 E4+G4 F4', tempo: 60 }), waitOn: () => true });
  r.v.start(); r.at(5400);
  eq(r.out.stall.names, ['Mi', 'Sol']);
  tap(60); eq(r.v.paused(), true, 'fausse note'); tap(64); eq(r.v.paused(), true, 'accord incomplet');
  tap(67); eq(r.v.paused(), false, 'accord complet'); r.end();
});
test('vue : arrêter la vue pendant le gel ne rappelle rien', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400); r.v.stop(); tap(64);
  eq(r.out.ends, 0); r.end();
});
test('vue : les touches attendues s’allument pendant le gel', () => {
  const log = [];
  const r = rig('rythme', { tl: T4(), waitOn: () => true, lights: { show(now) { log.push(now.slice()); }, clear() {} } });
  r.v.start(); r.at(5400); eq(log.at(-1), [64]); r.end();
});
```

- [ ] **Step 2: Lancer T** — les nouveaux tests échouent.

- [ ] **Step 3: Implémenter dans `view.js`**
  - État : `since = -1` (dernier temps déjà traité), `waiting = null` (`{ notes, got: Set }`), `stalls = []` ; remis à zéro dans `start()` (qui appelle `onStallEnd` si un gel était en cours).
  - Dans `frame()`, mode rythme, juste après le test `judge.done(j)` : si `waitOn()` et pas de gel et `judge.missRun(since).n >= 2` et `judge.upcoming().length`, alors dessiner l'image (`paint(judge.result())`), mettre `since = m.t`, ajouter `{ bar: m.bar }` à `stalls`, appeler `pause()`, allumer les touches attendues par `lights.show(midis, main, [], false)` (même si `lightsMode` est « none » ou « first » : c'est une aide ponctuelle) et `kb.setFingers` si `fingers`, puis `onStall(...)`. Sortir de `frame()` sans replanifier.
  - `onInput` : avant le test `!running`, si `waiting` et événement `on` : bonne note attendue → `kb.played`, l'ajouter à `got` ; note fausse → `kb.flash` (sans `onNote`) ; quand toutes les notes attendues sont dans `got` → `waiting = null`, `onStallEnd()`, `resume()`. Le décompte du métronome part par `resume()` existant.
  - `resume()` pendant un gel : `waiting = null`, `onStallEnd()`, puis le code actuel. `stop()` : `waiting = null` sans rappel.
  - `finish()` : `onDone({ ...judge.result(), stalls: stalls.slice() })`.

- [ ] **Step 4: Lancer T** — 0 échec (les anciens tests de la vue passent sans changement).

- [ ] **Step 5: Commit** — `git add v2/play/view.js v2/tests/play-view.test.js` ; message « Vue : l'essai en rythme attend la bonne note après deux ratés (2.23) ».

---

### Task 3: Étapes : `stallAllowed` et l'étape à 70 %

**Files:**
- Modify: `v2/lessons/stages.js`, `v2/lessons/ch3/L16.js`, `L17.js`, `L18.js`, `L19.js`
- Test: `v2/tests/stages.test.js`, `v2/tests/songs.test.js`, `v2/tests/parts.test.js`, `v2/tests/chapitre3.test.js`

**Interfaces:**
- Produces : `STAGES.r70 = { id: 'r70', label: 'en rythme, 70 %', mode: 'rythme', factor: 0.7, names: true, fingers: true }` ; `stallAllowed(stage): boolean` = `stage.mode === 'rythme' && stage.factor < 1` (exporté de `stages.js`).
- Liste adulte des morceaux : `['attente', 'r70', 'r85', 'first85', 'lecture']` (enfant inchangée). Dans les parties (`learnPlan`), l'étape `attente` du morceau entier reste sautée (`skip = 1`), donc le plan finit par `r70, r85, first85, lecture`. Les pas de partie ne changent pas.
- Leçons L16 à L19, liste adulte : `['md', 'mg', 'attente', 'r70', 'r85', 'r100']` (listes enfant et leçons L14, L15 inchangées).

- [ ] **Step 1: Écrire et corriger les tests**
  - `stages.test.js` : `eq(STAGES.r70, { id: 'r70', label: 'en rythme, 70 %', mode: 'rythme', factor: 0.7, names: true, fingers: true })` ; `stallAllowed` vrai pour `r70`, `r85`, `first85` ; faux pour `attente`, `md`, `r100`, `lecture`.
  - `songs.test.js` ligne 25 : adulte `['attente', 'r70', 'r85', 'first85', 'lecture']`.
  - `parts.test.js` lignes 21-22 et 33 : insérer `'r70'` avant `'r85'` dans les étapes du morceau entier (adulte seulement).
  - `chapitre3.test.js` ligne 29 : `together ? ['md', 'mg', 'attente', 'r70', 'r85', 'r100']`.

- [ ] **Step 2: Lancer T** — ces tests échouent.

- [ ] **Step 3: Implémenter** dans `stages.js` (étape, fonction, liste `SONG.adulte`) et dans les quatre leçons du chapitre 3.

- [ ] **Step 4: Lancer T** — 0 échec. Si un test de `home`, `parcours` ou `song-page` compte les étapes, mettre le nombre à jour (l'adulte d'un morceau passe de 4 à 5 étapes, une leçon L16–L19 de 5 à 6).

- [ ] **Step 5: Commit** — `git add v2/lessons v2/tests` ; message « Étape à 70 % pour les morceaux et le chapitre 3 (2.23) ».

---

### Task 4: Migration de sauvegarde (schéma 11) et réglage `input.wait`

**Files:**
- Modify: `v2/store.js`
- Test: `v2/tests/store.test.js`, `v2/tests/avatar.test.js`, `v2/tests/full.test.js`

**Interfaces:**
- Produces : `SCHEMA = 11` ; `defaultInput()` gagne `wait: true` ; `to11(data)`.
- Règle de `to11`, pour les profils `kind === 'adulte'` seulement : pour chaque morceau `p.songs[id]` dont `stage` est un nombre `>= 2`, `stage += 1` ; pour les leçons `L16`, `L17`, `L18`, `L19` de `p.lessons` dont `stage >= 4`, `stage += 1`. Ainsi celui qui avait fini `attente` voit `r70` ensuite, et celui qui avait déjà passé `r85` ne revient jamais en arrière. Étoiles, `best`, `part`, `passes` et `tries` ne bougent pas. Les profils enfant ne changent pas. Un profil sans `songs` ou sans `lessons` ne plante pas.

- [ ] **Step 1: Écrire les tests**
  - Dans `store.test.js` : `DEF_INPUT` gagne `wait: true` (aussi dans `avatar.test.js`) ; `schema: 11` ligne 8 ; `[KEY, SCHEMA]` donne `['octave2', 11]` ; `full.test.js` ligne 105 : `eq(SCHEMA, 11)`.
  - Nouveau test :

```js
test('sauvegarde : 10 → 11, l’étape à 70 % ne fait perdre aucune progression', () => {
  const old = () => ({ schema: 10, current: 'a', input: {}, profiles: {
    a: { id: 'a', kind: 'adulte',
      songs: { x: { stage: 0, stars: 0 }, y: { stage: 1, stars: 1 }, z: { stage: 2, stars: 2, part: 99 }, 'z~c': { stage: 4, stars: 3 } },
      lessons: { L16: { stage: 3, stars: 1 }, L17: { stage: 4, stars: 2 }, L19: { stage: 5, stars: 3 }, L1: { stage: 3, stars: 3 } } },
    k: { id: 'k', kind: 'enfant', songs: { z: { stage: 2, stars: 3 } }, lessons: { L16: { stage: 3, stars: 3 } } },
    v: { id: 'v', kind: 'adulte' } } });
  const m = migrate(old()), a = m.profiles.a;
  eq(m.schema, 11);
  eq(Object.values(a.songs).map((s) => s.stage), [0, 1, 3, 5]);
  eq(Object.values(a.songs).map((s) => s.stars), [0, 1, 2, 3]); eq(a.songs.z.part, 99);
  eq([a.lessons.L16.stage, a.lessons.L17.stage, a.lessons.L19.stage, a.lessons.L1.stage], [3, 5, 6, 3]);
  eq([m.profiles.k.songs.z.stage, m.profiles.k.lessons.L16.stage], [2, 3]);
  eq(migrate(JSON.parse(JSON.stringify(m))), m);       /* déjà au schéma 11 : rien ne bouge */
});
```

- [ ] **Step 2: Lancer T** — échecs attendus (schéma, `wait`, migration).

- [ ] **Step 3: Implémenter** `SCHEMA = 11`, `wait: true`, `to11` (commentaire d'en-tête comme les migrations voisines) et la ligne `if (data.schema < 11) data = to11(data);` dans `migrate`.

- [ ] **Step 4: Lancer T** — 0 échec.

- [ ] **Step 5: Commit** — `git add v2/store.js v2/tests` ; message « Sauvegarde schéma 11 : étape à 70 % et réglage d'attente (2.23) ».

---

### Task 5: Le professeur, la feuille Pause et l'écran de jeu

**Files:**
- Modify: `v2/teacher.js`, `v2/ui/pause.js`, `v2/screens/play.js`, `v2/play.css`
- Test: `v2/tests/teacher.test.js`, `v2/tests/pause.test.js`, `v2/tests/play-screen.test.js`

**Interfaces:**
- Consumes : `waitOn`, `onStall`, `onStallEnd` et `res.stalls` (tâche 2), `stallAllowed` (tâche 3), `input.wait` (tâche 4).
- Produces : `stalledBars(res, min = 2): number[]` (dans `teacher.js`) : les mesures qui ont au moins `min` gels, triées. `analyse` renvoie `{ kind: 'stalled', bar, slower: true, text }` quand `res.stalls` n'est pas vide (juste après `wrongNote`, avant `tendency`) ; `bar` = la mesure la plus fréquente (à égalité la plus petite). Texte adulte : `Tu t’es perdu en mesure N : reprends-la plus lentement, puis rejoue le morceau.` ; texte enfant : `Défi : la mesure N t’a fait trébucher, on la refait !`.
- Produces : la feuille Pause montre une ligne « M'attendre si je me trompe » (`data-pref="wait"`) pour l'adulte, seulement quand `prefs.wait` est fourni ; l'enfant ne la voit pas. Changer ce réglage ne remplace pas « Reprendre » et ne demande pas de recommencer (il agit tout de suite).

- [ ] **Step 1: Écrire les tests**
  - `teacher.test.js` (résultat factice : toutes les notes `hit` et `good`, plus `stalls`) :
    - `stalledBars(res)` pour `[{bar:2},{bar:2},{bar:3}]` rend `[2]`, et `[]` sans gel ;
    - `analyse(...)` avec `stalls: [{bar:3},{bar:2},{bar:2}]` rend `kind: 'stalled'`, `bar: 2`, `slower: true`, un texte qui contient « mesure 2 » ; avec `{ kid: true }` le texte commence par « Défi » ;
    - une même note fausse sur deux essais garde la priorité (`kind: 'wrongNote'`) ; sans gel, on retrouve `praise`.
  - `pause.test.js` : les `prefs` de `show()` gagnent `wait: true` ; l'adulte voit `[data-pref="wait"]` ; cliquer rend `['pref', 'wait', false]` **sans** faire disparaître `#p-resume` ; l'enfant ne voit pas `wait` ; sans `prefs.wait`, la ligne n'existe pas (cas de la boucle) ; corriger les attendus qui comptent les interrupteurs.
  - `play-screen.test.js` (la vue factice appelle `opts.onStall` / `opts.onStallEnd` à la main) :
    - `waitOn` : vrai à l'étape `r85` (essai `setup('adulte', { stage: 1 })`), faux à `r100` (`stage: 2`) et en attente (étape 0), faux pendant un retravail (`#drill`), faux si `store.data.input.wait === false` pour l'adulte mais **vrai** pour l'enfant malgré `wait: false` ;
    - `opts.onStall({ names: ['Mi'], notes: [], bar: 1 })` crée un `.tcard.stall` contenant « Je t’attends : joue Mi » ; `opts.onStallEnd()` le retire ; un nouvel essai (`#go` après un nouveau montage) ne laisse aucun bandeau ;
    - après un gel, `S.rec` est arrêté : avec un morceau à outils (voir le test existant d'enregistrement) l'essai gelé n'est pas enregistré ;
    - `finish(res)` avec `stalls: [{bar:2},{bar:2}]` : la carte contient « Je t’ai attendu 2 fois » et le bouton `#drill` « Travailler la mesure 2 » ; `store.current().weak` contient la mesure 2 ; pour une pièce à outils, un lien `#loop` mène à `#boucle-ID` (`s.went`) ;
    - `onPref('wait', …)` ne remonte pas la page (`redo` reste faux) et écrit `store.data.input.wait`.

- [ ] **Step 2: Lancer T** — les nouveaux tests échouent.

- [ ] **Step 3: Implémenter**
  - `teacher.js` : `stalledBars` exporté, clause « stalled » dans `analyse`.
  - `pause.js` : `PREFS` gagne `['wait', 'M’attendre si je me trompe']` en dernier ; la liste affichée = les entrées de `PREFS` dont la clé existe dans `o.prefs` ; pour l'enfant, seulement `lights` ; dans le clic, `changed = true` pour toute clé sauf `lights` et `wait`.
  - `play.js` : dans `mountView()`, `waitOn: () => stallAllowed(stage()) && !S.drill && (kid || input().wait !== false)`, `onStall`, `onStallEnd` ; dans `showPause`, `prefs.wait = input().wait !== false` et `if (k !== 'lights' && k !== 'wait') redo = true` ; `onStall` arrête l'enregistrement (`S.rec?.stop(); S.rec = null`) et insère `<div class="tcard stall" role="status"><p class="remark">Je t’attends : joue Mi</p></div>` (noms joints par ` + `) dans `host` ; `onStallEnd` retire `.stall`. Dans `card(res)` : si `res.stalls?.length`, ajouter `<p class="muted">Je t’ai attendu N fois.</p>` (« une fois » pour 1) ; pour chaque mesure de `stalledBars(res)`, `store.addWeak({ lesson: piece.weakKey, bar, misses: Math.max(misses de cette mesure dans weakBars, 2 × nombre de gels) })` ; pour une pièce à outils, ajouter au pied un lien `#loop` « Travailler en boucle » vers `#boucle-` + `id` quand `stalledBars(res).length`. Le bouton « Travailler la mesure N » existe déjà : il prend `t.bar`.
  - `play.css` : `.tcard.stall { top: 22%; padding: 14px 16px; }` (le bandeau reste au-dessus du clavier, il n'apparaît que sur un essai figé) ; ajouter `@media (prefers-reduced-motion)` seulement si une animation est ajoutée (aucune ici).

- [ ] **Step 4: Lancer T** — 0 échec ; `wc -l v2/play.css v2/screens/play.js` reste sous 400.

- [ ] **Step 5: Commit** — `git add v2/teacher.js v2/ui/pause.js v2/screens/play.js v2/play.css v2/tests` ; message « Écran de jeu : bandeau d'attente, réglage et retravail de la mesure (2.23) ».

---

### Task 6: Version, vérification réelle et notes

**Files:**
- Modify: `v2/version.js`, `CLAUDE.md`, `v2/qa/CASIO.md`
- Test: `v2/tests/sw.test.js` (aucune modification attendue)

- [ ] **Step 1:** `version.js` : `self.OCTAVE_VERSION = '2.23';`.
- [ ] **Step 2:** Lancer T : 0 échec (le nombre total monte d'une vingtaine de tests).
- [ ] **Step 3: Capture 412 px.** Avec `python v2/qa/serve.py`, ouvrir `http://localhost:8770/v2/` dans Edge sans fenêtre, 412 × 915 (charger l'appli dans une iframe : Edge sans fenêtre ne descend pas sous 492 px), profil adulte, ouvrir un morceau à l'étape `r85`, ne rien jouer jusqu'au gel. Vérifier : le bandeau « Je t'attends : joue … » est lisible, la touche attendue est allumée, rien n'est posé sur le clavier, la feuille Pause affiche « M'attendre si je me trompe ». Recharger la page après toute modification de JS avant la capture. Enregistrer dans `v2/qa/captures/`.
- [ ] **Step 4:** `CLAUDE.md` : ajouter, après « L'avatar de Léonard (2.22) », une entrée « Le morceau t'attend (2.23) » (spec, plan, gel après deux ratés, `res.stalls`, `input.wait`, étape `r70`, schéma 11, désactivation à 100 %, drill, dojo, boucle). Mettre à jour la liste des schémas si elle est citée. `v2/qa/CASIO.md` : ajouter un point à cocher sur le Casio : « en rythme, ne rien jouer : le morceau s'arrête, la bonne touche s'allume, la reprise se fait en jouant la touche ».
- [ ] **Step 5: Commit** — `git add v2/version.js CLAUDE.md v2/qa/CASIO.md v2/qa/captures` ; message « Octave 2.23 : le morceau t'attend ». Pas de push : demander l'accord d'Axel avant toute publication.

---

## Auto-relecture

- **Couverture de la spec** : gel après 2 ratés (1, 2), bandeau et touches allumées (2, 5), reprise au début de la mesure et notes jugées intactes (2), boucle après 2 gels sur une mesure (5 : bouton « Travailler la mesure N » et lien « Travailler en boucle »), `res.stalls` et professeur (2, 5), où c'est actif ou non (5, contraintes), réglage `input.wait` (4, 5), étape à 70 % et migration (3, 4), tests et capture (1 à 6).
- **Choix qui s'écartent un peu de la spec, à faire valider par Axel** : `input.wait` est un réglage de l'appareil (comme `fall` et `metro`), pas du profil, car `input` n'est pas rangé par profil ; l'enfant n'a pas l'interrupteur et garde toujours le gel. « La boucle existante » est atteinte par le bouton « Travailler la mesure N » (le retravail intégré à l'écran de jeu, qui marche aussi dans les leçons) et, pour un morceau, par un lien vers `#boucle-ID`, dont le passage par défaut est la mesure la plus ratée. Le gel est aussi coupé aux étapes `lecture` (100 %), pas seulement `r100`. Dans les parties d'« Apprendre », l'étape à 70 % ne s'ajoute qu'au morceau entier.
- **Cohérence des noms** : `missRun`, `upcoming`, `waitOn`, `onStall`, `onStallEnd`, `res.stalls`, `stalledBars`, `stallAllowed`, `r70`, `input.wait`, `to11` sont écrits de la même façon dans toutes les tâches.
