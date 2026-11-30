/* Mains 3D d'Octave, style illustré (aplats + contour), sur le clavier du jeu.
   Modèle : « generic-hand » des WebXR Input Profiles (licence MIT, © 2019 Amazon), 25 articulations.
   Les os du modèle ne sont pas chaînés : la courbure des doigts est calculée ici (cinématique directe).
   Compilé avec esbuild dans vendor/hands3d.min.js, chargé seulement quand les mains sont activées. */
import {
  WebGLRenderer, Scene, OrthographicCamera, HemisphereLight, DirectionalLight, Group, Vector3, Quaternion, Matrix4,
  Color, DataTexture, RedFormat, NearestFilter, MeshToonMaterial, MeshBasicMaterial, SkinnedMesh, BackSide,
  BufferAttribute, LessEqualDepth, SRGBColorSpace
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const SKIN = { clair: 0xf0c3a2, dore: 0xdca57c, mat: 0xb47d55, fonce: 0x7b4f2e };
const HAND_COL = { d: 0xff9f45, g: 0x3fc7e6 };
const FINGERS = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
const CHAIN = (f) => (f === 'thumb' ? ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip'] : ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip']);
const KEY_M = 0.0235; /* largeur d'une touche blanche réelle, en mètres */
const TILT = 58 * Math.PI / 180; /* caméra : regard plongeant à 50° */
const SIN = Math.sin(TILT), COS = Math.cos(TILT);
const BASE = { th: [0.1, 0.2, 0.2], f: [0.22, 0.42, 0.22] }; /* main arrondie au repos */
const ADD = { th: [0.02, 0.05, 0.03], f: [0.15, 0.07, 0.03] }; /* enfoncer : surtout depuis la jointure */

/* l'avant-bras s'efface ; le doigt qui joue s'illumine de la couleur de sa main */
function shade(mat, glowU, fadeOnly) {
  mat.transparent = true; mat.depthFunc = LessEqualDepth;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.glow = glowU.glow; sh.uniforms.glowCol = glowU.col;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float finger; uniform float glow[5]; varying float vFade; varying float vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = 1.0 - smoothstep(0.035, 0.075, position.y);\nint fi = int(floor(finger + 0.5)); vGlow = fi == 0 ? glow[0] : fi == 1 ? glow[1] : fi == 2 ? glow[2] : fi == 3 ? glow[3] : fi == 4 ? glow[4] : 0.0;' + (fadeOnly ? '\ntransformed += normalize(objectNormal) * 0.0008;' : ''));
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 glowCol; varying float vFade; varying float vGlow;')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + (fadeOnly ? '' : 'gl_FragColor.rgb = mix(gl_FragColor.rgb, glowCol * 1.15 + vec3(0.12), vGlow * 0.55);\n') + 'gl_FragColor.a *= vFade;');
  };
  return mat;
}

export async function create(host, opts) {
  const cv = document.createElement('canvas'); cv.className = 'hands3d'; host.appendChild(cv);
  let renderer;
  try { renderer = new WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { cv.remove(); return null; }
  renderer.outputColorSpace = SRGBColorSpace;
  /* qualité adaptative : si l'appareil peine (moins de ~42 images/s pendant le jeu), on baisse la définition
     des mains par paliers ; le palier atteint est retenu pour les parties suivantes */
  const RATIOS = [Math.min(2, window.devicePixelRatio || 1), 1.5, 1, 0.75].filter((r, i, a) => i === 0 || r < a[0]);
  let q = 0; try { q = Math.min(RATIOS.length - 1, Math.max(0, +localStorage.getItem('octave.handsQ') || 0)); } catch (e) { q = 0; }
  renderer.setPixelRatio(RATIOS[q]);
  const stats = window.OctaveHands = { q, ratio: RATIOS[q], fps: 0 };
  let lastT = 0, ema = 16.7, n = 0;
  function tick() {
    const t = performance.now(), gap = t - lastT; lastT = t;
    if (gap > 120) { n = 0; return; } /* pause ou jeu arrêté : on ne compte pas */
    ema += (gap - ema) * 0.05; n++; stats.fps = Math.round(1000 / ema);
    if (n > 90 && ema > 24 && q < RATIOS.length - 1) {
      q++; n = 0; ema = 16.7; renderer.setPixelRatio(RATIOS[q]); W = 0; stats.q = q; stats.ratio = RATIOS[q];
      try { localStorage.setItem('octave.handsQ', String(q)); } catch (e) { /* ignoré */ }
    }
  }
  const scene = new Scene();
  const cam = new OrthographicCamera(0, 100, 0, -100, 0.1, 5000);
  cam.position.set(0, 2000 * SIN, 2000 * COS); cam.lookAt(0, 0, 0);
  scene.add(new HemisphereLight(0xfff2e6, 0x3a3060, 1.15));
  const key = new DirectionalLight(0xfff0dd, 1.6); key.position.set(-0.3, 1, 0.6); scene.add(key);

  const grad = new DataTexture(new Uint8Array([70, 140, 205, 255]), 4, 1, RedFormat); grad.needsUpdate = true; grad.minFilter = grad.magFilter = NearestFilter;
  let skin = opts && opts.skin || 'clair';
  const loader = new GLTFLoader();
  const base = (opts && opts.base) || '';
  const load = (f) => new Promise((res, rej) => loader.load(base + f, res, undefined, rej));
  const [gR, gL] = await Promise.all([load('right.glb'), load('left.glb')]);

  const hands = {};
  [['d', gR], ['g', gL]].forEach(([h, g]) => {
    const root = g.scene, bones = {}; let mesh = null;
    root.traverse((o) => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) mesh = o; });
    const glowU = { glow: { value: [0, 0, 0, 0, 0] }, col: { value: new Color(HAND_COL[h]) } };
    /* doigt de chaque sommet, d'après son os dominant (paume et métacarpes : aucun) */
    const geo = mesh.geometry, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, bs = mesh.skeleton.bones, fa = new Float32Array(si.count);
    const fOf = (b) => { const nm = bs[b].name; if (/metacarpal|wrist/.test(nm)) return -1; return FINGERS.findIndex((f) => nm.indexOf(f) === 0); };
    for (let v = 0; v < si.count; v++) { let best = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(v, k); if (w > bw) { bw = w; best = si.getComponent(v, k); } } fa[v] = fOf(best); }
    geo.setAttribute('finger', new BufferAttribute(fa, 1));
    const mat = shade(new MeshToonMaterial({ color: SKIN[skin] || SKIN.clair, gradientMap: grad }), glowU);
    mesh.material = mat; mesh.frustumCulled = false;
    /* passe de profondeur (surface la plus proche seulement) et contour encré */
    const depth = new SkinnedMesh(geo, new MeshBasicMaterial({ colorWrite: false })); depth.bind(mesh.skeleton, mesh.bindMatrix); depth.renderOrder = 5; depth.frustumCulled = false; mesh.parent.add(depth);
    const ol = new SkinnedMesh(geo, shade(new MeshBasicMaterial({ color: 0x2b1a22, side: BackSide }), glowU, true)); ol.bind(mesh.skeleton, mesh.bindMatrix); ol.frustumCulled = false; mesh.parent.add(ol);
    const pivot = new Group(); pivot.add(root); scene.add(pivot);
    root.quaternion.setFromRotationMatrix(h === 'd' ? new Matrix4().makeBasis(new Vector3(0, 1, 0), new Vector3(0, 0, 1), new Vector3(1, 0, 0)) : new Matrix4().makeBasis(new Vector3(0, -1, 0), new Vector3(0, 0, 1), new Vector3(-1, 0, 0)));
    const rest = {}, restP = {}; Object.keys(bones).forEach((n) => { rest[n] = bones[n].quaternion.clone(); restP[n] = bones[n].position.clone(); });
    hands[h] = { h, side: h === 'd' ? 1 : -1, pivot, root, bones, rest, restP, mesh, mat, glowU, yaw: [0, 0, 0, 0, 0], curl: [1, 1, 1, 1, 1], press: [0, 0, 0, 0, 0] };
  });

  const tq = new Quaternion(), tv = new Vector3(), up = new Vector3(), thAx = new Vector3(0, 0, 1);
  function pose(H) {
    FINGERS.forEach((f, i) => {
      const p = H.press[i], th = f === 'thumb';
      const b0 = th ? BASE.th : BASE.f, a0 = th ? ADD.th : ADD.f;
      const names = CHAIN(f).map((s) => f + '-' + s), B = names.map((n) => H.bones[n]);
      const P = names.map((n) => H.restP[n]), R = names.map((n) => H.rest[n]);
      up.set(H.side, 0, 0);
      const yawQ = new Quaternion().setFromAxisAngle(up, H.yaw[i] || 0);
      /* le pouce appuie en basculant vers la paume */
      if (th) yawQ.premultiply(new Quaternion().setFromAxisAngle(thAx, -H.side * p * 0.07));
      const Py = P.map((pt) => pt.clone().sub(P[0]).applyQuaternion(yawQ).add(P[0])), Ry = R.map((q) => yawQ.clone().multiply(q));
      const axis = new Vector3(1, 0, 0).applyQuaternion(Ry[0]);
      let acc = 0, prev = Py[0].clone(), rotPrev = null;
      B[0].position.copy(Py[0]);
      for (let k = 0; k < 4; k++) {
        if (k < 3) acc -= b0[k] * H.curl[i] + a0[k] * p;
        const rot = tq.setFromAxisAngle(axis, acc).clone();
        if (k > 0) { tv.copy(Py[k]).sub(Py[k - 1]).applyQuaternion(rotPrev); prev = prev.clone().add(tv); B[k].position.copy(prev); }
        B[k].quaternion.copy(rot).multiply(Ry[k]);
        rotPrev = rot;
      }
    });
  }
  /* géométrie de repos (échelle 1, pivot à l'origine) : bout des doigts et jointures, doigts arrondis ou tendus vers une noire */
  const wp = new Vector3();
  const CURLS = [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8];
  function measure(H, curl) {
    H.yaw = [0, 0, 0, 0, 0]; H.curl = [curl, curl, curl, curl, curl]; H.press = [0, 0, 0, 0, 0];
    H.pivot.position.set(0, 0, 0); H.pivot.scale.setScalar(1); pose(H); H.pivot.updateMatrixWorld(true);
    return FINGERS.map((f, i) => { const t = H.bones[f + '-tip'].getWorldPosition(new Vector3()); const j = H.bones[f + (i === 0 ? '-metacarpal' : '-phalanx-proximal')].getWorldPosition(new Vector3()); return { t, L: Math.max(0.02, Math.hypot(t.x - j.x, t.z - j.z)) }; });
  }
  /* table : position du bout de chaque doigt selon sa courbure (pour aligner les doigts sur leurs touches) */
  Object.values(hands).forEach((H) => {
    H.tab = CURLS.map((c) => measure(H, c));
    H.minY = Math.min(...H.tab[5].map((r) => r.t.y));
  });
  /* courbure qui amène le bout du doigt i à la profondeur z (repère de la main) */
  function curlFor(H, i, z) {
    const T = H.tab;
    for (let k = 0; k < T.length - 1; k++) {
      const z0 = T[k][i].t.z, z1 = T[k + 1][i].t.z; /* plus de courbure : le bout recule (z augmente) */
      if ((z >= z0 && z <= z1) || (z <= z0 && z >= z1)) { const u = (z - z0) / ((z1 - z0) || 1e-6); return { c: CURLS[k] + u * (CURLS[k + 1] - CURLS[k]), k, u }; }
    }
    return z < T[0][i].t.z ? { c: 0, k: 0, u: 0 } : { c: CURLS[CURLS.length - 1], k: T.length - 2, u: 1 };
  }
  const lerpTip = (H, i, r) => { const a = H.tab[r.k][i], b = H.tab[r.k + 1][i]; return { x: a.t.x + (b.t.x - a.t.x) * r.u, L: a.L + (b.L - a.L) * r.u }; };

  let W = 0, SHh = 0, last = '';
  function resize(w, sh) {
    if (w === W && sh === SHh) return;
    W = w; SHh = sh; renderer.setSize(w, sh, false); cv.style.width = w + 'px'; cv.style.height = sh + 'px';
    cam.left = 0; cam.right = w; cam.top = 0; cam.bottom = -sh; cam.updateProjectionMatrix();
  }
  /* st = { W, H, SH, kw, hands: { d|g: { visible, keys: [x1..x5], black: [bool], press: [0..1] } } } (pixels de l'hôte) */
  function draw(st) {
    if (!st || !st.W) return;
    resize(Math.round(st.W), Math.round(st.SH));
    const S = st.kw / KEY_M * 1.08;
    let sig = '';
    ['d', 'g'].forEach((h) => {
      const H = hands[h], o = st.hands[h];
      if (!o || !o.visible) { H.pivot.visible = false; sig += h + '0'; return; }
      H.pivot.visible = true;
      H.press = o.press.slice(); H.pivot.scale.setScalar(S);
      /* profondeur visée pour chaque doigt : vers l'avant d'une blanche, au milieu d'une noire */
      const WHITE_D = [0.9, 0.5, 0.46, 0.5, 0.6]; /* le pouce joue au bord de la touche, les autres doigts plus loin */
      const tipH = 0.004 * S, zOf = (i) => ((st.H * (o.black[i] ? 0.32 : WHITE_D[i])) + tipH * COS) / SIN;
      /* le majeur garde une courbure naturelle (plus tendu vers une noire) ; la main se place d'après lui */
      const cm = o.black[2] ? 0.8 : 1.35, km = Math.min(CURLS.length - 2, Math.floor(cm / 0.2)), rm = { c: cm, k: km, u: (cm - CURLS[km]) / 0.2 };
      const zMid = H.tab[rm.k][2].t.z + (H.tab[rm.k + 1][2].t.z - H.tab[rm.k][2].t.z) * rm.u;
      const pz = zOf(2) - zMid * S;
      /* chaque autre doigt se courbe juste assez pour arriver à sa profondeur, puis pivote vers sa touche */
      const R = [0, 1, 2, 3, 4].map((i) => (i === 2 ? rm : curlFor(H, i, (zOf(i) - pz) / S)));
      H.curl = R.map((r) => r.c);
      const tips = R.map((r, i) => lerpTip(H, i, r));
      const px = o.keys[2] - tips[2].x * S;
      H.yaw = o.keys.map((x, i) => (i === 2 ? 0 : -((x - (px + tips[i].x * S)) / (tips[i].L * S)) * 0.95));
      H.pivot.position.set(px, tipH - H.minY * S, pz);
      pose(H);
      o.press.forEach((v, i) => { H.glowU.glow.value[i] = v; });
      sig += h + o.keys.map((x) => x.toFixed(1)).join() + o.press.map((v) => v.toFixed(2)).join() + o.black.join();
    });
    if (sig === last) return;
    last = sig;
    tick();
    renderer.render(scene, cam);
  }
  function setSkin(name) { skin = name; Object.values(hands).forEach((H) => H.mat.color.setHex(SKIN[name] || SKIN.clair)); last = ''; }
  function dispose() { renderer.dispose(); cv.remove(); }
  return { draw, setSkin, dispose, canvas: cv };
}
