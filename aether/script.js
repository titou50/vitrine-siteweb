/* ============================================================
   AETHER — Spatial UI + 3D + motion. Three.js procédural + GSAP + Lenis.
   Fallback no-webgl + prefers-reduced-motion.
   ============================================================ */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
const TEAL = 0x5EEAD4, INDIGO = 0x818CF8, VIOLET = 0xC084FC;

/* ---------- scène ---------- */
let renderer, scene, camera, core, glass, inner, rings=[], particles, shaderRing, composer=null, lenis=null;
let targetScroll=0, currentScroll=0, raf=null;
const canvas = document.getElementById('scene');

const AURORA_FRAG = `
precision highp float; varying vec2 vUv; uniform float uTime;
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 perm(vec4 x){return mod289(((x*34.0)+1.0)*x);}
float noise(vec3 p){vec3 a=floor(p);vec3 d=p-a;d=d*d*(3.0-2.0*d);
 vec4 b=a.xxyy+vec4(0.0,1.0,0.0,1.0);vec4 k1=perm(b.xyxy);vec4 k2=perm(k1.xyxy+b.zzww);
 vec4 c=k2+a.zzzz;vec4 k3=perm(c);vec4 k4=perm(c+1.0);
 vec4 o1=fract(k3*(1.0/41.0));vec4 o2=fract(k4*(1.0/41.0));
 vec4 o3=o2*d.z+o1*(1.0-d.z);vec2 o4=o3.yw*d.x+o3.xz*(1.0-d.x);return o4.y*d.y+o4.x*(1.0-d.y);}
void main(){
  float n=noise(vec3(vUv*3.0, uTime*0.3));
  float ring=smoothstep(0.45,0.5,fract(length(vUv-0.5)*4.0 - uTime*0.2 + n*0.3)) ;
  vec3 a=vec3(0.37,0.92,0.83); vec3 b=vec3(0.50,0.55,0.97); vec3 c=vec3(0.75,0.52,0.98);
  vec3 col=mix(a,mix(b,c,n),n)*ring;
  gl_FragColor=vec4(col, ring*0.9);
}`;

function buildCore() {
  const group = new THREE.Group();

  // verre borosilicate
  glass = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 96), new THREE.MeshPhysicalMaterial({
    transmission: 1, roughness: 0.08, metalness: 0, ior: 1.45, thickness: 0.6, clearcoat: 1, clearcoatRoughness: 0.1,
    color: 0xCFEFFF, transparent: true, envMapIntensity: 1.4, attenuationColor: 0xCFEFFF, attenuationDistance: 2
  }));
  group.add(glass);

  // cœur émissif
  inner = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 48), new THREE.MeshStandardMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: 1.8, toneMapped: false }));
  group.add(inner);
  const inner2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 32), new THREE.MeshStandardMaterial({ color: VIOLET, emissive: VIOLET, emissiveIntensity: 1.4, toneMapped: false }));
  group.add(inner2); inner.userData.inner2 = inner2;

  // anneaux cinétiques
  const ringMat = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6, metalness: 0.4, roughness: 0.3 });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.025, 16, 128), ringMat(TEAL)); r1.rotation.x = Math.PI / 2.3; group.add(r1); rings.push(r1);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.02, 16, 128), ringMat(INDIGO)); r2.rotation.x = Math.PI / 1.8; r2.rotation.y = 0.5; group.add(r2); rings.push(r2);
  const r3 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.015, 16, 128), ringMat(VIOLET)); r3.rotation.x = Math.PI / 2.6; r3.rotation.y = -0.6; group.add(r3); rings.push(r3);

  // shader aurora ring (Shader Dev)
  shaderRing = new THREE.Mesh(new THREE.RingGeometry(2.5, 3.0, 128),
    new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: AURORA_FRAG, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { uTime: { value: 0 } } }));
  shaderRing.rotation.x = Math.PI / 2; group.add(shaderRing);

  return group;
}

function buildParticles(count) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(count * 3); const sp = new Float32Array(count);
  for (let i = 0; i < count; i++) { const a = Math.random() * Math.PI * 2, r = 2.4 + Math.random() * 2.5; pos[i*3] = Math.cos(a)*r; pos[i*3+1] = (Math.random()*2-1)*2.5; pos[i*3+2] = Math.sin(a)*r; sp[i] = 0.2 + Math.random()*0.8; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: TEAL, size: 0.03, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.userData = { sp, count }; return p;
}

function initScene() {
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { document.body.classList.add('no-webgl'); return false; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100); camera.position.set(0, 0, 9);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(5, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x818CF8, 1.0); rim.position.set(-6, 2, -4); scene.add(rim);
  const glow = new THREE.PointLight(TEAL, 18, 30); glow.position.set(0, 0, 3); scene.add(glow);

  core = buildCore(); scene.add(core);
  particles = buildParticles(reduced ? 120 : 260); scene.add(particles);

  // bloom optional
  Promise.all([import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'), import('three/addons/postprocessing/UnrealBloomPass.js')])
    .then(([{ EffectComposer }, { RenderPass }, { UnrealBloomPass }]) => {
      composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.7, 0.5, 0.75)); composer.setPixelRatio(Math.min(devicePixelRatio, 2)); composer.setSize(innerWidth, innerHeight);
      if (reduced) renderOnce();
    }).catch(() => { composer = null; });

  addEventListener('resize', onResize); addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (!reduced) loop(); else renderOnce();
  return true;
}
function onResize() { if (!renderer) return; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); if (composer) composer.setSize(innerWidth, innerHeight); if (reduced) renderOnce(); }
function onScroll() { const max = document.documentElement.scrollHeight - innerHeight; targetScroll = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0; }
function smooth(t){ return t*t*(3-2*t); }

function applyScroll(p) {
  if (!core) return;
  core.rotation.y = p * Math.PI * 2.4 + (reduced ? 0 : 0);
  core.rotation.x = Math.sin(p * Math.PI * 2) * 0.18;
  core.position.y = Math.sin(p * Math.PI) * 0.25;
  const s = innerWidth < 760 ? 0.62 : 1; core.scale.setScalar(s * (1 + Math.sin(p * Math.PI) * 0.05));
  rings.forEach((r, i) => { r.rotation.z = p * Math.PI * (i % 2 ? -2 : 2); });
  const isMobile = innerWidth < 760; core.position.x = isMobile ? 0 : smooth(p) * 0; // can centré
  camera.position.z = 9 - smooth(p) * 2.2; camera.position.x = Math.sin(p * Math.PI * 1.5) * (isMobile ? 0.3 : 1.0); camera.position.y = Math.sin(p * Math.PI * 2) * 0.4; camera.lookAt(0, 0, 0);
  if (inner.userData.inner2) inner.userData.inner2.rotation.y = -p * Math.PI * 3;
}
let t0 = 0;
function renderFrame(dt) {
  t0 += dt; currentScroll += (targetScroll - currentScroll) * 0.08;
  if (shaderRing) shaderRing.material.uniforms.uTime.value = t0;
  if (inner) { const sc = 1 + Math.sin(t0 * 1.5) * 0.05; inner.scale.setScalar(sc); if (inner.userData.inner2) inner.userData.inner2.scale.setScalar(1 + Math.sin(t0 * 2.2) * 0.08); }
  if (rings.length && !reduced) rings.forEach((r, i) => { r.rotation.z += dt * (0.1 + i * 0.05) * (i % 2 ? -1 : 1); });
  if (particles) { const a = particles.geometry.attributes.position.array, { sp, count } = particles.userData; for (let i = 0; i < count; i++) { a[i*3+1] += sp[i] * dt * 0.3; if (a[i*3+1] > 3) a[i*3+1] = -3; } particles.geometry.attributes.position.needsUpdate = true; particles.rotation.y += dt * 0.05; }
  applyScroll(currentScroll);
  if (!reduced) core.rotation.y += dt * 0.12;
  if (composer) composer.render(); else renderer.render(scene, camera);
}
function loop() { let last = performance.now(); const l = (now) => { const dt = Math.min((now - last) / 1000, 0.05); last = now; renderFrame(dt); raf = requestAnimationFrame(l); }; l(performance.now()); }
function renderOnce() { if (core) { core.rotation.set(0.1, -0.5, 0); core.scale.setScalar(innerWidth < 760 ? 0.62 : 1); } camera.position.set(0, 0, 9); camera.lookAt(0, 0, 0); if (composer) composer.render(); else renderer.render(scene, camera); }

document.addEventListener('visibilitychange', () => { if (document.hidden) { if (raf) cancelAnimationFrame(raf); } else if (!reduced && renderer) loop(); });

const ok = initScene(); if (!ok) document.body.classList.add('no-webgl');

/* ---------- kinetic split ---------- */
function split(el) {
  if (el.dataset.splitDone) return [];
  const text = el.textContent.trim(); el.setAttribute('aria-label', text); el.textContent = '';
  text.split('').forEach(ch => { if (ch === ' ') { const s = document.createElement('span'); s.className = 'char space'; s.innerHTML = '&nbsp;'; el.appendChild(s); } else { const s = document.createElement('span'); s.className = 'char'; s.textContent = ch; el.appendChild(s); } });
  el.dataset.splitDone = '1'; return [...el.querySelectorAll('.char')];
}

/* ---------- Lenis ---------- */
if (!reduced && window.Lenis) { lenis = new window.Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) }); (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(performance.now()); }

/* ---------- GSAP ---------- */
function initMotion() {
  if (!gsap) { document.querySelectorAll('.reveal').forEach(e => e.style.opacity = 1); return; }
  if (reduced) { document.querySelectorAll('.reveal').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; }); countAll(); return; }
  gsap.registerPlugin(ScrollTrigger);

  const heroTargets = []; document.querySelectorAll('.hero__title .kw[data-split], .kw[data-split]').forEach(el => { if (el.closest('.hero__title')) heroTargets.push(...split(el)); });
  const hero = gsap.timeline({ defaults: { ease: 'expo.out' } });
  hero.from('.scene--hero .eyebrow', { y: 24, opacity: 0, duration: .5 })
    .from(heroTargets, { yPercent: 115, opacity: 0, duration: .9, stagger: .03 }, '-=.3')
    .from('.hero__sub', { y: 24, opacity: 0, duration: .6 }, '-=.5')
    .from('.cta-row', { y: 24, opacity: 0, duration: .6 }, '-=.4')
    .from('.trust', { y: 18, opacity: 0, duration: .5 }, '-=.3');

  // section kinetic titles
  document.querySelectorAll('.section-title.kw[data-split]').forEach(el => { const t = split(el); gsap.from(t, { yPercent: 110, opacity: 0, duration: .8, stagger: .022, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } }); });

  // reveals
  document.querySelectorAll('.reveal').forEach(el => { if (el.closest('.scene--hero')) return; gsap.fromTo(el, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }); });

  countAll();

  // magnetic
  document.querySelectorAll('.btn--magnetic').forEach(btn => { btn.addEventListener('pointermove', e => { const r = btn.getBoundingClientRect(); gsap.to(btn, { x: (e.clientX - r.left - r.width/2) * .35, y: (e.clientY - r.top - r.height/2) * .35, duration: .3, ease: 'power3.out' }); }); btn.addEventListener('pointerleave', () => gsap.to(btn, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.4)' })); });

  // nav hide
  const nav = document.getElementById('nav'); let lastY = 0;
  ScrollTrigger.create({ onUpdate: s => { const y = s.scroll(); nav.classList.toggle('is-hidden', y > lastY && y > 140); lastY = y; } });

  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  ScrollTrigger.refresh();
}

function countAll() {
  document.querySelectorAll('[data-count]').forEach(el => { const end = parseFloat(el.dataset.count); const suffix = el.dataset.suffix || ''; const obj = { v: 0 };
    const run = () => gsap.to(obj, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = String(Math.round(obj.v)) + suffix; } });
    if (reduced) { el.textContent = String(Math.round(end)) + suffix; return; }
    if (ScrollTrigger) ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: run }); else run();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMotion); else initMotion();

/* mobile nav */
const navToggle = document.getElementById('navToggle'), navMenu = document.getElementById('navMenu');
navToggle?.addEventListener('click', () => { const open = navMenu.classList.toggle('show'); navToggle.setAttribute('aria-expanded', open ? 'true' : 'false'); });
/* mobile nav CSS minimal */
if (matchMedia('(max-width:880px)').matches) { const s = document.createElement('style'); s.textContent = '.nav__menu.show{display:flex;position:absolute;inset:76px 16px auto 16px;flex-direction:column;background:rgba(12,17,28,.96);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:16px;gap:12px;backdrop-filter:blur(16px);}'; document.head.appendChild(s); }

/* ---------- ressources injectées ---------- */
const RES = [
  ['atom','Three.js','WebGL 3D'], ['cube','Procedural 3D','canvas'], ['sparkle','GSAP','ScrollTrigger + free'], ['wind','Lenis','smooth scroll'],
  ['icons','Phosphor','icônes'], ['text-aa','Space Grotesk','display'], ['text-aa','DM Sans','body'], ['code','Space Mono','mono'],
  ['palette','Spatial UI','visionOS'], ['palette','Aurora','néon'], ['shooting-star','Shader Dev','GLSL 36'], ['waves','Particules','GPU'],
  ['layers','Bloom','UnrealBloom'], ['text-indent','Kinetic','split-text'], ['wave-sine','Marquee','CSS'], ['sort-ascending','Count-up','scroll'],
  ['magnet','Magnetic','CTA'], ['checks','WCAG','contraste AA'], ['eye-closed','reduced-motion','a11y'], ['grain','Grain','feTurbulence'],
  ['square','CSS 3D','transforms'], ['gear','Web Design System','skill anti-IA'], ['star','Motion principles','Emil Kowalski + LottieFiles'], ['moon','Never Sit Still','+ MyTech Upgrade']
];
const grid = document.getElementById('resGrid');
if (grid) grid.innerHTML = RES.map(([icon, name, note]) => `<span class="chip"><i class="ph ph-${icon}" aria-hidden="true"></i>${name} <small style="color:var(--muted)">· ${note}</small></span>`).join('');

/* ---------- précommande (démo honnête) ---------- */
const preBtn = document.getElementById('preorderBtn'), preLabel = document.getElementById('preorderLabel'), preNote = document.getElementById('preorderNote');
const origLabel = preLabel ? preLabel.textContent : '';
preBtn?.addEventListener('click', () => { preBtn.disabled = true; if (preLabel) preLabel.textContent = 'Ouverture…'; window.setTimeout(() => { preBtn.disabled = false; if (preLabel) preLabel.textContent = origLabel; if (preNote) preNote.textContent = 'Réservation enregistrée — démo, aucun paiement réel, aucune commande réelle.'; }, 600); });

/* ---------- cookies ---------- */
(function cookie() { const el = document.getElementById('cookie'); if (!el) return; let c = null; try { c = localStorage.getItem('aether-cookie'); } catch (e) {} if (!c) window.setTimeout(() => { el.hidden = false; }, 900); const set = v => { try { localStorage.setItem('aether-cookie', v); } catch (e) {} el.hidden = true; }; document.getElementById('cookieAccept')?.addEventListener('click', () => set('1')); document.getElementById('cookieRefuse')?.addEventListener('click', () => set('0')); })();
