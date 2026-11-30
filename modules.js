/* Modules d'apprentissage par palier : de petits cours thématiques, en dehors du parcours principal.
   Chaque module enchaîne une leçon, des exercices au clavier, des morceaux originaux et un quiz.
   Les morceaux des modules (mod: true) ne comptent pas dans le % des paliers. */
(function () {
  'use strict';
  const A = window.App, MU = window.Music, L = window.Learn;
  const T = (kid, adult) => (A.isKid() ? kid : adult);
  const N = (s) => MU.parseNote(s);
  const n = (m, label, x, d) => ({ m: typeof m === 'string' ? N(m) : m, d: d || 1, label: label || '', x });
  const seq = (str) => str.split(' ').map((t) => { const [nm, d, lb] = t.split(':'); return n(nm, lb ? lb.replace(/_/g, ' ') : '', undefined, d ? +d : 1); });

  /* ---------- les leçons des modules ---------- */
  L.LESSONS.push(
    { id: 'md-posture', title: 'S\'asseoir et poser les mains', min: 3, body: [
      { p: 'Le piano se joue avec tout le corps, pas seulement avec les doigts. Une bonne position évite la fatigue et rend le son plus beau.' },
      { p: 'On s\'assoit sur la <b>moitié avant</b> du tabouret, le dos droit sans être raide, les pieds à plat. Les coudes arrivent à peu près à la hauteur du clavier.' },
      { p: 'Les <b>doigts sont arrondis</b>, comme s\'ils tenaient une balle. On appuie avec le bout du doigt, pas avec le plat. Le pouce, lui, joue sur son côté.' },
      { hand: true, cap: 'Les doigts numérotés de 1 (pouce) à 5 (petit doigt)' },
      { p: 'Le <b>poignet</b> reste souple, à la hauteur de la main : ni cassé vers le bas, ni levé vers le haut.' },
      { p: 'Pour jouer, on laisse tomber un peu du <b>poids du bras</b> dans la touche, puis on relâche aussitôt. Si la main se crispe ou si l\'épaule monte, on s\'arrête et on secoue doucement les mains.' },
      { keys: [60, 62, 64, 65, 67], from: 55, to: 72, cap: 'La main droite posée sur Do, Ré, Mi, Fa, Sol' }],
      quiz: [
        { q: 'Où s\'assoit-on sur le tabouret ?', o: ['Sur la moitié avant', 'Tout au fond', 'Sur le bord, penché en arrière', 'Debout, sans tabouret'], why: 'Sur la moitié avant : les bras sont libres et le dos reste droit.' },
        { q: 'Comment sont les doigts ?', o: ['Arrondis, comme sur une balle', 'Tout plats', 'Tendus et raides', 'Repliés sous la main'], why: 'Arrondis : on joue avec le bout du doigt.' },
        { q: 'Le poignet doit être…', o: ['Souple, à la hauteur de la main', 'Cassé vers le bas', 'Levé très haut', 'Posé sur le bois du piano'], why: 'Souple et à la hauteur de la main, sans se casser.' },
        { q: 'La main se crispe : que faire ?', o: ['S\'arrêter et secouer doucement les mains', 'Appuyer plus fort', 'Jouer plus vite', 'Continuer sans rien changer'], why: 'Une main crispée joue moins bien : une pause et on repart détendu.' },
        { q: 'Avec quelle partie du doigt appuie-t-on ?', o: ['Le bout du doigt', 'Le plat du doigt', 'L\'ongle', 'La paume'], why: 'Le bout du doigt, avec un ongle court.' }] },
    { id: 'md-pulsation', title: 'Sentir la pulsation', min: 3, body: [
      { p: 'La <b>pulsation</b>, c\'est le battement régulier de la musique, comme un cœur qui bat ou des pas qui marchent. Elle ne s\'arrête jamais, même pendant les silences.' },
      { p: 'Pour la sentir, on <b>compte à voix haute</b> : « 1, 2, 3, 4 », toujours à la même vitesse. On peut aussi taper du pied ou dans les mains.' },
      { p: 'Chaque note dure un nombre de battements : la <b>noire</b> un temps (un pas), la <b>blanche</b> deux temps (on tient la note pendant deux pas), la <b>ronde</b> quatre temps.' },
      { staff: seq('B4:1:1 B4:1:2 B4:2:3-4 B4:4:1-2-3-4'), cap: 'Noire, noire, blanche, puis ronde : écoutez en comptant' },
      { p: 'Le secret : <b>compter avant de jouer</b>. On écoute le décompte, on compte avec lui, et on joue sans s\'arrêter, même après une fausse note.' },
      { p: 'Le <b>métronome</b> fait « tic » à chaque temps. On commence lentement, et on accélère seulement quand c\'est bien régulier.' }],
      quiz: [
        { q: 'La pulsation, c\'est…', o: ['Un battement régulier', 'La note la plus aiguë', 'Le titre du morceau', 'Une pause'], why: 'Un battement régulier, comme un cœur.' },
        { q: 'Combien de temps dure une blanche ?', o: ['2 temps', '1 temps', '4 temps', '½ temps'], why: 'Deux temps : on la tient pendant deux pas.' },
        { q: 'Une fausse note pendant le morceau : on…', o: ['Continue en gardant la pulsation', 'Recommence tout du début', 'S\'arrête pour réfléchir', 'Joue plus vite pour rattraper'], why: 'La pulsation ne s\'arrête pas : on continue.' },
        { q: 'Que fait-on avant de commencer à jouer ?', o: ['On compte avec le décompte', 'On joue tout de suite', 'On regarde ses pieds', 'On ferme les yeux'], why: 'On compte avec le décompte pour partir dans le bon tempo.' },
        { q: 'Combien de noires dans une ronde ?', o: ['4', '2', '3', '1'], why: 'Une ronde dure 4 temps, comme 4 noires.' }] },
    { id: 'md-noires', title: 'Les repères des touches noires', min: 3, body: [
      { p: 'Les touches noires sont rangées par <b>groupes de deux</b> et de <b>trois</b>, tout le long du clavier. Ce sont des repères pour trouver les blanches sans compter.' },
      { keys: [61, 63, 66, 68, 70], from: 60, to: 72, cap: 'Un groupe de deux noires, puis un groupe de trois' },
      { p: 'Le <b>Do</b> est juste à gauche du groupe de deux. Le <b>Ré</b> est entre les deux noires. Le <b>Mi</b> est juste à droite.' },
      { keys: [60, 62, 64], from: 60, to: 72, cap: 'Do, Ré, Mi autour du groupe de deux' },
      { p: 'Le <b>Fa</b> est juste à gauche du groupe de trois, et le <b>Si</b> juste à sa droite. Sol et La sont entre les noires du groupe de trois.' },
      { keys: [65, 67, 69, 71], from: 60, to: 72, cap: 'Fa, Sol, La, Si autour du groupe de trois' },
      { p: 'Ces groupes se répètent à chaque <b>octave</b> : il y a un Do à gauche de chaque groupe de deux, partout sur le clavier.' }],
      quiz: [
        { q: 'Le Do est juste à gauche…', o: ['du groupe de deux noires', 'du groupe de trois noires', 'de chaque noire', 'du Mi'], why: 'Toujours à gauche du groupe de deux.' },
        { q: 'Quelle note est entre les deux noires du groupe de deux ?', o: ['Ré', 'Do', 'Mi', 'Sol'], why: 'Le Ré est coincé entre les deux noires.' },
        { q: 'Le Fa est juste à gauche…', o: ['du groupe de trois noires', 'du groupe de deux noires', 'du Do', 'du Ré'], why: 'Le Fa ouvre le groupe de trois.' },
        { q: 'Combien y a-t-il de Do sur le clavier ?', o: ['Un à chaque groupe de deux noires', 'Un seul, au milieu', 'Deux', 'Aucun'], why: 'Un Do à chaque octave, à gauche de chaque groupe de deux.' },
        { q: 'Quelle note est juste à droite du groupe de trois ?', o: ['Si', 'La', 'Do', 'Fa'], why: 'Le Si ferme le groupe de trois.' }] },
    { id: 'md-accomp', title: 'Trois façons d\'accompagner', min: 4, body: [
      { p: 'La main gauche peut accompagner la mélodie de plusieurs façons, avec les mêmes <b>accords</b> : Do, Fa et Sol.' },
      { p: 'L\'<b>accord plaqué</b> : les trois notes ensemble, d\'un seul geste. C\'est solide, idéal pour finir une phrase.' },
      { staffFa: [n(48, 'Do', 110, 4), n(52, '', 110, 4), n(55, '', 110, 4)], cap: 'Accord de Do plaqué' },
      { p: 'L\'<b>accord brisé</b> : les notes l\'une après l\'autre, du grave à l\'aigu, puis on redescend. Ça coule comme une berceuse.' },
      { staffFa: seq('C3::Do E3::Mi G3::Sol E3::Mi'), cap: 'Accord de Do brisé : Do, Mi, Sol, Mi' },
      { p: 'La <b>basse d\'Alberti</b> : grave, aigu, milieu, aigu (Do, Sol, Mi, Sol). Mozart et Haydn l\'adoraient : elle donne du mouvement sans couvrir la mélodie.' },
      { staffFa: seq('C3::Do G3::Sol E3::Mi G3::Sol'), cap: 'Basse d\'Alberti sur l\'accord de Do' },
      { p: 'On choisit l\'accord qui va avec la mélodie : si elle joue Do, Mi ou Sol, l\'accord de Do ; Fa ou La, plutôt l\'accord de Fa ; Ré ou Si, l\'accord de Sol.' }],
      quiz: [
        { q: 'Un accord plaqué, c\'est…', o: ['Toutes les notes ensemble', 'Les notes une par une', 'Une seule note', 'Un silence'], why: 'Plaqué : d\'un seul geste, toutes ensemble.' },
        { q: 'Dans quel ordre se joue la basse d\'Alberti ?', o: ['Grave, aigu, milieu, aigu', 'Grave, milieu, aigu, milieu', 'Aigu, grave, aigu, grave', 'Toutes ensemble'], why: 'Do, Sol, Mi, Sol : grave, aigu, milieu, aigu.' },
        { q: 'La mélodie joue un Ré : quel accord choisir ?', o: ['Sol', 'Do', 'Fa', 'Aucun'], why: 'L\'accord de Sol contient Sol, Si et Ré.' },
        { q: 'L\'accord brisé de Do, c\'est…', o: ['Do, Mi, Sol l\'un après l\'autre', 'Do, Ré, Mi ensemble', 'Do et Sol ensemble', 'Do tout seul, tenu'], why: 'Brisé : les notes de l\'accord une par une.' },
        { q: 'Quelle est cette note ?', staffFa: ['G3'], o: ['Sol', 'Si', 'Mi', 'Do'], why: 'Dans l\'interligne du haut de la clé de fa : Sol.' }] },
    { id: 'md-trois', title: 'La mesure à trois temps', min: 3, body: [
      { p: 'Le <b>chiffrage 3/4</b> au début du morceau annonce <b>trois temps</b> par mesure. On compte « 1, 2, 3, 1, 2, 3 ».' },
      { p: 'Le <b>1</b> est le temps fort : on l\'appuie un tout petit peu plus. Les temps 2 et 3 sont plus légers. C\'est ce balancement qui fait danser la <b>valse</b>.' },
      { p: 'La <b>blanche pointée</b> remplit une mesure à trois temps : elle dure 3 temps (2, plus 1 pour le point).' },
      { staff: seq('B4:3:1-2-3 B4:1:1 B4:1:2 B4:1:3 B4:2:1-2 B4:1:3'), cap: 'Blanche pointée ; trois noires ; blanche et noire' },
      { p: 'À la main gauche, la valse fait « <b>poum-tchik-tchik</b> » : la basse seule sur le 1, puis l\'accord sans la basse sur le 2 et le 3.' },
      { staffFa: [n(48, '1', 90), n(52, '2', 170), n(55, '', 170), n(52, '3', 250), n(55, '', 250)], cap: 'Poum (Do), tchik, tchik (Mi et Sol ensemble)' }],
      quiz: [
        { q: 'Combien de temps dans une mesure en 3/4 ?', o: ['3', '4', '2', '6'], why: 'Le chiffre du haut : 3 temps.' },
        { q: 'Combien de temps dure une blanche pointée ?', o: ['3 temps', '2 temps', '4 temps', '1 temps et demi'], why: '2 temps, plus la moitié (1) pour le point.' },
        { q: 'Quel est le temps fort en 3/4 ?', o: ['Le 1', 'Le 2', 'Le 3', 'Aucun'], why: 'Le 1, un peu plus appuyé.' },
        { q: 'Dans la valse, que joue la main gauche sur le 1 ?', o: ['La basse seule', 'L\'accord sans la basse', 'Rien', 'La mélodie'], why: 'Poum : la basse seule, puis tchik-tchik.' }] },
    { id: 'md-grand', title: 'Lire sur deux portées', min: 4, body: [
      { p: 'Quand les deux mains jouent, la partition a <b>deux portées</b> reliées par une accolade : en haut la clé de sol (main droite), en bas la clé de fa (main gauche).' },
      { grand: [{ m: 64, d: 2, h: 'd', x: 100, label: 'Mi' }, { m: 48, d: 2, h: 'g', x: 100, label: 'Do' }, { m: 62, d: 2, h: 'd', x: 190, label: 'Ré' }, { m: 43, d: 2, h: 'g', x: 190, label: 'Sol' }, { m: 60, d: 4, h: 'd', x: 280, label: 'Do' }, { m: 48, d: 4, h: 'g', x: 280, label: 'Do' }], cap: 'Les notes alignées se jouent ensemble' },
      { p: 'Le <b>Do du milieu</b> est à la frontière : sur une petite ligne sous la portée du haut, ou sur une petite ligne au-dessus de celle du bas. C\'est la même touche.' },
      { p: 'On lit <b>de haut en bas</b> avant de lire de gauche à droite : tout ce qui est aligné verticalement se joue en même temps.' },
      { p: 'Pour un nouveau morceau : d\'abord la main gauche seule, puis la droite seule, puis les deux, lentement. Octave le propose dans les réglages de chaque morceau.' }],
      quiz: [
        { q: 'Que relie l\'accolade ?', o: ['Les deux portées jouées ensemble', 'Deux mesures', 'Deux notes liées', 'Deux morceaux'], why: 'Elle réunit la portée de chaque main.' },
        { q: 'Quelle main lit la portée du bas ?', o: ['La main gauche', 'La main droite', 'Les deux', 'Aucune'], why: 'La clé de fa, en bas : la main gauche.' },
        { q: 'Deux notes alignées verticalement…', o: ['Se jouent en même temps', 'Se jouent l\'une après l\'autre', 'Ne se jouent pas', 'Se jouent deux fois'], why: 'Alignées : ensemble.' },
        { q: 'Par quoi commencer un nouveau morceau à deux mains ?', o: ['Chaque main seule, lentement', 'Les deux mains, à fond', 'La fin du morceau', 'Écouter sans jamais jouer'], why: 'Chaque main seule d\'abord, puis ensemble.' },
        { q: 'Quelle est cette note ?', staffFa: ['A2'], o: ['La', 'Fa', 'Do', 'Sol'], why: 'Dans le 1er interligne de la clé de fa : La.' }] },
    { id: 'md-intervalles', title: 'Les intervalles', min: 4, body: [
      { p: 'Un <b>intervalle</b>, c\'est la distance entre deux notes. On le compte en noms de notes, en incluant les deux : de Do à Mi, on compte Do, Ré, Mi. C\'est une <b>tierce</b> (3).' },
      { staff: seq('C4 D4::seconde C4 E4::tierce C4 G4::quinte C4 C5::octave'), cap: 'Seconde, tierce, quinte et octave en partant de Do' },
      { p: 'Sur la portée, une <b>seconde</b> passe d\'une ligne à l\'interligne voisin. Une <b>tierce</b> saute d\'une ligne à la ligne suivante, ou d\'un interligne au suivant.' },
      { p: 'À l\'oreille : la tierce sonne doux et chantant, la <b>quinte</b> (Do-Sol) sonne creux et solide, l\'<b>octave</b> donne la même note, plus aiguë.' },
      { p: 'Reconnaître les intervalles aide à lire plus vite : au lieu de nommer chaque note, on voit « ça monte d\'une tierce » et la main suit.' }],
      quiz: [
        { q: 'De Do à Mi, quel intervalle ?', o: ['Une tierce', 'Une seconde', 'Une quinte', 'Une octave'], why: 'Do, Ré, Mi : trois notes, une tierce.' },
        { q: 'De Do à Sol ?', o: ['Une quinte', 'Une quarte', 'Une tierce', 'Une sixte'], why: 'Do, Ré, Mi, Fa, Sol : cinq notes, une quinte.' },
        { q: 'Sur la portée, une tierce va…', o: ['D\'une ligne à la ligne suivante', 'D\'une ligne à l\'interligne voisin', 'Toujours sur la même ligne', 'Hors de la portée'], why: 'Ligne à ligne (ou interligne à interligne).' },
        { q: 'Une octave, c\'est…', o: ['La même note, plus haut ou plus bas', 'Huit notes jouées ensemble', 'Une note très longue', 'Un silence de 8 temps'], why: 'De Do au Do suivant : même nom, plus aigu.' },
        { q: 'Quel intervalle sonne creux et solide ?', o: ['La quinte', 'La seconde', 'La tierce', 'L\'octave'], why: 'La quinte, comme Do-Sol.' }] }
  );

  /* ---------- les morceaux des modules (créations originales) ---------- */
  const songs = [
    { id: 'md-plume', title: 'La plume', level: 1, tempo: 66, kind: 'exercice', desc: 'Lentement, en laissant tomber le poids du bras dans chaque note, sans crisper la main.',
      rh: 'C4:2 D4:2 E4:2 F4:2 G4:4 F4:2 E4:2 D4:2 E4:2 C4:4 E4:2 G4:2 F4:2 D4:2 C4:4' },
    { id: 'md-tambour', title: 'Le tambour', level: 1, tempo: 80, kind: 'exercice', desc: 'Un seul doigt, une seule note : tout est dans le rythme. Comptez à voix haute !',
      rh: 'G4 G4 G4:2 G4 G4 G4:2 G4:2 G4:2 G4:4 G4 G4 G4 G4 G4:2 G4:2 G4:4 r:2 G4:2 C4:4' },
    { id: 'md-elephants', title: 'La marche des éléphants', level: 1, tempo: 72, kind: 'chanson', desc: 'Des pas lourds et réguliers : blanches et noires, sans jamais ralentir.',
      rh: 'C4:2 E4:2 G4:2 E4:2 C4 D4 E4 F4 G4:4 G4 F4 E4 D4 C4:2 G4:2 C4:4' },
    { id: 'md-noirs', title: 'Sur les touches noires', level: 1, tempo: 84, kind: 'chanson', desc: 'Une mélodie jouée uniquement sur les noires : groupe de trois, puis groupe de deux.',
      rh: 'F#4 G#4 A#4:2 C#5 A#4 G#4:2 F#4 G#4 A#4 C#5 D#5:4 C#5 A#4 G#4:2 F#4:4' },
    { id: 'md-brise', title: 'Berceuse en accords brisés', level: 2, tempo: 69, kind: 'chanson', desc: 'La main gauche brise les accords Do, Fa et Sol pendant que la droite chante.',
      rh: 'G4:4 A4:4 G4:2 E4:2 D4:4 E4:4 F4:4 E4:2 D4:2 C4:4',
      lh: 'C3 E3 G3 E3 F2 A2 C3 A2 C3 E3 G3 E3 G2 B2 D3 B2 C3 E3 G3 E3 F2 A2 C3 A2 G2 B2 D3 B2 C3:4' },
    { id: 'md-alberti', title: 'Petite sérénade d\'Alberti', level: 2, tempo: 76, kind: 'chanson', desc: 'Une mélodie simple sur une basse d\'Alberti : grave, aigu, milieu, aigu.',
      rh: 'E4:2 G4:2 F4:2 D4:2 E4:2 C4:2 D4:4 E4:2 G4:2 F4:2 D4:2 C4:2 D4:2 C4:4',
      lh: 'C3 G3 E3 G3 G2 D3 B2 D3 C3 G3 E3 G3 G2 D3 B2 D3 C3 G3 E3 G3 G2 D3 B2 D3 G2 D3 B2 D3 C3:4' },
    { id: 'md-valse1', title: 'Valse de la boîte à musique', level: 2, tempo: 104, kind: 'chanson', bar: 3, desc: 'En 3/4 : un, deux, trois. Le 1 un peu plus appuyé, comme une danseuse qui tourne.',
      rh: 'C5:3 B4 A4 G4 A4:2 G4 E4:3 F4 G4 A4 G4:3 C5:3 B4 A4 G4 E4:2 D4 C4:3' },
    { id: 'md-valse2', title: 'Poum-tchik-tchik', level: 2, tempo: 96, kind: 'chanson', bar: 3, desc: 'La vraie valse à deux mains : la basse sur le 1, l\'accord sur le 2 et le 3.',
      rh: 'E4:3 F4:3 G4:3 C5:3 A4:3 G4:3 F4:2 D4 C4:3',
      lh: 'C3 E3+G3 E3+G3 F2 A2+C3 A2+C3 C3 E3+G3 E3+G3 C3 E3+G3 E3+G3 F2 A2+C3 A2+C3 C3 E3+G3 E3+G3 G2 B2+D3 B2+D3 C3:3' },
    { id: 'md-echo', title: 'L\'écho des deux portées', level: 2, tempo: 84, kind: 'exercice', desc: 'La main droite lance une phrase, la gauche la répète en bas : on lit une portée, puis l\'autre.',
      rh: 'C4 E4 G4:2 r:4 D4 F4 A4:2 r:4 G4 E4 C4:2 r:4 C4:4',
      lh: 'r:4 C3 E3 G3:2 r:4 D3 F3 A3:2 r:4 G3 E3 C3:2 C3:4' },
    { id: 'md-sauts', title: 'Les sauts de grenouille', level: 2, tempo: 80, kind: 'exercice', desc: 'Des tierces, des quintes et une octave : regardez l\'écart entre les notes plutôt que leur nom.',
      rh: 'C4 E4 C4 G4 C4 E4 G4:2 D4 F4 D4 A4 D4 F4 A4:2 E4 G4 E4 C5 G4 E4 C4:2 C4 G4 C5:2 C4:4' }
  ];
  songs.forEach((s) => { s.by = 'Création Octave'; s.mod = true; MU.build(s); MU.SONGS.push(s); });

  /* ---------- les modules ---------- */
  const MODULES = [
    { id: 'posture', tier: 1, glyph: '✋', title: ['Bien placé, bien détendu', 'Bien placé, bien détendu'], sum: ['Comment t\'asseoir et poser tes mains pour jouer sans fatigue.', 'La posture, la main arrondie et le poids du bras.'], steps: [
      { type: 'lire', ref: 'md-posture' },
      { type: 'clavier', ex: { kind: 'suite', notes: [60, 62, 64, 65, 67] }, title: 'Cinq doigts sans se crisper' },
      { type: 'morceau', ref: 'md-plume' },
      { type: 'quiz', ref: 'md-posture' }] },
    { id: 'rythme', tier: 1, glyph: '♩', title: ['Le rythme dans le corps', 'Le rythme dans le corps'], sum: ['Compter, taper, marcher : sentir le battement de la musique.', 'Pulsation, comptage à voix haute et durées.'], steps: [
      { type: 'lire', ref: 'md-pulsation' },
      { type: 'morceau', ref: 'md-tambour' },
      { type: 'morceau', ref: 'md-elephants' },
      { type: 'quiz', ref: 'md-pulsation' }] },
    { id: 'noires', tier: 1, glyph: '♯', title: ['Les repères des touches noires', 'Les repères des touches noires'], sum: ['Trouver n\'importe quelle note grâce aux groupes de noires.', 'Se repérer sur tout le clavier avec les groupes de deux et trois noires.'], steps: [
      { type: 'lire', ref: 'md-noires' },
      { type: 'clavier', ex: { kind: 'trouve', pcs: [0, 5] }, title: 'Trouve tous les Do et les Fa' },
      { type: 'clavier', ex: { kind: 'trouve', pcs: [2, 11] }, title: 'Trouve tous les Ré et les Si' },
      { type: 'morceau', ref: 'md-noirs' },
      { type: 'quiz', ref: 'md-noires' }] },
    { id: 'accompagner', tier: 2, glyph: '♬', title: ['Accompagner avec la main gauche', 'Accompagner avec la main gauche'], sum: ['Accords plaqués, brisés et basse d\'Alberti.', 'Accords plaqués, accords brisés, basse d\'Alberti et choix de l\'accord.'], steps: [
      { type: 'lire', ref: 'md-accomp' },
      { type: 'clavier', ex: { kind: 'accord', chords: ['do', 'fa', 'sol'] }, title: 'Les accords Do, Fa et Sol' },
      { type: 'morceau', ref: 'md-brise' },
      { type: 'morceau', ref: 'md-alberti' },
      { type: 'quiz', ref: 'md-accomp' }] },
    { id: 'valse', tier: 2, glyph: '3', title: ['La valse en 3 temps', 'La valse en 3 temps'], sum: ['Compter jusqu\'à trois et faire tourner la valse.', 'La mesure à trois temps, la blanche pointée et la main gauche de valse.'], steps: [
      { type: 'lire', ref: 'md-trois' },
      { type: 'morceau', ref: 'md-valse1' },
      { type: 'morceau', ref: 'md-valse2' },
      { type: 'quiz', ref: 'md-trois' }] },
    { id: 'deux-portees', tier: 2, glyph: '𝄞', title: ['Lire sur deux portées', 'Lire sur deux portées'], sum: ['Lire la main droite et la main gauche en même temps.', 'Accolade, Do du milieu partagé et lecture verticale.'], steps: [
      { type: 'lire', ref: 'md-grand' },
      { type: 'clavier', ex: { kind: 'lis', notes: [48, 50, 52, 53, 55, 60, 62, 64, 65, 67] }, title: 'Lis les notes des deux portées' },
      { type: 'morceau', ref: 'md-echo' },
      { type: 'quiz', ref: 'md-grand' }] },
    { id: 'intervalles', tier: 2, glyph: '↕', title: ['Les intervalles', 'Les intervalles'], sum: ['Tierce, quinte, octave : voir et entendre l\'écart entre deux notes.', 'Secondes, tierces, quintes et octaves, à lire et à entendre.'], steps: [
      { type: 'lire', ref: 'md-intervalles' },
      { type: 'morceau', ref: 'md-sauts' },
      { type: 'clavier', ex: { kind: 'joue', notes: [60, 64, 67, 72] }, title: 'Do, Mi, Sol, Do : les sauts' },
      { type: 'quiz', ref: 'md-intervalles' }] }
  ];
  MODULES.forEach((md) => md.steps.forEach((s, k) => { s.id = 'mod-' + md.id + '-' + k; s.k = k; s.mod = md; }));
  const STEPS = MODULES.flatMap((md) => md.steps);

  /* ---------- état ---------- */
  const st = (p) => (p.mods = p.mods || {});
  const openMod = (p, md) => !window.Tiers || window.Tiers.open(p, md.tier);
  const isDone = (p, s) => !!st(p)[s.id];
  const unlocked = (p, s) => openMod(p, s.mod) && s.mod.steps.slice(0, s.k).every((x) => isDone(p, x));
  const current = (p, md) => md.steps.find((s) => !isDone(p, s)) || null;
  const done = (p, id) => { const md = MODULES.find((x) => x.id === id); return !!md && md.steps.every((s) => isDone(p, s)); };
  const href = (s) => ({ lire: '#cours-', quiz: '#quiz-', morceau: '#jeu-', clavier: '#exo-' })[s.type] + (s.type === 'clavier' ? s.id : s.ref);
  const stepFor = (p, type, ref) => STEPS.find((s) => s.type === type && s.ref === ref && unlocked(p, s) && !isDone(p, s)) || null;
  const exStep = (id) => STEPS.find((s) => s.type === 'clavier' && s.id === id) || null;
  function title(s) {
    if (s.title) return s.title;
    const les = L.LESSONS.find((l) => l.id === s.ref);
    if (s.type === 'lire') return les ? les.title : s.ref;
    if (s.type === 'quiz') return 'Quiz · ' + (les ? les.title : s.ref);
    const so = MU.song(s.ref); return so ? so.title : s.ref;
  }
  const PASS = { lire: () => true, quiz: (r) => r.score >= r.total * 0.75, morceau: (r) => r.stars >= 2, clavier: (r) => r.acc >= 0.7 };
  const RULE = { quiz: 'Au moins 75 % de bonnes réponses.', morceau: 'Au moins 2 étoiles, en Tranquille ou en Défi.', clavier: 'Au moins 70 % de réussite.' };

  function report(p, s, r) {
    if (!s || isDone(p, s) || !unlocked(p, s) || !PASS[s.type](r || {})) return null;
    st(p)[s.id] = { at: Date.now() }; A.addCoins(p, 10); A.save();
    const md = s.mod, fin = md.steps.every((x) => isDone(p, x)), next = current(p, md);
    if (fin) {
      A.toast(T('Module terminé : ' + md.title[0] + ' !', 'Module terminé : ' + md.title[1]));
      if (window.Trophies) { window.Trophies.celebrate('stars', 2200); setTimeout(() => window.Trophies.check(), 900); }
    } else A.toast(T('Étape du module réussie ! +10 pièces', 'Étape du module validée · +10 pièces'));
    return { step: s, next, fin };
  }
  window.addEventListener('octave:done', (e) => {
    const d = e.detail || {}, p = A.prof(); if (!p) return;
    if (d.kind === 'quiz') report(p, stepFor(p, 'quiz', d.id), d);
    if (d.kind === 'song' && !d.work) report(p, stepFor(p, 'morceau', d.song), d);
    if (d.kind === 'exo' && d.step) { const s = exStep(d.step); if (s && !isDone(p, s)) report(p, s, d); }
  });

  /* ---------- trophée par module ---------- */
  if (window.Trophies) MODULES.forEach((md) => window.Trophies.TROPHIES.push({ id: 'mod-' + md.id, name: md.title[1], kid: md.title[0], desc: 'Terminer le module « ' + md.title[1] + ' »', shape: 'star', tier: md.tier === 1 ? 'bronze' : 'argent', glyph: md.glyph, coins: 30, test: (p) => done(p, md.id) }));

  /* ---------- l'interface ---------- */
  const ICO = { lire: 'lire', quiz: 'quiz', clavier: 'clavier', morceau: 'morceau' };
  function cards(p, tier) {
    const list = MODULES.filter((md) => md.tier === tier); if (!list.length) return '';
    return '<div class="md-head"><div class="h2">' + T('Modules', 'Modules') + '</div><div class="help">' + T('Des petits cours en plus, pour aller plus loin.', 'Des cours thématiques en dehors du parcours, à suivre dans l\'ordre de votre choix.') + '</div></div>' +
      '<div class="md-cards">' + list.map((md) => {
        const o = openMod(p, md), k = md.steps.filter((s) => isDone(p, s)).length, all = k === md.steps.length;
        return '<a class="card md-card' + (o ? '' : ' locked') + (all ? ' complete' : '') + '" href="' + (o ? '#module-' + md.id : '#palier-' + md.tier) + '"' + (o ? '' : ' data-tlock="' + md.tier + '"') + '>' +
          '<span class="md-glyph" aria-hidden="true">' + md.glyph + '</span><span class="md-txt"><span class="label">' + A.esc(A.isKid() ? md.title[0] : md.title[1]) + '</span><span class="help">' + A.esc(A.isKid() ? md.sum[0] : md.sum[1]) + '</span>' +
          '<span class="progress"><i style="width:' + Math.round(k / md.steps.length * 100) + '%"></i></span></span>' +
          '<span class="chip' + (all ? ' ok' : '') + '">' + (o ? (all ? '✓' : k + ' / ' + md.steps.length) : (window.Tiers ? window.Tiers.LOCK : '')) + '</span></a>';
      }).join('') + '</div>';
  }
  function Screen(id) {
    const md = MODULES.find((x) => x.id === id), p = A.prof(), kid = A.isKid();
    if (!md) { A.go('parcours'); return; }
    if (!openMod(p, md)) { A.toast(window.Tiers ? window.Tiers.lockMsg(md.tier) : 'Module fermé'); location.replace('#palier-' + md.tier); return; }
    const cur = current(p, md), k = md.steps.filter((s) => isDone(p, s)).length, all = !cur;
    const PI = window.Path && window.Path.TICON;
    A.shell('parcours', A.header() +
      '<div class="row"><a href="#palier-' + md.tier + '" class="icon-btn" aria-label="Retour au palier">' + A.ICON.back + '</a><div style="min-width:0"><div class="eyebrow">' + T('Module · niveau ', 'Module · palier ') + window.Tiers.TIERS[md.tier - 1].name + '</div><div class="h2">' + A.esc(kid ? md.title[0] : md.title[1]) + '</div></div></div>' +
      '<div class="card md-hero"><span class="md-glyph big" aria-hidden="true">' + md.glyph + '</span><div style="min-width:0"><div class="help">' + A.esc(kid ? md.sum[0] : md.sum[1]) + '</div>' +
        '<span class="progress"><i style="width:' + Math.round(k / md.steps.length * 100) + '%"></i></span><div class="help">' + k + ' / ' + md.steps.length + T(' étapes', ' étapes') + '</div>' +
        (all ? '<div class="md-done">' + T('Module terminé, bravo ! Tu peux tout refaire quand tu veux.', 'Module terminé. Toutes les étapes restent accessibles.') + '</div>' : '<a class="btn" href="' + href(cur) + '">' + A.ICON.play + (k ? T(' Continuer', ' Continuer') : T(' Commencer', ' Commencer')) + '</a>') + '</div></div>' +
      '<ol class="md-steps">' + md.steps.map((s) => {
        const d = isDone(p, s), u = unlocked(p, s), now = s === cur;
        return '<li class="md-step' + (d ? ' done' : '') + (now ? ' now' : '') + (u ? '' : ' locked') + '">' +
          (u ? '<a href="' + href(s) + '">' : '<span>') + '<span class="md-ico" aria-hidden="true">' + (PI && PI[ICO[s.type]] ? PI[ICO[s.type]] : '') + '</span><span class="md-st"><span class="label">' + A.esc(title(s)) + '</span><span class="help">' + (d ? T('Réussi', 'Validé') : u ? (RULE[s.type] || T('À lire', 'À lire')) : T('Après l\'étape d\'avant', 'Après l\'étape précédente')) + '</span></span>' +
          '<span class="md-state" aria-label="' + (d ? 'validée' : u ? 'à faire' : 'fermée') + '">' + (d ? '✓' : u ? '›' : '') + '</span>' + (u ? '</a>' : '</span>') + '</li>';
      }).join('') + '</ol>');
  }
  A.screens.module = Screen;
  document.addEventListener('click', (e) => { const a = e.target.closest('.md-card[data-tlock]'); if (a) { e.preventDefault(); A.toast(window.Tiers.lockMsg(+a.dataset.tlock)); } });

  window.Modules = { MODULES, STEPS, isDone, unlocked, current, done, href, stepFor, exStep, report, title, cards, RULE };
})();
