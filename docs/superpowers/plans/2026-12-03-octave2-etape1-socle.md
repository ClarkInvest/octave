# Octave 2 · Étape 1 (socle et leçon 1) : plan de travail

> **Pour les agents :** sous-skill requis : superpowers:subagent-driven-development (recommandé) ou superpowers:executing-plans, pour exécuter ce plan tâche par tâche. Les étapes utilisent des cases à cocher (`- [ ]`).

**But :** livrer dans `v2/` une appli neuve. Elle compte un premier lancement, un accueil à un seul bouton, la leçon 1 « Do, Ré, Mi » jouable sur le Casio (lumières et voix) et un résultat en étoiles.

**Architecture :**
- Modules JavaScript natifs (`import`/`export`), sans compilation.
- `engine.js` et `music.js` sont copiés de l'ancienne appli et chargés en script classique (`window.Engine`, `window.Music`).
- La logique pure (étoiles, sauvegarde, déroulé des leçons, choix de l'entrée) est séparée de l'affichage et testée dans le navigateur.

**Outils :**
- HTML, CSS et JavaScript (ES2022), Web MIDI, Web Audio et Web Speech.
- Service worker.
- Aucune dépendance.

**Spec :** `docs/superpowers/specs/2026-12-03-octave2-etape1-socle-design.md`

## Contraintes globales
- Tout dans `v2/`. **Aucun fichier de la racine n'est modifié**, sauf `CLAUDE.md` et `docs/`.
- Version `2.0.0-a1`, écrite uniquement dans `v2/version.js` : `self.OCTAVE_VERSION = '2.0.0-a1';`
- Clé de sauvegarde : `octave2`. Copie d'une sauvegarde abîmée : `octave2.corrupt`. Valeur `schema: 1`.
- Lumières du Casio sur le canal 4, main gauche sur le canal 3.
- Étoiles : 1 = leçon finie, 2 = au moins 80 % de notes justes du premier coup, 3 = au moins 95 %. Seule la partie « Jouer » compte.
- Voix : fr-FR, vitesse 1 pour l'adulte et 0,92 pour l'enfant.
- Textes en français et au tutoiement.
- Taille : 400 lignes au plus par fichier, 60 lignes au plus par fonction.
- Aucune mélodie protégée. « Trois notes » est une création Octave.
- Le premier appui avant la première note jouée compte : 3 appuis au plus depuis un profil neuf.

## Points de vigilance de la relecture
Ce sont des cas que la spec implique sans les tester explicitement. Chacun reçoit un test dans la tâche concernée.

1. **Rejouer une leçon moins bien ne fait pas baisser le record.** Les étoiles et `best` restent au maximum atteint (tâche 2).
2. **Quitter une leçon en cours éteint les lumières du Casio et coupe la voix.** C'est vrai pour la croix, le bouton retour d'Android et un changement d'adresse (tâche 7).
3. **Plusieurs touches enfoncées en même temps, ou un « note off » envoyé comme « note on » de vélocité 0.** Seuls les appuis comptent, et une même touche gardée enfoncée ne compte qu'une fois (tâche 3).
4. **Une sauvegarde venue d'une version plus récente (`schema` supérieur à 1)** n'est pas écrasée. Elle est copiée dans `octave2.corrupt` et l'appli repart à neuf avec un message (tâche 2).
5. **Pas de synthèse vocale, ou pas de voix française.** La leçon fonctionne quand même et le texte reste affiché (tâche 4).

## Fichiers

| Fichier | Rôle |
|---|---|
| `v2/index.html` | Charge `version.js`, `engine.js`, `music.js` (scripts classiques), puis `main.js` (module) |
| `v2/version.js` | Numéro de version |
| `v2/engine.js` | Copie de `engine.js`. **Seul changement**, une ligne : `fetch((window.OCTAVE_SOUNDS \|\| 'sounds/') + …)` |
| `v2/music.js` | Copie de `music.js`, sans changement |
| `v2/main.js` | Démarrage, routeur, contexte partagé |
| `v2/store.js` | Sauvegarde |
| `v2/input.js` | Choix automatique de l'entrée |
| `v2/voice.js` | Voix |
| `v2/lessons/score.js` | Étoiles |
| `v2/lessons/runner.js` | Déroulé d'une leçon (logique pure) |
| `v2/lessons/lesson1.js` | Contenu de la leçon 1 |
| `v2/lessons/index.js` | Liste des leçons |
| `v2/ui/keyboard.js` | Clavier à l'écran |
| `v2/ui/lights.js` | Allume ensemble les touches de l'écran et du Casio |
| `v2/ui/dom.js` | Petits utilitaires (`h()`, `esc()`) |
| `v2/screens/welcome.js`, `home.js`, `lesson.js`, `result.js`, `me.js`, `soon.js` | Écrans |
| `v2/styles.css` | Style « Studio Nuit » |
| `v2/sw.js`, `v2/manifest.webmanifest` | PWA (les icônes sont celles de `../icons/`) |
| `v2/tests.html`, `v2/tests/harness.js`, `v2/tests/*.test.js` | Tests dans le navigateur |

**Lancer les tests :**
1. Démarrer le serveur depuis la racine du dépôt : `python -m http.server 8770`.
2. Ouvrir `http://localhost:8770/v2/tests.html` dans le navigateur intégré.
3. Attendu : la ligne de résumé `N réussis · 0 échec` sur fond vert. La même information se lit dans `document.title`, qui vaut `OK N` ou `KO n`.

---

### Tâche 0 : préparer le dépôt et le squelette de `v2/`

**Fichiers :** tout le squelette ci-dessus en version minimale (`index.html`, `version.js`, `main.js`, `styles.css`, `tests.html`, `tests/harness.js`), plus les copies `engine.js` et `music.js`.

**Interfaces produites :**
- Dans `tests/harness.js` :
  - `test(name: string, fn: () => void | Promise<void>)` ;
  - `eq(actual, expected, msg?)`, qui compare en profondeur par JSON ;
  - `ok(cond, msg?)` ;
  - `run(): Promise<{pass:number, fail:number}>`.
- `tests.html` importe chaque `tests/*.test.js`, puis appelle `run()`.
- `fakeStorage(): Storage`, qui imite `getItem`, `setItem`, `removeItem` et `clear` sur une `Map`. Il est exporté par le harnais.

- [ ] Cloner `github.com/ClarkInvest/octave` avec le Git de GitHub Desktop (`%LOCALAPPDATA%\GitHubDesktop\app-*\resources\app\git\cmd\git.exe`) dans le dossier choisi par Axel. Y déplacer la session.
- [ ] Recopier dans le clone les fichiers produits pendant cette session : `docs/evaluation.md`, `docs/refonte.md`, `docs/captures/`, la spec, ce plan et `CLAUDE.md`. Faire un commit : `docs: évaluation, refonte, spec et plan Octave 2`.
- [ ] Créer le squelette. `index.html` doit afficher « Octave 2.0.0-a1 » et `tests.html` doit afficher `0 réussis · 0 échec`.
- [ ] Copier `engine.js` et `music.js` dans `v2/`, avec le seul changement d'une ligne dans `engine.js`. `main.js` règle `window.OCTAVE_SOUNDS = '../sounds/'` avant le premier son.
- [ ] Vérifier dans le navigateur intégré : `http://localhost:8770/v2/` charge sans erreur dans la console, et `Engine.sound.play(60)` charge bien `../sounds/C4.mp3` (onglet réseau, statut 200).
- [ ] Commit : `v2: squelette, harnais de tests, moteur repris`.

### Tâche 1 : les étoiles (`lessons/score.js`)

**Interfaces produites :**
- `THRESHOLDS = { two: 0.8, three: 0.95 }`
- `accuracy(firstTry: number, total: number): number`, entre 0 et 1. Vaut 1 si `total` est 0.
- `stars({ finished: boolean, firstTry: number, total: number }): 0|1|2|3`

- [ ] Écrire `tests/score.test.js` :
  ```js
  eq(stars({finished:false, firstTry:10, total:10}), 0);
  eq(stars({finished:true, firstTry:0,  total:20}), 1);
  eq(stars({finished:true, firstTry:79, total:100}), 1);
  eq(stars({finished:true, firstTry:80, total:100}), 2);
  eq(stars({finished:true, firstTry:94, total:100}), 2);
  eq(stars({finished:true, firstTry:95, total:100}), 3);
  eq(stars({finished:true, firstTry:16, total:16}), 3);
  eq(accuracy(0, 0), 1);
  ```
- [ ] Ouvrir `tests.html` : ces tests échouent, car le module n'existe pas encore.
- [ ] Écrire `score.js`.
- [ ] Ouvrir `tests.html` : tout est vert.
- [ ] Commit : `v2: calcul des étoiles`.

### Tâche 2 : la sauvegarde (`store.js`)

**Interfaces produites :**
- `KEY = 'octave2'`, `SCHEMA = 1`
- `migrate(data: object): object`. Elle renvoie `data` telle quelle si `schema === 1`. Elle lance `Error('schema-futur')` si `schema > SCHEMA`.
- `createStore(storage = localStorage)` renvoie un objet avec :
  - `data` ;
  - `notice: null | 'corrupt'` ;
  - `save(): void` ;
  - `current(): Profile | null` ;
  - `addProfile(name: string, kind: 'adulte'|'enfant'): Profile`, qui devient le profil courant ;
  - `recordLesson(lessonId: string, { stars, best }): void`, qui garde le maximum de `stars` et de `best` ;
  - `resetProfile(): void`, qui supprime toute progression du profil courant et garde son nom et son type ;
  - `setInput(patch: object): void`.
- Forme de `Profile` : `{ id, name, kind, createdAt, voice: true, lessons: { [id]: { stars, best, at } } }`.
- `input` par défaut : `{ source:'auto', channel:4, leftChannel:3, lights:true, volume:0.6, mic:false }`.

- [ ] Écrire `tests/store.test.js`, avec `fakeStorage()`. Les tests à écrire :
  - **neuf** : `createStore(s).data` vaut `{schema:1, current:null, profiles:{}, input:{…défauts}}` et `notice` vaut `null`.
  - **aller-retour** : `addProfile('Axel','adulte')`, `recordLesson('L1',{stars:2,best:0.85})`, puis un nouveau `createStore(s)` retrouve ces valeurs.
  - **record conservé** (point de vigilance 1) : `recordLesson('L1',{stars:3,best:1})` puis `recordLesson('L1',{stars:1,best:0.5})` donnent `stars` 3 et `best` 1.
  - **abîmée** : `s.setItem('octave2','{pas du json')`, puis `createStore(s)` donnent `notice` `'corrupt'`, `s.getItem('octave2.corrupt')` vaut `'{pas du json'` et les données sont neuves.
  - **futur** (point de vigilance 4) : `s.setItem('octave2', JSON.stringify({schema:2}))` mène au même résultat que « abîmée », avec le texte brut copié.
  - **remise à zéro** : après `resetProfile()`, `current().lessons` vaut `{}` et le nom est conservé.
- [ ] Vérifier qu'ils échouent, puis écrire `store.js`, puis vérifier que tout est vert.
- [ ] Commit : `v2: sauvegarde versionnée et sûre`.

### Tâche 3 : le déroulé d'une leçon et la leçon 1

**Format d'une leçon** (`lessons/lesson1.js` exporte `default`) :
```js
{ id: 'L1', title: 'Do, Ré, Mi', minutes: 3, next: null,
  parts: [
    { kind: 'decouvrir', steps: [Step] },
    { kind: 'essayer',   steps: [Step, …] },
    { kind: 'jouer',     song: { title: 'Trois notes', rh: '…', tempo: 80 } } ] }
// Step = { say?: string, text: string, expect: number[], distinct?: number,
//          light: number[], fingers?: { [midi]: 1-5 } }
```
- `expect` donne les notes acceptées.
- `distinct: 3` signifie qu'il faut 3 notes différentes parmi `expect`. Sans `distinct`, une note juste suffit.

**Contenu de la leçon 1** (textes repris de la spec) :
- **Découvrir**
  - `say` : « Les touches noires vont par deux et par trois. Le Do est la touche blanche juste à gauche des deux noires. »
  - `text` : « Appuie sur le Do allumé. »
  - `expect` et `light` : `[60]`.
- **Essayer**
  1. « Trouve 3 autres Do » : `expect` et `light` vont de `[36,48,72,84,96]`, avec `distinct: 3`.
  2. Do, Ré, Mi, un pas chacun, avec `fingers {60:1, 62:2, 64:3}`.
  3. Do Ré Mi Mi Ré Do, joué deux fois, une note par pas.
- **Jouer**
  - « Trois notes », création Octave, 16 notes sur C4, D4 et E4, noires et blanches, `tempo: 80`.
  - Proposition : `'C4 D4 E4 C4 E4 D4 C4:2 D4 E4 D4 C4 E4 E4 D4 D4 C4:2'`.

**Interfaces produites :**
- `createRunner(lesson)` renvoie un objet avec :
  - `state()` : `{ part: 0..2, kind, step: Step, partStep, partTotal, done: boolean }` ;
  - `press(midi): 'ok' | 'wrong' | 'ignored'` ;
  - `result()` : `{ finished, firstTry, total }`, à passer à `stars()`.
- Pour la partie « jouer », `rh` est converti par `Music.parse(rh).notes` en un pas par note, avec `expect` et `light` valant `[m]`.
- `firstTry` compte les pas de « jouer » réussis sans erreur avant la bonne note. `total` est le nombre de notes de « jouer ».

- [ ] Écrire `tests/runner.test.js`, avec une leçon miniature écrite dans le test. Les tests à écrire :
  - **enchaînement** : `press` sur les bonnes notes fait passer de `decouvrir` à `essayer` puis à `jouer`, et `done` devient `true` à la fin.
  - **mauvaise note** : `press(61)` sur un pas qui attend `[60]` renvoie `'wrong'` et reste sur le même pas.
  - **distinct** : sur un pas qui attend `[36,48,72]` avec `distinct: 2`, `press(36)`, `press(36)` puis `press(48)` font avancer seulement au troisième appui, et le deuxième renvoie `'ignored'`.
  - **comptage** : dans « jouer » sur 4 notes, une seule erreur, sur la 2ᵉ note, donne `result()` égal à `{finished:true, firstTry:3, total:4}`.
  - **erreurs hors « jouer »** : elles ne comptent pas dans `firstTry`.
  - **contenu** : la leçon 1 réelle a 3 parties, « jouer » a 16 notes, toutes dans `[60,62,64]`.
- [ ] Le point de vigilance 3 est un test d'écran (tâche 7) : `runner.press` ne reçoit que les appuis et l'écran filtre les `off`. Ici, on vérifie seulement que `press` sur une note déjà validée du même pas `distinct` renvoie `'ignored'`.
- [ ] Vérifier qu'ils échouent, puis écrire `runner.js`, `lesson1.js` et `lessons/index.js`, puis vérifier que tout est vert. `index.js` exporte `LESSONS = [lesson1]` et `lessonById(id)`.
- [ ] Commit : `v2: moteur de leçon et leçon 1`.

### Tâche 4 : l'entrée et la voix

**Interfaces produites :**
- `initInput({ engine = window.Engine, store, onChange = () => {} })` renvoie un objet avec :
  - `source(): 'midi' | 'ecran' | 'micro'` ;
  - `label(): string` ;
  - `deniedHelp(): string | null` ;
  - `setMic(on: boolean): Promise<void>`.
- Libellés exacts :
  - `'Câble MIDI ● connecté'` ;
  - `'Clavier à l\'écran'` ;
  - `'Micro ● à l\'écoute'` ;
  - en cas de refus : `'Chrome bloque le câble MIDI. Touche le cadenas à côté de l\'adresse, puis autorise « Appareils MIDI ».'`
- Elle règle `engine.midi.channel = 4` et `engine.midi.lchannel = 3` (valeurs tirées de `store.data.input`).
- Elle installe `engine.accept`, qui refuse le micro quand la source est `midi`.
- `outId` est réglé une seule fois, au premier état `ready`.
- `voice.js` exporte :
  - `say(text: string, { kid = false } = {}): void` ;
  - `hush(): void` ;
  - `setEnabled(on: boolean): void` ;
  - `available(): boolean`.

- [ ] Écrire `tests/input.test.js`, avec un faux moteur `{ midi:{ status:'off', hooks:new Set(), outputs:[], init: async()=>…, channel:1, lchannel:0 }, on(fn), mic:{ start, stop, running:false } }`. Les tests à écrire :
  - **démarrage sans câble** : `source()` vaut `'ecran'` et le libellé vaut `'Clavier à l\'écran'`.
  - **branchement** : on passe `status` à `'ready'` puis on appelle les hooks. `source()` vaut alors `'midi'`, `onChange` est appelé une fois, `channel` vaut 4 et `lchannel` vaut 3.
  - **débranchement** : on passe `status` à `'nodevice'` puis on appelle les hooks. On revient à `'ecran'`.
  - **note MIDI jouée** alors que la source est `'ecran'` : on passe à `'midi'`.
  - **refus** : `init` renvoie `'denied'`, et `deniedHelp()` renvoie le texte exact.
  - **micro ignoré** : avec la source `'midi'`, `engine.accept('micro')` vaut `false`.
- [ ] Écrire `tests/voice.test.js` (point de vigilance 5) : sans `window.speechSynthesis` (on le masque dans le test), `say('x')` ne lève pas d'erreur et `available()` vaut `false`.
- [ ] Vérifier qu'ils échouent, puis écrire `input.js` et `voice.js`, puis vérifier que tout est vert. La logique MIDI à reprendre est dans l'ancien `app.js`, lignes 684 à 727. La voix est dans l'ancien `app.js`, lignes 276 à 289.
- [ ] Commit : `v2: entrée automatique et voix`.

### Tâche 5 : le clavier à l'écran et les lumières

**Interfaces produites :**
- `renderKeyboard(el, { from = 48, to = 72, onDown, onUp })` renvoie un objet avec :
  - `setLit(notes: number[])` ;
  - `setFingers(map: {[midi]: number})` ;
  - `flash(midi: number)`, qui fait clignoter une touche en rouge pendant 400 ms ;
  - `destroy()`.
- Chaque touche est un `<button data-midi="60">`. Le pointeur relâché ou sorti appelle `onUp`.
- `lights.js` exporte `show(notes: number[], kb?)`, qui éteint les précédentes, allume `notes` à l'écran et sur le Casio via `Engine.midi.light(n, true)`, et `clear(kb?)`, qui appelle `Engine.midi.allOff()` et `kb.setLit([])`.

- [ ] Écrire `tests/keyboard.test.js` :
  - `renderKeyboard(div, {from:48, to:72})` crée 25 touches, dont 10 noires.
  - Après `setLit([60])`, la touche 60 porte la classe `lit`.
  - Après `setFingers({60:1})`, la touche 60 affiche `1`.
  - Un `pointerdown` sur la touche 62 appelle `onDown(62)`.
- [ ] Écrire `tests/lights.test.js`, avec un faux `Engine.midi` qui enregistre ses appels :
  - `show([60,64])` puis `show([62])` donnent les appels `light(60,true)`, `light(64,true)`, `light(60,false)`, `light(64,false)`, `light(62,true)`.
  - `clear()` appelle `allOff`.
- [ ] Vérifier qu'ils échouent, puis écrire le code, puis vérifier que tout est vert.
- [ ] Commit : `v2: clavier à l'écran et lumières`.

### Tâche 6 : routeur, premier lancement, accueil, Moi

**Interfaces produites :**
- `main.js` exporte `ROUTES`, qui associe un nom au module d'écran : `{ bienvenue, accueil, lecon, resultat, moi, morceaux:soon, famille:soon }`. Il exporte aussi `parse(hash): { name, arg }` : `'#lecon-L1'` donne `{name:'lecon', arg:'L1'}`, et un hash vide donne `accueil`.
- Chaque écran exporte `render(root, ctx, arg)` et renvoie, s'il le faut, une fonction de nettoyage appelée au départ.
- `ctx` contient `{ store, input, voice, go(hash) }`.
- Sans profil, le routeur envoie toujours vers `#bienvenue`.
- La barre du bas (Cours, Morceaux, Famille, Moi) est présente sauf sur `bienvenue`, `lecon` et `resultat`.
- Accueil :
  - le titre « Chapitre 1 · Premiers pas » ;
  - une carte « Leçon 1 · Do, Ré, Mi · 3 min » avec **un** bouton : « Jouer la leçon » pour l'adulte, « C'est parti ! » pour l'enfant ;
  - si L1 a au moins 2 étoiles, le bouton devient « Rejouer la leçon 1 », avec la mention « Leçon 2 bientôt » ;
  - en bas, `input.label()` ;
  - si `store.notice === 'corrupt'`, une bannière : « Ta sauvegarde était abîmée, une copie a été gardée. »
- Premier lancement : un champ prénom, deux grandes cartes « Adulte » et « Enfant » (l'appui sur une carte crée le profil), puis on arrive sur `#accueil`.
- Moi :
  - l'état du clavier et `deniedHelp()` s'il y a un refus ;
  - un interrupteur Micro ;
  - un interrupteur Voix ;
  - le prénom et le type de profil ;
  - « Remettre à zéro », avec une confirmation ;
  - la version.

- [ ] Écrire `tests/router.test.js` :
  - `parse('#lecon-L1')`, `parse('')` et `parse('#moi')` ;
  - sans profil, n'importe quelle route mène à `bienvenue` (fonction exportée `resolve(name, store)`).
- [ ] Vérifier qu'ils échouent, puis écrire le code, puis vérifier que tout est vert.
- [ ] Vérifier dans le navigateur intégré, en 412×915 : à partir d'une sauvegarde vide, saisir le prénom, toucher « Adulte » et arriver sur l'accueil. Prendre les captures `v2/qa/captures/01-bienvenue.png` et `02-accueil.png`.
- [ ] Commit : `v2: premier lancement, accueil et Moi`.

### Tâche 7 : écrans Leçon et Résultat

**Comportement :**
- **Leçon**
  - En haut, une croix et « Leçon 1 · n/3 ».
  - Au centre, une bulle avec `step.text`. La voix lit `say`, puis `text`.
  - Dans « jouer », une rangée de pastilles, une par note.
  - En bas, le clavier, de 48 à 72 sur téléphone et de 36 à 84 sur tablette ou en paysage.
- **Branchement :** l'écran écoute `Engine.on(ev)` et ne transmet que `ev.type === 'on'` à `runner.press`.
  - `'ok'` : `lights.show` du pas suivant.
  - `'wrong'` : `Engine.sound.blip(false)` et `kb.flash(midi)`.
- **Début de « jouer » :** l'écran fait d'abord écouter la mélodie. Chaque note est jouée par `Engine.sound.play` au tempo et s'allume. Un bouton « Passer » permet d'écourter.
- **En cas de retry plus doux :** avec `#lecon-L1` et `sessionStorage['octave2.doux'] === '1'`, la voix annonce le nom de chaque note (« Ré ») avant qu'on la joue.
- **Fin de leçon :** `store.recordLesson`, puis `go('#resultat-L1')`. Les étoiles de la partie sont passées par `sessionStorage['octave2.last']`.
- **Croix :** si au moins une note a été jouée, une confirmation « Quitter la leçon ? ».
- **Nettoyage, à chaque départ de l'écran :** `lights.clear()`, `voice.hush()`, désabonnement d'`Engine.on`. Le nettoyage passe par le routeur, donc il s'applique aussi au retour Android et à un changement d'adresse (point de vigilance 2).
- **Résultat**
  - Les étoiles, et « Leçon réussie ! » à partir de 2 étoiles, sinon « Leçon finie ».
  - Le bouton « Continuer », qui renvoie vers `#accueil`, et un lien « Rejouer ».
  - Au deuxième essai d'affilée sous 2 étoiles (compteur dans `sessionStorage`), une seule proposition : « On réessaie plus doucement ? », avec [Oui], qui lance le mode doux, et [Rejouer pareil].

- [ ] Écrire `tests/lesson-screen.test.js`. Le test monte `lesson.render` dans une `div` cachée, avec un faux `ctx` et le vrai `Engine`. Les notes sont simulées par `Engine.screen.down` et `up`, en sautant l'écoute grâce à l'option `ctx.skipListen = true`.
  - **Leçon parfaite** : jouer toutes les bonnes notes appelle `go('#resultat-L1')` et enregistre `stars` à 3.
  - **Sans erreur dans « jouer »** mais 2 erreurs dans « essayer » : toujours 3 étoiles.
  - **Point de vigilance 3** : envoyer un `emit('off')` seul n'avance pas.
  - **Point de vigilance 2** : appeler la fonction de nettoyage avec un faux `Engine.midi` appelle `allOff` et `hush`, et un appui ultérieur ne fait plus rien.
- [ ] Vérifier qu'ils échouent, puis écrire `lesson.js` et `result.js`, puis vérifier que tout est vert.
- [ ] Vérifier dans le navigateur intégré, en 412×915, puis en tablette (800×1280 et 1280×800) : faire une leçon parfaite (3 étoiles), puis une leçon avec 4 erreurs dans « jouer » (16 notes, 12 justes du premier coup, soit 75 %, donc 1 étoile), deux fois, pour voir apparaître la proposition du mode doux. Prendre les captures `03-decouvrir.png`, `04-essayer.png`, `05-jouer.png`, `06-resultat-3.png`, `07-resultat-doux.png` et `08-tablette.png`.
- [ ] Commit : `v2: écrans de leçon et de résultat`.

### Tâche 8 : PWA

**Interfaces :**
- `sw.js` commence par `importScripts('version.js')`, puis définit `CACHE = 'octave2-' + self.OCTAVE_VERSION`. Le cache `octave-sons-v1` est partagé avec l'ancienne appli.
- `FILES` liste tous les fichiers de `v2/` et `../sounds/` n'y est pas : les sons sont mis en cache au premier usage, comme aujourd'hui.
- Le manifeste porte `name: 'Octave 2'`, `start_url: './'` et `scope: './'`, et utilise les icônes de `../icons/`.

- [ ] Écrire `tests/sw.test.js`. Le test lit le texte de `sw.js` par `fetch` et vérifie que chaque fichier de `v2/` cité par `index.html` et par les `import` figure dans `FILES`. La liste attendue est écrite dans le test et doit être tenue à jour.
- [ ] Vérifier que le test échoue, puis écrire le code, puis vérifier que tout est vert.
- [ ] Vérifier dans le navigateur intégré : le service worker est actif avec la portée `/v2/` (`navigator.serviceWorker.getRegistration()`), et l'ancienne appli à la racine n'est pas contrôlée par lui.
- [ ] Commit : `v2: appli installable et hors ligne`.

### Tâche 9 : vérification finale et livraison

- [ ] Lancer `tests.html` : tout est vert, avec une capture `09-tests.png`.
- [ ] Refaire tout le parcours depuis une sauvegarde vide, en 412×915. Compter les appuis avant la première note jouée : 3 au plus.
- [ ] Vérifier que l'ancienne appli n'a pas bougé : aucun fichier de la racine n'apparaît dans le diff, hormis `CLAUDE.md` et `docs/`.
- [ ] Écrire `v2/qa/CASIO.md`, la liste à cocher pour Axel :
  1. Brancher le câble : l'accueil affiche « Câble MIDI ● connecté ».
  2. Lancer la leçon : le Do du milieu s'allume sur le Casio.
  3. Jouer la leçon en entier : chaque note attendue s'allume, et une erreur fait clignoter la bonne touche à l'écran.
  4. Quitter en plein milieu : toutes les lumières s'éteignent.
  5. Débrancher le câble : l'appli passe au clavier à l'écran.
  6. Installer l'appli sur l'écran d'accueil et l'ouvrir en mode avion : elle s'ouvre.
- [ ] Commit : `v2: étape 1 terminée (2.0.0-a1)`. Ne publier (push) qu'avec l'accord d'Axel.
