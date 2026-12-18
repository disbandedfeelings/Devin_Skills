// A Roblox R6-style blocky avatar, built in studs and scaled to metres (1 stud = 0.28 m, an adult is ~1.45 m).
//   const kid = makeAvatar({ shirt: '#e8459a', pants: '#2a52be', hair: '#4a2a1a', hairStyle: 'long', bow: '#ff6fae', print: 'star', scale: 0.8 })
//   kid.setPose({ rArm: [150, 20] }); kid.setFace('o'); kid.setGlow(1); scene.add(kid.root)
// Faces: smile grin happy o sad cry worry sleep. Hair: short long bun spiky none. Prints: star heart none.
// Pose angles in degrees: arms/legs [forward raise, outward], head [nod down, turn left], body [lean forward, turn left].
import * as THREE from 'three';

const S = 0.28;
const GOLD = new THREE.Color(0xffd84a);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// ---------- faces: a decal over the front 103 degrees of the head ----------
const faceCache = {};
export function faceTexture(kind) {
  if (faceCache[kind]) return faceCache[kind];
  return faceCache[kind] = canvasTex(512, 256, (g, w) => {
    g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#111';
    const ex = [w / 2 - 62, w / 2 + 62], ey = 100;
    const ovalEyes = (ry = 26) => ex.forEach(x => { g.beginPath(); g.ellipse(x, ey, 13, ry, 0, 0, 7); g.fill(); });
    const arc = (y, r, a0, a1, lw = 9) => { g.lineWidth = lw; g.beginPath(); g.arc(w / 2, y, r, a0, a1); g.stroke(); };
    const brows = (tilt) => ex.forEach((x, i) => { const s = i ? 1 : -1; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 24, 52 + tilt * s * -1); g.lineTo(x + 24, 52 + tilt * s); g.stroke(); });
    switch (kind) {
      case 'grin': ovalEyes(); g.beginPath(); g.moveTo(w / 2 - 60, 150); g.quadraticCurveTo(w / 2, 245, w / 2 + 60, 150); g.closePath(); g.fill(); break;
      case 'happy': ex.forEach(x => { g.lineWidth = 9; g.beginPath(); g.arc(x, ey + 12, 20, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }); arc(140, 52, 0.2, Math.PI - 0.2); break;
      case 'o': // wide outlined eyes with pupils, small round mouth: shock
        ex.forEach(x => { g.fillStyle = '#f4ead2'; g.beginPath(); g.ellipse(x, ey, 30, 34, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, ey + 4, 12, 0, 7); g.fill(); });
        brows(-6); g.beginPath(); g.ellipse(w / 2, 190, 16, 22, 0, 0, 7); g.fill(); break;
      case 'sad': ovalEyes(22); brows(8); arc(225, 46, Math.PI + 0.45, -0.45); break;
      case 'cry': ex.forEach(x => { g.lineWidth = 9; g.beginPath(); g.arc(x, ey - 6, 20, 0.2, Math.PI - 0.2); g.stroke(); }); brows(9); arc(228, 44, Math.PI + 0.5, -0.5);
        g.fillStyle = '#5ab4ff'; ex.forEach(x => { g.beginPath(); g.ellipse(x + 6, ey + 48, 8, 20, 0, 0, 7); g.fill(); }); break;
      case 'worry': ovalEyes(24); brows(7); g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2 - 34, 196); g.quadraticCurveTo(w / 2 - 12, 182, w / 2, 192); g.quadraticCurveTo(w / 2 + 14, 202, w / 2 + 34, 188); g.stroke(); break;
      case 'sleep': ex.forEach(x => { g.lineWidth = 8; g.beginPath(); g.arc(x, ey - 10, 18, 0.3, Math.PI - 0.3); g.stroke(); }); arc(150, 24, 0.3, Math.PI - 0.3, 7); break;
      default: ovalEyes(); arc(120, 60, 0.35, Math.PI - 0.35); // smile: the classic
    }
  });
}

function shirtTexture(color, print) {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = color; g.fillRect(0, 0, w, w);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, w - 30, w, 30);           // hem shadow
    if (print === 'star') {
      g.fillStyle = '#ffd23a'; g.strokeStyle = '#8a5a00'; g.lineWidth = 3; g.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 62, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(w / 2 + r * Math.cos(a), 112 + r * Math.sin(a)); }
      g.closePath(); g.fill(); g.stroke();
    } else if (print === 'heart') {
      g.fillStyle = '#ff3b6b'; g.beginPath(); g.moveTo(w / 2, 160); g.bezierCurveTo(40, 90, 90, 30, w / 2, 80); g.bezierCurveTo(166, 30, 216, 90, w / 2, 160); g.fill();
    }
  });
}

const box = (w, h, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = m.receiveShadow = true; return m; };

function headGeometry() { // a cylinder with rounded rims, like the classic Roblox head
  const pts = [], r = 0.62, h = 1.2, k = 0.22;
  pts.push(new THREE.Vector2(0, 0));
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r - k + k * Math.cos(a), k + k * Math.sin(a))); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r - k + k * Math.cos(a), h - k + k * Math.sin(a))); }
  pts.push(new THREE.Vector2(0, h));
  return new THREE.LatheGeometry(pts, 40);
}

export function makeAvatar({ skin = '#f5cd30', shirt = '#e0403a', pants = '#2b4a8a', sleeves = null, hair = '#3a2414', hairStyle = 'short', bow = null, print = 'none', face = 'smile', scale = 1 } = {}) {
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0, ...o });
  const mats = { skin: std(skin), shirt: std(shirt), sleeve: std(sleeves || shirt), pants: std(pants), hair: std(hair, { roughness: 0.8 }) };
  const front = std('#fff', { map: shirtTexture(shirt, print) });
  const all = [...Object.values(mats), front];

  const root = new THREE.Group();             // feet at y = 0, facing +z
  const body = new THREE.Group(); root.add(body); body.scale.setScalar(S * scale);
  const pelvis = new THREE.Group(); pelvis.position.y = 2; body.add(pelvis);
  const torso = box(2, 2, 1, [mats.shirt, mats.shirt, mats.shirt, mats.shirt, front, mats.shirt]); torso.position.y = 1; pelvis.add(torso);
  const j = {};
  const limb = (name, x, y, mat, lenDown, parent) => {
    const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g);
    const m = box(1, 2, 1, mat); m.position.y = -lenDown; g.add(m); j[name] = g; return g;
  };
  limb('lArm', 1.5, 1.5, [mats.sleeve, mats.sleeve, mats.sleeve, mats.skin, mats.sleeve, mats.sleeve], 0.5, pelvis);
  limb('rArm', -1.5, 1.5, [mats.sleeve, mats.sleeve, mats.sleeve, mats.skin, mats.sleeve, mats.sleeve], 0.5, pelvis);
  limb('lLeg', 0.5, 0, mats.pants, 1, body);
  limb('rLeg', -0.5, 0, mats.pants, 1, body);
  j.lLeg.position.y = j.rLeg.position.y = 2;

  const neck = new THREE.Group(); neck.position.y = 2; pelvis.add(neck); j.head = neck;
  const head = new THREE.Mesh(headGeometry(), mats.skin); head.castShadow = true; neck.add(head);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTexture(face), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
  const decal = new THREE.Mesh(new THREE.CylinderGeometry(0.625, 0.625, 0.9, 24, 1, true, -0.9, 1.8), faceMat);
  decal.position.y = 0.6; neck.add(decal);
  all.push(faceMat);

  // hair
  const hg = new THREE.Group(); neck.add(hg);
  if (hairStyle !== 'none') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.72, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.hair);
    cap.scale.set(1, 0.85, 1.02); cap.position.y = 0.92; cap.castShadow = true; hg.add(cap);
    const fringe = box(1.25, 0.32, 0.25, mats.hair); fringe.position.set(0, 1.12, 0.55); fringe.rotation.x = 0.25; hg.add(fringe);
    if (hairStyle === 'long') { const back = box(1.45, 1.6, 0.45, mats.hair); back.position.set(0, 0.45, -0.42); hg.add(back);
      [-1, 1].forEach(s => { const side = box(0.3, 1.2, 0.9, mats.hair); side.position.set(0.66 * s, 0.55, -0.1); hg.add(side); }); }
    if (hairStyle === 'bun') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 12), mats.hair); b.position.set(0, 1.55, -0.25); hg.add(b); }
    if (hairStyle === 'spiky') for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 6), mats.hair); const a = i / 7 * Math.PI * 2; c.position.set(Math.sin(a) * 0.35, 1.45, Math.cos(a) * 0.35 - 0.05); c.rotation.set(Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6); hg.add(c); }
  }
  if (bow) { const bm = std(bow); [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), bm); l.scale.set(1.3, 0.8, 0.6); l.position.set(0.4 + 0.2 * s, 1.42, 0.25); hg.add(l); }); all.push(bm); }

  // glow halo (the "angel" look): an additive sprite behind the body
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: GOLD, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  halo.scale.set(2.6 * scale, 3.4 * scale, 1); halo.position.y = 0.8 * scale; root.add(halo);
  const base = all.map(m => m.color.clone());

  const R = d => d * Math.PI / 180;
  const api = {
    root, j, halo,
    setPose({ lArm = [0, 0], rArm = [0, 0], lLeg = [0, 0], rLeg = [0, 0], head = [0, 0], body = [0, 0] } = {}) {
      j.lArm.rotation.set(-R(lArm[0]), 0, R(lArm[1])); j.rArm.rotation.set(-R(rArm[0]), 0, -R(rArm[1]));
      j.lLeg.rotation.set(-R(lLeg[0]), 0, R(lLeg[1])); j.rLeg.rotation.set(-R(rLeg[0]), 0, -R(rLeg[1]));
      j.head.rotation.set(R(head[0]), R(head[1]), 0);
      pelvis.rotation.set(R(body[0]), R(body[1]), 0);
    },
    setFace(kind) { faceMat.map = faceTexture(kind); faceMat.needsUpdate = true; },
    // 0 = normal, 1 = the whole avatar is glowing gold
    setGlow(k) {
      all.forEach((m, i) => { m.color.copy(base[i]).lerp(GOLD, k * 0.85); m.emissive = GOLD; m.emissiveIntensity = k * 2.2; });
      halo.material.opacity = k * 0.9;
    },
  };
  api.setPose();
  return api;
}

let _halo;
export function haloTexture() {
  return _halo ||= canvasTex(256, 256, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
}

// ---------- motion presets (pure functions of time, so a render can start mid-shot) ----------
export const walk = (t, speed = 1, swing = 32) => { const s = Math.sin(t * 7 * speed) * swing; return { lArm: [s, 3], rArm: [-s, 3], lLeg: [-s, 0], rLeg: [s, 0] }; };
export const run = (t, speed = 1) => ({ ...walk(t, speed * 1.6, 60), body: [10, 0] });
export const wave = (t) => ({ rArm: [165, 18 + Math.sin(t * 10) * 16], lArm: [0, 4] });
export const idle = (t) => ({ lArm: [Math.sin(t * 1.3) * 2, 4], rArm: [Math.sin(t * 1.3 + 1) * 2, 4], head: [Math.sin(t * 0.9) * 2, Math.sin(t * 0.6) * 4] });
export const hold = () => ({ lArm: [70, -8], rArm: [70, -8] });  // both hands out in front, cupping something
// shortcut: walk() has no foot planting; keep walkers moving ~0.9 m/s at speed 1, or frame them from the waist up
