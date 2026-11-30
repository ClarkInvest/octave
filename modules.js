/* Modules d'apprentissage par palier : de petits cours thématiques, en dehors du parcours principal.
   Chaque module enchaîne une leçon, des exercices au clavier, des morceaux originaux et un quiz.
   Les morceaux des modules (mod: true) ne comptent pas dans le % des paliers. */
(function () {
  'use strict';
  const A = window.App, MU = window.Music, L = window.Learn;
  const T = (kid, adult) => (A.isKid() ? kid : adult);
  const N = (s) => MU.parseNote(s);
  const n = (m, label, x, d) => ({ m: typeof m === 'string' ? N(m) : m, d: d || 1, label: label || '', x });
  const seq = (str) => str.split(' ').map((t) => { const [nm, d, lb] = t.split(':'); const o = n(nm, lb ? lb.replace(/_/g, ' ') : '', undefined, d ? +d : 1); if (/^[A-G]b/.test(nm)) o.fl = true; return o; });
  const chord = (names, x, label, d) => names.split('+').map((nm, i) => Object.assign(n(nm, i === 0 ? label : '', x, d || 2), /^[A-G]b/.test(nm) ? { fl: true } : {}));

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
        { q: 'Quel intervalle sonne creux et solide ?', o: ['La quinte', 'La seconde', 'La tierce', 'L\'octave'], why: 'La quinte, comme Do-Sol.' }] },
    /* ----- palier Avancé ----- */
    { id: 'md-armure', title: 'Gammes majeures et armure', min: 4, body: [
      { p: 'Une <b>gamme majeure</b> suit toujours le même chemin : ton, ton, demi-ton, ton, ton, ton, demi-ton. En partant de Do, tout tombe sur les touches blanches.' },
      { p: 'En partant d\'une autre note, il faut des touches noires pour garder ce chemin. La gamme de <b>Sol</b> a un Fa♯ ; celle de <b>Ré</b> a Fa♯ et Do♯ ; celle de <b>Fa</b> a un Si♭.' },
      { staff: seq('D4::Ré E4::Mi F#4::Fa♯ G4::Sol A4::La B4::Si C#5::Do♯ D5::Ré'), cap: 'La gamme de Ré majeur, avec Fa♯ et Do♯' },
      { p: 'Plutôt que d\'écrire le dièse devant chaque note, on le place une seule fois au début de la portée : c\'est l\'<b>armure</b>. Elle vaut pour tout le morceau et toutes les octaves.' },
      { keys: [62, 64, 66, 67, 69, 71, 73, 74], from: 60, to: 76, cap: 'La gamme de Ré sur le clavier' },
      { p: 'Doigté de Ré à la main droite : 1-2-3, le pouce passe, 1-2-3-4-5. La gamme de Fa est différente : 1-2-3-4 sur Fa-Sol-La-Si♭, puis le pouce passe sur Do.' }],
      quiz: [
        { q: 'Combien de dièses dans la gamme de Ré majeur ?', o: ['2 (Fa♯ et Do♯)', '1 (Fa♯)', 'Aucun', '3'], why: 'Fa♯ et Do♯.' },
        { q: 'Quelle altération a la gamme de Fa majeur ?', o: ['Si♭', 'Fa♯', 'Do♯', 'Mi♭'], why: 'Un seul bémol : Si♭.' },
        { q: 'L\'armure, c\'est…', o: ['Les altérations écrites au début de la portée', 'Un signe de fin', 'Le nom de la clé', 'Une sorte de silence'], why: 'Elle s\'applique à tout le morceau.' },
        { q: 'Le chemin d\'une gamme majeure commence par…', o: ['Ton, ton, demi-ton', 'Demi-ton, ton, ton', 'Ton, demi-ton, ton', 'Trois tons'], why: 'Ton, ton, demi-ton, ton, ton, ton, demi-ton.' },
        { q: 'Avec un Fa♯ à l\'armure, un Fa une octave plus haut se joue…', o: ['Fa♯ aussi', 'Fa naturel', 'Au choix', 'Plus fort'], why: 'L\'armure vaut pour toutes les octaves.' }] },
    { id: 'md-mineur', title: 'Le mode mineur', min: 3, body: [
      { p: 'Le <b>majeur</b> sonne souvent joyeux et lumineux, le <b>mineur</b> plus triste, mystérieux ou tendre.' },
      { p: 'La différence tient surtout à la <b>tierce</b> : Do-Mi (majeur) fait 4 demi-tons, Do-Mi♭ (mineur) n\'en fait que 3. Une seule touche change, et toute la couleur avec.' },
      { staff: chord('C4+E4+G4', 120, 'Do majeur').concat(chord('C4+Eb4+G4', 280, 'Do mineur')), cap: 'Accord de Do majeur, puis de Do mineur' },
      { p: 'La gamme de <b>La mineur</b> utilise les mêmes touches blanches que Do majeur, mais elle part de La : c\'est la <b>relative</b> de Do majeur.' },
      { p: 'Souvent, on monte le Sol en <b>Sol♯</b> pour mieux retomber sur La : c\'est la gamme mineure harmonique, à la couleur un peu orientale.' },
      { staff: seq('A4::La B4::Si C5::Do D5::Ré E5::Mi F5::Fa G#5::Sol♯ A5::La'), cap: 'La mineur harmonique' }],
      quiz: [
        { q: 'Quelle note change entre Do majeur et Do mineur ?', o: ['La tierce : Mi devient Mi♭', 'La basse : Do devient Ré', 'Toutes les notes', 'Aucune'], why: 'Seule la tierce change.' },
        { q: 'La mineur est la relative de…', o: ['Do majeur', 'Sol majeur', 'Fa majeur', 'Ré majeur'], why: 'Mêmes touches blanches, point de départ différent.' },
        { q: 'Une tierce mineure compte…', o: ['3 demi-tons', '4 demi-tons', '2 demi-tons', '5 demi-tons'], why: 'Do-Mi♭ : 3 demi-tons.' },
        { q: 'Le mode mineur sonne souvent…', o: ['Plus triste ou mystérieux', 'Toujours plus fort', 'Plus rapide', 'Faux'], why: 'C\'est sa couleur, pas une question de vitesse.' }] },
    { id: 'md-articul', title: 'Lié et détaché', min: 3, body: [
      { p: 'Une même mélodie peut se jouer <b>liée</b> (legato) ou <b>détachée</b> (staccato). C\'est l\'<b>articulation</b> : la façon de relier les notes entre elles.' },
      { p: '<b>Legato</b> : on ne lâche une touche qu\'au moment où la suivante s\'enfonce, comme si les notes se donnaient la main. Sur la partition, une <b>liaison</b> (une courbe au-dessus des notes) le demande.' },
      { p: '<b>Staccato</b> : on lâche la touche très vite, la note devient courte et bondissante. Un <b>point au-dessus ou au-dessous</b> de la note le demande (à ne pas confondre avec le point à droite, qui rallonge).' },
      { staff: seq('C4::Do D4::Ré E4::Mi F4::Fa G4::Sol'), cap: 'Une même suite de notes, à jouer liée puis détachée' },
      { p: 'Pour le staccato, le geste vient du poignet : un petit rebond, comme une balle. Pour le legato, le poids du bras passe d\'un doigt à l\'autre.' },
      { p: 'Octave mesure la durée de vos notes. Avec le câble MIDI, c\'est très précis ; avec le micro, le staccato est plus difficile à détecter.' }],
      quiz: [
        { q: 'Legato veut dire…', o: ['Lié', 'Détaché', 'Fort', 'Rapide'], why: 'Les notes se donnent la main.' },
        { q: 'Un point au-dessus d\'une note demande…', o: ['De la jouer courte (staccato)', 'De la rallonger', 'De la jouer fort', 'De la répéter'], why: 'Au-dessus : staccato. À droite : note pointée.' },
        { q: 'En legato, on lâche une touche…', o: ['Quand la suivante s\'enfonce', 'Avant la suivante, avec un petit silence', 'Jamais', 'Au hasard'], why: 'Sans trou entre les notes.' },
        { q: 'Le geste du staccato vient…', o: ['Du poignet, comme un rebond', 'De l\'épaule', 'Du pied', 'Du dos'], why: 'Un petit rebond du poignet.' }] },
    { id: 'md-doubles', title: 'Doubles croches et syncopes', min: 4, body: [
      { p: 'La <b>double croche</b> dure un quart de temps : quatre doubles croches tiennent dans une noire. Elles ont deux crochets, ou deux barres quand elles sont groupées.' },
      { staff: seq('B4:1:1 B4:0.5:1 B4:0.5:et B4:0.25:ti B4:0.25:ri B4:0.25:ti B4:0.25:ri'), cap: 'Une noire, deux croches, quatre doubles croches : le même temps' },
      { p: 'Pour les compter, on dit « ti-ri-ti-ri » sur chaque temps, ou on coupe mentalement le temps en quatre. On commence très lentement.' },
      { p: 'La <b>syncope</b>, c\'est une note qui commence entre deux temps et dure par-dessus le temps suivant. Elle donne un effet décalé, qui balance : croche, noire, croche.' },
      { staff: seq('B4:0.5:1 B4:1:et B4:0.5:et B4:2:3-4'), cap: 'Croche, noire, croche : la syncope, puis une blanche' },
      { p: 'Pour la jouer juste, on continue de compter les temps dans sa tête et on joue « à côté » du temps, sans accélérer.' }],
      quiz: [
        { q: 'Combien de doubles croches dans une noire ?', o: ['4', '2', '8', '3'], why: 'Quatre quarts de temps.' },
        { q: 'Une double croche dure…', o: ['Un quart de temps', 'Un demi-temps', 'Un temps', 'Deux temps'], why: 'La moitié d\'une croche.' },
        { q: 'Une syncope, c\'est…', o: ['Une note qui commence entre deux temps et dure par-dessus le suivant', 'Une note très aiguë', 'Un silence de deux temps', 'Une note répétée'], why: 'Elle décale la note par rapport au temps.' },
        { q: 'Pour jouer une syncope juste, on…', o: ['Continue de compter les temps', 'Accélère', 'S\'arrête sur chaque temps', 'Joue plus fort'], why: 'Le comptage ne s\'arrête jamais.' }] },
    /* ----- palier Expert ----- */
    { id: 'md-renverse', title: 'Accords renversés et enchaînements', min: 4, body: [
      { p: 'Un accord de trois notes peut se ranger de trois façons. <b>État fondamental</b> : Do-Mi-Sol. <b>1er renversement</b> : Mi-Sol-Do. <b>2e renversement</b> : Sol-Do-Mi. Les mêmes notes, empilées autrement.' },
      { staff: chord('C4+E4+G4', 100, 'Do-Mi-Sol').concat(chord('E4+G4+C5', 230, 'Mi-Sol-Do'), chord('G4+C5+E5', 360, 'Sol-Do-Mi')), cap: 'L\'accord de Do dans ses trois positions' },
      { p: 'Pourquoi ? Pour <b>enchaîner</b> les accords sans sauter partout : on garde les notes communes et on bouge le moins possible.' },
      { p: 'Do → Fa → Sol → Do à la main droite : Do-Mi-Sol, puis Do-Fa-La (le Do reste), puis Si-Ré-Sol (on glisse vers le bas), puis Do-Mi-Sol. La main ne voyage presque pas.' },
      { staff: chord('C4+E4+G4', 90, 'Do').concat(chord('C4+F4+A4', 190, 'Fa'), chord('B3+D4+G4', 290, 'Sol'), chord('C4+E4+G4', 390, 'Do')), cap: 'Un enchaînement Do, Fa, Sol, Do sans grands sauts' }],
      quiz: [
        { q: 'Mi-Sol-Do, c\'est l\'accord de Do…', o: ['Au 1er renversement', 'À l\'état fondamental', 'Au 2e renversement', 'En mineur'], why: 'Le Do est passé en haut.' },
        { q: 'Sol-Do-Mi, c\'est…', o: ['Le 2e renversement de Do', 'L\'accord de Sol', 'Le 1er renversement de Do', 'Un accord de Mi'], why: 'Les notes de Do, avec Sol en bas.' },
        { q: 'Pourquoi renverser les accords ?', o: ['Pour les enchaîner en bougeant le moins possible', 'Pour jouer plus fort', 'Pour changer de tonalité', 'Pour faire des silences'], why: 'Moins de mouvement, plus de fluidité.' },
        { q: 'De Do-Mi-Sol à Do-Fa-La, quelle note reste en place ?', o: ['Do', 'Mi', 'Sol', 'Aucune'], why: 'Le Do est commun aux deux accords.' }] },
    { id: 'md-blues', title: 'Improviser sur un blues', min: 4, body: [
      { p: 'Le <b>blues</b> repose sur une grille de <b>12 mesures</b> et trois accords : Do, Fa et Sol. Do-Do-Do-Do, Fa-Fa-Do-Do, Sol-Fa-Do-Do.' },
      { p: 'Pour improviser, on utilise la <b>gamme blues</b> de Do : Do, Mi♭, Fa, Fa♯, Sol, Si♭. Presque toutes les combinaisons sonnent bien sur la grille.' },
      { staff: seq('C4::Do Eb4::Mi♭ F4::Fa F#4::Fa♯ G4::Sol Bb4::Si♭ C5::Do'), cap: 'La gamme blues de Do' },
      { keys: [60, 63, 65, 66, 67, 70, 72], from: 60, to: 72, cap: 'La gamme blues sur le clavier' },
      { p: 'Méthode : une petite idée de 3 ou 4 notes, on la répète, on la varie, on laisse des silences. Les silences font respirer l\'impro autant que les notes.' },
      { p: 'Le groupe d\'Octave joue la grille pour vous, en style Blues. Les bonnes notes s\'allument en couleur.' }],
      quiz: [
        { q: 'Combien de mesures dans une grille de blues ?', o: ['12', '8', '16', '4'], why: 'La célèbre grille de 12 mesures.' },
        { q: 'Quels accords pour un blues en Do ?', o: ['Do, Fa et Sol', 'Do, Ré et Mi', 'La, Ré et Mi', 'Do seulement'], why: 'Les degrés I, IV et V.' },
        { q: 'Quelle note n\'est pas dans la gamme blues de Do ?', o: ['Ré', 'Mi♭', 'Fa♯', 'Si♭'], why: 'Do, Mi♭, Fa, Fa♯, Sol, Si♭ : pas de Ré.' },
        { q: 'En impro, les silences…', o: ['Font respirer la musique', 'Sont des erreurs', 'Sont interdits', 'Arrêtent le groupe'], why: 'Ils mettent les idées en valeur.' }] },
    { id: 'md-oreille', title: 'Accompagner à l\'oreille', min: 3, body: [
      { p: 'Accompagner une mélodie sans partition, c\'est trouver quel accord va avec chaque morceau de phrase. Avec Do, Fa et Sol, on accompagne déjà des centaines de chansons.' },
      { p: 'Le truc : écouter les <b>notes longues</b> et celles sur les <b>temps forts</b>. Si ce sont Do, Mi ou Sol, essayer Do ; Fa ou La, essayer Fa ; Sol, Si ou Ré, essayer Sol.' },
      { keys: [48, 52, 55, 60, 64, 67], from: 48, to: 72, cap: 'L\'accord de Do : Do, Mi, Sol' },
      { p: 'Puis on écoute : un accord qui va bien se fond dans la mélodie ; un accord faux « frotte ». L\'oreille le sent tout de suite, même sans savoir pourquoi.' },
      { p: 'Presque toutes les chansons en Do finissent sur l\'accord de Do, et passent souvent par Sol juste avant : Sol puis Do, c\'est la <b>cadence</b>, comme un point final.' }],
      quiz: [
        { q: 'La mélodie tient un La : quel accord essayer ?', o: ['Fa', 'Do', 'Sol', 'Aucun'], why: 'Fa-La-Do contient le La.' },
        { q: 'Quelles notes écouter en priorité ?', o: ['Les notes longues et sur les temps forts', 'Les notes les plus rapides', 'La dernière note seulement', 'Les silences'], why: 'Ce sont elles qui portent l\'accord.' },
        { q: 'Une chanson en Do finit souvent sur…', o: ['L\'accord de Do', 'L\'accord de Fa', 'L\'accord de Sol', 'Un silence'], why: 'On retombe sur la tonique.' },
        { q: 'Sol puis Do à la fin, c\'est…', o: ['Une cadence, comme un point final', 'Une faute', 'Un renversement', 'Une syncope'], why: 'La cadence parfaite : V puis I.' }] }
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
      rh: 'C4 E4 C4 G4 C4 E4 G4:2 D4 F4 D4 A4 D4 F4 A4:2 E4 G4 E4 C5 G4 E4 C4:2 C4 G4 C5:2 C4:4' },
    /* palier Avancé */
    { id: 'md-gamme-re', title: 'La gamme de Ré', level: 3, tempo: 72, kind: 'exercice', key: { tonic: 2, mode: 'maj' }, desc: 'Avec Fa♯ et Do♯ : 1-2-3, le pouce passe, 1-2-3-4-5. Puis on redescend.',
      rh: 'D4 E4 F#4 G4 A4 B4 C#5 D5 C#5 B4 A4 G4 F#4 E4 D4:2', fing: '1 2 3 1 2 3 4 5 4 3 2 1 3 2 1' },
    { id: 'md-gamme-fa', title: 'La gamme de Fa', level: 3, tempo: 72, kind: 'exercice', key: { tonic: 5, mode: 'maj' }, desc: 'Avec Si♭ : 1-2-3-4, puis le pouce passe sur Do.',
      rh: 'F4 G4 A4 Bb4 C5 D5 E5 F5 E5 D5 C5 Bb4 A4 G4 F4:2', fing: '1 2 3 4 1 2 3 4 3 2 1 4 3 2 1' },
    { id: 'md-promenade', title: 'Promenade en Ré', level: 3, tempo: 88, kind: 'chanson', key: { tonic: 2, mode: 'maj' }, desc: 'Un air en Ré majeur : pensez aux Fa♯ et Do♯ de l\'armure.',
      rh: 'D4 F#4 A4 F#4 G4:2 E4:2 F#4 A4 D5 C#5 D5:4 B4 A4 G4 F#4 E4:2 A4:2 F#4 E4 C#4 E4 D4:4',
      lh: 'D3:4 G2:4 D3:4 D3:4 G2:4 A2:4 A2:4 D3:4' },
    { id: 'md-jour-nuit', title: 'Le jour et la nuit', level: 3, tempo: 84, kind: 'exercice', desc: 'La même phrase en Do majeur, puis en Do mineur : une seule note change, le Mi devient Mi♭.',
      rh: 'C4 E4 G4 E4 F4 D4 C4:2 C4 Eb4 G4 Eb4 F4 D4 C4:2 G4 Eb4 D4 B3 C4:4' },
    { id: 'md-complainte', title: 'Complainte en La mineur', level: 3, tempo: 76, kind: 'chanson', key: { tonic: 9, mode: 'min' }, desc: 'Une mélodie mineure, avec le Sol♯ qui ramène vers La.',
      rh: 'A4:2 C5:2 B4 A4 G#4:2 A4 B4 C5 D5 E5:4 F5 E5 D5 C5 B4:2 E4:2 A4 B4 C5 B4 A4:4',
      lh: 'A2:4 E2:4 A2:4 A2:4 D3:4 E2:4 A2:4 A2:4' },
    { id: 'md-ping-pong', title: 'Ping-pong', level: 3, tempo: 96, kind: 'exercice', desc: 'Jouez la première moitié bien liée, la seconde toute détachée, comme une balle qui rebondit.',
      rh: 'C4 D4 E4 F4 G4 F4 E4 D4 C4:4 r:4 G4 G4 E4 E4 C4 C4 E4 E4 G4:4 r:4' },
    { id: 'md-lapin', title: 'La course du lapin', level: 3, tempo: 60, kind: 'exercice', desc: 'Des doubles croches : « ti-ri-ti-ri » sur chaque temps. Très lentement d\'abord !',
      rh: 'C4:0.25 D4:0.25 E4:0.25 F4:0.25 G4 G4:0.25 F4:0.25 E4:0.25 D4:0.25 C4 E4:0.5 G4:0.5 E4:0.25 D4:0.25 C4:0.5 G4:2 C4:0.25 D4:0.25 E4:0.25 F4:0.25 G4:0.25 F4:0.25 E4:0.25 D4:0.25 E4 D4 C4:4' },
    { id: 'md-decale', title: 'Décalé', level: 3, tempo: 80, kind: 'chanson', desc: 'Des syncopes à la main droite, une basse bien régulière à gauche : comptez les temps !',
      rh: 'C4:0.5 E4 G4:0.5 E4:2 D4:0.5 F4 A4:0.5 F4:2 E4:0.5 G4 C5:0.5 G4:2 C5:0.5 G4 E4:0.5 C4:2',
      lh: 'C3:2 G2:2 D3:2 A2:2 C3:2 G2:2 G2:2 C3:2' },
    /* palier Expert */
    { id: 'md-choral', title: 'Choral des renversements', level: 4, tempo: 66, kind: 'chanson', desc: 'Des accords à la main droite qui bougent le moins possible, une basse à gauche.',
      rh: 'C4+E4+G4:2 C4+F4+A4:2 B3+D4+G4:2 C4+E4+G4:2 C4+E4+A4:2 C4+F4+A4:2 B3+D4+G4:2 C4+E4+G4:2',
      lh: 'C3:2 F2:2 G2:2 C3:2 A2:2 F2:2 G2:2 C3:2' },
    { id: 'md-blues-soir', title: 'Blues du soir', level: 4, tempo: 92, kind: 'groove', desc: 'Les 12 mesures du blues avec la gamme blues de Do. Ensuite, inventez votre propre version !',
      rh: 'C4 Eb4 F4 G4 Bb4:2 G4:2 C5 Bb4 G4 F4 G4:4 F4 F#4 G4 Bb4 C5:2 Bb4:2 G4 F4 Eb4 C4 C4:4 G4 Bb4 C5 Bb4 G4 F4 Eb4 F4 C4 Eb4 F4 F#4 G4:2 C4:2',
      lh: 'C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 F2:2 C3:2 F2:2 C3:2 C3:2 G3:2 C3:2 G3:2 G2:2 D3:2 F2:2 C3:2 C3:2 G3:2 G2:2 C3:2' },
    { id: 'md-accompagne', title: 'Chanson à accompagner', level: 4, tempo: 88, kind: 'chanson', desc: 'La mélodie à droite, les accords Do, Fa et Sol à gauche : écoutez comme ils se fondent.',
      rh: 'C4 E4 G4 E4 F4:2 A4:2 G4 F4 E4 D4 E4:2 C4:2 F4 A4 C5 A4 G4:2 E4:2 D4 F4 E4 D4 C4:4',
      lh: 'C3+E3+G3:4 F2+A2+C3:4 C3+E3+G3:4 C3+E3+G3:4 F2+A2+C3:4 C3+E3+G3:4 G2+B2+D3:4 C3+E3+G3:4' }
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
      { type: 'quiz', ref: 'md-intervalles' }] },
    { id: 'gammes', tier: 3, glyph: '♮', title: ['Gammes et armure', 'Gammes majeures et armure'], sum: ['Les gammes de Ré et de Fa, et les dièses écrits au début.', 'Le chemin de la gamme majeure, Ré et Fa, et l\'armure.'], steps: [
      { type: 'lire', ref: 'md-armure' },
      { type: 'morceau', ref: 'md-gamme-re' },
      { type: 'morceau', ref: 'md-gamme-fa' },
      { type: 'morceau', ref: 'md-promenade' },
      { type: 'quiz', ref: 'md-armure' }] },
    { id: 'mineur', tier: 3, glyph: '☾', title: ['Le mode mineur', 'Le mode mineur'], sum: ['Pourquoi certaines musiques sonnent tristes ou mystérieuses.', 'Tierce majeure et mineure, La mineur et sa gamme harmonique.'], steps: [
      { type: 'lire', ref: 'md-mineur' },
      { type: 'morceau', ref: 'md-jour-nuit' },
      { type: 'morceau', ref: 'md-complainte' },
      { type: 'quiz', ref: 'md-mineur' }] },
    { id: 'articulation', tier: 3, glyph: '⌒', title: ['Lié et détaché', 'Lié et détaché'], sum: ['Jouer les notes attachées ou bondissantes.', 'Legato et staccato : Octave mesure la durée de vos notes.'], steps: [
      { type: 'lire', ref: 'md-articul' },
      { type: 'articu', ex: { mode: 'legato', notes: [60, 62, 64, 65, 67, 65, 64, 62, 60] }, title: 'Cinq notes bien liées' },
      { type: 'articu', ex: { mode: 'staccato', notes: [67, 67, 64, 64, 60, 60, 64, 64, 67] }, title: 'Des notes qui rebondissent' },
      { type: 'morceau', ref: 'md-ping-pong' },
      { type: 'quiz', ref: 'md-articul' }] },
    { id: 'doubles', tier: 3, glyph: '♬', title: ['Doubles croches et syncopes', 'Doubles croches et syncopes'], sum: ['Des notes très rapides et des rythmes décalés.', 'Quarts de temps, syncopes et comptage intérieur.'], steps: [
      { type: 'lire', ref: 'md-doubles' },
      { type: 'morceau', ref: 'md-lapin' },
      { type: 'morceau', ref: 'md-decale' },
      { type: 'quiz', ref: 'md-doubles' }] },
    { id: 'renverses', tier: 4, glyph: '⇅', title: ['Accords renversés', 'Accords renversés et enchaînements'], sum: ['Ranger les notes d\'un accord autrement pour moins bouger.', 'Les trois positions d\'un accord et les enchaînements sans sauts.'], steps: [
      { type: 'lire', ref: 'md-renverse' },
      { type: 'clavier', ex: { kind: 'accord', hand: 'd', chords: [{ name: 'Do (Do-Mi-Sol)', notes: [60, 64, 67], exact: true }, { name: 'Do, 1er renversement (Mi-Sol-Do)', notes: [64, 67, 72], exact: true }, { name: 'Do, 2e renversement (Sol-Do-Mi)', notes: [67, 72, 76], exact: true }] }, title: 'Les trois positions de Do' },
      { type: 'clavier', ex: { kind: 'accord', hand: 'd', chords: [{ name: 'Do (Do-Mi-Sol)', notes: [60, 64, 67], exact: true }, { name: 'Fa (Do-Fa-La)', notes: [60, 65, 69], exact: true }, { name: 'Sol (Si-Ré-Sol)', notes: [59, 62, 67], exact: true }] }, title: 'L\'enchaînement Do, Fa, Sol' },
      { type: 'morceau', ref: 'md-choral' },
      { type: 'quiz', ref: 'md-renverse' }] },
    { id: 'blues', tier: 4, glyph: '♭', title: ['Improviser sur un blues', 'Improviser sur un blues'], sum: ['La grille de 12 mesures et la gamme blues.', 'Grille de 12 mesures, gamme blues et improvisation avec le groupe.'], steps: [
      { type: 'lire', ref: 'md-blues' },
      { type: 'morceau', ref: 'md-blues-soir' },
      { type: 'impro', ref: 'blues', title: 'Improviser avec le groupe (60 notes)' },
      { type: 'quiz', ref: 'md-blues' }] },
    { id: 'oreille', tier: 4, glyph: '♪', title: ['Accompagner à l\'oreille', 'Accompagner à l\'oreille'], sum: ['Trouver le bon accord en écoutant la mélodie.', 'Choisir Do, Fa ou Sol en écoutant, et la cadence finale.'], steps: [
      { type: 'lire', ref: 'md-oreille' },
      { type: 'harmo', title: 'Quel accord va avec ?' },
      { type: 'morceau', ref: 'md-accompagne' },
      { type: 'quiz', ref: 'md-oreille' }] }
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
  const href = (s) => (s.type === 'impro' ? '#impro-' + s.ref : ({ lire: '#cours-', quiz: '#quiz-', morceau: '#jeu-', clavier: '#exo-', articu: '#articu-', harmo: '#harmo-' })[s.type] + (['clavier', 'articu', 'harmo'].includes(s.type) ? s.id : s.ref));
  const stepFor = (p, type, ref) => STEPS.find((s) => s.type === type && s.ref === ref && unlocked(p, s) && !isDone(p, s)) || null;
  const exStep = (id) => STEPS.find((s) => s.id === id && ['clavier', 'articu', 'harmo'].includes(s.type)) || null;
  function title(s) {
    if (s.title) return s.title;
    const les = L.LESSONS.find((l) => l.id === s.ref);
    if (s.type === 'lire') return les ? les.title : s.ref;
    if (s.type === 'quiz') return 'Quiz · ' + (les ? les.title : s.ref);
    const so = MU.song(s.ref); return so ? so.title : s.ref;
  }
  const PASS = { lire: () => true, quiz: (r) => r.score >= r.total * 0.75, morceau: (r) => r.stars >= 2, clavier: (r) => r.acc >= 0.7, articu: (r) => r.acc >= 0.7, harmo: (r) => r.acc >= 0.7, impro: (r) => (r.notes || 0) >= 60 };
  const RULE = { quiz: 'Au moins 75 % de bonnes réponses.', morceau: 'Au moins 2 étoiles, en Tranquille ou en Défi.', clavier: 'Au moins 70 % de réussite.', articu: 'Au moins 70 % de notes bien articulées.', harmo: 'Au moins 70 % de bons accords.', impro: 'Jouer au moins 60 notes avec le groupe.' };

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
    if (d.kind === 'impro') { const s = STEPS.find((x) => x.type === 'impro' && unlocked(p, x) && !isDone(p, x)); if (s) report(p, s, d); }
  });

  /* ---------- trophée par module ---------- */
  if (window.Trophies) MODULES.forEach((md) => window.Trophies.TROPHIES.push({ id: 'mod-' + md.id, name: md.title[1], kid: md.title[0], desc: 'Terminer le module « ' + md.title[1] + ' »', shape: 'star', tier: ['bronze', 'argent', 'or', 'diamant'][md.tier - 1], glyph: md.glyph, coins: 30, test: (p) => done(p, md.id) }));

  /* ---------- l'interface ---------- */
  const ICO = { lire: 'lire', quiz: 'quiz', clavier: 'clavier', morceau: 'morceau', articu: 'clavier', harmo: 'oreille', impro: 'morceau' };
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

  /* ---------- exercices propres aux modules : lié/détaché, accords à l'oreille ---------- */
  const E = window.Engine;
  function exHead(s) {
    const kid = A.isKid();
    return A.header() + '<div class="row"><a href="#module-' + s.mod.id + '" class="icon-btn" aria-label="Retour au module">' + A.ICON.back + '</a><div style="min-width:0"><div class="eyebrow">Module · ' + A.esc(kid ? s.mod.title[0] : s.mod.title[1]) + ' · étape ' + (s.k + 1) + ' sur ' + s.mod.steps.length + '</div><div class="h2">' + A.esc(title(s)) + '</div></div></div>';
  }
  function exEnd(s, acc, detail) {
    const p = A.prof(), kid = A.isKid(), pct = Math.round(acc * 100);
    window.dispatchEvent(new CustomEvent('octave:done', { detail: { kind: 'exo', step: s.id, acc } }));
    const nx = isDone(p, s) ? current(p, s.mod) : null;
    return '<div class="card md-ex-end"><div class="h1">' + pct + ' %</div><div class="help">' + detail + '</div><div class="help">' + (acc >= 0.7 ? (kid ? 'Étape réussie, bravo !' : 'Étape validée.') : (kid ? 'Il faut 70 % : encore un essai !' : 'Il faut 70 % pour valider : encore un essai.')) + '</div>' +
      '<div class="row" style="flex-wrap:wrap;justify-content:center"><button class="btn ghost" id="mxagain">Rejouer</button>' + (nx ? '<a class="btn" href="' + href(nx) + '">Étape suivante</a>' : '') + '<a class="btn ghost" href="#module-' + s.mod.id + '">' + (kid ? 'Mon module' : 'Retour au module') + '</a></div></div>';
  }
  function guard(id, type) {
    const s = exStep(id), p = A.prof();
    if (!s || s.type !== type) { A.go('parcours'); return null; }
    if (!unlocked(p, s)) { A.toast('Termine d\'abord les étapes précédentes'); A.go('module-' + s.mod.id); return null; }
    return s;
  }

  /* lié (legato) ou détaché (staccato) : Octave mesure quand chaque touche est lâchée */
  function Articu(id) {
    const s = guard(id, 'articu'); if (!s) return;
    const kid = A.isKid(), leg = s.ex.mode === 'legato', notes = s.ex.notes, ROUNDS = 2;
    let round = 0, rec = [], busy = false, good = 0, total = 0, timer = 0;
    const lo = Math.min.apply(null, notes) - 2, hi = Math.max.apply(null, notes) + 2;
    A.shell('parcours', exHead(s) +
      '<div class="card exo-card md-ex"><div class="help">' + (leg ? T('Joue les notes dans l\'ordre en les liant : lâche chaque touche juste quand tu appuies sur la suivante, sans trou.', 'Jouez les notes dans l\'ordre en les liant : lâchez chaque touche au moment où la suivante s\'enfonce, sans trou.')
        : T('Joue chaque note très courte, comme une balle qui rebondit : lâche la touche tout de suite.', 'Jouez chaque note très courte, en rebondissant du poignet : lâchez la touche aussitôt.')) + (A.DB.input.source === 'micro' && !leg ? ' ' + T('(Avec le micro, c\'est plus dur à mesurer : le câble MIDI est plus précis.)', '(Le micro mesure mal le staccato : le câble MIDI est plus précis.)') : '') + '</div>' +
      '<div class="staff-box md-ex-staff">' + MU.staff({ notes: notes.map((m) => ({ m, d: 1, label: MU.natName(m) })), clef: 'sol', width: 560, height: 130, gap: 11, top: 38, dx: 54 }) + '</div>' +
      '<div class="du-dots" id="mxd"></div><div class="help du-msg" id="mxm">' + T('Tour 1 sur 2 : à toi !', 'Tour 1 sur 2 : à vous.') + '</div></div>' +
      '<div class="kbd-wrap"><div class="kbd exo-kbd" id="mxk" aria-label="Clavier"></div></div>');
    const keys = window.Path.keyboard(document.getElementById('mxk'), E.isBlack(lo) ? lo - 1 : lo, E.isBlack(hi) ? hi + 1 : hi, true);
    const dots = (marks) => { document.getElementById('mxd').innerHTML = notes.map((_, j) => '<i class="' + (marks && marks[j] !== undefined ? (marks[j] ? 'ok' : 'ko') : j < rec.length ? 'on' : '') + '"></i>').join(''); };
    dots();
    function judge() {
      busy = true; const marks = [];
      if (leg) {
        for (let k = 0; k < notes.length - 1; k++) { const a = rec[k], b = rec[k + 1]; const ok = a.ok && b.ok && a.off !== undefined && a.off >= b.on - 40 && a.off <= b.on + 300; marks[k] = ok; if (ok) good++; total++; }
      } else {
        for (let k = 0; k < notes.length; k++) { const a = rec[k], b = rec[k + 1]; const ok = a.ok && a.off !== undefined && a.off - a.on <= 230 && (!b || b.on - a.off >= 40); marks[k] = ok; if (ok) good++; total++; }
      }
      dots(marks);
      const g = marks.filter(Boolean).length;
      document.getElementById('mxm').textContent = g + ' / ' + marks.length + (leg ? T(' bien liées', ' transitions liées') : T(' bien détachées', ' notes détachées'));
      round++;
      setTimeout(() => {
        if (round >= ROUNDS) { const card = document.querySelector('.md-ex'); card.outerHTML = exEnd(s, total ? good / total : 0, good + ' / ' + total + (leg ? ' transitions liées' : ' notes détachées')); document.getElementById('mxagain').onclick = () => A.route(); return; }
        rec = []; busy = false; dots(); document.getElementById('mxm').textContent = T('Tour 2 sur 2 : encore une fois !', 'Tour 2 sur 2.');
      }, 1600);
    }
    A.startInput();
    const off = E.on((ev) => {
      if (busy) return;
      const t = performance.now();
      if (ev.type === 'on') {
        if (rec.length >= notes.length) return;
        rec.push({ m: ev.midi, on: t, ok: ev.midi % 12 === notes[rec.length] % 12 }); dots();
      } else if (ev.type === 'off') {
        const r = rec.slice().reverse().find((x) => x.m === ev.midi && x.off === undefined); if (r) r.off = t;
        if (rec.length >= notes.length && rec.every((x) => x.off !== undefined)) { clearTimeout(timer); judge(); }
      }
      if (rec.length >= notes.length) { clearTimeout(timer); timer = setTimeout(() => { if (!busy) { rec.forEach((x) => { if (x.off === undefined) x.off = x.on + 2000; }); judge(); } }, 1500); }
    });
    A.onLeave(() => { off(); clearTimeout(timer); A.stopInput(); });
  }
  A.screens.articu = Articu;

  /* quel accord va avec cette mélodie ? Do, Fa ou Sol, à l'oreille */
  function Harmo(id) {
    const s = guard(id, 'harmo'); if (!s) return;
    const kid = A.isKid(), N8 = 8;
    const CH = { Do: { bass: [48, 52, 55], tones: [60, 64, 67, 72] }, Fa: { bass: [41, 45, 48], tones: [65, 69, 72, 60] }, Sol: { bass: [43, 47, 50], tones: [67, 71, 74, 62] } };
    const SCALE = [60, 62, 64, 65, 67, 69, 71, 72, 74];
    const rounds = Array.from({ length: N8 }, (_, r) => {
      const c = ['Do', 'Fa', 'Sol'][Math.floor(Math.random() * 3)], tones = CH[c].tones.slice().sort(() => Math.random() - 0.5);
      const mel = [tones[0], tones[1], tones[2], tones[0]];
      if (r >= 4) { const i = SCALE.indexOf(mel[0]); const step = SCALE[Math.max(0, Math.min(SCALE.length - 1, i + (Math.random() < 0.5 ? 1 : -1)))]; if (!CH[c].tones.some((x) => x % 12 === step % 12)) mel[1] = step; }
      return { c, mel };
    });
    let k = 0, ok = 0, timers = [], answered = false;
    A.shell('parcours', exHead(s) +
      '<div class="card exo-card md-ex"><div class="between"><span class="eyebrow" id="mhc">Mélodie 1 sur ' + N8 + '</span><span class="chip" id="mhs">0 bonne</span></div>' +
      '<div class="help">' + T('Écoute la mélodie, puis choisis l\'accord qui va avec. Astuce : écoute surtout la première et la dernière note.', 'Écoutez la mélodie, puis choisissez l\'accord qui l\'accompagne. Les notes sur les temps forts donnent la réponse.') + '</div>' +
      '<div class="md-harmo">' + Object.keys(CH).map((c) => '<button class="q-opt" data-c="' + c + '">' + c + '</button>').join('') + '</div>' +
      '<div class="row" style="justify-content:center"><button class="btn small ghost" id="mhr">' + T('Réécouter', 'Réécouter') + '</button></div><div class="help du-msg" id="mhm"></div></div>');
    const stopAll = () => { timers.forEach(clearTimeout); timers = []; };
    function play(withChord) {
      stopAll(); E.audio();
      const r = rounds[k], beat = 520;
      r.mel.forEach((m, j) => timers.push(setTimeout(() => { E.sound.play(m, 92); timers.push(setTimeout(() => E.sound.stop(m), beat - 40)); }, 200 + j * beat)));
      if (withChord) CH[r.c].bass.forEach((m) => { timers.push(setTimeout(() => E.sound.play(m, 70), 200)); timers.push(setTimeout(() => E.sound.stop(m), 200 + 4 * beat)); });
    }
    function next() {
      answered = false; document.querySelector('.md-ex').dataset.c = rounds[k].c; document.getElementById('mhc').textContent = 'Mélodie ' + (k + 1) + ' sur ' + N8; document.getElementById('mhm').textContent = '';
      document.querySelectorAll('.md-harmo .q-opt').forEach((b) => { b.disabled = false; b.classList.remove('good', 'bad'); });
      play(false);
    }
    document.getElementById('mhr').onclick = () => play(answered);
    document.querySelectorAll('.md-harmo .q-opt').forEach((b) => b.onclick = () => {
      if (answered) return; answered = true;
      const r = rounds[k], yes = b.dataset.c === r.c; if (yes) ok++;
      document.querySelectorAll('.md-harmo .q-opt').forEach((x) => { x.disabled = true; if (x.dataset.c === r.c) x.classList.add('good'); });
      if (!yes) b.classList.add('bad');
      document.getElementById('mhs').textContent = ok + ' bonne' + (ok > 1 ? 's' : '');
      document.getElementById('mhm').textContent = (yes ? T('Oui ! ', 'Exact. ') : T('C\'était ', 'C\'était l\'accord de ')) + (yes ? T('Écoute comme ça se fond.', 'Écoutez l\'ensemble.') : r.c + '. ' + T('Écoute avec l\'accord :', 'Avec l\'accord :'));
      play(true);
      timers.push(setTimeout(() => {
        k++;
        if (k >= N8) { stopAll(); const card = document.querySelector('.md-ex'); card.outerHTML = exEnd(s, ok / N8, ok + ' / ' + N8 + ' bons accords'); document.getElementById('mxagain').onclick = () => A.route(); return; }
        next();
      }, 2900));
    });
    A.onLeave(stopAll);
    setTimeout(next, 300);
  }
  A.screens.harmo = Harmo;

  window.Modules = { MODULES, STEPS, isDone, unlocked, current, done, href, stepFor, exStep, report, title, cards, RULE };
})();
