# Octave 2 · étape 1 : à vérifier sur le vrai matériel

Ces points n'ont pas pu être testés sur l'ordinateur. Il faut le Casio LK-110, le câble CME et le téléphone ou la tablette. Ouvre https://clarkinvest.github.io/octave/v2/ dans Chrome.

## Avant la bascule : l'essentiel (2.20.1)

La liste complète, plus bas, sert de mémoire. Avant de basculer la v2 à la racine, ces points suffisent ; coche-les (`[x]`) au fur et à mesure.

- [ ] **A. Câble.** Moi › Câble MIDI : l'autorisation est accordée, le câble est vu, une touche jouée est reçue (points 32 à 34, 45, 50).
- [ ] **B. Lumières.** « Allumer le Do du milieu » l'allume sur le canal 1, pour les deux mains (47, 48) ; une leçon allume les bonnes touches, presque sans son (49, 51).
- [ ] **C. En rythme.** Moi › Décalage du jeu : mesure, puis garde le réglage ; un morceau connu, en rythme, dépasse 95 % (138 à 140).
- [ ] **D. Hors ligne.** Appli installée, mode avion : elle s'ouvre, une leçon et un chant de Noël se jouent (8, 97).
- [ ] **E. Rien perdu.** Après une mise à jour, les étoiles, les étapes et Mes morceaux sont toujours là (43, 59, 94).
- [ ] **F. Léonard.** Une leçon avec ses défis et le boss, puis le dojo en Combat, sur le Casio ; son avis (21, 31, 146).
- [ ] **G. Pupitre.** Sur la tablette, une partition se lit de loin, les pages tournent (122, 150).
- [ ] **H. Signaler.** Le petit bouton en haut à droite envoie un signalement jusqu'au dossier `debug` (104, 106, 151).

- [ ] **1. Câble branché.** Le bas de l'accueil affiche « Câble MIDI ● connecté ». Chrome peut demander l'autorisation d'utiliser les appareils MIDI : accepte-la.
- [ ] **2. Première lumière.** Lance la leçon : le Do du milieu s'allume sur le Casio en même temps qu'à l'écran.
- [ ] **3. Leçon complète.**
  - Chaque note attendue s'allume sur le Casio.
  - Une mauvaise note fait clignoter la touche en rouge à l'écran, et la bonne touche clignote.
  - Les notes jouées sur le Casio sont bien reconnues.
- [ ] **4. Écoute.** Avant « Trois notes », l'appli joue la mélodie et les touches du Casio s'allument au rythme.
- [ ] **5. Quitter.** Si tu quittes au milieu (croix, puis « Quitter »), toutes les lumières du Casio s'éteignent.
- [ ] **6. Débrancher.** Quand tu débranches le câble, l'accueil passe à « Clavier à l'écran ».
- [ ] **7. Voix.** La consigne est lue à voix haute avec la voix française habituelle. Le haut-parleur en haut à droite la coupe.
- [ ] **8. Hors ligne.** Installe l'appli (menu de Chrome, puis « Ajouter à l'écran d'accueil »), mets le téléphone en mode avion et ouvre-la : elle doit s'ouvrir. *Ce point n'a pas pu être vérifié dans le navigateur de développement, qui refuse les service workers, y compris celui de l'ancienne appli.*
- [ ] **9. Tablette.** En paysage, le clavier va de Do1 à Do5 et il reste lisible.

Note ce qui ne va pas, avec une photo si possible, et dis-le à Claude dans la prochaine session.

# Étape 2 : le chapitre 1 (version 2.0.0-a2)

Vérifie d'abord, en bas de l'écran « Moi », que la version affichée est bien 2.0.0-a2.1 (ou plus récente). Sous l'icône, l'appli s'appelle « Octave 2 ». Si ce n'est pas le cas, ferme l'appli et rouvre-la.

**En adulte (Axel)**
- [ ] **10. Rythme au Casio.** Dans la leçon 2, bloc Rythme, appuie sur « Commencer ». Tu entends le décompte (une mesure), puis tu frappes Do en rythme. Si tu joues bien en mesure, l'exercice est validé. Sinon, l'appli est trop sévère : note de combien tu étais en avance ou en retard.
- [ ] **11. Latence du câble.** Toujours en rythme : est-ce que le son du Casio et les notes qui tombent à l'écran restent ensemble ? Un décalage visible est à noter.
- [ ] **12. Lumières un temps avant.** En rythme, la touche du Casio s'allume un temps avant la note, puis s'éteint quand tu l'as jouée.
- [ ] **13. Blanches et rondes tenues.** Morceau de la leçon 3, étape en rythme : lâche exprès deux blanches trop tôt. Le professeur doit dire « Tiens les blanches deux temps entiers… ». Si tu les tiens, il ne dit rien sur la durée.
- [ ] **14. Main gauche.** Leçon 6 : la lumière du Casio fonctionne aussi pour la main gauche (canal de guidage gauche), et les doigtés sont 5-4-3-2-1.
- [ ] **15. Reprendre.** Quitte une leçon au milieu (croix, puis « Quitter »). L'accueil affiche « Reprendre », et la leçon repart au bloc où tu étais.
- [ ] **16. Morceau en trois étapes.** Lent en attente, puis en rythme à 85 %, puis à 100 % (les noms restent, 2.13.1). « Plus lent » ralentit sans valider l'étape.

**En enfant (Léonard), sans les visuels prévus pour plus tard**
- [ ] **17. Défis.** La barre du haut montre les défis puis le Boss. Une pièce est gagnée à chaque défi.
- [ ] **18. Pas de son d'échec.** Une mauvaise note ne fait pas de bip : le clavier bouge juste un peu.
- [ ] **19. La fusée.** Tenir la touche fait monter la jauge. Si on lâche trop tôt, la jauge retombe et la voix dit « Plus longtemps ! ».
- [ ] **20. Le Boss deux fois.** Le morceau en rythme doit être réussi deux fois. À la fin, le « Défi bonus : à 100 % » est proposé.
- [ ] **21. Concentration.** Ressenti de Léonard : les défis sont-ils assez courts ? Y a-t-il un moment où il décroche ? Note à quel endroit.

# Univers de Léonard (2.0.0-a3)

Vérifie d'abord que l'écran « Moi » affiche 2.0.0-a3.1 (ou plus récent). Captures de référence : `v2/qa/captures/univers/`.

- [ ] **Profils (2.0.0-a3.1).** Dans « Moi », section Profils : « Ajouter un profil », écris « Léonard », choisis Enfant. L'accueil passe dans son univers. Retour dans « Moi », « Passer à Axel » : tes étoiles sont toujours là.

- [ ] **22. Accueil.** Sur le profil de Léonard : la carte de tournée (7 dates, le Concert à la fin), Boule qui rebondit sur la scène. Kaze n'arrive qu'après une leçon réussie à 2 étoiles.
- [ ] **23. Tablette en paysage.** Boule et Kaze sont à droite de la tournée, et le bouton « C'est parti ! » se voit sans faire défiler.
- [ ] **24. Défi réussi.** Entre deux défis, Boule saute de joie avec « Défi réussi ! » pendant environ une seconde et demie, puis le défi suivant démarre seul. Le clavier reste masqué pendant ce temps, et les lumières du Casio sont éteintes.
- [ ] **25. Presque !** Un exercice raté affiche Boule « oups » au-dessus de « Encore une fois ».
- [ ] **26. Le duel.** Avant le boss : « Kaze te défie : joue le morceau deux fois sans faute ! ». La carte disparaît dès « Jouer ». Après un premier passage réussi : « Pas mal… Encore une fois ! ».
- [ ] **27. Rien pendant le jeu.** Aucun personnage ni aucune animation ne s'affiche pendant un essai.
- [ ] **28. La fête.** Après le boss : confettis, Boule contente, Kaze qui salue et « Kaze s'incline. », lu aussi à voix haute.
- [ ] **29. Animations réduites.** Dans les réglages d'Android (Accessibilité, « Supprimer les animations »), tout est immobile, et les confettis restent posés en guirlande.
- [ ] **30. Adulte inchangé.** Sur le profil d'Axel, aucun personnage ni carte de tournée.
- [ ] **31. Ressenti de Léonard.** Est-ce qu'il aime Boule et Kaze ? Trouve-t-il ça « bébé » ou « grand garçon » ? Est-ce que l'intermède le motive ou l'agace ?

# Câble MIDI (2.0.0-a4)

Vérifie d'abord que l'écran « Moi » affiche 2.0.0-a4 (ou plus récent). Captures de référence : `v2/qa/captures/cable/`. Ouvre le panneau par « Moi › Câble MIDI », ou par « Le câble ne marche pas ? » en bas de l'accueil.

- [ ] **32. Autorisation.** L'étape 1 a sa pastille allumée (ambre). Si elle est rouge, suis les quatre étapes affichées. Note le nom exact du réglage dans Chrome si ce n'est pas « Appareils MIDI ».
- [ ] **33. Câble vu.** L'étape 2 affiche « Câble vu : » avec le nom du câble (sans doute « C2MIDI Pro »). Sinon : Casio allumé, câble débranché puis rebranché, « Rechercher le câble ». Note ce qui a marché.
- [ ] **34. Notes.** Joue une touche : l'étape 3 affiche le nom de la note, par exemple « Do3 reçu ». Si rien ne vient, inverse les deux fiches MIDI à l'arrière du Casio.
- [ ] **35. Lumières, main droite.** « Allumer le Do du milieu : Main droite » allume le Do du milieu pendant une seconde et demie, avec le canal 1 (le défaut depuis 2.0.0-a6). Sinon, « Trouver le canal » (point 48).
- [ ] **36. Lumières, main gauche.** Même chose avec « Main gauche », canal 1 aussi.
- [ ] **37. Réglage gardé.** Change un canal, ferme l'appli, rouvre-la : le canal choisi est toujours là, et la leçon 1 allume bien le Casio.

# Morceaux (2.0.0-a5)

Vérifie d'abord que l'écran « Moi » affiche 2.0.0-a5 (ou plus récent). Captures de référence : `v2/qa/captures/morceaux/`.

**En adulte (Axel)**
- [ ] **38. La liste.** L'onglet Morceaux montre « Noël » en premier (jusqu'au 6 janvier), puis « Tous les morceaux ». Les étoiles et « Étape N sur 4 » apparaissent sur les morceaux commencés.
- [ ] **39. Les chants.** Joue chaque chant de Noël en écoute (« Écouter ») : la mélodie est-elle celle que tu connais ? Note celles qui sonnent faux.
- [ ] **40. Une lumière par mesure.** Étape 3 d'un morceau : sur le Casio, seule la première note de chaque mesure s'allume, et rien entre les deux.
- [ ] **41. Partition seule.** *Remplacé par le point 67 (depuis 2.0.0-a8, l'étape 4 garde les notes qui tombent et les noms).* Réglages › « Notes qui tombent » coupé : la portée avance d'une mesure à la fois et la mesure suivante se lit toujours à l'avance. Sur « Mon beau sapin », la levée (la première note) est visible avant de jouer.
- [ ] **42. Douce nuit à deux mains.** Le clavier du téléphone s'élargit vers le grave pour la basse (jusqu'au Sol grave), et les deux mains s'allument sur le Casio aux étapes 1 et 2.
- [ ] **43. Rien perdu.** Les étoiles de tes leçons sont toujours là après la mise à jour.

**En enfant (Léonard)**
- [ ] **44. Deux étapes, puis le boss.** Lent en attente, puis Kaze te défie : le morceau en rythme deux fois. À la fin, « Défi bonus : lumières éteintes » (une seule lumière par mesure) rapporte 5 pièces sans changer les étoiles.

# Câble MIDI retravaillé (2.0.0-a6)

Vérifie d'abord que l'écran « Moi » affiche 2.0.0-a6 (ou plus récent). Captures de référence : `v2/qa/captures/cable2/`. Ouvre « Moi › Câble MIDI ». Si quelque chose coince, fais une capture du « Relevé » en bas de l'écran.

- [ ] **45. La recherche répond toujours.** « Rechercher le câble » affiche, au plus 8 secondes après, un message sous le bouton : « Câble trouvé », « aucun appareil MIDI », « refusé » ou « Chrome n'a pas répondu ». Note le message obtenu.
- [ ] **46. Chrome n'a pas répondu.** Si c'est ce message : ouvre clarkinvest.github.io/octave/v2/ dans Chrome (pas l'appli installée), touche « Rechercher le câble », réponds Autoriser. Puis rouvre l'appli installée : le câble doit être vu.
- [ ] **47. Canal 1.** Les deux canaux affichent 1 après la mise à jour (sauf si tu en avais choisi d'autres). « Allumer le Do du milieu » l'allume sur le Casio.
- [ ] **48. Trouver le canal.** « Rien ne s'allume ? Trouver le canal » fait clignoter Do, Mi, Sol canal par canal (1, puis 4, puis les autres). « Ça s'allume ! » garde ce canal pour les deux mains.
- [ ] **49. Une leçon.** Leçon 1 : les touches du Casio s'allument, et les notes jouées sur le Casio sont bien comptées.
- [ ] **50. La fenêtre d'autorisation reste ouverte (2.0.0-a6.1).** Touche « Rechercher le câble » : la fenêtre de Chrome reste affichée jusqu'à ta réponse. Réponds Autoriser. Le Relevé indique alors « Autorisation : accordée ».

# Lumières à la façon du Casio (2.0.0-a6.2)

Vérifie que « Moi » affiche 2.0.0-a6.2 (ou plus récent).

- [ ] **51. Muettes.** En jouant un morceau, les touches du Casio s'allument presque sans son. Si plus rien ne s'allume, « Moi › Câble MIDI › Son des lumières › Avec le son », et note-le.
- [ ] **52. La note suivante clignote.** En mode « en attente », la touche clignote pendant que la note tombe, puis reste allumée quand la note touche la ligne.
- [ ] **53. À l'heure.** En rythme, la touche s'allume au moment où la note touche la ligne (un tout petit peu avant), pas un temps avant, et reste allumée tant que la note dure.

# Morceaux, étape 3b (2.0.0-a7)

Vérifie que « Moi » affiche 2.0.0-a7 (ou plus récent).

**En adulte (Axel)**
- [ ] **54. Travailler.** Sur l'écran d'un morceau, le lien « Travailler » ouvre trois choix : « Boucle sur un passage », « Réécouter » (grisé tant que tu n'as joué aucun essai en rythme) et « Ma progression ».
- [ ] **55. La boucle.** Choisis deux mesures : la partition montre le passage. « Jouer en boucle » le rejoue tout seul, sans pause ; la vitesse monte de 5 % après chaque passage réussi et redescend après deux ratés de suite. « Arrêter » affiche le bilan (passages, réussis, meilleure précision, vitesse atteinte).
- [ ] **56. Les lumières en boucle.** Sur le Casio, les touches du passage s'allument à chaque tour, à l'heure.
- [ ] **57. Réécouter.** Après un essai en rythme, « Réécouter mon essai » rejoue tes notes (au son de l'appli, touches allumées à l'écran). « Le modèle puis moi » joue le morceau à ta vitesse, puis ton essai.
- [ ] **58. Ma progression.** La courbe montre un point par essai, du plus ancien au plus récent, avec les lignes 80 et 95. Le résumé donne ton record et ta moyenne récente.
- [ ] **59. Rien perdu.** Étoiles, étapes et essais des morceaux sont toujours là après la mise à jour.

**En enfant (Léonard)**
- [ ] **60. Kaze en direct.** Pendant le défi, en haut à droite : Kaze (immobile), sa barre de vie qui baisse à chaque bonne note, et deux ronds pour les deux manches. Rien d'autre ne bouge pendant l'essai.
- [ ] **61. Les manches.** Après une manche gagnée : « Touché ! Encore une manche. » ; après la deuxième : « Kaze s'incline. Bravo ! » avec Kaze qui salue.
- [ ] **62. Entraînement en boucle.** Quelques pièces après plusieurs passages réussis (une pièce tous les trois, cinq au plus).

# Pause et étape 4 avec les notes qui tombent (2.0.0-a8)

Vérifie que « Moi » affiche 2.0.0-a8 (ou plus récent).

**En adulte (Axel)**
- [ ] **63. Pause dans un morceau.** Pendant un essai, le bouton pause (en haut à droite) fige tout : les notes, le métronome et les lumières. La feuille « Pause » propose Reprendre, Recommencer et Quitter.
- [ ] **64. Reprendre en rythme.** En rythme, « Reprendre » repart au début de la mesure d'avant, avec le décompte du métronome. Les notes déjà jouées ne se rallument pas sur le Casio.
- [ ] **65. Changer un réglage.** Dans la pause, change la vitesse (de 50 à 120 %), les lumières (Toutes, Une par mesure, Aucune) ou les noms des notes : « Reprendre » devient « Recommencer avec ces réglages ».
- [ ] **66. Plus d'aides = entraînement.** Avec plus d'aides que l'étape (par exemple « Toutes » les lumières à l'étape 4), la feuille le dit ; à la fin, le résultat affiche « Essai d'entraînement » et l'étape n'est pas validée.
- [ ] **67. Étape 4.** L'étape 4 (« en rythme, sans lumières ») garde les notes qui tombent et les noms, sans lumières (2.13.1).
- [ ] **68. Partition seule.** Réglages › « Notes qui tombent » coupé : la partition glisse seule, et le réglage reste au prochain lancement.
- [ ] **69. Métronome.** Réglages › « Métronome » coupé : plus de clic, ni au départ ni pendant l'essai.
- [ ] **70. Appli en arrière-plan.** Pendant un essai en rythme, passe sur une autre appli puis reviens : l'essai est en pause, pas perdu.
- [ ] **71. Pause en leçon.** Pendant un exercice joué d'une leçon, le bouton pause marche aussi ; hors exercice, le même bouton ouvre les réglages.
- [ ] **72. Pause en boucle.** Dans la boucle sur un passage, le bouton pause permet de changer la vitesse ou d'arrêter.

**En enfant (Léonard)**
- [ ] **73. Feuille courte.** La pause de Léonard ne montre que Reprendre, Recommencer, Plus lent / Plus vite, Lumières du Casio et Quitter.

# Apprendre ou Jouer un morceau (2.0.0-a9)

Vérifie que « Moi » affiche 2.0.0-a9 (ou plus récent).

**En adulte (Axel)**
- [ ] **74. La page du morceau.** Toucher un morceau ouvre sa page : étoiles, « Apprendre » (avec l'étape en cours), « Jouer » et « Travailler ».
- [ ] **75. Apprendre.** « Apprendre » ouvre les étapes comme avant ; la croix ramène à la page du morceau.
- [ ] **76. Jouer.** « Jouer » propose Version, Mode, Vitesse, Lumières et Noms (et Mains pour un morceau à deux mains). L'essai suit ces réglages, sur le Casio aussi.
- [ ] **77. Très facile et Facile.** Sur « Mon beau sapin », « Facile » et « Très facile » jouent bien moins de notes et restent justes.
- [ ] **78. Les choix sont gardés.** Quitte puis reviens dans « Jouer » : tes derniers choix sont toujours là.
- [ ] **79. Rien ne change dans Apprendre.** Un essai en jeu libre ne change ni l'étape ni les étoiles du morceau. Un record en version simplifiée apparaît sur la page (« Facile : 92 % »).
- [ ] **80. La courbe.** Un essai en rythme sur l'original, les deux mains, apparaît dans « Ma progression ».

**En enfant (Léonard)**
- [ ] **81. Peu de choix.** « Jouer » ne propose que la version (Normal, Facile, Très facile) et le mode. Pas de pièces en jeu libre.

# Chapitre 2 « Lire et compter » (2.10)

Vérifie que « Moi » affiche 2.10 (ou plus récent). La numérotation est simplifiée : 2.10 vient juste après 2.0.0-a9.

**En adulte (Axel)**
- [ ] **82. Le chapitre 2 s'ouvre.** Une fois la leçon 7 réussie, l'accueil affiche « Chapitre 2, lire et compter » et la leçon 8, « La, Si, Do ».
- [ ] **83. La, Si, Do sur le Casio.** Les lumières montent jusqu'au Do aigu, et la position de Fa affiche les doigts 1 à 5 à partir de Fa.
- [ ] **84. Les silences.** Dans « Stop ! », en rythme, les soupirs laissent le temps de lever la main, et la mesure entière de silence passe sans rien bloquer.
- [ ] **85. Trois temps.** Écoute la « Berceuse » (« Écouter d'abord ») : la mélodie est reconnaissable, et le métronome bat 3 temps après une levée de 2 notes.
- [ ] **86. Frère Jacques.** Le « din dan don » : Sol grave à la main gauche, avec le pouce.

**En enfant (Léonard)**
- [ ] **87. La salle des fêtes.** L'accueil affiche « Chapitre 2, la salle des fêtes » et une nouvelle tournée de 6 dates. Le chapitre 1 s'appelle « le garage ».

# Apprendre un morceau par parties (2.11)

Vérifie que « Moi » affiche 2.11 (ou plus récent).

**En adulte (Axel)**
- [ ] **88. Rien n'est perdu.** Un morceau que tu avais déjà commencé garde ses étoiles et reprend au morceau entier, sans les parties.
- [ ] **89. Les parties.** Sur « Douce nuit », la page dit « 6 parties, puis 3 étapes ». « Apprendre » commence par « Partie 1 sur 6 · lent, en attente » ; seules les lumières de la partie s'allument sur le Casio.
- [ ] **90. Enchaîner.** Après la partie 2 : « Parties 1 à 2 · en rythme, 85 % ». Le métronome compte bien avant le départ.
- [ ] **91. Les vrais numéros.** Dans la partie 2, la partition numérote les mesures 5, 6… et « Travailler la mesure » donne le vrai numéro.
- [ ] **92. Passer les parties.** Le lien mène directement à « Étape 1 sur 3 · en rythme, 85 % ».

**En enfant (Léonard)**
- [ ] **93. Des défis courts.** Chaque partie, lente, se joue comme un petit défi ; Kaze arrive au morceau entier, comme avant.

## 2.12 : le catalogue (sur le téléphone, en ligne puis hors ligne)
Vérifie que « Moi » affiche 2.12 (ou plus récent).

- [ ] **94. Rien n'est perdu.** L'onglet s'appelle « Mes morceaux ». Il contient tous les morceaux d'avant, chants de Noël compris, avec leurs étoiles et leurs étapes. Les chants de Noël arrivent seuls, en quelques secondes, au premier lancement en ligne.
- [ ] **95. Le catalogue.** « Catalogue » ouvre la liste. La recherche et les tris (2.15) remplacent les anciens filtres : voir le point 116.
- [ ] **96. Retirer puis ajouter.** Sur la page d'un morceau, « Retirer de mes morceaux » le fait disparaître de la liste. Dans le catalogue, « Ajouter » le remet, avec ses étoiles.
- [ ] **97. Hors ligne.** En mode avion, les chants de Noël s'ouvrent et se jouent. Le catalogue garde la dernière liste vue ou dit « Connecte-toi pour voir tout le catalogue ».
- [ ] **98. Chacun sa liste.** Un morceau retiré chez Axel reste dans la liste de Léonard. En enfant, le catalogue n'a que les tris par genre et par difficulté.

## 2.13 : les nouveaux morceaux (à l'oreille, sur le Casio)
Vérifie que « Moi » affiche 2.13 (ou plus récent).

- [ ] **99. Le catalogue.** Il compte 33 morceaux (avec « Dans la ferme de Mathurin », 2.19). Le groupe Électro montre Néon, Nuit électrique, Brume et Pulsar, et le groupe Groove pop montre Claque des doigts, Basse funky et Boulevard de nuit.
- [ ] **100. Les mélodies connues.** Avec « Écouter d’abord », la Gymnopédie, le Canon, le Prélude, le Menuet, l'Antre du roi de la montagne, Greensleeves, Amazing Grace et Korobeïniki sonnent comme on les connaît. Note ici toute fausse note entendue.
- [ ] **101. Les deux mains.** Dans Canon, Gymnopédie et Prélude, la main gauche s'allume sur le Casio, et le clavier de l'écran s'étend vers les graves.
- [ ] **102. Les Créations.** Néon, Brume, Pulsar, Claque des doigts, Basse funky et Boulevard de nuit : demande à Léonard et note ce qu'il en pense.

## 2.14 : signaler un problème, le parcours
Vérifie que « Moi » affiche 2.14 (ou plus récent).

- [ ] **103. Le petit bouton.** Sur Cours, Morceaux et Moi, un petit bouton rond est en haut à droite (depuis 2.20.1 ; il défile avec la page). Il n'y en a pas pendant une leçon ou un morceau.
- [ ] **104. La capture.** Touche-le : la feuille « Signaler un problème » montre une capture de l'écran (la police peut être différente). Décris le problème et enregistre.
- [ ] **105. Capture d'Android.** « Remplacer par une capture d'écran » ouvre la galerie ; la capture choisie remplace la miniature.
- [ ] **106. Envoyer.** « Envoyer maintenant » (ou « Envoyer » dans Moi) ouvre le partage d'Android avec deux fichiers, un .json et un .jpg. Envoie-les sur le PC et mets-les dans le dossier debug d'Octave.
- [ ] **107. Pendant un morceau.** Pause, puis « Signaler un problème » : la capture montre le morceau, sans la feuille. En fermant, le morceau est toujours en pause.
- [ ] **108. Le parcours.** « Tout le parcours », sous le chapitre de l'accueil, montre les deux chapitres, les étoiles, la leçon à faire et les leçons à venir grisées.
- [ ] **109. Refaire.** « Refaire » sur une leçon réussie la reprend au début, et ses étoiles restent. Le bouton ▶ joue son morceau.
- [ ] **110. Léonard.** Dans sa tournée, toucher une date jouée la refait ; toucher la date du jour la commence ; les dates à venir ne font rien.

## 2.15 : le nouveau design, les tris et les vues
Vérifie que « Moi » affiche 2.15 (ou plus récent). Le service worker peut garder l'ancien design une ouverture de plus : ferme et rouvre l'appli.

- [ ] **111. L'aurore.** Sur l'accueil, Morceaux et Moi, une lueur violette (magenta pour Léonard) respire doucement derrière l'écran. Elle disparaît pendant une leçon ou un morceau. Avec « Animations réduites », elle ne bouge plus.
- [ ] **112. Le clavier de verre noir.** Le clavier de la carte de leçon et celui du jeu sont noirs ; seules les touches à jouer s'allument en ambre, avec un halo.
- [ ] **113. Les faisceaux.** Les notes qui tombent sont des faisceaux lumineux : ambre pour la main droite, cyan pour la main gauche (essaie un morceau à deux mains). Rien ne saccade sur le Pixel ni sur la tablette.
- [ ] **114. Trier.** Dans Mes morceaux : « Trier » par genre, par difficulté, par auteur, de A à Z, par progression. Le choix reste quand tu reviens. Léonard n'a que par genre et par progression.
- [ ] **115. Cartes ou liste.** Les deux boutons à droite passent des pochettes en grille à la liste compacte, et le choix reste.
- [ ] **116. Le catalogue.** La recherche trouve « elise » sans accent. « À découvrir » propose un morceau que tu n'as pas encore, et « Ajouter » le range. Les rangées de pochettes défilent au doigt.
- [ ] **117. Les pochettes.** Chaque morceau garde toujours la même pochette ; les genres se reconnaissent (anneaux et grilles pour l'Électro, vagues pour le Classique, étoiles pour Noël…).

## 2.15.1 : groupes repliables, coche du catalogue, bouton du parcours
- [ ] **118. Replier.** Dans Mes morceaux et le catalogue, toucher le titre d'un groupe (ex. « Classique ») le replie ; la flèche tourne. Il reste replié quand tu reviens. Pendant une recherche, tout est ouvert.
- [ ] **119. Cacher ma liste.** Dans le catalogue, la coche « Cacher les morceaux de ma liste » ne laisse que les morceaux à ajouter, aussi pendant la recherche.
- [ ] **120. Le parcours.** Sur l'accueil, « Voir tout le parcours » est un vrai bouton, bien visible sous le chapitre.

## 2.16 : le pupitre (mode Partition)
Vérifie que « Moi » affiche 2.16 (ou plus récent).
- [ ] **121. Le bouton.** Sur la page d'un morceau, « Partition » ouvre le pupitre (pas dans le profil de Léonard).
- [ ] **122. Pages, sur la tablette.** En portrait puis en paysage, la page ressemble à une partition papier ; « Page 1 sur N ». On tourne avec ‹ ›, en touchant le bord droit ou gauche, en balayant. Tourner la tablette refait la mise en page.
- [ ] **123. Pédale tourne-page.** Si tu as une pédale Bluetooth (ou un clavier), les flèches et Page suivante tournent les pages.
- [ ] **124. Défilement.** Réglages → Défilement, puis ▶ : décompte au métronome, le curseur avance au tempo et la ligne en cours reste en haut. Pause, puis ▶ : reprise au début de la mesure. ↺ : retour au début.
- [ ] **125. Métronome.** Tempo −/+ et curseur, « Tempo du morceau », décompte 0 à 4 mesures, accent sur le 1er temps, volume. Le tempo est gardé pour ce morceau.
- [ ] **126. Taille et noms.** « Taille » Petite / Moyenne / Grande change le nombre de mesures par ligne ; « Noms des notes » les retire.

## 2.17 : la version Complète
Vérifie que « Moi » affiche 2.17 (ou plus récent). Au premier lancement avec du réseau, les morceaux du catalogue déjà téléchargés reçoivent leur Complète sans rien faire.
- [ ] **127. La page du morceau.** Lettre à Élise, Ode à la joie, Au clair de la lune, Jingle Bells, Menuet, Greensleeves, Amazing Grace, Korobeiniki, We Wish You…, Néon, Claque et Boulevard ont un bouton « Apprendre la version Complète » (pas dans le profil de Léonard), avec « N parties, puis 3 étapes ».
- [ ] **128. Apprendre la Complète.** Les parties suivent les sections (A, puis B…) ; une reprise ne se réapprend pas. Ses étoiles sont à part : celles de l'original ne bougent pas. La croix ramène à la page du morceau.
- [ ] **129. Jouer.** « Complète » est la première version, les deux mains. Un essai en rythme, les deux mains, entre dans la courbe de la Complète (Travailler → Progression depuis « Apprendre la version Complète »). Léonard a aussi « Complète » dans Jouer.
- [ ] **130. Pupitre.** Réglages → Version → Complète : la partition a les deux portées et plus de pages.
- [ ] **131. Sur le Casio.** Les lumières des deux mains suivent la Complète (main gauche sur son canal).
- [ ] **132. Signaler un problème.** Le partage propose maintenant Gmail, Drive… (le rapport part en .txt avec la capture .jpg).

## 2.18 : le chapitre 3, « Deux mains » (enfant : « Le festival »)
Vérifie que « Moi » affiche 2.18 (ou plus récent).
- [ ] **133. L'accueil.** Après le chapitre 2, l'accueil montre « Chapitre 3, Deux mains » (Léonard : « Le festival ») et la leçon 14, « La clé de fa ». Le parcours montre 19 leçons et « Chapitre 4 en préparation ».
- [ ] **134. La clé de fa (L14).** Les notes graves Do à Sol se lisent en clé de fa ; la main gauche joue la mélodie de « Le pas de l'ours », la droite conclut.
- [ ] **135. Main droite, main gauche, puis les deux (L16 à L19).** Le morceau commence par « main droite seule, lent », puis « main gauche seule, lent » (seule la portée de la main concernée a des notes), puis les deux mains. Léonard commence par la main gauche seule.
- [ ] **136. Les croches (L18, L19).** Les croches s'affichent reliées par une barre et le juge en rythme les accepte au tempo du morceau.
- [ ] **137. Sur le Casio.** Aux étapes à une main, seules les touches de cette main s'allument ; aux deux mains, chaque main sur son canal.

## 2.18.1 : le réglage du décalage
Vérifie que « Moi » affiche 2.18.1 (ou plus récent).
- [ ] **138. Mesurer.** Moi → Décalage du jeu → Régler → Commencer : 4 clics de décompte, puis une note sur le Casio à chaque clic, 8 fois. Les 8 points s'allument, puis « Tu joues en moyenne N ms en retard (ou en avance) ». Note le chiffre ici : ____ ms.
- [ ] **139. Garder.** « Garder ce réglage » : « Réglage actuel » l'affiche, et « Moi » aussi. Le réglage du Casio n'est pas celui du clavier à l'écran (un réglage par source).
- [ ] **140. Jouer.** Rejoue un morceau que tu connais bien, en rythme : la précision doit monter (avant : 90 à 96 %). Sinon, « Remettre à zéro » et dis-le-moi.

## 2.19 : le dojo de Kaze
Vérifie que « Moi » affiche 2.19 (ou plus récent).
- [ ] **141. La ligne remontée.** Partout (leçons, morceaux, Jouer), la ligne de frappe est un peu au-dessus du bas de la zone des notes : on joue quand la note touche la ligne, pas quand elle sort de l'écran.
- [ ] **142. Notation de Léonard.** Dans son profil, une note un peu en avance ou en retard compte encore « juste », et relâcher trop tôt ne fait plus perdre de points.
- [ ] **143. La ferme.** Catalogue → Traditionnel → « Dans la ferme de Mathurin » → Ajouter. Jouer → version Complète : les quatre couplets (vache, cochon, canard, mouton).
- [ ] **144. Le dojo, Entraînement.** Page d'un morceau → Dojo (ou la carte à l'accueil de Léonard) → Entraînement : « 3, 2, 1, Go ! », puis chaque bonne note lance un shuriken sur sa cible.
- [ ] **145. Le dojo, Combat.** En rythme : le décompte s'affiche sur les clics du métronome, score, série (×2 dès 10), vie de Kaze. À la fin : « Kaze est vaincu ! » à 60 % des cibles, record gardé.
- [ ] **146. Sur le Casio.** Les lumières suivent les cibles ; le son des éclats ne gêne pas. Note la réaction de Léonard : ____

## 2.20 : un clavier cadré sur le morceau
Vérifie que « Moi » affiche 2.20 (ou plus récent).
- [ ] **147. Des touches plus larges.** Au clair de la lune (Apprendre ou Jouer) : le clavier à l'écran ne montre plus que 10 touches blanches, de Sol à Sol ; les notes qui tombent sont plus larges.
- [ ] **148. Le même clavier à chaque étape.** Dans un morceau à deux mains, le clavier ne bouge pas entre « main droite seule », « main gauche seule » et les deux mains.
- [ ] **149. Les leçons.** La leçon 1 garde ses deux octaves ; les leçons à peu de notes ont de grandes touches. À la tablette, les touches sont grandes sans être gênantes.

## 2.20.1 : correctifs du check-up

- [ ] **150. Le pupitre lisible.** Lettre à Élise, au téléphone puis à la tablette : les noms des notes ne se chevauchent plus, les notes graves sous la portée ont leur nom lisible, la dernière ligne s'arrête avec le morceau (pas de mesures vides) et la première, avec la levée, est en retrait. « Taille » change toujours le nombre de mesures par ligne.
- [ ] **151. Le bouton Signaler.** Sur Cours, Morceaux, le catalogue et Moi, il est en haut à droite et ne cache plus le clavier ni les cartes. Chez Léonard, il ne cache pas ses pièces.
- [ ] **152. Les réglages au téléphone.** Jouer et le dojo : les versions (Complète, Normal, Très facile…) tiennent sur une ligne. Apprendre : « Travailler » et « Passer les parties » sont sous « Écouter d'abord » et « Jouer ».

## 2.21 : la collection de Léonard (livraison 1)
Vérifie que « Moi » affiche 2.21 (ou plus récent). Profil enfant seulement : l'onglet Collection et la boutique.
- [ ] **153. Acheter un personnage.** Collection → Boutique → Personnages : acheter un commun (25 pièces) demande une confirmation, puis la révélation (la carte se retourne, le personnage salue). Les pièces baissent du prix, sans passer sous 0.
- [ ] **154. Le compagnon.** Collection → un personnage possédé → « Mettre sur l'accueil » : il apparaît sur la scène de l'accueil, à la place de Kaze, à côté de Boule.
- [ ] **155. La couleur.** Boutique → Couleurs : acheter « Lave » (40 pièces) ; les boutons, l'onglet allumé et les liens changent de couleur, les mains restent ambre et cyan.
- [ ] **156. Les pièces du dojo.** En Combat, une partie rapporte des pièces (une par 1000 points, 10 au plus) ; la première victoire sur un morceau rapporte 5 pièces de plus, et pas une seconde fois. En Entraînement : 3 pièces au plus, jamais les 5 de la prime. Les personnages légendaires du dojo (Alpha, Lumen) et la prime de +5 ne viennent qu'en Combat.
- [ ] **157. Animations réduites.** Avec le réglage d'accessibilité du téléphone qui supprime les animations, les personnages ne respirent plus et la révélation s'affiche sans se retourner.
- [ ] **158. Fluidité sur la Tab A9+.** La scène d'accueil et la révélation restent fluides sur la tablette, sans saccade ni ralentissement à l'ouverture. Note la réaction de Léonard : ____
- [ ] **159. Premier lancement avec la vraie sauvegarde de Léonard.** Ouvre la 2.21 sur son téléphone, sans rien effacer : ses pièces et ses étoiles sont intactes, et la révélation montre les personnages qu'il a déjà gagnés (un seul à la fois).
- [ ] **160. Profil d'Axel inchangé.** Passe sur le profil d'Axel : pas d'onglet Collection, pas de boutique ni de pièces, la couleur de l'appli reste l'ultraviolet, et ses leçons et morceaux sont comme avant.

## 2.22 : l'avatar de Léonard
Vérifie que « Moi » affiche 2.22 (ou plus récent). Profil enfant seulement : l'atelier et l'avatar.
- [ ] **161. L'atelier au doigt.** Accueil → « Crée ton avatar » (ou « Mon avatar » dans Moi) : sur le téléphone puis sur la tablette, les onglets (Visage, Haut, Objet…) se touchent sans erreur, les pastilles de couleur et les pièces se choisissent d'un doigt, l'avatar change sous les yeux et le choix reste quand on revient à l'accueil. Note la réaction de Léonard : ____
- [ ] **162. L'avatar au dojo.** Dojo → Combat : l'avatar est dans l'en-tête, tourné vers Kaze, et il ne bouge pas du tout pendant le combat.
- [ ] **163. Rien ne bouge pendant un essai.** Pendant un essai (leçon, morceau, boucle), aucun avatar n'apparaît ni ne s'anime ; avec « Animations réduites », il ne respire plus ni à l'accueil ni dans l'atelier.

## 2.23 : le morceau t'attend
Vérifie que « Moi » affiche 2.23 (ou plus récent). Profil adulte, un morceau à l'étape « en rythme, 70 % ».
- [ ] **164. Le gel sur le Casio.** En rythme, ne rien jouer : après deux notes, le morceau s'arrête, « Je t'attends : joue … » s'affiche et la bonne touche s'allume sur le Casio. Jouer cette touche : le métronome refait le décompte et le morceau repart au début de la mesure.
- [ ] **165. Une fausse note ne relance pas.** Pendant le gel, une autre touche ne fait rien repartir ; sur un accord, il faut toutes les notes.
- [ ] **166. Le réglage.** Pause → « M'attendre si je me trompe » coupé : le morceau ne s'arrête plus (le profil de Léonard, lui, est toujours attendu).
- [ ] **167. Ta progression gardée.** Au premier lancement de la 2.23, les morceaux déjà commencés gardent leurs étoiles, et aucun ne revient à une étape déjà passée.
