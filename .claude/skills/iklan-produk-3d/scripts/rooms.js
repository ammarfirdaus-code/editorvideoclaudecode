// Bilik 3D versi Three.js — port daripada scene.py (Blender Z-up -> Three Y-up)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const D = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, z, -y);            // koordinat Blender -> Three
const S = (sx, sy, sz) => [sx, sz, sy];                          // saiz Blender -> Three
const ease = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smoother = u => u * u * u * (u * (u * 6 - 15) + 10);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
function cr(pts, s) {
  const n = pts.length - 1, x = s * n, i = Math.min(Math.floor(x), n - 1), t = x - i;
  const P = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)]];
  return [0, 1, 2].map(k => 0.5 * ((2 * P[1][k]) + (-P[0][k] + P[2][k]) * t + (2 * P[0][k] - 5 * P[1][k] + 4 * P[2][k] - P[3][k]) * t * t + (-P[0][k] + 3 * P[1][k] - 3 * P[2][k] + P[3][k]) * t * t * t));
}
const fovFromLens = lens => 2 * Math.atan(Math.tan(Math.atan(18 / lens)) * 9 / 16) / D;

export async function makeRooms(renderer, W, H, loadTex, IMG) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const matCache = {};
  const M = (c, r = .5, m = 0) => (matCache[c + r + m] ??= new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
  const imgM = (tex, k = 1) => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: new THREE.Color(k, k, k) });

  function room(bg, envI) {
    const sc = new THREE.Scene(); sc.background = new THREE.Color(bg); sc.environment = envTex; sc.environmentIntensity = envI;
    const add = (o, cast = true, recv = true) => { o.castShadow = cast; o.receiveShadow = recv; sc.add(o); return o; };
    const box = (size, loc, mat, rotB = [0, 0, 0], bevel = 0) => {
      const [a, b, c] = S(...size);
      const g = bevel ? new RoundedBoxGeometry(a, b, c, 3, bevel) : new THREE.BoxGeometry(a, b, c);
      const o = new THREE.Mesh(g, mat); o.position.copy(V(...loc));
      o.rotation.set(rotB[0] * D, rotB[2] * D, -rotB[1] * D); return add(o);
    };
    const cyl = (r, h, loc, mat, r2 = null, rotB = [0, 0, 0], seg = 40) => {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, h, seg), mat);
      o.position.copy(V(...loc)); o.rotation.set(rotB[0] * D, rotB[2] * D, -rotB[1] * D); return add(o);
    };
    const sph = (r, loc, mat, scB = [1, 1, 1]) => {
      const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); o.position.copy(V(...loc));
      o.scale.set(scB[0], scB[2], scB[1]); return add(o);
    };
    const plane = (w, h, loc, mat) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); o.position.copy(V(...loc)); return add(o, false, false); };
    return { sc, add, box, cyl, sph, plane };
  }
  function sunLight(sc, fromThree, energy, color, target, size = 4) {
    const l = new THREE.DirectionalLight(color, energy); l.position.copy(target).addScaledVector(fromThree.normalize(), 9);
    l.target.position.copy(target); l.castShadow = true; l.shadow.mapSize.set(4096, 4096);
    Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 25 });
    l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.shadow.radius = 6; l.shadow.blurSamples = 16;
    sc.add(l, l.target); return l;
  }
  function laptop(R, locB, yaw, tex, w = 0.62) {
    const d = w * 0.68, g = new THREE.Group(), alu = M('#c9c9d6', .32, .7);
    const base = new THREE.Mesh(new RoundedBoxGeometry(w, 0.016, d, 3, 0.004), alu); base.position.y = 0.008; g.add(base);
    const kb = new THREE.Mesh(new THREE.BoxGeometry(w * .86, 0.002, d * .42), M('#1f1b2e', .6)); kb.position.set(0, 0.017, -d * .12); g.add(kb);
    const hinge = new THREE.Group(); hinge.position.set(0, 0.016, -d / 2); hinge.rotation.x = -18 * D; g.add(hinge);
    const lid = new THREE.Mesh(new RoundedBoxGeometry(w, d, 0.01, 3, 0.004), alu); lid.position.set(0, d / 2, -0.005); hinge.add(lid);
    const bez = new THREE.Mesh(new THREE.PlaneGeometry(w * .985, d * .975), new THREE.MeshBasicMaterial({ color: '#0d0b14' })); bez.position.set(0, d / 2, 0.0006); hinge.add(bez);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w * .93, d * .86), imgM(tex, .92)); scr.position.set(0, d / 2 + d * .01, 0.0012); hinge.add(scr);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.position.copy(V(...locB)); g.rotation.y = yaw * D; R.sc.add(g); return g;
  }
  function device(R, w, h, locB, rotB, tex) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.008, 3, 0.003), M('#16131f', .35)); body.castShadow = true; g.add(body);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w * .92, h * .94), imgM(tex, .95)); s.position.z = 0.0045; g.add(s);
    g.position.copy(V(...locB)); g.rotation.set(rotB[0] * D, rotB[2] * D, 0, 'YXZ'); R.sc.add(g); return g;
  }
  function plant(R, locB, s = 1) {
    R.cyl(0.06 * s, 0.1 * s, [locB[0], locB[1], locB[2] + 0.05 * s], M('#c96a42', .8), 0.045 * s);
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = (0.02 + rnd() * .03) * s;
      R.sph(0.035 * s, [locB[0] + Math.cos(a) * rr, locB[1] + Math.sin(a) * rr, locB[2] + (0.13 + rnd() * .12) * s], M('#3f8a4f', .6), [.45, .45, 1.6]); }
  }
  function camera(lens) { const c = new THREE.PerspectiveCamera(fovFromLens(lens), W / H, 0.05, 60); return c; }
  function comp(sc, cam, aperture) {
    const c = new EffectComposer(renderer); c.addPass(new RenderPass(sc, cam));
    const bok = new BokehPass(sc, cam, { focus: 3, aperture, maxblur: 0.008 }); c.addPass(bok); c.addPass(new OutputPass()); return { c, bok };
  }
  const CFG = await (await fetch('/s1path.json')).json();
  const CAM = await (await fetch('/cam.json')).json();
  const T = {
    reader: await loadTex('/screens/reader.png'), landing: await loadTex('/screens/landing.png'), library: await loadTex('/screens/library.png'),
    phone: await loadTex('/screens/phone.png'), tablet: await loadTex('/screens/tablet.png'),
    c07: await loadTex('/covers/07.png'), c08: await loadTex('/covers/08.png'),
    n: await Promise.all([0, 1, 2, 3, 4, 5].map(i => loadTex('/notif/n' + i + '.png')))
  };

  // ================= S1: bilik belajar siang =================
  const A = room('#b9b0e6', 0.35);
  {
    const { box, cyl, sph, plane, sc } = A;
    box([20, 20, .02], [0, 0, -.01], M('#6e4a36', .55));
    box([20, .05, 6], [0, 3.0, 3], M('#d8d2f2', .9));
    const purple = M('#5a43e0', .8);
    box([1.7, .03, 1.4], [0, 2.96, 1.5], purple);
    const _unused = 0; const top = new THREE.Mesh(new THREE.CircleGeometry(0.85, 96, 0, Math.PI), purple); top.position.copy(V(0, 2.944, 2.19)); top.receiveShadow = true; sc.add(top);
    // tulisan "belajar."
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
    g.font = '700 170px Poppins'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('belajar.', 512, 128);
    const wt = new THREE.CanvasTexture(c); wt.colorSpace = THREE.SRGBColorSpace;
    const word = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshBasicMaterial({ map: wt, transparent: true, toneMapped: false })); word.position.copy(V(0, 2.93, 2.3)); sc.add(word);
    box([.5, .03, .66], [1.25, 2.965, 1.95], M('#f4f1ea', .6));
    plane(.44, .6, [1.25, 2.948, 1.95], imgM(T.c07, .9));
    box([.7, .22, .03], [1.45, 2.88, 1.4], M('#f4f1ea', .6));
    ['#6049e8', '#b644c9', '#f2a7c8', '#2b2160', '#8640e4'].forEach((col, i) => box([.04, .16, .2 + (i % 2) * .04], [1.2 + i * .05, 2.86, 1.52 + (i % 2) * .02], M(col, .7)));
    cyl(.04, .12, [1.62, 2.86, 1.475], M('#5a43e0', .3));
    box([1.9, .8, .045], [0, 2.1, .75], M('#d8a875', .5), [0, 0, 0], .005);
    for (const x of [-.9, .9]) for (const y of [1.75, 2.45]) box([.04, .04, .73], [x, y, .365], M('#2a2238', .4));
    const dark = M('#16131f', .35);
    box([.22, .16, .01], [0, 2.3, .778], dark); box([.05, .03, .3], [0, 2.34, .92], dark);
    box([1.02, .03, .62], [0, 2.31, 1.2], dark, [0, 0, 0], .006);
    plane(.98, .6125, [0, 2.294, 1.2], imgM(T.reader, .95));
    A.cards = CFG.cards.map(([dx, dz], i) => {
      const g = new THREE.Group(); g.position.copy(V(dx, CFG.screen[1] - 0.012 - i * 0.004, CFG.screen[2] + dz));
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(CFG.cardW * 1.04, CFG.cardH * 1.12), new THREE.MeshBasicMaterial({ color: '#2b1f8f', transparent: true, opacity: .3, depthWrite: false }));
      sh.position.set(0.006, -0.008, -0.002); g.add(sh);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(CFG.cardW, CFG.cardH), new THREE.MeshBasicMaterial({ map: T.n[i], transparent: true, toneMapped: false }));
      g.add(m); g.scale.setScalar(0.001); g.userData.base = g.position.clone(); sc.add(g); return g;
    });
    box([.48, .15, .022], [0, 1.86, .784], M('#2b2160', .5), [0, 0, 0], .004);
    for (let r = 0; r < 4; r++) box([.44, .025, .006], [0, 1.81 + r * .033, .798], M('#e9e6f5', .6));
    sph(.03, [.36, 1.86, .785], M('#f4f1ea', .4), [1, 1.5, .45]);
    cyl(.045, .1, [.6, 1.95, .823], M('#5a43e0', .35));
    const tab = box([.24, .17, .008], [.58, 1.72, .777], dark, [0, 0, -12], .003);
    const ts = new THREE.Mesh(new THREE.PlaneGeometry(.16, .22), imgM(T.c08, .9)); ts.rotation.set(-Math.PI / 2, 0, Math.PI / 2); ts.position.y = .0045; tab.add(ts);
    ['#6049e8', '#f2a7c8', '#b644c9'].forEach((col, i) => box([.22, .3, .035], [-.5, 1.8, .79 + i * .036], M(col, .7), [0, 0, 8 - i * 6], .003));
    plant(A, [-.78, 2.3, .773], 1.2);
    cyl(.08, .02, [-1.45, 2.5, .01], M('#2a2238', .4)); cyl(.012, 1.45, [-1.45, 2.5, .73], M('#2a2238', .4));
    cyl(.22, .32, [-1.45, 2.5, 1.55], M('#ece8f5', .5), .17);
    for (let i = 0; i < 16; i++) { const s = box([.02, .08, 3.2], [-2.6, .6 + i * .18, 2.0], M('#ffffff', .9), [-18, 0, 0]); s.receiveShadow = false; }
    sc.add(new THREE.HemisphereLight('#efeaff', '#6e4a36', 0.9));
    sunLight(sc, new THREE.Vector3(-0.696, 0.616, 0.370), 3.4, '#ffe9cc', V(0, 2.2, 1.4), 3.5);
    const fill = new THREE.DirectionalLight('#e8e2ff', 0.8); fill.position.copy(V(0, -1.5, 2.4)); fill.target.position.copy(V(0, 2.3, 1.2)); sc.add(fill, fill.target);
  }
  A.cam = camera(32); A.comp = comp(A.sc, A.cam, 0.0018);

  // ================= S7: meja pelbagai peranti =================
  const Bm = room('#c8c0f0', 0.45);
  {
    const { box, cyl, sph, plane, sc } = Bm;
    box([20, 20, .02], [0, 0, -.01], M('#6e4a36', .55));
    box([20, .05, 6], [0, 2.4, 3], M('#c9c3ee', .9));
    box([4, 1.6, .05], [0, 1.55, .725], M('#b9824f', .45));
    box([1.3, .22, .025], [.55, 2.28, 1.72], M('#f4f1ea', .6));
    ['#6049e8', '#f2c14e', '#b644c9', '#e8558a', '#2b2160'].forEach((col, i) => box([.05, .17, .24], [.2 + i * .06, 2.27, 1.855], M(col, .7)));
    box([.48, .02, .36], [-.95, 2.37, 1.75], M('#f4f1ea', .6));
    plane(.44, .32, [-.95, 2.358, 1.75], imgM(T.landing, .85));
    laptop(Bm, [-.78, 1.55, .75], 14, T.landing);
    laptop(Bm, [0, 1.85, .75], 0, T.reader);
    laptop(Bm, [.78, 1.55, .75], -14, T.library);
    device(Bm, .22, .29, [-.36, 1.22, .9], [-12, 0, 8], T.tablet);
    device(Bm, .085, .17, [.4, 1.18, .84], [-14, 0, -8], T.phone);
    const nb = box([.24, .32, .025], [.05, .98, .763], M('#1f2a5c', .6), [0, 0, -14], .004);
    const band = new THREE.Mesh(new THREE.BoxGeometry(.025, .027, .322), M('#e8783a', .6)); band.position.x = .06; nb.add(band);
    cyl(.006, .18, [.27, .98, .76], M('#e8c25a', .4), null, [0, 90, 55]);
    cyl(.05, .11, [-1.25, 1.35, .805], M('#f2c14e', .5));
    ['#6049e8', '#e8558a', '#2b2160', '#3f8a4f', '#f4f1ea'].forEach((col, i) => cyl(.006, .18, [-1.25 + (i - 2) * .012, 1.35, .9], M(col, .5), null, [(i - 2) * 6, 0, 0]));
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) { const o = sph(.12, [-3 + rnd() * 4, -.5 + rnd() * 2.5, 3.2 + rnd()], M('#000000', 1), [1.0, .45, .1]); o.visible = true; o.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); o.castShadow = true; }
    sc.add(new THREE.HemisphereLight('#efeaff', '#6e4a36', 1.25));
    sunLight(sc, new THREE.Vector3(-0.353, 0.788, 0.504), 3.0, '#ffe6c4', V(0, 1.6, 1.0), 3.5);
    const fill = new THREE.DirectionalLight('#e8e2ff', 0.9); fill.position.copy(V(0, -1.2, 2.2)); fill.target.position.copy(V(0, 1.6, .9)); sc.add(fill, fill.target);
  }
  Bm.cam = camera(30); Bm.comp = comp(Bm.sc, Bm.cam, 0.0012);

  function renderRoom(R, comp) {
    const prevTM = renderer.toneMapping, prevExp = renderer.toneMappingExposure;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    comp.c.render();
    renderer.toneMapping = prevTM; renderer.toneMappingExposure = prevExp;
    return renderer.domElement;
  }
  return {
    // fb = nombor frem Blender (1..134)
    s1(fb) {
      const tsec = (fb - 1) / 30, K = CAM.s1[fb - 1];
      const P = V(...K.P), L = V(...K.L), lens = K.lens;
      A.cam.fov = fovFromLens(lens); A.cam.updateProjectionMatrix(); A.cam.position.copy(P); A.cam.lookAt(L);
      A.cards.forEach((g, i) => { const a = clamp((tsec - (CFG.cardT0 + i * CFG.cardDT)) / CFG.cardDur); g.scale.setScalar(Math.max(0.001, a > 0 ? back(a) : 0));
        g.position.copy(g.userData.base).add(V(0, -CFG.cardFwd * (1 - Math.pow(1 - a, 3)), 0)); });
      A.comp.bok.uniforms.focus.value = P.distanceTo(V(0, 2.29, 1.2));
      return renderRoom(A, A.comp);
    },
    s7(fb) {
      const K = CAM.s7[fb - 1];
      Bm.cam.fov = fovFromLens(K.lens); Bm.cam.updateProjectionMatrix();
      Bm.cam.position.copy(V(...K.P)); Bm.cam.lookAt(V(...K.L));
      Bm.comp.bok.uniforms.focus.value = Bm.cam.position.distanceTo(V(...K.L));
      return renderRoom(Bm, Bm.comp);
    }
  };
}
