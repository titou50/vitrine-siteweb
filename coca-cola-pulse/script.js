/* ============================================================
   Coca-Cola Classic — 3D + Motion
   Three.js procédural (canette) + GSAP ScrollTrigger.
   Niveau 3D 3 / Motion dial 9.
   Fallbacks : sans WebGL, prefers-reduced-motion, sans GSAP.
   ============================================================ */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

/* ---------- Palette ---------- */
const COKE_RED = 0xF40009;
const COKE_RED_DEEP = 0xC4000A;
const CHROME = 0xE3E8EB;

/* ---------- Utilitaires de dessin (étiquette) ---------- */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWave(ctx, y, amp, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath();
  const W = ctx.canvas.width;
  for (let x = -20; x <= W + 20; x += 8) {
    const yy = y + Math.sin((x / W) * Math.PI * 6) * amp;
    x === -20 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
  }
  ctx.stroke();
}

function drawSnowflake(ctx, cx, cy, r, color) {
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, r * 0.12); ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const dx = Math.cos(a), dy = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * r, cy + dy * r);
    ctx.stroke();
    // petites barbes
    const bx = cx + dx * r * 0.55, by = cy + dy * r * 0.55;
    ctx.beginPath();
    ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.6) * r * 0.28, by + Math.sin(a + 0.6) * r * 0.28);
    ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.6) * r * 0.28, by + Math.sin(a - 0.6) * r * 0.28);
    ctx.stroke();
  }
}

/* Ã‰tiquette canette Coca-Cola dessinée sur canvas â†’ texture */
function makeLabelTexture() {
  const W = 2048, H = 1024;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');

  // fond rouge Coca-Cola
  x.fillStyle = '#F40009'; x.fillRect(0, 0, W, H);

  // dégradé metallique très léger horizontal
  const g = x.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.10)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.06)');
  g.addColorStop(1, 'rgba(0,0,0,0.10)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);

  // contour blanc (signature Coca-Cola) : rubans ondulés haut/bas + encadrement
  drawWave(x, H * 0.16, 14, 'rgba(255,255,255,0.92)', 7);
  drawWave(x, H * 0.16 + 22, 14, 'rgba(255,255,255,0.45)', 4);
  drawWave(x, H * 0.84, 14, 'rgba(255,255,255,0.92)', 7);
  drawWave(x, H * 0.84 - 22, 14, 'rgba(255,255,255,0.45)', 4);
  x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 6;
  roundRect(x, 26, 26, W - 52, H - 52, 24); x.stroke();

  // givre / bulles blanches discrets
  for (let i = 0; i < 26; i++) {
    const r = 4 + Math.random() * 10;
    const px = 80 + Math.random() * (W - 160);
    const py = 120 + Math.random() * (H - 240);
    x.fillStyle = `rgba(255,255,255,${0.06 + Math.random() * 0.12})`;
    x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
  }
  // flocons signature sur les côtés
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 90 + Math.random() * 120 : W - 210 + Math.random() * 120;
    drawSnowflake(x, side, 150 + Math.random() * (H - 300), 26 + Math.random() * 18, 'rgba(255,255,255,0.55)');
  }

  // mot-symbole Coca-Cola (script) blanc + relief
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${Math.round(H * 0.30)}px 'Great Vibes', 'Brush Script MT', cursive`;
  // ombre portée pour le relief
  x.shadowColor = 'rgba(0,0,0,0.28)'; x.shadowBlur = 10; x.shadowOffsetY = 4;
  x.fillStyle = '#FFFFFF';
  x.fillText('Coca-Cola', W / 2, H * 0.5 - 6);
  x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
  // fine soulignure contour sous le mot-symbole
  x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 3;
  drawWave(x, H * 0.5 + H * 0.16, 6, 'rgba(255,255,255,0.85)', 3);

  // slogan
  x.font = `700 ${Math.round(H * 0.048)}px 'DM Sans', sans-serif`;
  try { x.letterSpacing = `${Math.round(H * 0.012)}px`; } catch (e) { /* noop */ }
  x.fillStyle = 'rgba(255,255,255,0.95)';
  x.fillText('OPEN HAPPINESS', W / 2, H * 0.70);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ---------- Canette 3D (réaliste + forme iconique Coca-Cola) ---------- */
function makeScratchRoughness() {
  const S = 256, c = document.createElement('canvas'); c.width = S; c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, S, S);
  // micro-rayures fines (texture métal usée)
  x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 1;
  for (let i = 0; i < 80; i++) {
    const px = Math.random() * S, y0 = Math.random() * S * 0.6;
    x.beginPath(); x.moveTo(px, y0); x.lineTo(px + (Math.random() - 0.5) * 3, y0 + S * 0.2 + Math.random() * S * 0.4); x.stroke();
  }
  // bruit subtil
  for (let i = 0; i < 1500; i++) { const v = Math.random() * 255; x.fillStyle = `rgba(${v},${v},${v},0.06)`; x.fillRect(Math.random() * S, Math.random() * S, 1, 1); }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 1); return tex;
}

function addCondensation(group, radius, count) {
  const dropletMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.06, transparent: true, opacity: 0.5,
    clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.33, envMapIntensity: 1.4, depthWrite: false,
  });
  const geo = new THREE.SphereGeometry(1, 12, 12);
  const inst = new THREE.InstancedMesh(geo, dropletMat, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const y = (Math.random() * 2 - 1) * 1.42;   // éviter les calottes
    const r = radius + Math.random() * 0.005;
    dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    const s = 0.004 + Math.random() * 0.02;      // petites gouttes
    const stretch = 1 + Math.random() * 1.4;     // légère élongation
    dummy.scale.set(s, s * stretch, s);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  group.add(inst);
  return inst;
}

function buildCan(labelTex) {
  const group = new THREE.Group();
  const scratch = makeScratchRoughness();

  // aluminium chrome
  const metal = new THREE.MeshPhysicalMaterial({
    color: CHROME, metalness: 1, roughness: 0.24, roughnessMap: scratch, envMapIntensity: 1.35,
  });
  const metalCap = new THREE.MeshPhysicalMaterial({
    color: 0xD7DDE1, metalness: 1, roughness: 0.18, roughnessMap: scratch, envMapIntensity: 1.5,
  });

  // corps (creux, la couche rouge recouvre) — cylindre net = forme iconique canette
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 3.2, 160, 1, true), metal);
  group.add(body);

  // étiquette rouge contour Coca-Cola
  const labelMat = new THREE.MeshPhysicalMaterial({
    map: labelTex, color: 0xffffff, metalness: 0.08, roughness: 0.42,
    clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 1.0,
  });
  const label = new THREE.Mesh(new THREE.CylinderGeometry(1.006, 1.006, 2.5, 160, 1, true), labelMat);
  group.add(label);

  // calotte haut + anneau + ouverture chrome
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.06, 24, 96), metalCap);
  topRing.rotation.x = Math.PI / 2; topRing.position.y = 1.6; group.add(topRing);
  const topCap = new THREE.Mesh(new THREE.CircleGeometry(0.97, 96), metalCap);
  topCap.rotation.x = -Math.PI / 2; topCap.position.y = 1.6; group.add(topCap);
  const opening = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 16, 48), metalCap);
  opening.rotation.x = Math.PI / 2; opening.position.set(0, 1.615, -0.18); group.add(opening);
  // pull-tab (onglet)
  const pullTab = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 16, 48), metalCap);
  pullTab.rotation.x = Math.PI / 2; pullTab.position.set(0, 1.63, -0.20); group.add(pullTab);
  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 24), metalCap);
  rivet.position.set(0, 1.62, -0.20); group.add(rivet);

  // calotte bas + anneau + ressort bas chrome
  const botRing = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.07, 24, 96), metalCap);
  botRing.rotation.x = Math.PI / 2; botRing.position.y = -1.6; group.add(botRing);
  const botCap = new THREE.Mesh(new THREE.CircleGeometry(0.99, 96), metalCap);
  botCap.rotation.x = Math.PI / 2; botCap.position.y = -1.6; group.add(botCap);
  const botRidge = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.03, 16, 72), metalCap);
  botRidge.rotation.x = Math.PI / 2; botRidge.position.y = -1.55; group.add(botRidge);

  // givre / condensation — petits effets de texture
  addCondensation(group, 1.01, reducedMotion ? 40 : 90);

  group.userData.metal = metal;
  group.userData.label = labelMat;
  return group;
}
/* ---------- Particules (bulles + flocons) ---------- */
function buildParticles(count, { color, size, rise, spread }) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const speed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * spread;
    pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 1.4;
    pos[i * 3 + 2] = (Math.random() - 0.5) * spread - 2;
    speed[i] = 0.2 + Math.random() * 0.8;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color, size, transparent: true, opacity: 0.7,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
  });
  const points = new THREE.Points(geo, mat);
  points.userData = { speed, rise, spread, count };
  return points;
}

function animateParticles(points, dt, t) {
  const arr = points.geometry.attributes.position.array;
  const { speed, rise, spread, count } = points.userData;
  for (let i = 0; i < count; i++) {
    arr[i * 3 + 1] += speed[i] * dt * rise;             // monte (bulles/flocons)
    arr[i * 3] += Math.sin(t * 0.5 + i) * dt * 0.15;    // dérive douce
    if (arr[i * 3 + 1] > spread) { arr[i * 3 + 1] = -spread; } // réinjection
  }
  points.geometry.attributes.position.needsUpdate = true;
}

/* ============================================================
   INIT SCÃˆNE
   ============================================================ */
const canvas = document.getElementById('scene');
let renderer, scene, camera, can, bubbles, snow, composer, renderPass, bloomPass;
let rafId = null;
const clock = new THREE.Clock();

let targetScroll = 0;   // 0..1
let currentScroll = 0;

function initScene() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.body.classList.add('no-webgl');
    return false;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.6, 9);

  // environnement pour le chrome (aucun HDRI externe)
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // éclairage : key + rim + accent rouge
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(5, 8, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xCFE0FF, 1.1); rim.position.set(-6, 2, -5); scene.add(rim);
  const accent = new THREE.PointLight(COKE_RED_GLOW(), 14, 30); accent.position.set(-4, -2, 4); scene.add(accent);
  const accent2 = new THREE.PointLight(0xffffff, 6, 30); accent2.position.set(4, 3, 5); scene.add(accent2);

  // canette + particules ajoutées après chargement des polices
  document.fonts.ready.then(() => {
    const labelTex = makeLabelTexture();
    can = buildCan(labelTex);
    can.position.set(2.6, 0, 0);
    can.rotation.y = -0.5;
    scene.add(can);
    bubbles = buildParticles(140, { color: 0xffffff, size: 0.05, rise: 0.9, spread: 9 });
    snow = buildParticles(120, { color: 0xFFD9D9, size: 0.045, rise: 0.35, spread: 12 });
    scene.add(bubbles); scene.add(snow);
    if (reducedMotion) renderOnce();
  });

  // post-processing bloom (optionnel, fallback silencieux)
  try {
    // imports dynamiques pour ne pas casser si addons indisponibles
    Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'),
    ]).then(([{ EffectComposer }, { RenderPass }, { UnrealBloomPass }]) => {
      composer = new EffectComposer(renderer);
      renderPass = new RenderPass(scene, camera); composer.addPass(renderPass);
      bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.55, 0.5, 0.82);
      composer.addPass(bloomPass);
      composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      composer.setSize(window.innerWidth, window.innerHeight);
      if (reducedMotion) renderOnce();
    }).catch(() => { composer = null; });
  } catch (e) { composer = null; }

  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (!reducedMotion) startLoop();
  else renderOnce();
  return true;
}

function COKE_RED_GLOW() { return 0xFF2A33; }

function onResize() {
  if (!renderer) return;
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  if (composer) composer.setSize(w, h);
  if (reducedMotion) renderOnce();
}

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  targetScroll = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

/* Cinématique caméra + can en fonction du scroll (niveau 3 MyTech Upgrade) */
function applyScroll(p) {
  if (!can) return;
  // can : rotation continue + inclinaison + léger déplacement vers le centre sur la scène CTA
  const baseSpin = p * Math.PI * 2.2;
  can.rotation.y = -0.5 + baseSpin;
  can.rotation.z = Math.sin(p * Math.PI) * 0.12;
  can.rotation.x = Math.sin(p * Math.PI * 2) * 0.06;

  const isMobile = window.innerWidth < 760;
  const canX = isMobile ? 0 : 2.6;
  can.position.x = THREE.MathUtils.lerp(canX, 0, smooth(p)) * (isMobile ? 0.4 : 1);
  can.position.y = Math.sin(p * Math.PI) * 0.2;
  const scale = isMobile ? 0.62 : 1;
  can.scale.setScalar(scale * (1 + Math.sin(p * Math.PI) * 0.04));

  // caméra "room" scroll-driven : dolly + légère orbite + cible
  const camZ = 9 - smooth(p) * 2.4;
  camera.position.z = camZ;
  camera.position.x = Math.sin(p * Math.PI * 1.5) * 1.1 * (isMobile ? 0.4 : 1);
  camera.position.y = 0.6 + Math.sin(p * Math.PI * 2) * 0.5;
  camera.lookAt(can.position.x * 0.5, can.position.y, 0);
}

function smooth(t) { return t * t * (3 - 2 * t); }

function renderFrame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  currentScroll += (targetScroll - currentScroll) * 0.08;
  applyScroll(currentScroll);
  if (bubbles) animateParticles(bubbles, dt, t);
  if (snow) animateParticles(snow, dt, t);
  // micro rotation ambiante au repos en plus du scroll
  if (can && !reducedMotion) can.rotation.y += dt * 0.12;
  if (composer) composer.render(); else renderer.render(scene, camera);
}

function startLoop() { const loop = () => { renderFrame(); rafId = requestAnimationFrame(loop); }; loop(); }

function renderOnce() {
  // place le can proprement + un rendu unique
  if (can) { can.rotation.set(0, -0.5, 0); can.position.set(window.innerWidth < 760 ? 0 : 2.6, 0, 0); can.scale.setScalar(window.innerWidth < 760 ? 0.62 : 1); }
  camera.position.set(0, 0.6, 9); camera.lookAt(can ? can.position.x * 0.5 : 1, 0, 0);
  if (composer) composer.render(); else renderer.render(scene, camera);
}

/* pause rendu hors onglet (perf) */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (rafId) cancelAnimationFrame(rafId); }
  else if (!reducedMotion && renderer) startLoop();
});

const webglOK = initScene();
if (!webglOK) document.body.classList.add('no-webgl');

/* ============================================================
   MOTION UI (GSAP) — niveau motion 9, mais restreint & intentionnel
   ============================================================ */
function initMotion() {
  if (!gsap) return;

  if (reducedMotion) {
    // tout visible, pas d'animation
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
    document.querySelectorAll('[data-count]').forEach(el => { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // --- Kinetic intro hero (une seule séquence orchestrée) ---
  const hero = gsap.timeline({ defaults: { ease: 'expo.out' } });
  hero
    .from('.scene--hero .eyebrow', { y: 24, opacity: 0, duration: .6 })
    .from('.wordmark--xl', { y: 60, opacity: 0, scale: .94, duration: 1.1 }, '-=.35')
    .from('.hero__slogan', { y: 24, opacity: 0, duration: .7 }, '-=.6')
    .from('.hero__sub', { y: 24, opacity: 0, duration: .7 }, '-=.5')
    .from('.cta-row', { y: 24, opacity: 0, duration: .7 }, '-=.5')
    .from('.trust', { y: 18, opacity: 0, duration: .6 }, '-=.45');

  // --- Révélation scroll des sections (pas de fade-up générique : cible .reveal) ---
  gsap.utils.toArray('.scene:not(.scene--hero) .reveal').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 36 },
      { opacity: 1, y: 0, duration: .8, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 82%', end: 'top 55%', scrub: false, once: true } });
  });

  // --- Count-up stats ---
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: () => gsap.to(obj, { v: end, duration: 1.6, ease: 'power2.out',
        onUpdate: () => { el.textContent = String(Math.round(obj.v)) + suffix; } }),
    });
  });

  // --- Nav hide/show ---
  const nav = document.getElementById('nav');
  let lastY = 0;
  ScrollTrigger.create({
    onUpdate: (self) => {
      const y = self.scroll();
      if (y > lastY && y > 120) nav.classList.add('is-hidden'); else nav.classList.remove('is-hidden');
      lastY = y;
    },
  });

  // --- Boutons magnétiques ---
  document.querySelectorAll('.btn--magnetic').forEach(btn => {
    const strength = 0.35;
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const mx = e.clientX - (r.left + r.width / 2);
      const my = e.clientY - (r.top + r.height / 2);
      gsap.to(btn, { x: mx * strength, y: my * strength, duration: .3, ease: 'power3.out' });
    });
    btn.addEventListener('pointerleave', () => gsap.to(btn, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,0.4)' }));
  });

  ScrollTrigger.refresh();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMotion);
else initMotion();

/* ============================================================
   INTERACTIONS COMMANDE (démo, sans backend) + honnêteté
   ============================================================ */
const qtyVal = document.getElementById('qtyVal');
const qtyMinus = document.getElementById('qtyMinus');
const qtyPlus = document.getElementById('qtyPlus');
let qty = 1;
function renderQty() { if (qtyVal) qtyVal.textContent = String(qty); }
qtyMinus?.addEventListener('click', () => { qty = Math.max(1, qty - 1); renderQty(); });
qtyPlus?.addEventListener('click', () => { qty = Math.min(99, qty + 1); renderQty(); });

const buyBtn = document.getElementById('buyBtn');
const buyLabel = document.getElementById('buyLabel');
const buyNote = document.getElementById('buyNote');
const originalLabel = buyLabel ? buyLabel.textContent : '';
buyBtn?.addEventListener('click', () => {
  buyBtn.classList.add('is-loading');
  const label = buyLabel ? buyLabel.textContent : originalLabel;
  if (buyLabel) buyLabel.textContent = 'Ouvertureâ€¦';
  window.setTimeout(() => {
    buyBtn.classList.remove('is-loading');
    if (buyLabel) buyLabel.textContent = originalLabel;
    if (buyNote) {
      buyNote.textContent = `${qty} canette${qty > 1 ? 's' : ''} ajoutée${qty > 1 ? 's' : ''} — démo, aucun paiement réel n'est effectué.`;
    }
    // feedback 3D : petit "pop" de la canette
    if (can && !reducedMotion && gsap) gsap.fromTo(can.scale, { x: can.scale.x * 1.12, y: can.scale.y * 1.12, z: can.scale.z * 1.12 }, { x: can.scale.x, y: can.scale.y, z: can.scale.z, duration: .5, ease: 'elastic.out(1,0.5)' });
    // restaure libellé
    void label;
  }, 550);
});

/* hero CTA â†’ smooth scroll déjÃ  géré par anchor + scroll-behavior */

/* ============================================================
   Bandeau cookies (conformité Pass 4)
   ============================================================ */
(function cookieBanner() {
  const el = document.getElementById('cookie');
  if (!el) return;
  let consent = null;
  try { consent = localStorage.getItem('coke-cookie-consent'); } catch (e) { /* noop */ }
  if (!consent) {
    window.setTimeout(() => { el.hidden = false; if (gsap && !reducedMotion) gsap.fromTo(el, { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power3.out' }); }, 900);
  }
  const set = (v) => { try { localStorage.setItem('coke-cookie-consent', v); } catch (e) { /* noop */ } el.hidden = true; };
  document.getElementById('cookieAccept')?.addEventListener('click', () => set('accepted'));
  document.getElementById('cookieRefuse')?.addEventListener('click', () => set('refused'));
})();
