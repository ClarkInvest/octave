# Octave 2 · 2.13 : nouveaux morceaux et convertisseur MIDI

Suite de la 2.12, lancée par Axel le 7 décembre 2026 (livraison 4, troisième des quatre).

## But
- Le catalogue passe de 18 à 32 morceaux.
  - Des œuvres du **domaine public**, en arrangements Octave.
  - Des **Créations Octave** : de l'électro et du downtempo pour Axel, du groove pop pour Léonard.
  - Aucune mélodie protégée : rien de Michael Jackson, seulement l'esprit groove.
- Un **convertisseur MIDI → format Octave** (`v2/songs/midi.js`), avec une page outil (`v2/qa/convert.html`). Il sert à préparer des morceaux du catalogue à partir de fichiers libres (Mutopia, OpenScore), et l'import MIDI dans l'appli le réutilisera.
- **Télécharger un fichier sur un site extérieur** demande l'accord d'Axel, fichier par fichier. Les morceaux de cette livraison sont donc arrangés à partir des œuvres elles-mêmes, et le convertisseur est vérifié sur des fichiers MIDI fabriqués par les tests.

## Les 14 morceaux (un fichier chacun dans `v2/catalogue/`, ajoutés à `index.json`)

| id | Titre | Genre | Diff. | Mains |
|---|---|---|---|---|
| antre | Dans l'antre du roi de la montagne (Grieg, 1875), en la mineur | Classique | 2 | 1 |
| menuet | Menuet en sol (Petzold, vers 1725) | Classique | 2 | 1 |
| gymno | Gymnopédie n° 1 (Satie, 1888), deux phrases | Classique | 3 | 2 |
| canon | Canon en ré (Pachelbel) : la basse et trois variations | Classique | 3 | 2 |
| prelude | Prélude en do, BWV 846 (Bach, 1722), un motif par mesure | Classique | 4 | 2 |
| greensleeves | Greensleeves (traditionnel anglais) | Traditionnel | 2 | 1 |
| amazing | Amazing Grace (mélodie « New Britain », 1835) | Traditionnel | 2 | 1 |
| korobeiniki | Korobeïniki (chanson populaire russe) | Traditionnel | 2 | 1 |
| neon | Néon : arpèges à 108, puis accords en 3-3-2 | Électro | 2 | 2 |
| brume | Brume : downtempo en ré mineur | Électro | 3 | 2 |
| pulsar | Pulsar : riff techno et basse à contretemps | Électro | 3 | 2 |
| claque | Claque des doigts : groove sur cinq notes | Groove pop | 1 | 1 |
| basse | Basse funky : riff de basse, coups d'accords puis refrain | Groove pop | 2 | 2 |
| boulevard | Boulevard de nuit : refrain pop en la mineur | Groove pop | 2 | 2 |

## Règles vérifiées par les tests, pour tout le catalogue
- Chaque fichier passe `checkSong`, et l'index correspond au fichier (titre, genre, difficulté, licence, mains).
- Les mesures sont pleines, et les deux mains finissent ensemble.
- La main droite reste entre 48 et 81, la main gauche entre 36 et 62.
- Les identifiants sont uniques, music.js compris.
- Chaque morceau a au moins une version simplifiée (`versions`).
- Les Créations Octave ont la licence « Création Octave » et la source « Écrit pour Octave ». Les autres morceaux sont du « Domaine public ».

## Convertisseur (`songs/midi.js`)
- **`parseMidi(bytes)`** : lit un fichier MIDI standard (formats 0 et 1). Il comprend le running status, une note-on de vélocité 0 vaut une note-off, et il lit le tempo et la mesure. Il renvoie `{ ppq, tempo, timeSig, tracks: [{ notes: [{ m, on, off }] }] }`, avec `on` et `off` en temps. Un fichier illisible lève l'erreur `midi`.
- **`toOctave(midi, { grid = 0.25, split = 60, top = false, transpose = 0 })`** :
  - Les mains : deux pistes ou plus avec des notes, la plus aiguë va à droite et la plus grave à gauche ; une seule piste se coupe à la note `split`.
  - Les débuts et les fins sont arrondis à la grille. Une note trop courte dure au moins un pas de grille.
  - Les notes qui commencent ensemble forment un accord. Chaque son s'arrête au plus tard au début du suivant, et les trous deviennent des silences.
  - Avec `top`, la main droite ne garde que la note la plus haute.
  - Les deux mains démarrent ensemble et finissent sur une mesure pleine.
  - Il renvoie `{ rh, lh?, tempo, bar }`.
- **`qa/convert.html`** : on choisit un fichier, les réglages (grille, coupure, note du haut, transposition) et les informations. La page montre le résultat de `checkSong` et le JSON à copier dans `v2/catalogue/`. Ce n'est pas un écran de l'appli, et il n'est pas dans le service worker.

## Hors de cette livraison
- L'import MIDI dans l'appli (la suite).
- La version Complète (2.14).
