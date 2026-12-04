# Octave 2 · étape 2 : plan de réalisation

> **Pour les agents :** sous-skill requis : superpowers:subagent-driven-development (recommandé) ou superpowers:executing-plans, pour exécuter ce plan tâche par tâche. Les étapes utilisent des cases à cocher (`- [ ]`) pour le suivi.

**But.** Le chapitre 1 complet (7 leçons, version adulte et version enfant), l'écran de jeu (notes qui tombent, partition, rythme jugé) et le professeur qui commente et fait retravailler.

**Architecture.**
- Logique pure, sans affichage et testée :
  - `play/timeline.js`, `play/judge.js` ;
  - `teacher.js` ;
  - `lessons/stages.js`, `lessons/runner.js`.
- Affichage :
  - `play/view.js`, qui assemble `fall.js`, `score-view.js` et `metronome.js` ;
  - deux écrans : `screens/lesson.js` (Découvrir et Essayer, ou les défis enfant) et `screens/play.js` (le morceau par étapes).
- Le contenu est écrit comme des données dans `lessons/ch1/`.

**Technique.** Modules ES natifs sans compilation, `engine.js` et `music.js` en scripts classiques (`window.Engine`, `window.Music`), tests dans le navigateur avec `v2/tests.html` et `tests/harness.js` (`test`, `eq`, `ok`, `fakeStorage`).

**Spec.** `docs/superpowers/specs/2026-12-03-octave2-etape2-chapitre1-design.md`

## Contraintes globales
- **Taille du code** : 400 lignes au plus par fichier, 60 lignes au plus par fonction.
- **Langue** : tutoiement partout, en français. Des vrais termes dans les deux versions : portée, noire, blanche, ronde, mesure, temps, clé de sol, clé de fa.
- **Droit d'auteur** : morceaux « Création Octave », « Chanson traditionnelle », « Exercice » ou « Beethoven (domaine public) » seulement.
- **Étoiles** : 2 à partir de 80 % de précision, 3 à partir de 95 % (`THRESHOLDS`, inchangé).
- **Fenêtres de rythme** : ±150 ms à temps, ±300 ms un peu tôt / tard, +100 ms pour les deux au micro.
- **Notes partielles** : une note juste mais décalée, ou relâchée avant 60 % de sa durée (câble et écran seulement), compte 0,5.
- **« Plus lent »** : −0,1 du facteur de tempo par appui, 0,5 au minimum. Un essai ralenti sous le facteur de l'étape ne la valide pas.
- **Retravail** : à 0,7 du tempo, jusqu'à 2 réussites d'affilée, 5 essais au plus. Puis une fois la mesure d'avant + la mesure + celle d'après.
- **Étapes du morceau** :
  - adulte : `attente`, `r85`, `r100` ;
  - L1 adulte : `attente` seule ;
  - enfant : `attente`, `r85`, avec la dernière étape réussie 2 fois.
- **Sauvegarde** : schéma 2, migration testée, aucune progression perdue.
- **Version** : `2.0.0-a2`, dans `v2/version.js` seulement. Tout nouveau fichier est ajouté à `FILES` dans `v2/sw.js` et à `EXPECTED` dans `tests/sw.test.js`.
- **Tests** : on lance `python v2/qa/serve.py` (déjà en tâche de fond), puis on ouvre http://localhost:8770/v2/tests.html. Succès = titre de la page « OK n », résumé « n réussis · 0 échec ».
- **Nouveaux fichiers de tests** : ils sont ajoutés au tableau `FILES` de `v2/tests.html`.

## Points d'attention pour la relecture
Cinq situations qu'aucun test « normal » n'exerce, mais qu'Axel ou Léonard rencontreront :
1. **Téléphone verrouillé ou appli en arrière-plan pendant un essai en rythme.** L'essai est annulé, sans compter les notes comme ratées, et l'écran propose de reprendre. Test : tâche 7.
2. **Quitter l'écran de jeu au milieu d'un essai.** Le métronome, l'animation, les minuteries et les lumières du Casio s'arrêtent tous. Test : tâche 8.
3. **Rebond de touche ou double note MIDI** (deux « on » à moins de 40 ms). La note est comptée une seule fois, jamais comme fausse. Test : tâche 2.
4. **« Plus lent » appuyé jusqu'au plancher.** Le facteur reste à 0,5 et le bouton est désactivé. Test : tâche 7.
5. **Jeu au micro.** Les fenêtres sont élargies de 100 ms et la durée tenue n'est pas jugée. Test : tâche 2.

---

### Tâche 1 : la timeline d'un morceau

**Fichiers :**
- Créer : `v2/play/timeline.js`, `v2/tests/timeline.test.js`
- Modifier : `v2/tests.html` (ajouter `'timeline'`)

**Interfaces :**
- Utilise `window.Music.parse(str, h)`, qui renvoie `{notes:[{m,t,d,h}], length}`, et `window.Music.fingers(song)`, qui remplit `n.f`.
- Produit :
  - `TNote = {i:number, m:number, t:number, d:number, h:'d'|'g', bar:number, f?:number, name:string}`. `t` et `d` sont en temps (noire = 1). `bar` commence à 1. Une note d'anacrouse a `bar` 0.
  - `buildTimeline(song, {hands='both'}={})` renvoie `{notes:TNote[], bar:number, pickup:number, beats:number, bars:number, tempo:number, hasLeft:boolean}`. `hands` vaut `'both'`, `'d'` ou `'g'`.
  - `slice(tl, fromBar, toBar)` renvoie une timeline avec les seules notes de ces mesures, décalées pour que `fromBar` commence à `t = 0`. Les `i` sont renumérotés et chaque note garde `orig` (son `i` d'origine).
  - `beatMs(tempo, factor)` renvoie `60000 / (tempo * factor)`.

- [ ] **Étape 1 : écrire les tests en échec**
```js
const TROIS = { title: 'Trois notes', by: 'Création Octave', rh: 'C4 D4 E4 C4 E4 D4 C4:2 D4 E4 D4 C4 E4 E4 D4 D4 C4:2', tempo: 80 };
test('timeline : notes, temps et mesures', () => {
  const tl = buildTimeline(TROIS);
  eq(tl.notes.length, 16); eq(tl.beats, 18); eq(tl.bars, 5); eq(tl.bar, 4);
  eq([tl.notes[0].m, tl.notes[0].t, tl.notes[0].bar], [60, 0, 1]);
  eq([tl.notes[6].m, tl.notes[6].t, tl.notes[6].d, tl.notes[6].bar], [60, 6, 2, 2]);
  eq(tl.notes[1].name, 'Ré'); eq(tl.hasLeft, false);
});
test('timeline : doigtés donnés par le morceau', () => {
  const tl = buildTimeline({ ...TROIS, fingers: { 60: 1, 62: 2, 64: 3 } });
  eq(tl.notes.slice(0, 3).map((n) => n.f), [1, 2, 3]);
});
test('timeline : deux mains triées, filtre par main', () => {
  const s = { rh: 'E4 F4 G4:2', lh: 'C3:4', tempo: 90 };
  eq(buildTimeline(s).notes.map((n) => n.h), ['g', 'd', 'd', 'd']);
  eq(buildTimeline(s, { hands: 'd' }).notes.length, 3);
  eq(buildTimeline(s).hasLeft, true);
});
test('timeline : slice des mesures 2 à 3', () => {
  const sl = slice(buildTimeline(TROIS), 2, 3);
  eq(sl.notes[0].t, 0); eq(sl.notes[0].orig, 4); eq(sl.notes[0].i, 0); eq(sl.bars, 2);
});
test('timeline : durée d’un temps', () => eq(beatMs(60, 0.5), 2000));
```
- [ ] **Étape 2 : lancer `tests.html`.** Attendu : les 5 tests « timeline » échouent (import introuvable).
- [ ] **Étape 3 : écrire `v2/play/timeline.js`.**
  - Les doigtés : `song.fingers`, qui donne le doigt par note MIDI, s'il existe ; sinon `Music.fingers({notes, fing: song.fing})` sur une copie des notes.
  - `name` : `Music.FR_NAT` par degré, avec ♯ si besoin. `Music.natName(m)` suffit.
- [ ] **Étape 4 : relancer.** Attendu : tous les tests passent.
- [ ] **Étape 5 : commit** `v2: timeline d'un morceau (étape 2)`.

### Tâche 2 : le juge (attente et rythme) et les étoiles par précision

**Fichiers :**
- Créer : `v2/play/judge.js`, `v2/tests/judge.test.js`
- Modifier : `v2/lessons/score.js`, `v2/tests/score.test.js`, `v2/tests.html`

**Interfaces :**
- Utilise `TNote` et la timeline de la tâche 1.
- Produit :
  - `WINDOWS = {good:150, near:300, mic:100}`.
  - `grade(deltaMs, src)` renvoie `'good' | 'early' | 'late' | 'miss'`. On ajoute `mic` aux deux fenêtres si `src === 'micro'`.
  - `noteScore(r)` renvoie `1 | 0.5 | 0` :
    - `!r.hit` → 0 ;
    - `grade === 'good'` et (`held == null` ou `held >= 0.6`) → 1 ;
    - sinon → 0,5.
  - `NoteResult = {i, m, bar, hit:boolean, grade?:string, delta?:number, held?:number|null, firstTry?:boolean, wrong:number[]}`.
  - `JudgeResult = {mode:'attente'|'rythme', notes:NoteResult[], extras:number, accuracy:number}`.
  - `createRhythmJudge(tl, {beatMs, src='midi'})` renvoie `{press(midi, ms), release(midi, ms), close(ms), done(ms), result()}`. `ms` est mesuré depuis `t = 0` du morceau.
    - `press` renvoie `'hit' | 'wrong' | 'extra'`.
    - `done(ms)` est vrai quand toutes les notes sont jugées et que `ms` dépasse la fin de la dernière.
  - `createWaitJudge(tl)` renvoie `{expected():TNote[], press(midi), done(), result()}`.
    - `press` renvoie `'ok' | 'wrong' | 'ignored'`.
    - `expected()` donne le groupe de notes de même `t` pas encore jouées.
    - Précision = notes justes du premier coup / nombre de notes.
  - Dans `score.js` : `starsFor(acc)` renvoie `1 | 2 | 3`. `stars()` l'utilise désormais (tests existants inchangés).

**Règles de `press` en rythme :**
- Les candidates sont les notes pas encore jouées dont l'instant `t * beatMs` est à ±`near` (+`mic` au micro).
- Si une candidate a la même note MIDI, on prend la plus proche → `'hit'`.
- Sinon, s'il y a des candidates, on ajoute `midi` à `wrong` de la plus proche → `'wrong'`.
- Sinon, `extras++` → `'extra'`.

**Autres règles :**
- `release` remplit `held = (ms - instant de frappe) / (d * beatMs)` sur la dernière note frappée de cette note MIDI, sauf au micro (`held` reste `null`).
- `close(ms)` marque `hit:false, grade:'miss'` pour toute note dont la fenêtre est passée.

- [ ] **Étape 1 : écrire les tests en échec** (timeline à 60 noires/minute, facteur 1, donc un temps = 1000 ms, notes `C4 D4 E4:2`) :
```js
test('juge : fenêtres', () => { eq(grade(-150, 'midi'), 'good'); eq(grade(-151, 'midi'), 'early'); eq(grade(300, 'midi'), 'late'); eq(grade(301, 'midi'), 'miss'); });
test('juge : micro élargi de 100 ms', () => { eq(grade(250, 'micro'), 'good'); eq(grade(400, 'micro'), 'late'); eq(grade(401, 'micro'), 'miss'); });
test('juge : note partielle', () => { eq(noteScore({ hit: true, grade: 'good', held: 1 }), 1); eq(noteScore({ hit: true, grade: 'late', held: 1 }), 0.5); eq(noteScore({ hit: true, grade: 'good', held: 0.5 }), 0.5); eq(noteScore({ hit: false }), 0); });
test('juge rythme : tout juste = précision 1', () => { /* press 60@0, 62@1000, 64@2000, release 64@3900 ; close(4400) */ eq(j.result().accuracy, 1); });
test('juge rythme : fausse note puis bonne note dans la fenêtre', () => { eq(j.press(61, 990), 'wrong'); eq(j.press(62, 1010), 'hit'); eq(j.result().notes[1].wrong, [61]); });
test('juge rythme : note oubliée = ratée à la fermeture', () => { j.close(1400); eq(j.result().notes[1].grade, 'miss'); });
test('juge rythme : rebond de touche compté une fois', () => { eq(j.press(60, 0), 'hit'); eq(j.press(60, 35), 'extra'); eq(j.result().notes[0].wrong, []); });
test('juge rythme : blanche écourtée = 0,5', () => { /* 64 frappé à 2000, relâché à 2900 → held 0,45 */ eq(noteScore(j.result().notes[2]), 0.5); });
test('juge rythme : micro, durée non jugée', () => { /* src micro, release ignoré */ eq(j.result().notes[2].held, null); });
test('juge attente : premier coup', () => { eq(w.press(62), 'wrong'); eq(w.press(60), 'ok'); /* puis 62, 64 */ eq(w.result().accuracy, 2 / 3); eq(w.done(), true); });
test('étoiles par précision', () => { eq(starsFor(0.79), 1); eq(starsFor(0.8), 2); eq(starsFor(0.95), 3); });
```
- [ ] **Étape 2 : lancer `tests.html`.** Attendu : les tests « juge » et « étoiles par précision » échouent.
- [ ] **Étape 3 : écrire `v2/play/judge.js`, puis `starsFor` dans `score.js`.**
- [ ] **Étape 4 : relancer.** Attendu : tous les tests passent, y compris les anciens tests d'étoiles.
- [ ] **Étape 5 : commit** `v2: juge du rythme et de l'attente`.

### Tâche 3 : le professeur

**Fichiers :**
- Créer : `v2/teacher.js`, `v2/tests/teacher.test.js`
- Modifier : `v2/tests.html`

**Interfaces :**
- Utilise la timeline (tâche 1) et `JudgeResult` (tâche 2).
- Produit :
  - `FINGER = {1:'ton pouce', 2:'ton index', 3:'ton majeur', 4:'ton annulaire', 5:'ton petit doigt'}`.
  - `analyse(tl, res, prev, {kid=false}={})` renvoie `{kind, text, bar:number|null, slower:boolean}`. `kind` vaut `'wrongNote' | 'rushing' | 'dragging' | 'short' | 'missed' | 'praise'`, et `prev` est le résultat précédent sur la même timeline (ou `null`).
  - `weakBars(tl, res)` renvoie les `[{bar, misses}]` qui ont au moins 2 erreurs, triées de la plus ratée à la moins ratée. Une erreur, c'est une note non jouée, une note pas « good », ou une note avec `wrong` non vide.
  - `drillSteps(tl, bar)` renvoie `[{from:bar, to:bar, factor:0.7, goal:2, max:5}, {from:max(1,bar-1), to:min(tl.bars,bar+1), factor:0.7, goal:1, max:3}]`.

**Les règles, testées dans cet ordre (la première qui s'applique gagne) :**
1. **`wrongNote`**. Il existe un `i` avec `wrong` non vide dans `res` ET dans `prev`. On prend le plus petit `i`.
   - Adulte : `En mesure ${bar}, c’est ${name}, pas ${nomFaux} : ${FINGER[f]}, doigt ${f}.` Sans doigté connu, on s'arrête à `pas ${nomFaux}.`
   - Enfant : `Défi : en mesure ${bar}, c’est ${name}. Joue-le avec ${FINGER[f]} !`
2. **`rushing` / `dragging`** (rythme seulement). On compte E notes `early` et T notes `late`.
   - E ≥ 3 et E ≥ 2T → `rushing`. Si au moins la moitié des notes en avance suivent une note de durée ≥ 2 : `Tu pars trop tôt après les blanches : compte 1, 2 jusqu’au bout.` Sinon : `Tu joues en avance : écoute le métronome et compte les temps.`
   - La règle symétrique donne `dragging` : `Tu joues en retard : prépare le doigt suivant pendant que tu tiens la note.`
3. **`short`**. Au moins 2 notes de durée ≥ 2 jouées avec `held < 0.6`.
   - `Tiens les blanches deux temps entiers : compte 1, 2 avant de lever le doigt.` S'il s'agit d'une ronde (d = 4) : `Tiens la ronde quatre temps entiers.`
4. **`missed`**. Au moins 3 notes ratées d'affilée, ou au moins 25 % de notes ratées. → `slower:true`, `Plusieurs notes sont passées sans être jouées. On ralentit un peu ?`
5. **`praise`**.
   - En rythme, si tout est « good » : `Rythme régulier sur tout le morceau.`
   - Sinon : `${justes} notes justes sur ${n}${rythme ? ', dont ' + good + ' pile à temps' : ''}.`

`bar` : celle de la règle 1, sinon `weakBars(...)[0]?.bar ?? null`.

**Les versions enfant** des règles 2 à 5 sont plus courtes et à l'impératif, sous forme de défi. Exemple : `Défi : attends le métronome avant chaque note !`

- [ ] **Étape 1 : écrire les tests en échec.** Une fabrique `mk(tl, overrides)` construit un `JudgeResult` parfait, que chaque test modifie. Il y a un test par règle, plus un test qui vérifie la priorité (une même note fausse deux fois + de l'avance → `wrongNote`). Assertions exactes :
```js
eq(analyse(tl, r2, r1).text, 'En mesure 2, c’est Ré, pas Mi : ton index, doigt 2.');
eq(analyse(tl, r2, r1, { kid: true }).text, 'Défi : en mesure 2, c’est Ré. Joue-le avec ton index !');
eq(analyse(tl, rushAfterHalf, null).kind, 'rushing'); ok(/après les blanches/.test(analyse(tl, rushAfterHalf, null).text));
eq(analyse(tl, shortHalves, null).kind, 'short');
eq(analyse(tl, threeMissed, null).slower, true);
eq(analyse(tl, perfectRythme, null).text, 'Rythme régulier sur tout le morceau.');
eq(weakBars(tl, twoErrorsBar3)[0], { bar: 3, misses: 2 });
eq(drillSteps({ bars: 5 }, 1)[1], { from: 1, to: 2, factor: 0.7, goal: 1, max: 3 });
```
- [ ] **Étape 2 : lancer.** Attendu : les tests « professeur » échouent.
- [ ] **Étape 3 : écrire `v2/teacher.js`.** Une petite fonction par règle, et `analyse` qui les essaie dans l'ordre.
- [ ] **Étape 4 : relancer.** Attendu : tous les tests passent.
- [ ] **Étape 5 : commit** `v2: le professeur (analyse d'un essai, retravail)`.

### Tâche 4 : sauvegarde, schéma 2

**Fichiers :**
- Modifier : `v2/store.js`, `v2/tests/store.test.js`

**Interfaces :**
- Produit :
  - `SCHEMA = 2`.
  - `migrate(data)` passe du schéma 1 au schéma 2. Pour chaque profil : `coins = 0`, `weak = []`, et dans chaque leçon `stage = 0`, `passes = 0`, `part = 0`. Les champs déjà présents ne sont pas écrasés.
  - `addProfile` et `resetProfile` créent `coins:0, weak:[]`.
  - `store.lesson(id)` renvoie l'entrée de la leçon, ou les valeurs par défaut `{stars:0, best:0, at:0, stage:0, passes:0, part:0}`.
  - `store.setProgress(id, {stage?, passes?, part?})` fusionne et sauvegarde. `stage` garde le maximum ; `passes` et `part` sont remplacés.
  - `recordLesson(id, {stars, best})` **fusionne** désormais au lieu d'écraser : il garde `stage`, `passes` et `part`.
  - `store.addWeak({lesson, bar, misses})` ajoute l'entrée en tête avec `at`, retire l'ancienne entrée de même `lesson` + `bar`, et garde 50 entrées au plus.
  - `store.addCoins(n)` ajoute des pièces et sauvegarde.

- [ ] **Étape 1 : écrire les tests en échec.**
```js
test('migration 1 → 2 : étoiles gardées, champs ajoutés', () => {
  const v1 = { schema: 1, current: 'p1', input: {}, profiles: { p1: { id: 'p1', name: 'Axel', kind: 'adulte', voice: true, lessons: { L1: { stars: 3, best: 1, at: 5 } } } } };
  const d = migrate(JSON.parse(JSON.stringify(v1)));
  eq(d.schema, 2); eq(d.profiles.p1.lessons.L1, { stars: 3, best: 1, at: 5, stage: 0, passes: 0, part: 0 });
  eq(d.profiles.p1.coins, 0); eq(d.profiles.p1.weak, []);
});
test('migration : une sauvegarde v1 rechargée par createStore garde L1', () => { /* fakeStorage avec v1 → store.lesson('L1').stars === 3, store.notice === null */ });
test('progression : stage garde le max, recordLesson ne l’efface pas', () => { /* setProgress L2 {stage:2} puis {stage:1} → 2 ; recordLesson → stage toujours 2 */ });
test('mesures ratées : 50 au plus, pas de doublon', () => { /* 60 ajouts → 50 ; deux fois L2/3 → une seule entrée, la plus récente en tête */ });
test('pièces', () => { store.addCoins(5); store.addCoins(1); eq(store.current().coins, 6); });
```
  Mettre aussi à jour l'ancien test qui attendait `SCHEMA === 1`, et celui du schéma futur (qui doit maintenant utiliser `schema: 3`).
- [ ] **Étape 2 : lancer.** Attendu : les nouveaux tests échouent.
- [ ] **Étape 3 : écrire le code** dans `store.js`. Il reste sous 120 lignes.
- [ ] **Étape 4 : relancer.** Attendu : tous les tests passent.
- [ ] **Étape 5 : commit** `v2: sauvegarde schéma 2 (étapes, mesures ratées, pièces)`.

### Tâche 5 : format des leçons, étapes du morceau et nouveau runner

**Fichiers :**
- Créer : `v2/lessons/stages.js`, `v2/tests/stages.test.js`
- Réécrire : `v2/lessons/runner.js`, `v2/tests/runner.test.js`

**Format d'une leçon** (`lessons/ch1/Ln.js`, `export default`) :
```js
{ id: 'L3', n: 3, title: 'Fa et Sol', notion: 'La position de Do, la blanche', keys: [60, 62, 64, 65, 67],
  terms: ['blanche', 'position de Do'],
  song: { title, by, rh, lh?, tempo, fingers?, bar: 4 },
  adulte: { minutes: 10, parts: [Part...], stages: ['attente', 'r85', 'r100'] },
  enfant: { minutes: 6, mission: 'une phrase', parts: [Part...], stages: ['attente', 'r85'], passes: 2 } }
```
- **`Part = {kind, label?, steps:Step[]}`**.
  - `kind` adulte : `decouvrir`, `technique`, `lecture`, `rythme` ou `theorie`.
  - `kind` enfant : `defi`, toujours avec un `label` (« Copie-moi », « Chasse aux notes »…).
- **`Step`**, selon `type` (`'note'` par défaut). Chaque type peut avoir `say` et `text` :
  - `note` : `{expect:number[], light:number[], distinct?:number, fingers?:Object, staff?:{clef:'sol'|'fa', name:boolean}, demo?:number[]}`. Avec `demo`, l'appli joue ces notes avant d'attendre (copie-moi).
  - `hold` : `{expect:[m], ms:number}` (la fusée : tenir la touche au moins `ms`).
  - `quiz` : `{question, choices:string[], answer:number, explain}`.
  - `play` : `{rh, tempo, mode:'attente'|'rythme', factor?:number, pass?:number}`. C'est un exercice de technique ou un rythme à frapper, joué dans la vue de jeu.

**Interfaces :**
- Produit :
  - `STAGES` :
    - `attente: {id:'attente', label:'lent, en attente', mode:'attente', factor:0.7, names:true, fingers:true}` ;
    - `r85: {id:'r85', label:'en rythme, 85 %', mode:'rythme', factor:0.85, names:true, fingers:true}` ;
    - `r100: {id:'r100', label:'en rythme, 100 %', mode:'rythme', factor:1, names:false, fingers:false}`.
  - `stagesFor(lesson, kind)` renvoie le tableau d'étapes de cette version.
  - `validates(stage, {stars, factor})` : `stars >= 2`, et `factor >= stage.factor - 1e-9` sauf en mode attente.
  - `lessonDone(lesson, kind, prog)` :
    - adulte : `prog.stage >= stages.length` ;
    - enfant : `prog.stage >= stages.length && prog.passes >= (lesson.enfant.passes || 2)`.
  - `createRunner(parts, {startPart=0}={})` renvoie :
    - `state()`, qui renvoie `{part, kind, label, step, partStep, partTotal, done, hit}` ;
    - `press(midi)`, qui renvoie `'ok' | 'wrong' | 'ignored' | 'holding'` ;
    - `release(midi, heldMs)`, qui renvoie `'ok' | 'short' | 'ignored'` ;
    - `answer(i)`, qui renvoie `'ok' | 'wrong' | 'ignored'` ;
    - `complete(result)`, qui renvoie `'ok' | 'retry' | 'ignored'` (ok si `result.accuracy >= (step.pass ?? 0.8)`) ;
    - `parts()`, qui renvoie `[{kind, label, total}]`.
  - `noteName` reste exporté.
  - Il n'y a plus de partie `jouer` dans le runner : le morceau est géré par `screens/play.js`.

- [ ] **Étape 1 : écrire les tests en échec.**
```js
test('étapes : adulte et enfant', () => { eq(stagesFor(Lx, 'adulte').map((s) => s.id), ['attente', 'r85', 'r100']); eq(stagesFor(Lx, 'enfant').map((s) => s.id), ['attente', 'r85']); });
test('étapes : ralenti ne valide pas', () => { eq(validates(STAGES.r100, { stars: 3, factor: 0.9 }), false); eq(validates(STAGES.r100, { stars: 2, factor: 1 }), true); eq(validates(STAGES.attente, { stars: 2, factor: 0.5 }), true); });
test('étapes : enfant, deux réussites', () => { eq(lessonDone(Lx, 'enfant', { stage: 2, passes: 1 }), false); eq(lessonDone(Lx, 'enfant', { stage: 2, passes: 2 }), true); });
test('runner : note, distinct, quiz, hold, play', () => { /* une partie avec un pas de chaque type ; vérifier chaque retour, puis done */ });
test('runner : reprise à une partie', () => eq(createRunner(parts, { startPart: 2 }).state().part, 2));
test('runner : quiz faux puis juste', () => { eq(r.answer(0), 'wrong'); eq(r.answer(1), 'ok'); });
test('runner : hold trop court', () => { eq(r.press(60), 'holding'); eq(r.release(60, 300), 'short'); eq(r.press(60), 'holding'); eq(r.release(60, 900), 'ok'); });
test('runner : play sous le seuil = retry', () => { eq(r.complete({ accuracy: 0.5 }), 'retry'); eq(r.complete({ accuracy: 0.9 }), 'ok'); });
```
- [ ] **Étape 2 : lancer.** Attendu : les tests échouent.
- [ ] **Étape 3 : écrire `stages.js`, puis réécrire `runner.js`.** Les anciens tests du runner sur la partie `jouer` sont supprimés.
- [ ] **Étape 4 : relancer.** Attendu : les tests du runner et des étapes passent. Le test `lesson-screen` peut échouer en attendant la tâche 9 ; c'est le seul échec toléré, et il est noté dans le commit.
- [ ] **Étape 5 : commit** `v2: format des leçons, étapes du morceau, nouveau runner`.

### Tâche 6 : couloirs du clavier, métronome, horloge

**Fichiers :**
- Créer : `v2/play/metronome.js`, `v2/tests/metronome.test.js`
- Modifier : `v2/ui/keyboard.js` (ajouter `lane`), `v2/tests/keyboard.test.js`, `v2/tests.html`

**Interfaces :**
- Produit :
  - Dans `keyboard.js`, `kb.lane(m)` renvoie `{left, width}` en pourcentage de la largeur du clavier, calculé comme le placement des touches (touche noire : 60 % d'une blanche, centrée sur la séparation). Pour une note hors du clavier, il renvoie `null`.
  - `createMetronome({engine=window.Engine, now=()=>performance.now()})` renvoie `{start(atMs, beatMs, perBar), stop(), beatAt(ms), running()}`.
    - `beatAt(ms)` renvoie `{beat, inBar}`. `beat` vaut -perBar…-1 pendant le décompte. `inBar` va de 1 à perBar.
    - Le clic est un oscillateur bref sur `engine.audio()`, plus aigu sur le 1er temps. Il est programmé sur l'horloge audio, calée au démarrage sur `now()` : `audioT = ctx.currentTime + (ms - now()) / 1000`.
    - Les clics sont planifiés 200 ms à l'avance, avec une minuterie de 50 ms.

- [ ] **Étape 1 : écrire les tests en échec.**
```js
test('clavier : couloir d’une blanche et d’une noire', () => { /* clavier 48–72 (15 blanches) : lane(48) = {left:0, width:100/15} ; lane(49).width ≈ 0.6*100/15 ; lane(30) === null */ });
test('métronome : temps et décompte', () => { const m = createMetronome({ engine: fakeEngine, now: () => 0 }); m.start(4000, 1000, 4); eq(m.beatAt(0), { beat: -4, inBar: 1 }); eq(m.beatAt(4000), { beat: 0, inBar: 1 }); eq(m.beatAt(5500), { beat: 1, inBar: 2 }); m.stop(); eq(m.running(), false); });
```
  `fakeEngine.audio()` renvoie un faux contexte, qui compte les oscillateurs créés.
- [ ] **Étape 2 : lancer.** Attendu : les tests échouent.
- [ ] **Étape 3 : écrire le code.**
- [ ] **Étape 4 : relancer.** Attendu : les tests passent.
- [ ] **Étape 5 : commit** `v2: couloirs du clavier et métronome`.

### Tâche 7 : la vue de jeu (notes qui tombent, partition, essai)

**Fichiers :**
- Créer : `v2/play/fall.js`, `v2/play/score-view.js`, `v2/play/view.js`, `v2/tests/play-view.test.js`
- Modifier : `v2/styles.css` (section « Jeu »), `v2/tests.html`

**Interfaces :**
- Utilise les tâches 1, 2 et 6, ainsi que `createLights` et `renderKeyboard` (étape 1).
- Produit :
  - **`createFall(canvas, {lane, ahead=4})`** renvoie `{draw(tBeats, notes, states), resize()}`.
    - Les notes sont des barres arrondies, dont la hauteur est proportionnelle à `d`. La ligne de frappe est en bas.
    - Couleurs : ambre pour la main droite, lilas pour la main gauche. Une note jouée s'estompe ; une note ratée passe en corail.
  - **`createScoreView(el, tl, {names, fingers})`** renvoie `{show(tBeats), mark(i, 'ok'|'bad')}`.
    - Elle affiche 2 mesures à la fois avec `Music.staff`, en portée double si `tl.hasLeft`.
    - Le curseur est placé à `tBeats`. Elle ne redessine le SVG qu'au changement de fenêtre de 2 mesures ; sinon elle déplace seulement le curseur et change la couleur des `.sn[data-gi]`.
  - **`mountPlayView(el, opts)`** renvoie `{start(), stop(), slower(), factor(), kb}`. Ses options :
    - `{tl, mode, tempo, factor, names, fingers, kid, src:()=>string, store, lights?, engine=window.Engine, now, raf, caf, onDone(result), onAbort(reason), onNote?(verdict)}`.
  - **Le comportement de `mountPlayView` :**
    - Il construit l'en-tête de temps (`1 · 2 · 3 · 4`, le temps courant en évidence), la partition, le canvas et le clavier (48–72 sur téléphone, 36–84 à partir de 700 px de large).
    - **En rythme** : une mesure de décompte, puis le juge rythme reçoit `press` / `release` avec `ms = now() - t0`. Chaque image appelle `judge.close(ms)`. Les lumières s'allument 1 temps avant la note (canal 4 pour la main droite, canal 3 pour la gauche). L'essai finit quand `judge.done(ms)`, et appelle `onDone(result)`.
    - **En attente** : la chute s'arrête quand la prochaine note atteint la ligne. Les lumières montrent `judge.expected()`. L'essai finit quand `judge.done()`.
    - **`slower()`** : facteur = max(0,5, facteur − 0,1). L'essai en cours s'arrête sans résultat et un nouvel essai démarre. Au plancher, la fonction renvoie le facteur inchangé.
    - **`visibilitychange` vers `hidden` en rythme** : `stop()`, puis `onAbort('hidden')`, sans résultat.
    - **`stop()`** : arrête le métronome, annule l'image en attente, éteint les lumières, retire l'écouteur `Engine.on` et l'écouteur de visibilité.
    - **`onNote(verdict)`** : appelé à chaque frappe, avec `'hit' | 'wrong' | 'extra'`. L'écran s'en sert pour la série de l'enfant.

- [ ] **Étape 1 : écrire les tests en échec**, avec une horloge et des images injectées (`now = () => T`, `raf = (f) => frames.push(f)`), sons coupés (`E.sound.enabled = false`) et un morceau `C4 D4 E4:2` à 60 noires/minute.
```js
test('vue : essai en rythme parfait', async () => { /* start ; T=4000 tap 60 ; T=5000 tap 62 ; T=6000 down 64, T=7900 up 64 ; T=8400 frame → onDone, accuracy 1 */ });
test('vue : essai en attente', () => { /* mode attente : taps 62(faux),60,62,64 → onDone accuracy 2/3 */ });
test('vue : plus lent jusqu’au plancher', () => { /* factor 0.7 → slower ×3 → 0.5, 0.5 ; bouton désactivé géré par l’écran (tâche 8) */ eq(v.factor(), 0.5); });
test('vue : appli en arrière-plan = essai annulé', () => { /* rythme, après le décompte : document hidden simulé → onAbort('hidden'), onDone jamais appelé */ });
test('vue : stop éteint tout', () => { /* après stop : Engine listeners inchangés vs avant mount, frames annulées, lights.clear appelé */ });
```
  Pour simuler l'arrière-plan : `view.js` lit `opts.hidden?.() ?? document.hidden` et écoute `opts.doc ?? document`. Le test passe un faux `doc` (un `EventTarget`).
- [ ] **Étape 2 : lancer.** Attendu : les tests échouent.
- [ ] **Étape 3 : écrire `fall.js`, `score-view.js`, puis `view.js`.**
  - Chaque fichier fait moins de 250 lignes.
  - Le style suit la charte « Lumière de touche » (variables CSS de l'étape 1).
  - En paysage, à partir de 900 px de large, la partition passe à gauche et les notes qui tombent à droite, au-dessus du clavier (grille CSS, sans code JS en plus).
- [ ] **Étape 4 : relancer.** Attendu : les tests passent. Ensuite, contrôle visuel : ouvrir une page de test temporaire `v2/qa/play-demo.html`, qui monte la vue sur « Trois notes », et faire une capture en 412×915. Ne pas commiter cette page ; la supprimer après.
- [ ] **Étape 5 : commit** `v2: vue de jeu (notes qui tombent, partition, essai)`.

### Tâche 8 : l'écran de jeu `#jeu-ID` et l'écran de résultat

**Fichiers :**
- Créer : `v2/screens/play.js`, `v2/tests/play-screen.test.js`
- Modifier : `v2/main.js` (route `jeu`, plein écran, classe `lesson`), `v2/screens/result.js`, `v2/tests/router.test.js`, `v2/styles.css`, `v2/tests.html`

**Interfaces :**
- Utilise `mountPlayView`, `analyse`, `weakBars`, `drillSteps`, `stagesFor`, `validates`, `lessonDone`, `starsFor`, ainsi que `store.lesson`, `setProgress`, `addWeak`, `addCoins` et `recordLesson`.
- Produit : `render(root, ctx, id)`, qui renvoie une fonction de nettoyage. Il écrit `sessionStorage['octave2.last'] = {id, stars, accuracy}` et va à `#resultat-ID`.

**Déroulé :**
1. **Entrée dans l'étape.** Étape courante = `min(store.lesson(id).stage, stages.length - 1)`. L'en-tête affiche : croix, titre du morceau, `Étape k sur n · label`, et une pastille par étape.
2. **Avant l'essai.**
   - Adulte, à l'étape `attente` : boutons « Écouter d'abord » et « Jouer ». L'écoute joue le morceau au tempo de l'étape, touches allumées, avec un bouton « Passer ».
   - Ailleurs, et toujours pour l'enfant : « Jouer », avec un petit lien « Écouter ».
3. **Pendant l'essai.** Seul le bouton « Plus lent » est visible ; il est désactivé quand le facteur vaut 0,5. Côté enfant, un badge « n de suite ! » s'affiche à 5, 10 et 15 frappes justes d'affilée (via `onNote`).
4. **Après l'essai : une carte de bilan.**
   - Elle montre les étoiles de l'essai (`starsFor(accuracy)`), la précision en % et la remarque du professeur (`analyse(tl, res, prev, {kid})`). Si le facteur est sous celui de l'étape : `Réussi à ${round(factor*100)} % du tempo. Prochain essai un peu plus vite.`
   - Chaque mesure de `weakBars` est envoyée à `store.addWeak`.
   - **Si l'étape est validée** :
     - `setProgress(id, {stage: k+1})` ;
     - enfant, dernière étape : `passes + 1` et `addCoins(5)`. Si `passes` est encore insuffisant : « Encore une fois pour battre le boss ! » et on rejoue cette étape ;
     - bouton « Étape suivante », ou « Terminer » à la dernière.
   - **Sinon** : boutons « Rejouer », « Plus lent » (mis en avant si `slower`) et, si `weakBars` n'est pas vide, « Travailler la mesure N ».
5. **Le retravail.** Côté enfant, le bouton s'appelle « Défi : la mesure N, deux fois sans faute ! ». On suit `drillSteps`. Chaque sous-essai joue `slice(tl, from, to)` au facteur 0,7. Un sous-essai est réussi à 2 étoiles ou plus. On s'arrête à `goal` réussites d'affilée ou à `max` essais, puis on revient à l'étape. L'en-tête affiche `Mesure 3 · 1 réussite sur 2`.
6. **Fin de la leçon.** Quand `lessonDone` est vrai :
   - `recordLesson(id, {stars, best: accuracy})`. Adulte : les étoiles de l'essai qui a validé la dernière étape. Enfant : la meilleure des réussites.
   - `setProgress(id, {part: 0})`.
   - Après 600 ms, aller à `#resultat-ID`.
7. **Si l'essai a été interrompu** (`onAbort`) : la carte « Essai interrompu. On reprend ? » avec le bouton « Reprendre ».

**L'écran de résultat (`result.js`)**, réécrit :
- les étoiles et « Précision X % » ;
- les boutons « Leçon suivante » (vers `#lecon-` de la leçon suivante si elle existe, sinon `#accueil`) et « Rejouer le morceau » (vers `#jeu-ID`, après `setProgress(id, {stage: 0})`, `passes` inchangé) ;
- l'offre « plus doucement » de l'étape 1 est retirée : le professeur la remplace ;
- côté enfant, en plus, « Défi bonus : à 100 % ». Il ouvre `#jeu-ID` avec `sessionStorage['octave2.bonus'] = '1'` : une seule étape `r100`, qui ne change pas la progression et rapporte 5 pièces si elle est réussie.

- [ ] **Étape 1 : écrire les tests en échec**, avec `mountPlayView` injectable par `ctx.playView` pour tester sans temps réel. Le faux renvoie un objet qui expose `finish(result)` et `abort()`.
```js
test('jeu : adulte, étape validée → stage enregistré', () => { /* L2 ; finish({accuracy:0.9,...}) → store.lesson('L2').stage === 1 ; bouton « Étape suivante » */ });
test('jeu : ralenti ne valide pas', () => { /* slower() puis finish(acc 1) à r100 → stage inchangé, texte « Réussi à 90 % du tempo » */ });
test('jeu : échec → remarque et mesure à travailler', () => { /* résultat avec 2 erreurs mesure 3 → bouton « Travailler la mesure 3 », store.current().weak[0].bar === 3 */ });
test('jeu : enfant, boss deux fois', () => { /* stage final : 1re réussite → passes 1, « Encore une fois » ; 2e → recordLesson, went contient '#resultat-L2', coins === 10 */ });
test('jeu : quitter éteint tout', () => { /* cleanup → stop() du faux appelé, voix coupée, aucune minuterie active */ });
test('jeu : interruption → reprendre', () => { /* abort() → bouton « Reprendre » présent */ });
test('routeur : #jeu-L2 en plein écran', () => { /* parse + resolve + FULLSCREEN */ });
```
- [ ] **Étape 2 : lancer.** Attendu : les tests échouent.
- [ ] **Étape 3 : écrire `screens/play.js`.** La logique de décision (validation, progression, prochaine action) est isolée dans des fonctions pures du même fichier : `afterTry(state, res, factor)` renvoie `{validated, nextStage, passes, coins, done}`. Le fichier fait moins de 300 lignes. Ensuite : `result.js`, puis la route dans `main.js`.
- [ ] **Étape 4 : relancer.** Attendu : tous les tests passent, sauf `lesson-screen` (tâche 9).
- [ ] **Étape 5 : commit** `v2: écran de jeu par étapes, professeur, retravail`.

### Tâche 9 : l'écran de leçon, découpé, adulte et enfant

**Fichiers :**
- Réécrire : `v2/screens/lesson.js` (orchestration seulement, moins de 150 lignes)
- Créer : `v2/ui/step-views.js` (`renderNote`, `renderQuiz`, `renderHold`, `renderPlay`), `v2/ui/kid.js` (`defiBar`, `streakBadge`, `coinPop`)
- Modifier : `v2/tests/lesson-screen.test.js`, `v2/styles.css`

**Interfaces :**
- Utilise le runner et le format de la tâche 5, `mountPlayView` (tâche 7) pour les pas `play`, ainsi que `store.lesson` et `setProgress`.
- `render(root, ctx, id)` :
  - Version = `ctx.kid() ? 'enfant' : 'adulte'`, et `parts = lesson[version].parts`.
  - Si `store.lesson(id).part >= parts.length`, l'écran va directement à `#jeu-ID`.
  - Sinon il démarre à `startPart = store.lesson(id).part`.
  - **En-tête** :
    - adulte : Découvrir · Essayer · Jouer, toutes les parties `technique`, `lecture`, `rythme` et `theorie` comptant pour « Essayer » ;
    - enfant : `defiBar`, une pastille par défi plus « Boss ».
  - **À chaque changement de partie**, `setProgress(id, {part})`.
  - **Quand les parties sont finies**, `setProgress(id, {part: parts.length})` puis on va à `#jeu-ID`.
  - **`renderNote`** affiche la portée si `step.staff` est défini. Elle est dessinée avec `Music.staff`, avec le nom sous la note seulement si `staff.name`. Avec `demo`, l'appli joue les notes à 500 ms d'intervalle, touches allumées, puis attend.
  - **`renderQuiz`** affiche des boutons de choix. Une bonne réponse montre `explain`. Une mauvaise réponse colore le bouton, et l'élève réessaie.
  - **`renderHold`** affiche une jauge qui monte tant que la touche est tenue (la fusée, en version sobre).
  - **`renderPlay`** monte la vue de jeu dans la scène, sans « Plus lent ». Si le résultat est `retry`, le pas se relance avec le message « Encore une fois ».
- **Côté enfant :**
  - aucun son d'erreur : pas de `blip(false)`, seulement le petit mouvement « nudge » du clavier ;
  - à chaque note juste, une animation `.pop` sur la touche ;
  - une série visible via `streakBadge` à 5, 10 et 15 ;
  - +1 pièce par défi terminé (`addCoins(1)` et `coinPop`).
- **Côté adulte** : `blip(false)` et le nudge, comme à l'étape 1.
- **La croix « Quitter »** demande confirmation, avec le texte : « Tu reprendras à cette partie. »

- [ ] **Étape 1 : réécrire les tests de `lesson-screen`** sur une leçon de test en mémoire (passée par `ctx.lessonById`, injectable).
```js
test('leçon adulte : en-tête Découvrir · Essayer · Jouer', () => { /* 3 libellés */ });
test('leçon : note, quiz, hold enchaînés puis #jeu', () => { /* taps, clic sur la bonne réponse, down/up avec horloge injectée → went contient '#jeu-LT' */ });
test('leçon : la partie est mémorisée et reprise', () => { /* finir la partie 0, cleanup, re-render → state.part === 1 */ });
test('leçon enfant : pastilles des défis + Boss, pas de son d’erreur', () => { /* compteur de blip(false) inchangé après une fausse note */ });
test('leçon enfant : pièce par défi', () => eq(ctx.store.current().coins, 1));
test('leçon : parties finies → directement au jeu', () => { /* part = parts.length → went[0] === '#jeu-LT' */ });
test('leçon : quitter éteint tout', () => { /* comme à l’étape 1 */ });
```
- [ ] **Étape 2 : lancer.** Attendu : les tests échouent.
- [ ] **Étape 3 : écrire `step-views.js`, puis `kid.js`, puis le nouveau `lesson.js`.** Aucune fonction ne dépasse 60 lignes.
- [ ] **Étape 4 : relancer.** Attendu : tous les tests passent.
- [ ] **Étape 5 : commit** `v2: écran de leçon découpé, versions adulte et enfant`.

### Tâche 10 : le contenu du chapitre 1

**Fichiers :**
- Créer : `v2/lessons/ch1/L1.js` … `L7.js`, `v2/tests/lessons.test.js`
- Modifier : `v2/lessons/index.js` (`LESSONS = [L1…L7]`, `CHAPTERS[0].size = 7`, `nextLesson(id)`)
- Supprimer : `v2/lessons/lesson1.js`

**Le contenu à écrire.** Le texte est libre, dans le respect du ton (sobre et précis pour l'adulte, défis à l'impératif pour l'enfant) et des tests ci-dessous.

| | Adulte : technique / lecture / rythme / théorie | Enfant : défis | Morceau (`song`) |
|---|---|---|---|
| L1 | posture et numéros des doigts, trouver les Do / le Do sur la portée (ligne supplémentaire) / — / 2 questions (clavier, doigts) | Chasse aux Do · Copie-moi Do · Le Do sur la portée | « Trois notes » (Création Octave), tempo 80, doigtés 1-2-3 ; étapes adulte `['attente']` |
| L2 | Do Ré Mi, doigts 1-2-3 / Do Ré Mi sur la portée, nom affiché / noires sur une touche, 4 temps / la noire | Copie-moi Do Ré Mi · Frappe les noires · Devinette sur la portée | « Trois notes » |
| L3 | les 5 doigts en montant et en descendant / Do à Sol, nom affiché / noire + blanche / la blanche, la position de Do | Main de super-héros (1 à 5) · La fusée (tenir une blanche) · Chasse Fa et Sol | « Les cinq doigts » (Exercice, repris de `Music.SONGS`) |
| L4 | notes répétées en rythme / Do à Sol, nom affiché / mesure à 4 temps, ronde / la mesure, la ronde, le métronome | Compte jusqu'à 4 · La fusée (tenir une ronde) · Copie-moi en rythme | « Au clair de la lune » (Chanson traditionnelle) |
| L5 | sauts Do-Mi-Sol / **Do à Sol sans nom** / noires et blanches mélangées / lire une note sur la portée | Devinette sans nom ×2 · Copie-moi | « La marche des notes » (Création Octave) |
| L6 | position de Do à gauche, petit doigt sur Do grave (C3) / clé de fa, Do à Sol / rythme à la main gauche / la clé de fa | Chasse aux Do graves · Copie-moi main gauche · Devinette clé de fa | « Les deux mains se répondent » : **nouvelle** Création Octave, 8 mesures, mains l'une après l'autre (mesures 1-2 droite en C4–G4, 3-4 gauche en C3–G3, etc.), tempo 84 |
| L7 | révision des 5 doigts aux deux mains / lecture des deux clés / rythme complet / 3 questions de révision | Échauffement · Défi éclair (quiz) · Copie-moi deux mains | « Ode à la joie », Beethoven (domaine public), mains alternées : phrase 1 main droite `E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2`, phrase 2 main gauche une octave plus bas (`E3 … C3:2`), sur 8 mesures |

- [ ] **Étape 1 : écrire `lessons.test.js`**, qui parcourt `LESSONS`.
```js
test('chapitre 1 : 7 leçons L1 à L7', () => eq(LESSONS.map((l) => l.id), ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7']));
test('contenu : deux versions et un morceau', () => { /* chaque leçon a adulte.parts, enfant.parts, enfant.mission, song.rh, song.tempo */ });
test('contenu : blocs adulte', () => { /* L1 : decouvrir, technique, lecture, theorie ; L2+ : en plus rythme */ });
test('contenu : défis enfant courts', () => { /* chaque part enfant est de kind 'defi' avec label ; ≤ 12 pas ; tout say/text ≤ 120 caractères ; 3 défis au moins */ });
test('contenu : vrais termes dans les deux versions', () => { /* chaque terme de lesson.terms apparaît (insensible à la casse) dans le texte adulte ET dans le texte enfant */ });
test('contenu : droit d’auteur', () => { /* song.by ∈ ['Création Octave','Chanson traditionnelle','Exercice','Beethoven (domaine public)'] */ });
test('contenu : jouable sur le clavier du téléphone', () => { /* toutes les notes (expect, song, play) entre 48 et 72 */ });
test('contenu : quiz valides', () => { /* answer < choices.length, explain présent */ });
test('contenu : un robot finit chaque leçon, adulte et enfant', () => { /* createRunner(parts) ; press(expect[...]) en respectant distinct ; answer(answer) ; hold → press + release(ms) ; play → complete({accuracy:1}) ; done === true */ });
test('contenu : 3 nouvelles notes au plus par leçon (enfant)', () => { /* notes de expect absentes des leçons précédentes ≤ 3, Do répétés aux octaves exclus */ });
test('contenu : nextLesson', () => { eq(nextLesson('L1').id, 'L2'); eq(nextLesson('L7'), null); });
```
- [ ] **Étape 2 : lancer.** Attendu : les tests échouent.
- [ ] **Étape 3 : écrire L1 à L7 et `index.js`.** Supprimer `lesson1.js` et retirer ses imports dans les tests.
- [ ] **Étape 4 : relancer.** Attendu : tous les tests passent.
- [ ] **Étape 5 : commit** `v2: chapitre 1 complet (7 leçons, adulte et enfant)`.

### Tâche 11 : l'accueil du chapitre

**Fichiers :**
- Modifier : `v2/screens/home.js`, et `v2/tests/router.test.js` (ou un nouveau `home.test.js`)

**Interfaces :**
- Utilise `LESSONS`, `CHAPTERS`, `nextLesson` et `store.lesson`.
- **La carte** montre la première leçon pas encore réussie (`stars >= 2`), avec :
  - `Leçon n`, le titre, `notion` ;
  - `${minutes} minutes`, selon la version (adulte ou enfant) ;
  - le mini-clavier avec `keys` allumées ;
  - une mention « Reprendre » si `part > 0` ou `stage > 0`.
- **« Ensuite »** : `Ensuite : leçon n+1, ${title}`.
- **Si tout est réussi** : « Chapitre 1 terminé » et « Rejouer le concert ».
- **Côté enfant** : le nombre de pièces s'affiche en haut.

- [ ] **Étape 1 : écrire les tests en échec** :
  - profil sans progression → carte L1 ;
  - L1 et L2 réussies → carte L3 et `Ensuite : leçon 4` ;
  - L3 avec `stage` 1 → « Reprendre » ;
  - enfant → pièces affichées.
- [ ] **Étape 2 : lancer.** Attendu : les tests échouent.
- [ ] **Étape 3 : écrire le code.**
- [ ] **Étape 4 : relancer.** Attendu : tous les tests passent.
- [ ] **Étape 5 : commit** `v2: accueil du chapitre 1`.

### Tâche 12 : livraison 2.0.0-a2, vérification réelle

**Fichiers :**
- Modifier : `v2/version.js` (`2.0.0-a2`), `v2/sw.js` (`FILES`), `v2/tests/sw.test.js` (`EXPECTED`), `v2/qa/CASIO.md`, `CLAUDE.md` (la ligne « Octave 2 » : étape 2 faite)
- Captures : `v2/qa/captures/etape2/`

Les fichiers à ajouter :
- `./play/timeline.js`, `./play/judge.js`, `./play/metronome.js`, `./play/fall.js`, `./play/score-view.js`, `./play/view.js` ;
- `./teacher.js` ;
- `./lessons/stages.js`, `./lessons/ch1/L1.js` … `./lessons/ch1/L7.js` ;
- `./ui/step-views.js`, `./ui/kid.js` ;
- `./screens/play.js`.

Et retirer `./lessons/lesson1.js`.

- [ ] **Étape 1 : mettre à jour `EXPECTED` dans `sw.test.js`.** Lancer : le test hors ligne échoue.
- [ ] **Étape 2 : mettre à jour `sw.js` et `version.js`.** Relancer : tous les tests passent. Vérifier que chaque `.js` de `v2` fait 400 lignes au plus (`Get-Content | Measure-Object -Line`).
- [ ] **Étape 3 : parcours réel dans le navigateur intégré, en 412×915, profil adulte.**
  - L1 complète au clavier à l'écran.
  - L2 jusqu'à `r100` : un essai volontairement raté pour voir la remarque du professeur et « Travailler la mesure », un essai ralenti pour voir qu'il ne valide pas, puis l'essai validé et le résultat.

  Captures : accueil, Découvrir, lecture sur la portée, quiz, jeu en attente, jeu en rythme, bilan avec remarque, retravail, résultat.
- [ ] **Étape 4 : même parcours sur un profil enfant**, L2 jusqu'au boss réussi deux fois. Captures : en-tête des défis, copie-moi, fusée, série « 5 de suite », boss, pièces.
- [ ] **Étape 5 : tablette paysage** (1340×800). Captures du jeu (partition à gauche, notes qui tombent à droite) et d'une leçon.
- [ ] **Étape 6 : `CASIO.md`.** Ajouter une section « Étape 2 » :
  - les lumières en rythme, un temps avant la note ;
  - la justesse des fenêtres de rythme au câble ;
  - la blanche tenue reconnue ;
  - le métronome audible et calé ;
  - la main gauche allumée sur le canal 3 en L6 ;
  - le micro en rythme (fenêtres plus larges).
- [ ] **Étape 7 : commit** `v2: étape 2 terminée (2.0.0-a2)`. Puis demander à Axel de publier avec « Push origin ». Après la publication, vérifier `tests.html` en ligne : « OK n ».
