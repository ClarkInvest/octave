# Calendrier de l'Avent — design court

## Pourquoi
Axel veut une surprise par jour du 1er au 24 décembre, pour lui et pour Léonard, prête pour le 1er décembre 2026.

## Ce qu'on construit
- Écran `#avent` : 24 cases dans le désordre, comme un vrai calendrier, sur une nuit de neige (neige légère en CSS, coupée si « mouvement réduit »).
- Une case s'ouvre à partir de son jour (les cases manquées restent ouvrables ensuite) ; une case future répond « encore N jours ».
- Ouverture : la porte pivote, puis une carte montre la surprise et son bouton d'action.
- Surprises (par joueur, `p.avent = { open: {jour: date}, done: {jour: date} }`) :
  - objets exclusifs : bonnet de Noël, bois de renne, écharpe de Noël, lunettes flocons, effet « neige », notes « sucre d'orge », décor « Nuit de Noël » (enfant) ;
  - deux chants inédits du domaine public, débloqués à leur case : Deck the Halls, Joy to the World ;
  - des pièces ;
  - des défis (jouer un chant de Noël en Défi, la lecture du jour, l'improvisation, la séance du jour, trois chants le même jour…) récompensés quand ils sont réussis, même plus tard ;
  - le 24 : le concert de Noël (un chant en Défi) avec un trophée et une fête de neige.
- Carte d'accueil en décembre (et le 30 novembre : « demain, le calendrier s'ouvre »).
- Date simulable pour les tests : `localStorage['octave.today'] = 'AAAA-MM-JJ'`.

## Hors champ
Synchronisation entre appareils, voix.
