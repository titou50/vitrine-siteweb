/* LA FONTAINE — pro restaurant. Lenis + GSAP ScrollTrigger + reduced-motion. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  var lenis = null;

  /* Lenis smooth scroll (un seul driver : gsap.ticker) */
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
  }

  if (!reduced && gsap) {
    gsap.registerPlugin(ScrollTrigger);

    /* Hero orchestré (une seule séquence) */
    var hero = gsap.timeline({ defaults: { ease: 'power3.out' } });
    hero.from('.hero-line-1', { y: 50, opacity: 0, duration: .8 })
        .from('.hero-line-2', { y: 30, opacity: 0, duration: .6 }, '-=.5')
        .from('.hero-subtitle', { y: 24, opacity: 0, duration: .6 }, '-=.4')
        .from('.hero-cta', { y: 24, opacity: 0, duration: .6 }, '-=.4')
        .from('.hero-image', { scale: .95, opacity: 0, duration: .8 }, '-=.6');

    /* Révélations ciblées (pas de fade-up partout) */
    gsap.utils.toArray('.section-title').forEach(function (t) {
      gsap.from(t, { y: 30, opacity: 0, duration: .6, scrollTrigger: { trigger: t, start: 'top 85%', once: true } });
    });
    gsap.utils.toArray('.menu-card').forEach(function (c, i) {
      gsap.from(c, { y: 30, opacity: 0, duration: .5, delay: (i % 4) * .08, scrollTrigger: { trigger: c, start: 'top 88%', once: true } });
    });
    gsap.from('.about-title', { y: 30, opacity: 0, duration: .6, scrollTrigger: { trigger: '.about-section', start: 'top 78%', once: true } });
    gsap.from('.about-desc', { y: 20, opacity: 0, duration: .5, stagger: .12, scrollTrigger: { trigger: '.about-section', start: 'top 72%', once: true } });
    gsap.utils.toArray('.stat-item').forEach(function (s, i) {
      gsap.from(s, { scale: .9, opacity: 0, duration: .4, delay: i * .1, scrollTrigger: { trigger: '.about-stats', start: 'top 85%', once: true } });
    });
    gsap.utils.toArray('.review-card').forEach(function (c, i) {
      gsap.from(c, { y: 24, opacity: 0, duration: .5, delay: i * .08, scrollTrigger: { trigger: c, start: 'top 88%', once: true } });
    });
    gsap.from('.contact-info', { x: -30, opacity: 0, duration: .6, scrollTrigger: { trigger: '.contact-section', start: 'top 78%', once: true } });
    gsap.from('.contact-form', { x: 30, opacity: 0, duration: .6, scrollTrigger: { trigger: '.contact-section', start: 'top 78%', once: true } });

    /* Count-up stats (honnête : valeurs déjà présentes) */
    document.querySelectorAll('.stat-number').forEach(function (el) {
      var raw = el.textContent, m = raw.match(/[\d.,]+/); if (!m) return;
      var end = parseFloat(m[0].replace(',', '.')); if (isNaN(end)) return;
      var decimals = (m[0].split(/[.,]/)[1] || '').length; var obj = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: function () {
        gsap.to(obj, { v: end, duration: 1.2, ease: 'power2.out', onUpdate: function () {
          var n = decimals ? obj.v.toFixed(decimals).replace('.', ',') : String(Math.round(obj.v));
          el.textContent = raw.replace(m[0], n);
        } });
      } });
    });

    /* Nav hide/show */
    var nav = document.querySelector('.main-nav'), lastY = 0;
    ScrollTrigger.create({ onUpdate: function (self) { var y = self.scroll(); if (nav) { nav.classList.toggle('is-hidden', y > lastY && y > 140); } lastY = y; } });

    if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
    ScrollTrigger.refresh();
  } else if (lenis) {
    lenis.on('scroll', function () {});
  }

  /* Nav active */
  var sections = document.querySelectorAll('section[id]'), navLinks = document.querySelectorAll('.nav-link');
  function updateActiveNav() {
    var pos = window.scrollY + 120;
    sections.forEach(function (sec) {
      var top = sec.offsetTop, h = sec.offsetHeight, id = sec.getAttribute('id');
      if (pos >= top && pos < top + h) navLinks.forEach(function (l) { l.classList.toggle('active', l.getAttribute('data-section') === id); });
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true }); updateActiveNav();
  if (lenis) lenis.on('scroll', updateActiveNav);

  /* Mobile menu */
  var navToggle = document.querySelector('.nav-toggle'), navMenu = document.querySelector('.nav-menu');
  if (navToggle && navMenu) navToggle.addEventListener('click', function () { var open = navMenu.classList.toggle('show'); navToggle.setAttribute('aria-expanded', open ? 'true' : 'false'); });

  /* Form : démo honnête, pas de faux backend */
  var contactForm = document.querySelector('.contact-form');
  if (contactForm) contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = contactForm.querySelector('.btn-submit'); var orig = btn.textContent;
    btn.textContent = 'Envoi…'; btn.disabled = true;
    window.setTimeout(function () {
      btn.textContent = 'Message reçu (démo)'; window.setTimeout(function () { btn.textContent = orig; btn.disabled = false; contactForm.reset(); }, 2200);
    }, 700);
  });
})();
