/* ============================================================
   Vitrine kinetique — Typographie cinétique + Motion
   Lenis + GSAP ScrollTrigger. Fallback no-JS + reduced-motion.
   ============================================================ */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var hasGsap = !!gsap;

  /* ---------- Kinetic split ---------- */
  function splitEl(el) {
    if (el.dataset.splitDone) return [];
    var isKinetic = el.classList.contains('kinetic');
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    var tokens = isKinetic ? text.split('') : text.split(/(\s+)/);
    tokens.forEach(function (tok) {
      if (tok === '') return;
      if (/^\s+$/.test(tok)) { var sp = document.createElement('span'); sp.className = 'char space'; sp.innerHTML = '&nbsp;'; el.appendChild(sp); return; }
      var w = document.createElement('span'); w.className = 'word';
      if (isKinetic) {
        tok.split('').forEach(function (ch) { var c = document.createElement('span'); c.className = 'char'; c.textContent = ch; w.appendChild(c); });
      } else { w.textContent = tok; }
      el.appendChild(w);
    });
    el.dataset.splitDone = '1';
    return Array.prototype.slice.call(el.querySelectorAll('.char, .word'));
  }

  function kineticTargets(scope) {
    var els = Array.prototype.slice.call((scope || document).querySelectorAll('.kw[data-split], [data-split].kw'));
    var targets = [];
    els.forEach(function (el) { targets = targets.concat(splitEl(el)); });
    return targets;
  }

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (!reducedMotion && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smooth: true });
    (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })();
  }

  /* ---------- Nav ---------- */
  var nav = document.getElementById('nav');
  var navToggle = document.getElementById('navToggle');
  var navMenu = document.getElementById('navMenu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var open = navMenu.classList.toggle('show');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.innerHTML = open ? '<i class="ph ph-x" aria-hidden="true"></i>' : '<i class="ph ph-list" aria-hidden="true"></i>';
    });
    navMenu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { navMenu.classList.remove('show'); navToggle.setAttribute('aria-expanded', 'false'); navToggle.innerHTML = '<i class="ph ph-list" aria-hidden="true"></i>'; }); });
  }

  /* ---------- Marquee : géré en CSS ---------- */

  /* ---------- Reduced motion : tout visible, rien animé ---------- */
  if (reducedMotion || !hasGsap) {
    document.querySelectorAll('[data-anim]').forEach(function (el) { el.style.opacity = '1'; });
    // split quand même pour lisibilité ? non : laisser texte brut, plus sûr
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Nav hide/show ---------- */
  var lastY = 0;
  ScrollTrigger.create({
    onUpdate: function (self) {
      var y = self.scroll();
      if (nav) { if (y > lastY && y > 140) nav.classList.add('is-hidden'); else nav.classList.remove('is-hidden'); }
      lastY = y;
    }
  });

  /* ---------- Kinetic HERO intro ---------- */
  var heroTitleTargets = kineticTargets(document.querySelector('.hero-heading'));
  var heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  heroTl
    .from(document.querySelector('.hero-section .eyebrow'), { y: 24, opacity: 0, duration: .5 })
    .from(heroTitleTargets, { yPercent: 115, opacity: 0, duration: .9, stagger: { each: .035, from: 'start' } }, '-=.3')
    .from('.hero-subtitle', { y: 24, opacity: 0, duration: .6 }, '-=.5')
    .from('.hero-cta', { y: 24, opacity: 0, duration: .6 }, '-=.4')
    .from('.scroll-cue', { opacity: 0, duration: .5 }, '-=.3');

  /* nav logo split + animate once */
  var navTargets = kineticTargets(document.querySelector('.nav-logo'));
  if (navTargets.length) gsap.from(navTargets, { yPercent: 115, opacity: 0, duration: .7, stagger: .03, delay: .2, ease: 'expo.out' });

  /* ---------- Section kinetic titles on scroll ---------- */
  document.querySelectorAll('.kw[data-split]:not(.hero-heading .kw)').forEach(function (el) {
    if (el.closest('.hero-heading') || el.closest('.nav-logo')) return;
    var targets = splitEl(el);
    if (!targets.length) return;
    gsap.from(targets, {
      yPercent: 115, opacity: 0, duration: .8, stagger: { each: .025, from: 'start' }, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true }
    });
  });

  /* ---------- Generic scroll reveal ---------- */
  document.querySelectorAll('[data-anim]').forEach(function (el) {
    gsap.fromTo(el, { opacity: 0, y: 36 }, {
      opacity: 1, y: 0, duration: .7, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });

  /* ---------- Kinetic hover déformation on titles ---------- */
  document.querySelectorAll('.kinetic').forEach(function (el) {
    el.addEventListener('pointerenter', function () { gsap.to(el, { scaleY: 1.06, scaleX: .98, duration: .3, ease: 'power3.out' }); });
    el.addEventListener('pointerleave', function () { gsap.to(el, { scaleY: 1, scaleX: 1, duration: .4, ease: 'elastic.out(1,.5)' }); });
  });

  /* ---------- Nav active ---------- */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav-link');
  function updateActiveNav() {
    var pos = window.scrollY + 120;
    sections.forEach(function (sec) {
      var top = sec.offsetTop, h = sec.offsetHeight, id = sec.getAttribute('id');
      if (pos >= top && pos < top + h) {
        navLinks.forEach(function (l) { l.classList.toggle('active', l.getAttribute('data-section') === id); });
      }
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* ---------- Lenis + ScrollTrigger ---------- */
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (time) { lenis.raf(time * 1000); }); gsap.ticker.lagSmoothing(0); }

  ScrollTrigger.refresh();
})();
