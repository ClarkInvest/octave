# Câble MIDI prioritaire — design court

## Pourquoi
Axel branche le câble CME C2MIDI Pro (USB-C ↔ 5 broches) sur le Casio LK-110, mais l'appli reste au micro :
elle entend les voix et ne reconnaît jamais deux touches à la fois (la détection au micro ne suit qu'une note).

## Cause trouvée dans le code
- L'entrée est un choix manuel (`DB.input.source`). Si elle vaut `micro`, le MIDI n'est jamais démarré :
  `E.midi.init()` n'est appelé que si la source est déjà `midi`.
- `startInput()` en mode `midi` ne coupe pas un micro resté allumé : les deux entrées peuvent cohabiter.

## Ce qu'on construit
- Réglage « Choix automatique » (activé par défaut, `DB.input.auto !== false`).
- Au démarrage et au premier toucher, l'appli demande l'accès MIDI (une seule fois ; si refusé, on ne redemande plus).
- Un clavier MIDI apparaît (branchement) ou envoie une note alors que la source n'est pas `midi` :
  on mémorise l'entrée précédente (`DB.input.prevSource`), on passe en `midi`, on coupe le micro, on rétablit le son de l'appli,
  et on affiche « Câble MIDI détecté : le micro est coupé ».
- Le clavier disparaît (débranchement) : retour à l'entrée précédente, avec un message.
- `startInput()` en mode `midi` ou `ecran` coupe toujours le micro.
- Les notes du micro sont ignorées tant que la source est `midi` (défense en profondeur).
- Assistant et panneau du câble : la prise blanche du C2MIDI Pro va dans MIDI OUT du Casio, la noire dans MIDI IN.

## Hors champ
Nuances (vélocité), synchronisation entre appareils.

## Tests (faux Web MIDI dans Chrome sans écran)
Branchement → bascule + micro coupé ; accord de deux notes reconnu en jeu ; débranchement → retour au micro ;
note reçue sans branchement détecté → bascule ; choix automatique désactivé → aucune bascule ; démarrage avec câble déjà branché.
