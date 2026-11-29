/* =========================================================
   NOVARYX — scène 3D (Three.js, niveau 3)
   Cristal en fil de fer lié au scroll :
   - déplacement du cristal (shader) lié au défilement
   - plongée de la caméra au scroll
   - nuage de points additives
   - pause hors viewport, reduced-motion = still frame
   ========================================================= */
import * as THREE from "three";

(function () {
  "use strict";

  var canvas = document.getElementById("scene");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  try {
    init();
  } catch (err) {
    // WebGL indisponible → fallback statique (fond CSS reste visible)
    console.warn("Novaryx 3D unavailable:", err);
  }

  function init() {
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0, 8);

    /* ---------- cristal (icosahèdre facetté + shader) ---------- */
    var geo = new THREE.IcosahedronGeometry(2.1, 1);
    var uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uBase: { value: new THREE.Color(0x2c2e33) },
      uNeon: { value: new THREE.Color(0xf5f8fa) }
    };

    var mat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: [
        "uniform float uTime;",
        "uniform float uScroll;",
        "varying vec3 vNormalW;",
        "varying vec3 vViewPos;",
        "void main() {",
        "  vec3 pos = position;",
        "  float w = sin(pos.x * 2.2 + uTime * 0.7) * 0.5",
        "          + cos(pos.y * 2.0 - uTime * 0.5) * 0.5",
        "          + sin(pos.z * 1.8 + uTime * 0.6) * 0.5;",
        "  pos += normal * (0.06 + 0.22 * uScroll) * (0.35 + 0.65 * w);",
        "  vec4 mv = modelViewMatrix * vec4(pos, 1.0);",
        "  vViewPos = mv.xyz;",
        "  vNormalW = normalize(normalMatrix * normal);",
        "  gl_Position = projectionMatrix * mv;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform vec3 uBase;",
        "uniform vec3 uNeon;",
        "uniform float uScroll;",
        "varying vec3 vNormalW;",
        "varying vec3 vViewPos;",
        "void main() {",
        "  vec3 V = normalize(-vViewPos);",
        "  float fres = 1.0 - max(dot(normalize(vNormalW), V), 0.0);",
        "  vec3 col = mix(uBase, uNeon, pow(fres, 2.2));",
        "  col += uNeon * 0.15 * uScroll;",
        "  gl_FragColor = vec4(col, 1.0);",
        "}"
      ].join("\n")
    });

    var crystal = new THREE.Mesh(geo, mat);
    scene.add(crystal);

    /* ---------- fil de fer superposé ---------- */
    var wire = new THREE.LineSegments(
      new THREE.WireframeGeometry(geo),
      new THREE.LineBasicMaterial({ color: 0xf5f8fa, transparent: true, opacity: 0.16 })
    );
    crystal.add(wire);

    /* ---------- nuage de points additif ---------- */
    var pointCount = 620;
    var positions = new Float32Array(pointCount * 3);
    for (var i = 0; i < pointCount; i++) {
      var r = 3.4 + Math.random() * 2.6;
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    var pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    var points = new THREE.Points(pointsGeo, new THREE.PointsMaterial({
      color: 0xf5f8fa,
      size: 0.028,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    scene.add(points);

    /* ---------- state ---------- */
    var scroll = 0;        // 0..1 lié au défilement
    var targetScroll = 0;
    var mx = 0, my = 0;    // parallax souris
    var tmx = 0, tmy = 0;
    var visible = true;
    var raf = null;
    var clock = new THREE.Clock();

    window.addEventListener("scroll", function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      targetScroll = h > 0 ? Math.min(Math.max(window.scrollY / h, 0), 1) : 0;
    }, { passive: true });

    if (finePointer && !reduce) {
      window.addEventListener("mousemove", function (e) {
        tmx = (e.clientX / window.innerWidth - 0.5) * 2;
        tmy = (e.clientY / window.innerHeight - 0.5) * 2;
      });
    }

    /* pause hors viewport */
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }).observe(canvas);

    /* ---------- resize ---------- */
    function resize() {
      var w = canvas.clientWidth || window.innerWidth;
      var h = canvas.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);
    resize();

    /* ---------- loop ---------- */
    function render() {
      var t = clock.getElapsedTime();

      // smooth scroll
      scroll += (targetScroll - scroll) * 0.08;

      // crystal
      crystal.rotation.y = t * 0.06 + scroll * 1.4;
      crystal.rotation.x = scroll * 0.55 + (finePointer ? tmy * 0.12 : 0);
      crystal.rotation.z = (finePointer ? tmx * 0.1 : 0);

      // camera dive
      camera.position.z = 8 - scroll * 3.6;
      camera.position.y = scroll * 0.5;
      camera.lookAt(0, 0, 0);

      // points
      points.rotation.y = t * 0.03 - scroll * 0.4;
      points.rotation.x = scroll * 0.2;
      points.material.opacity = Math.max(0.8 - scroll * 0.7, 0.1);

      uniforms.uTime.value = t;
      uniforms.uScroll.value = scroll;

      renderer.render(scene, camera);
    }

    function loop() {
      raf = requestAnimationFrame(loop);
      if (visible) render();
    }

    if (reduce) {
      // still frame : pose finale statique, pas de RAF
      crystal.rotation.y = 0.6;
      camera.position.z = 6;
      render();
    } else {
      loop();
    }
  }
})();
