/* =========================================================
   NOVARYX — motion UI
   ========================================================= */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- préchargeur ---------- */
  var preloader = document.getElementById("preloader");
  function finishLoad() {
    if (!preloader || preloader.classList.contains("done")) return;
    preloader.classList.add("done");
    document.body.classList.add("loaded");
    setTimeout(function () { if (preloader) preloader.style.display = "none"; }, 1100);
  }
  if (reduce) {
    finishLoad();
  } else if (preloader) {
    var num = document.getElementById("loadNum");
    var bar = document.getElementById("loadBar");
    var p = 0;
    (function tick() {
      p += Math.random() * 7 + 3;
      if (p >= 100) p = 100;
      if (num) num.textContent = String(Math.floor(p)).padStart(3, "0");
      if (bar) bar.style.width = p + "%";
      if (p < 100) setTimeout(tick, Math.random() * 120 + 40);
      else setTimeout(finishLoad, 420);
    })();
  } else {
    finishLoad();
  }

  /* ---------- curseur ---------- */
  if (finePointer) {
    var cursor = document.getElementById("cursor");
    var dot = cursor ? cursor.querySelector(".cursor__dot") : null;
    var ring = cursor ? cursor.querySelector(".cursor__ring") : null;
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;
    document.body.classList.add("cursor-on");
    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (dot) dot.style.transform = "translate(" + mx + "px," + my + "px) translate(-50%,-50%)";
    });
    (function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (ring) ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("[data-cursor]").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cursor && cursor.classList.add("is-big"); });
      el.addEventListener("mouseleave", function () { cursor && cursor.classList.remove("is-big"); });
    });
  }

  /* ---------- boutons magnétiques ---------- */
  if (finePointer) {
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var strength = 14;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        var y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        el.style.transform = "translate(" + (x * strength) + "px," + (y * strength) + "px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- nav + progress + scan ---------- */
  var nav = document.getElementById("nav");
  var bar = document.getElementById("progressBar");
  var scan = document.getElementById("scanLine");
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("scrolled", y > 60);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
    if (scan) {
      var hh = document.documentElement.scrollHeight - window.innerHeight;
      scan.style.transform = "translateY(" + (hh > 0 ? (y / hh) * 100 : 0) + "%)";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- hero parallax ---------- */
  var heroInner = document.querySelector(".hero__inner");
  var heroCue = document.querySelector(".hero__cue");
  if (finePointer && !reduce && heroInner) {
    var tx = 0, ty = 0, px = 0, py = 0;
    window.addEventListener("mousemove", function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    });
    var scrollY = 0, curScroll = 0;
    window.addEventListener("scroll", function () {
      scrollY = window.scrollY;
    }, { passive: true });
    (function loop() {
      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;
      curScroll += (scrollY - curScroll) * 0.1;
      var sy = Math.min(curScroll / window.innerHeight, 1.4);
      heroInner.style.transform =
        "translateY(" + (curScroll * 0.22) + "px) translate(" + (px * 10) + "px," + (py * 8) + "px)";
      heroInner.style.opacity = String(Math.max(1 - sy * 1.05, 0));
      if (heroCue) heroCue.style.opacity = String(Math.max(1 - sy * 3, 0));
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- compteurs ---------- */
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = target + suffix; return; }
    var dur = 1500, start = null;
    function step(ts) {
      if (!start) start = ts;
      var k = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll("[data-count]");
  if (reduce || !("IntersectionObserver" in window)) {
    counters.forEach(runCounter);
  } else {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- glow local sur les rows ---------- */
  document.querySelectorAll(".row").forEach(function (row) {
    row.addEventListener("mousemove", function (e) {
      var r = row.getBoundingClientRect();
      row.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      row.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
  });

  /* ---------- marquees ---------- */
  document.querySelectorAll(".marquee__track").forEach(function (track) {
    track.innerHTML += track.innerHTML;
  });

  /* ---------- année ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
