// Set pieces for a Bloxburg-like suburb, in metres. Each returns a THREE.Group (or Mesh) you position and add.
//   street({ length }) grass + road + sidewalks + kerbs (runs along z)   house({ wall, roof, trim, door })
//   tree() pine() fence(len) car(color) lamppost()   bedroom()   jar(n) glowStar() glowLight(color, power)
import * as THREE from 'three';
import { haloTexture } from './blocky.js';

export const GOLD = 0xffd84a;
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
const shade = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); return m; };
export function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'number' || typeof mat === 'string' ? std(mat) : mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const noise = (g, w, h, a = 0.06, n = 4000) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };

export function street({ length = 120, roadW = 7, walkW = 2.2 } = {}) {
  const g = new THREE.Group();
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), std('#fff', { map: canvasTex(256, 256, (c, w) => { c.fillStyle = '#4fae3a'; c.fillRect(0, 0, w, w); noise(c, w, w, 0.08, 6000); }, [60, 60]) }));
  grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; g.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(roadW, length), std('#fff', { roughness: 0.9, map: canvasTex(128, 512, (c, w, h) => {
    c.fillStyle = '#4a4e57'; c.fillRect(0, 0, w, h); noise(c, w, h, 0.07, 3000);
    c.fillStyle = '#e9e4d2'; for (let y = 0; y < h; y += 64) c.fillRect(w / 2 - 3, y + 8, 6, 34);
  }, [1, length / 12]) }));
  road.rotation.x = -Math.PI / 2; road.position.y = 0.01; road.receiveShadow = true; g.add(road);
  [-1, 1].forEach(s => {
    g.add(box(0.25, 0.15, length, '#cfcac0', s * (roadW / 2 + 0.12), 0.075, 0));                 // kerb
    g.add(box(walkW, 0.12, length, '#d9d5cc', s * (roadW / 2 + 0.25 + walkW / 2), 0.06, 0));    // sidewalk
  });
  return g;
}

export function house({ wall = '#f1e6c8', roof = '#b8473a', trim = '#ffffff', shutter = '#b3262b', door = '#2f6fbf', w = 8, d = 7, floors = 2 } = {}) {
  const g = new THREE.Group(), h = floors * 2.9;
  const sidingTex = canvasTex(128, 128, (c, x) => { c.fillStyle = wall; c.fillRect(0, 0, x, x); c.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < x; y += 16) c.fillRect(0, y, x, 3); }, [w / 2, h / 2]);
  g.add(box(w, h, d, std('#fff', { map: sidingTex }), 0, h / 2, 0));
  // gable roof: a triangular prism
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.5, 0), new THREE.Vector2(w / 2 + 0.5, 0), new THREE.Vector2(0, 2.6)]);
  const r = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d + 1, bevelEnabled: false }), std(roof, { roughness: 0.85 }));
  r.position.set(0, h, -d / 2 - 0.5); g.add(r);
  const win = (x, y) => {
    g.add(box(1.5, 1.6, 0.12, trim, x, y, d / 2 + 0.05));
    g.add(box(1.2, 1.3, 0.14, std('#8fc4ee', { roughness: 0.15, metalness: 0.1, emissive: 0x223344, emissiveIntensity: 0.3 }), x, y, d / 2 + 0.06));
    g.add(box(0.06, 1.3, 0.16, trim, x, y, d / 2 + 0.07)); g.add(box(1.2, 0.06, 0.16, trim, x, y, d / 2 + 0.07));
    [-1, 1].forEach(s => g.add(box(0.5, 1.6, 0.1, shutter, x + s * 1.05, y, d / 2 + 0.05)));
  };
  for (let f = 0; f < floors; f++) [-w / 4 - 0.5, w / 4 + 0.5].forEach((x, i) => { if (!(f === 0 && i === 0)) win(x, 1.6 + f * 2.9); });
  // door + porch
  g.add(box(1.2, 2.2, 0.12, door, -w / 4 - 0.5, 1.1, d / 2 + 0.06));
  g.add(box(1.5, 2.4, 0.1, trim, -w / 4 - 0.5, 1.2, d / 2 + 0.03));
  g.add(box(3.6, 0.25, 2, '#d8d2c6', -w / 4 - 0.5, 0.12, d / 2 + 1));
  g.add(box(3.8, 0.18, 2.2, trim, -w / 4 - 0.5, 2.8, d / 2 + 1.05));
  [-1, 1].forEach(s => g.add(box(0.18, 2.6, 0.18, trim, -w / 4 - 0.5 + s * 1.6, 1.4, d / 2 + 1.9)));
  return shade(g);
}

export function tree(scale = 1) {
  const g = new THREE.Group(), leaf = std('#3f9a3a', { roughness: 0.9 });
  g.add(box(0.45, 3, 0.45, '#6b4a2e', 0, 1.5, 0));
  [[0, 3.6, 0, 1.6], [1, 3.3, 0.3, 1.1], [-1, 3.4, -0.2, 1.2], [0.2, 4.4, -0.4, 1.1], [-0.4, 3.1, 0.9, 1.0]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), leaf); s.position.set(x, y, z); g.add(s);
  });
  g.scale.setScalar(scale); return shade(g);
}
export function pine(scale = 1) {
  const g = new THREE.Group(), m = std('#2f7a3a', { roughness: 0.9 });
  g.add(box(0.3, 1.2, 0.3, '#5a3a22', 0, 0.6, 0));
  [[1.6, 2.2, 1.6], [1.2, 1.9, 2.8], [0.8, 1.6, 3.9]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), m); c.position.y = y; g.add(c); });
  g.scale.setScalar(scale); return shade(g);
}
export function fence(length = 8) {
  const g = new THREE.Group(), m = std('#f4f2ec');
  for (let x = -length / 2; x <= length / 2; x += 0.45) { g.add(box(0.16, 1.0, 0.06, m, x, 0.5, 0)); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 4), m); tip.position.set(x, 1.09, 0); tip.rotation.y = Math.PI / 4; g.add(tip); }
  [0.3, 0.75].forEach(y => g.add(box(length + 0.2, 0.1, 0.05, m, 0, y, -0.05)));
  return shade(g);
}
export function car(color = '#2b62d9') {
  const g = new THREE.Group(), body = std(color, { roughness: 0.35, metalness: 0.2 }), glass = std('#1f2a36', { roughness: 0.1, metalness: 0.3 });
  g.add(box(1.9, 0.75, 4.2, body, 0, 0.7, 0));
  g.add(box(1.7, 0.65, 2.2, body, 0, 1.38, -0.3));
  g.add(box(1.72, 0.5, 2.0, glass, 0, 1.4, -0.3));
  [-1, 1].forEach(s => [-1.35, 1.35].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 16), std('#1a1a1a')); w.rotation.z = Math.PI / 2; w.position.set(s * 0.92, 0.38, z); g.add(w); }));
  [-0.6, 0.6].forEach(x => g.add(box(0.4, 0.2, 0.05, std('#fff8d8', { emissive: 0xfff2c0, emissiveIntensity: 0.6 }), x, 0.8, 2.11)));
  return shade(g);
}
export function lamppost() {
  const g = new THREE.Group();
  g.add(box(0.14, 4, 0.14, '#2c2f36', 0, 2, 0));
  g.add(box(0.7, 0.1, 0.14, '#2c2f36', 0.3, 4, 0));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), std('#fff3c8', { emissive: 0xffe9a8, emissiveIntensity: 1.5 }));
  bulb.position.set(0.6, 3.85, 0); g.add(bulb);
  return shade(g);
}

// a warm pool of light that also blooms: point light + additive halo sprite
export function glowLight(color = GOLD, power = 6, size = 0.4, dist = 6) {
  const g = new THREE.Group();
  const l = new THREE.PointLight(color, power, dist, 2); g.add(l);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.35 }));
  s.scale.setScalar(size); g.add(s);
  g.userData = { light: l, sprite: s };
  return g;
}

export function glowStar(size = 0.18) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? size * 0.45 : size, a = Math.PI / 2 + i * Math.PI / 5; i ? sh.lineTo(r * Math.cos(a), r * Math.sin(a)) : sh.moveTo(r * Math.cos(a), r * Math.sin(a)); }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: size * 0.3, bevelEnabled: true, bevelSize: size * 0.06, bevelThickness: size * 0.06, bevelSegments: 2 }),
    std(0xffc23a, { emissive: 0xffb020, emissiveIntensity: 0.75, roughness: 0.35 }));
  m.geometry.center(); return m;
}

// a glass jar holding n glowing stars, lit from inside
export function jar(n = 30) {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.y = 0.21; g.add(glass);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 32), std('#c9a46a')); lid.position.y = 0.45; g.add(lid);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const s = glowStar(0.045); s.position.set((rnd() - 0.5) * 0.2, 0.04 + rnd() * 0.3 * Math.min(1, n / 30), (rnd() - 0.5) * 0.2); s.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); g.add(s); }
  const glow = glowLight(GOLD, 1.2, 0.4, 4); glow.position.y = 0.2; g.add(glow);
  g.userData.glow = glow;
  return g;
}

// a cosy bedroom, 5 x 5 m, open towards +z (where the camera goes). bed against the back wall, nightstand on its left.
export function bedroom({ wallA = '#d98aa0', wallB = '#c9718a', bedColor = '#e8375f' } = {}) {
  const g = new THREE.Group();
  const wp = canvasTex(128, 128, (c, w) => { c.fillStyle = wallA; c.fillRect(0, 0, w, w); c.fillStyle = wallB; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 12, w); }, [6, 3]);
  const floor = canvasTex(256, 256, (c, w) => { for (let y = 0; y < w; y += 32) { c.fillStyle = (y / 32) % 2 ? '#a5683a' : '#b5784a'; c.fillRect(0, y, w, 32); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, y, w, 2); c.fillRect((y * 7) % w, y, 2, 32); } noise(c, w, w, .05); }, [3, 3]);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), std('#fff', { map: floor })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const wall = std('#fff', { map: wp });
  g.add(box(6, 3.2, 0.2, wall, 0, 1.6, -3));
  g.add(box(0.2, 3.2, 6, wall, -3, 1.6, 0));
  g.add(box(6, 0.2, 6, std('#3a2a26'), 0, 3.2, 0));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), std('#d63fae', { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.6, 0.01, 0.8); rug.receiveShadow = true; g.add(rug);
  // bed
  g.add(box(1.9, 0.45, 2.6, '#e9dfcf', 0.3, 0.3, -1.6));
  g.add(box(1.95, 0.25, 2.1, bedColor, 0.3, 0.62, -1.35));
  g.add(box(1.4, 0.18, 0.45, '#ffffff', 0.3, 0.62, -2.6));
  g.add(box(2.1, 1.1, 0.15, '#d8c8a8', 0.3, 0.55, -2.92));
  // nightstand + lamp
  g.add(box(0.7, 0.65, 0.55, '#d9c9a2', -1.25, 0.33, -2.5));
  g.add(box(0.5, 0.18, 0.05, '#c6b48c', -1.25, 0.42, -2.2));
  const shade_ = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.25, 20, 1, true), std('#fff4d8', { emissive: 0xffd08a, emissiveIntensity: 0.9, side: THREE.DoubleSide }));
  shade_.position.set(-1.45, 0.95, -2.62); g.add(shade_);
  g.add(box(0.05, 0.3, 0.05, '#555', -1.45, 0.8, -2.62));
  const lamp = glowLight(0xffc27a, 2.5, 0.3, 6); lamp.position.set(-1.45, 0.98, -2.55); g.add(lamp);
  return shade(g);
}
