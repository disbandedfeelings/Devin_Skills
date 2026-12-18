// Renderer, golden-hour sky, stages, post (bloom + soft focus + warm vignette grade), white flashes and one-word captions.
// Adapted from zach-d-films/engine/src/main.js.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SHOTS, CAPTIONS, DURATION, FLASHES, FADES } from './shots.js';

const W = 720, H = 1280;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').prepend(renderer.domElement);

// sky presets: day (warm late afternoon), dusk (pink/purple), night
export const SKIES = {
  day: { top: 0x5a9be0, mid: 0x9cc6ee, horizon: 0xf6dcb4, floorC: 0xc9b89a },
  dusk: { top: 0x3a3a7a, mid: 0x9a5a96, horizon: 0xf4a0a0, floorC: 0x6a4a5a },
  night: { top: 0x070b1e, mid: 0x111a3a, horizon: 0x2a2f55, floorC: 0x111111 },
};
function skyMaterial(p) {
  return new THREE.ShaderMaterial({
    uniforms: Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { value: new THREE.Color(v) }])),
    vertexShader: `varying vec3 vDir; void main(){ vDir = (modelMatrix*vec4(position,1.)).xyz - cameraPosition; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 top, mid, horizon, floorC; varying vec3 vDir;
      void main(){ float y = normalize(vDir).y;
        vec3 c = y > 0.0 ? mix(mix(horizon, mid, smoothstep(0.0,0.18,y)), top, smoothstep(0.15,0.8,y)) : mix(horizon, floorC, smoothstep(0.0,-0.1,y));
        gl_FragColor = vec4(c,1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, toneMapped: false,
  });
}

const pmrem = new THREE.PMREMGenerator(renderer);
const envCache = {};
function envFor(sky) {
  if (!envCache[sky]) {
    const s = new THREE.Scene();
    const m = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), skyMaterial(SKIES[sky])); m.material.toneMapped = true; s.add(m);
    envCache[sky] = pmrem.fromScene(s, 0.04).texture;
  }
  return envCache[sky];
}

// A stage: sky + env light + warm low sun with soft shadows. interior: true = no sky dome, dim warm ambient.
export function makeStage({ sky = 'day', interior = false, sunDir = [-6, 5, 4], sun = 2.6, sunColor = 0xffd9a8, shadowSize = 8, ambient = 0.7 } = {}) {
  const scene = new THREE.Scene();
  scene.environment = envFor(sky);
  scene.environmentIntensity = interior ? 0.25 : 0.7;
  if (!interior) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(200, 48, 24), skyMaterial(SKIES[sky]));
    dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome); scene.userData.sky = dome;
  } else scene.background = new THREE.Color(0x120a08);
  scene.add(new THREE.HemisphereLight(interior ? 0xffd2b0 : 0xcfe2ff, interior ? 0x3a2418 : 0x8a7a5a, ambient));
  const key = new THREE.DirectionalLight(sunColor, sun);
  key.position.set(...sunDir); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const c = key.shadow.camera; c.left = c.bottom = -shadowSize; c.right = c.top = shadowSize; c.near = 0.5; c.far = 60;
  key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
  scene.add(key, key.target);
  scene.userData.key = key;
  return scene;
}

// ---------- post ----------
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
const dummyScene = new THREE.Scene(), dummyCam = new THREE.PerspectiveCamera();
const renderPass = new RenderPass(dummyScene, dummyCam);
const bokeh = new BokehPass(dummyScene, dummyCam, { focus: 2, aperture: 0.002, maxblur: 0.01 });
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.6, 0.5, 0.9);
// the "cinematic Roblox shader" look: warm lift, saturation, edge softness and a heavy vignette
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.55 }, uWarm: { value: 0.06 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVig, uWarm; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.13) * 43758.5453); }
    void main(){
      vec2 q = vUv - 0.5; q.x *= 0.5625; float r = length(q);
      vec4 c = texture2D(tDiffuse, vUv);
      vec4 b = (texture2D(tDiffuse, vUv + q*0.012) + texture2D(tDiffuse, vUv - q*0.012)) * 0.5;
      c = mix(c, b, smoothstep(0.25, 0.55, r));                       // soft edges
      float l = dot(c.rgb, vec3(0.299,0.587,0.114));
      c.rgb = mix(vec3(l), c.rgb, 1.15);                              // saturation
      c.rgb += vec3(uWarm, uWarm*0.45, -uWarm*0.3) * (1.0 - l);       // warm shadows
      c.rgb *= 1.0 - uVig * smoothstep(0.2, 0.62, r);                 // vignette
      c.rgb += (h(vUv*1280.0) - 0.5) * 0.015;
      gl_FragColor = c; }`,
});
composer.addPass(renderPass);
composer.addPass(bokeh);
composer.addPass(bloom);
composer.addPass(new OutputPass());
composer.addPass(grade);

// ---------- timeline ----------
const capEl = document.getElementById('cap'), flashEl = document.getElementById('flash'), fadeEl = document.getElementById('fade');
const hud = document.getElementById('hud');
const built = new Map();
const getShot = i => { if (!built.has(i)) built.set(i, SHOTS[i].build({ makeStage })); return built.get(i); };
// envelope: [a, b, c, d] = ramp up a->b, hold to c, ramp down to d
const env = (t, list) => { let f = 0; for (const [a, b, c, d] of list) if (t >= a && t < d) f = Math.max(f, t < b ? (t - a) / (b - a) : t < c ? 1 : (d - t) / (d - c)); return f; };

window.DURATION = DURATION;
window.renderAt = (t) => {
  let idx = SHOTS.findIndex(s => t >= s.start && t < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const def = SHOTS[idx], shot = getShot(idx);
  const r = shot.update(t - def.start, t) || {};
  const cam = shot.camera;
  cam.aspect = W / H; cam.updateProjectionMatrix();
  if (shot.scene.userData.sky) shot.scene.userData.sky.position.copy(cam.position);
  renderPass.scene = bokeh.scene = shot.scene;
  renderPass.camera = bokeh.camera = cam;
  const dof = r.dof || { focus: 3, aperture: 0 };
  bokeh.enabled = dof.aperture > 0;
  bokeh.uniforms.focus.value = dof.focus; bokeh.uniforms.aperture.value = dof.aperture;
  bokeh.uniforms.maxblur.value = dof.maxblur ?? 0.01;
  bokeh.uniforms.nearClip.value = cam.near; bokeh.uniforms.farClip.value = cam.far;
  bloom.strength = r.bloom ?? 0.6;
  renderer.toneMappingExposure = r.exposure ?? 1.0;
  grade.uniforms.uTime.value = t;
  grade.uniforms.uVig.value = r.vignette ?? 0.55;
  composer.render();
  const c = CAPTIONS.filter(c => t >= c[0]).pop();
  capEl.textContent = c && (c[2] == null || t < c[2]) ? c[1] : '';
  flashEl.style.opacity = env(t, FLASHES);
  fadeEl.style.opacity = env(t, FADES);
  hud.textContent = `t=${t.toFixed(2)} shot ${idx}`;
  return idx;
};

// preview: ?t=12.3 for one frame, otherwise click to play with audio/vo.wav
const qs = new URLSearchParams(location.search);
window.ready = document.fonts.ready.then(() => true);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const audio = new Audio('./audio/vo.wav');
  let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { window.renderAt(t0 ? ((performance.now() - t0) / 1000) % DURATION : 0); requestAnimationFrame(loop); };
  window.ready.then(loop);
}
