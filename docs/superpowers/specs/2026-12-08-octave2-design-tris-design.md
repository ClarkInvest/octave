# Octave 2.15 : le nouveau design, les tris et les vues

Axel a validé la maquette (`v2/qa/maquette.html`) le 8 décembre 2026 (« J'adore le nouveau design, on peut appliquer »). Il a aussi donné son accord pour publier dès que c'est fini.

## Design (`v2/theme.css`, chargé en dernier)
- **Palette.**
  - Nuit #05040A ; ultraviolet #7B5CFF (aurore) ; ambre #FFB648 (lumière, main droite) ; cyan glacier #62E6E8 (main gauche) ; ivoire #F5EEE2 ; brume #A79FC4.
  - Enfant (`html[data-kind="enfant"]`) : magenta de scène #FF3DCB à la place de l'ultraviolet.
- **Aurore.** Un calque fixe (`.aurora`, dans index.html, hors de `#app`) qui respire lentement (16 s).
  - Elle s'éteint pendant un essai : ``body:has(.app.lesson)` (écrans de leçon et de jeu).
  - Animations réduites : elle reste immobile.
- **Verre dépoli au bord lumineux,** seulement pour ce qui compte : la carte de la leçon du jour et le morceau à découvrir du catalogue. Le reste est à plat.
- **Clavier de verre noir.** Les touches blanches sont sombres ; seules les touches à jouer s'allument en ambre, avec un halo de néon. Même chose pour le mini-clavier de l'accueil.
- **Notes qui tombent** (`play/fall.js`) : des faisceaux en dégradé, avec un halo, ambre pour la main droite et cyan pour la gauche.
- **Onglets** : une barre de verre flottante. **Titres** : Fraunces plus grand. Accueil : « Chapitre 2 » en petit, puis le nom du chapitre en très grand.
- **Pochettes générées** (`ui/cover.js`).
  - Un motif par genre : anneaux, grille ou onde pour Électro ; vagues pour Classique ; collines pour Traditionnel ; égaliseur pour Groove pop ; étoiles pour Noël ; touches pour Exercices.
  - Les couleurs et les formes viennent de l'id, donc un morceau a toujours la même pochette.

## Tris et vues (`songs/sort.js`)
- **Tris, toujours écrits** : par genre, par difficulté, par auteur, de A à Z, par progression.
  - Mes morceaux, adulte : les cinq. Enfant : par genre, par progression.
  - Catalogue, adulte : genre, difficulté, auteur, A à Z. Enfant : genre, difficulté.
- **Par genre** : l'ordre des genres du catalogue ; Noël en tête du 1er novembre au 6 janvier, à la fin sinon. Dans un groupe : par difficulté, puis par titre.
- **Par progression** : En cours, Pas encore commencés, Finis.
- **Vues** : Cartes (pochettes en grille ; dans le catalogue, une rangée qui défile par groupe) ou Liste compacte (petite pochette, détails).
- Chaque groupe montre son nombre de morceaux.
- **Catalogue** :
  - une recherche (titre, auteur, genre, sans tenir compte des accents) remplace les filtres ;
  - « À découvrir » propose un morceau qui n'est pas dans ta liste, un nouveau chaque jour.
- **Réglages gardés par profil** : `profile.lists = { mine: { sort, view }, cat: { sort, view } }`. Ce sont des valeurs par défaut sans migration (comme `free`) ; `store.listPrefs(where)` et `setListPrefs(where, patch)`. Un tri non permis (enfant) revient à « par genre ».

## Tests d'abord
- **sort** : les groupes de chaque tri, Noël selon la saison, la recherche sans accents, `featured` (stable dans la journée, jamais un morceau de la liste), les tris permis.
- **cover** : un SVG stable pour un même id, différent d'un genre à l'autre, des id de dégradé uniques.
- **store** : `listPrefs` (valeurs par défaut, enregistrement, valeur inconnue refusée).
- **Écrans** :
  - Mes morceaux : tri, vue, nombre par groupe, liens gardés ;
  - catalogue : tri, recherche, vues, À découvrir, ajouter ;
  - accueil : le titre du chapitre.
- **main / sw** : `theme.css`, `ui/cover.js`, `songs/sort.js`.
