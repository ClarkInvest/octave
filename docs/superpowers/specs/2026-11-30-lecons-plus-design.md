# Leçons enrichies — design (validé le 30/11/2026)

Premier lot de l'amélioration des cours (avant les modules par palier).

## Ce qui change
1. **Du son** : dans une leçon, toucher une note d'une portée la fait entendre (la plus proche du
   doigt) ; chaque portée a un bouton « Écouter » qui joue l'exemple avec ses durées, précédé d'un
   décompte de 4 clics quand l'exemple porte sur le rythme. Les claviers miniatures sonnent aussi.
2. **« Essaie au clavier »** : dans les quiz, une question « Quelle est cette note ? » (portée à une
   note) peut se répondre en jouant la note sur le piano, à n'importe quelle octave, quand l'entrée
   est le câble MIDI ou le micro. Les boutons restent disponibles.
3. **Révision des quiz** : chaque question ratée d'une leçon entre dans une boîte de révision
   (`p.qrev`, intervalles 1, 3, 7, 14 jours ; sortie après 4 réussites de suite). Dès que 3 questions
   sont dues, la séance du jour ajoute « Révision de solfège » (`#quiz-revision`, 8 questions max).
4. **Lexique** : environ 30 termes (`#lexique`, recherche, renvoi vers la leçon). Dans les leçons, la
   première apparition d'un terme est soulignée ; un appui ouvre sa définition.
5. **Mode Enfant** : la leçon se lit en cartes (une idée par carte, avec sa figure), avec Précédent /
   Suivant, glissement du doigt et points de progression ; la mascotte parle dans une bulle.

## Non-objectifs
Nouvelles leçons (lot « modules »), voix nouvelle.

## Approches écartées
- Ré-écrire toutes les leçons en cartes pour l'adulte : l'adulte préfère une page qu'on parcourt.
- Révision mélangée aux passages des morceaux : deux boîtes distinctes, plus lisible dans la séance.
