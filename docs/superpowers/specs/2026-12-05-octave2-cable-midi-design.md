# Octave 2 : panneau « Câble MIDI » (2.0.0-a4)

Validé par Axel le 5 décembre 2026 (« Ok »).

## Pourquoi
Sur la Galaxy Tab, le câble CME C2MIDI Pro n'est pas capté. L'appli ne dit pas pourquoi et n'offre aucun réglage. On ne peut pas tester le vrai câble depuis l'ordinateur : le panneau doit donc montrer lui-même où ça bloque, sur l'appareil.

## Ce qu'on construit
Un écran `#cable` (« Câble MIDI »), ouvert depuis « Moi » (ligne « Mon clavier ») et depuis l'accueil (lien « Le câble ne marche pas ? » quand le câble n'est pas capté). Quatre étapes, dans l'ordre où ça peut bloquer :
1. **Autorisation de Chrome** : accordée, pas encore demandée, ou bloquée. Si elle est bloquée, la marche à suivre dans l'appli installée, qui n'a pas de cadenas : Chrome, menu ⋮, Paramètres, Paramètres des sites, Appareils MIDI. Si le navigateur ne gère pas le MIDI : utiliser Chrome.
2. **Câble détecté** : le nom des entrées vues par Android, ou « Aucun câble vu » avec le conseil de rebrancher.
3. **Notes du Casio** : « Joue une touche du Casio », puis le nom de la dernière note reçue (par exemple « Do3 reçu »). Si le câble est vu mais qu'aucune note n'arrive : inverser les deux fiches MIDI, sans risque.
4. **Lumières** : choix de la sortie s'il y en a plusieurs ; canal main droite et main gauche (1 à 16, par défaut 4 et 3, les « canaux de navigation » des claviers lumineux Casio) ; bouton « Allumer le Do du milieu » pendant 1,5 s.

Un bouton « Rechercher le câble » relance la demande à Chrome. Cet appui sert aussi de geste de l'utilisateur pour la fenêtre d'autorisation.

## Règles
- `engine.js` reste tel quel. Tout passe par `input.js`, avec `retry`, `permission`, `setOut`, `setChannels`, `testLight`, `lastNote` et `watch`.
- La sortie choisie est retenue par son nom (`input.out`, valeur par défaut `''`). Les valeurs par défaut sont fusionnées au chargement (`store.js`), donc le schéma reste à 2 et il n'y a pas de migration.
- Le micro n'est pas concerné (Axel préfère se concentrer sur le câble).
- L'écran se met à jour seul quand on branche le câble ou qu'une note arrive. Seuls les textes changent ; aucune vue de jeu n'est montée.

## Hors périmètre
Le micro (latence, captation), le choix de l'entrée (toutes les entrées sont écoutées, comme aujourd'hui) et la recherche automatique du canal.
