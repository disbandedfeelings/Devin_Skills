// THE EDIT. Demo: "Kindness stars" (original, 15.4 s). Replace CAPTIONS/DURATION with `python captions.py audio/vo.words.json`,
// then write one shot per phrase. A shot's build({ makeStage }) returns { scene, camera, update(t) }; update gets time inside
// the shot and may return { dof, bloom, exposure, vignette }. update must depend only on t (renders can start mid-shot).
import * as THREE from 'three';
import { kf, cam, place, shake, easeOut, easeInOut, range } from './anim.js';
import { makeAvatar, walk, wave, idle, hold } from './blocky.js';
import { street, house, tree, pine, fence, car, lamppost, glowStar, glowLight, jar, bedroom, GOLD } from './world.js';

export const CAPTIONS = [
  [0.00, 'In'], [0.24, 'my'], [0.40, 'town'], [0.96, 'every'], [1.20, 'time'], [1.44, 'you'], [1.60, 'do'], [1.84, 'something'], [2.16, 'kind'],
  [2.80, 'a'], [2.96, 'golden'], [3.44, 'star'], [3.76, 'falls'], [4.08, 'from'], [4.24, 'the'], [4.40, 'sky'],
  [4.96, 'My'], [5.12, 'little'], [5.36, 'sister'], [5.76, 'Mia'], [6.16, 'caught'], [6.40, 'her'], [6.48, 'first'], [6.72, 'one'], [7.04, 'when'], [7.20, 'she'], [7.36, 'was'], [7.52, 'six'],
  [8.00, 'She'], [8.24, 'keeps'], [8.48, 'them'], [8.72, 'all'], [8.88, 'in'], [8.96, 'a'], [9.12, 'jar'], [9.44, 'next'], [9.60, 'to'], [9.76, 'her'], [9.92, 'bed'],
  [10.32, 'Tonight'], [10.80, 'it'], [10.96, 'has'], [11.12, 'ninety-nine'],
  [11.92, 'And'], [12.08, 'nobody'], [12.48, 'knows'], [12.80, 'what'], [13.04, 'happens'], [13.36, 'at'], [13.52, 'one'], [13.68, 'hundred', 14.62],
];
export const DURATION = 15.42;
// white flashes [rise start, full, hold end, gone] and dips to black, same shape
export const FLASHES = [[4.36, 4.44, 4.62, 5.15], [14.45, 14.55, 14.9, 15.42]];
export const FADES = [];

const MIA = { shirt: '#e8459a', print: 'star', pants: '#2a52be', hair: '#4a2a1a', hairStyle: 'long', bow: '#ff6fae', scale: 0.78 };
const BOY = { shirt: '#e8742a', pants: '#26324a', hair: '#24160c', hairStyle: 'spiky', scale: 0.8 };

// the street: houses both sides facing the road (road runs along z), trees, fences, parked cars, lamps
function town(scene) {
  scene.add(street({ length: 160 }));
  const walls = ['#f1e6c8', '#dfe8f0', '#f3d9c4', '#e6efd9', '#f6efe0'], roofs = ['#b8473a', '#4d5d7a', '#8a4a3a', '#3f6e4a', '#a0522d'];
  for (let i = 0; i < 7; i++) [-1, 1].forEach(s => {
    const h = house({ wall: walls[(i + (s > 0)) % 5], roof: roofs[(i * 2 + (s > 0)) % 5], door: s > 0 ? '#2f6fbf' : '#3a8a4a' });
    h.position.set(s * 13, 0, 8 - i * 12); h.rotation.y = -s * Math.PI / 2; scene.add(h);
    const tr = i % 2 ? tree(0.9 + (i % 3) * 0.1) : pine(1.1); tr.position.set(s * 8.2, 0, 3 - i * 12); scene.add(tr);
    const f = fence(7); f.position.set(s * 7.4, 0, 8.5 - i * 12); f.rotation.y = Math.PI / 2; scene.add(f);
    if (i % 2 === 0) { const l = lamppost(); l.position.set(s * 5.2, 0, 2 - i * 12); l.rotation.y = s > 0 ? Math.PI : 0; scene.add(l); }
  });
  [['#2b62d9', -2.4, -6], ['#d9342b', 2.4, -16], ['#e8e8e8', -2.4, -30], ['#2b8a5a', 2.4, -40]].forEach(([c, x, z]) => { const k = car(c); k.position.set(x, 0, z); scene.add(k); });
}

// 0 - wide establishing: a slow push down the street, low warm sun
function sTown({ makeStage }) {
  const scene = makeStage({ sky: 'day', sunDir: [-14, 9, 6], shadowSize: 40 });
  scene.userData.key.target.position.set(0, 0, -15);
  town(scene);
  const walker = makeAvatar(BOY); walker.root.position.set(4.6, 0.12, -4); walker.root.rotation.y = Math.PI; scene.add(walker.root);
  const camera = cam(42);
  return { scene, camera, update(t) {
    walker.setPose(walk(t)); walker.root.position.z = -4 - t * 0.9;
    place(camera, [kf(t, [[0, 1.2], [2.8, 0.8]]), 2.2, kf(t, [[0, 18], [2.8, 13.5]])], [0, 1.2, -20]);
    return { bloom: 0.55 };
  } };
}

// 1 - low angle: a golden star drops out of the sky into a boy's hands; white flash on "sky"
function sStarFalls({ makeStage }) {
  const scene = makeStage({ sky: 'day', sunDir: [-6, 4, 5] });
  town(scene);
  const boy = makeAvatar(BOY); boy.root.position.set(4.6, 0.12, 0); boy.root.rotation.y = -0.3; scene.add(boy.root);
  const star = glowStar(0.11); const glow = glowLight(GOLD, 0.4, 0.3, 5); star.add(glow); scene.add(star);
  const camera = cam(40);
  const T = 1.55;   // landing time inside the shot (= 4.35 s, just before the flash)
  return { scene, camera, update(t) {
    const k = easeOut(range(t, 0, T));
    const hand = new THREE.Vector3(4.6 - 0.09, 0.72, 0.3);
    star.position.set(hand.x + (1 - k) * 1.5, hand.y + (1 - k) * 7, hand.z - (1 - k) * 1.2);
    star.rotation.set(t * 3, t * 4, 0);
    glow.userData.light.intensity = 0.4 + Math.max(0, 1 - Math.abs(t - T) * 3) * 2;
    boy.setPose(t < T - 0.6 ? { ...idle(t), head: [-25, 0] } : { ...hold(), head: [-10 + 15 * range(t, T - 0.6, T), 0] });
    boy.setFace(t < T ? 'o' : 'happy');
    const s = shake(t, 0.6);
    place(camera, [5.6 + s[0], 0.45 + s[1], 1.9], [4.5, kf(t, [[0, 1.9], [T, 1.0]]), 0]);
    return { bloom: 0.8 };
  } };
}

// 2 - Mia in her front yard holding her first star, push in on her face
function sMia({ makeStage }) {
  const scene = makeStage({ sky: 'day', sunDir: [-5, 5, 6] });
  town(scene);
  const mia = makeAvatar(MIA); mia.root.position.set(-6.6, 0, -1.0); mia.root.rotation.y = Math.PI / 2 - 0.35; scene.add(mia.root);
  const star = glowStar(0.08); const glow = glowLight(GOLD, 0.25, 0.22, 3); star.add(glow); scene.add(star);
  const camera = cam(34);
  return { scene, camera, update(t) {
    mia.setPose(t < 1.6 ? hold() : { ...hold(), head: [-8, 0] });
    mia.setFace(t < 1.2 ? 'o' : 'grin');
    mia.root.updateMatrixWorld(true);
    star.position.copy(mia.root.localToWorld(new THREE.Vector3(0, 0.74 + Math.sin(t * 3) * 0.02, 0.33)));
    star.rotation.set(0.2, t * 1.5, 0);
    const d = kf(t, [[0, 2.3], [3.05, 1.55]], easeInOut);
    const f = mia.root.localToWorld(new THREE.Vector3(0.25, 0.95, d));
    place(camera, [f.x, f.y, f.z], mia.root.localToWorld(new THREE.Vector3(0, 0.88, 0)).toArray());
    return { dof: { focus: d, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.7 };
  } };
}

// bedroom stage shared by the last three shots: Mia sits on the bed edge, the jar glows on the nightstand
function room(makeStage, n = 99) {
  const scene = makeStage({ interior: true, sky: 'dusk', sunDir: [4, 5, 4], sun: 0.7, sunColor: 0xff9e7a, shadowSize: 5, ambient: 0.45 });
  scene.add(bedroom());
  const mia = makeAvatar(MIA); mia.root.position.set(0.25, 0.31, -0.55); mia.root.rotation.y = -0.35; scene.add(mia.root);
  const j = jar(Math.min(60, n)); j.position.set(-1.12, 0.655, -2.42); scene.add(j);
  return { scene, mia, jar: j };
}
const sit = (extra = {}) => ({ lLeg: [90, 2], rLeg: [90, 2], lArm: [25, 6], rArm: [25, 6], ...extra });

// 3 - wide bedroom, slow drift
function sBedroom({ makeStage }) {
  const { scene, mia } = room(makeStage);
  const camera = cam(44);
  return { scene, camera, update(t) {
    mia.setPose(sit({ head: [10, 35] })); mia.setFace('smile');
    place(camera, [kf(t, [[0, 2.2], [2.3, 1.8]]), 1.55, kf(t, [[0, 2.8], [2.3, 2.5]])], [-0.5, 0.7, -1.7]);
    return { bloom: 0.7, vignette: 0.62 };
  } };
}

// 4 - insert on the jar, slow push in, shallow focus
function sJar({ makeStage }) {
  const { scene } = room(makeStage);
  const camera = cam(30);
  return { scene, camera, update(t) {
    const d = kf(t, [[0, 1.35], [1.6, 1.1]], easeInOut);
    place(camera, [-1.12 + 0.18, 0.95, -2.42 + d], [-1.12, 0.86, -2.42]);
    return { dof: { focus: d, aperture: 0.002, maxblur: 0.006 }, bloom: 0.45, vignette: 0.65, exposure: 0.8 };
  } };
}

// 5 - Mia's face lit by the jar; the glow swells, then a white flash on "hundred"
function sFace({ makeStage }) {
  const { scene, mia, jar: j } = room(makeStage);
  const fill = glowLight(GOLD, 0, 0.01, 3); fill.position.set(-0.4, 1.2, -0.3); scene.add(fill);
  const camera = cam(30);
  return { scene, camera, update(t) {
    const swell = range(t, 1.6, 2.6);
    mia.setPose(sit({ head: [0, 30 + 10 * swell] })); mia.setFace(t < 1.6 ? 'worry' : 'o');
    j.userData.glow.userData.light.intensity = 1.2 + swell * 8;
    fill.userData.light.intensity = 0.4 + swell * 3;
    mia.root.updateMatrixWorld(true);
    const s = shake(t, 0.8);
    const p = mia.root.localToWorld(new THREE.Vector3(-0.05 + s[0], 1.02 + s[1], kf(t, [[0, 2.0], [3.5, 1.7]])));
    place(camera, p.toArray(), mia.root.localToWorld(new THREE.Vector3(0, 0.98, 0)).toArray());
    return { bloom: 0.75 + swell * 0.6, vignette: 0.6, exposure: 1 + swell * 0.25 };
  } };
}

export const SHOTS = [
  { start: 0, end: 2.8, build: sTown },
  { start: 2.8, end: 4.95, build: sStarFalls },
  { start: 4.95, end: 8.0, build: sMia },
  { start: 8.0, end: 10.3, build: sBedroom },
  { start: 10.3, end: 11.9, build: sJar },
  { start: 11.9, end: DURATION, build: sFace },
];
