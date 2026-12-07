# Signalements d'Octave

Ce dossier reçoit les signalements envoyés depuis l'appli (« Signaler un problème », depuis la version 2.14).

- **Pour Axel.** Sur le téléphone, « Envoyer » partage deux fichiers du même nom :
  - `signalement-AAAA-MM-JJ-HHhMM-SS.json` : la description et l'état de l'appli ;
  - le `.jpg` : la capture.
  
  Envoie-les sur le PC (Drive, Gmail…) et dépose-les ici.
- **Pour Claude.** Au début de chaque développement :
  - lire chaque signalement (le JSON, puis son image) ;
  - corriger, ou noter ce qui reste à faire ;
  - déplacer les fichiers traités dans `debug/lus/`.
- **Confidentialité.** Rien d'autre que ce fichier n'est publié : `.gitignore` exclut le reste, car les captures montrent des prénoms.

**Contenu du JSON :**
- `text` : la description ;
- `route` : l'écran ;
- `version` ;
- `kind` : adulte ou enfant ;
- `device` : l'appareil ;
- `midi` : l'état du câble ;
- `actions` : les 30 dernières actions ;
- `errors` : les 10 dernières erreurs ;
- `progress` : les étapes et les étoiles ;
- `image` : le nom du `.jpg`.
