import * as THREE from 'three';
import { FBXLoader } from './node_modules/three/examples/jsm/loaders/FBXLoader.js';
import * as SkeletonUtils from './node_modules/three/examples/jsm/utils/SkeletonUtils.js';

const texL = new THREE.TextureLoader();
const PEND=[];function tx(p) { const t = texL.load(p); PEND.push(new Promise(r=>{const i=setInterval(()=>{if(t.image&&t.image.complete){clearInterval(i);r()}},50)})); t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; return t; }

const DEFS = {
  student: { fbx: 'assets/Male_Child_01/Male_Child_01.fbx', body: 'assets/Male_Child_01/uniform_body.png', head: 'assets/Male_Child_01/head_tan.png' },
  adult: { fbx: 'assets/Male_Adult_05/Male_Adult_05.fbx', body: 'assets/Male_Adult_05/m009_body_color.png', head: 'assets/Male_Adult_05/m009_head_color.png', op: 'assets/Male_Adult_05/m009_opacity_color.png' },
  adult2: { fbx: 'assets/Male_Adult_01/Male_Adult_01.fbx', body: 'assets/Male_Adult_01/m002_body_color.png', head: 'assets/Male_Adult_01/m002_head_color.png', op: 'assets/Male_Adult_01/m002_opacity_color.png' },
};
export const CH = {};
export async function loadChars() {
  const loader = new FBXLoader();
  for (const [k, d] of Object.entries(DEFS)) {
    const obj = await loader.loadAsync(d.fbx);
    const body = tx(d.body), head = tx(d.head), op = d.op ? tx(d.op) : null;
    const names = [];
    obj.traverse(o => {
      if (o.isMesh) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const nm = mats.map(m => {
          const n = (m.name || '').toLowerCase(); names.push(n);
          let map = body, transparent = false, alphaTest = 0;
          if (n.includes('head')) map = head;
          if (n.includes('opacity') || n.includes('hair') || n.includes('lash')) { map = op || head; transparent = true; alphaTest = .4; }
          return new THREE.MeshStandardMaterial({ map, roughness: .75, metalness: 0, transparent, alphaTest, side: transparent ? THREE.DoubleSide : THREE.FrontSide });
        });
        o.material = Array.isArray(o.material) ? nm : nm[0];
        o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      }
    });
    obj.scale.setScalar(0.01); // cm -> m
    CH[k] = { src: obj, names };
  }
  await Promise.all(PEND);
  return CH;
}
export function bones(o) { const b = {}; o.traverse(x => { if (x.isBone) b[x.name] = x; }); return b; }
export function clone(k) { const c = SkeletonUtils.clone(CH[k].src); c.userData.b = bones(c); return c; }
// pose helpers: rotate bone by euler deltas (radians) relative to bind pose
export function pose(c, spec) {
  const b = c.userData.b;
  if (!c.userData.bind) { c.userData.bind = {}; for (const n in b) c.userData.bind[n] = b[n].quaternion.clone(); }
  for (const n in b) b[n].quaternion.copy(c.userData.bind[n]);
  for (const [n, e] of Object.entries(spec)) {
    const bone = Object.values(b).find(x => x.name.endsWith(n));
    if (!bone) continue;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0] || 0, e[1] || 0, e[2] || 0, 'XYZ'));
    bone.quaternion.multiply(q);
  }
}
// bake a posed skinned character into static meshes (for instancing)
export function bake(c) {
  c.updateMatrixWorld(true);
  const out = [];
  c.traverse(o => {
    if (o.isSkinnedMesh) {
      o.skeleton.update();
      const g = o.geometry.clone(); const pos = g.attributes.position; const v = new THREE.Vector3();
      const inv = new THREE.Matrix4().copy(c.matrixWorld).invert();
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(o.geometry.attributes.position, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); }
      g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.computeVertexNormals();
      out.push({ geo: g, mat: o.material });
    }
  });
  return out;
}
export function boneNames(k) { return Object.keys(bones(CH[k].src)); }
