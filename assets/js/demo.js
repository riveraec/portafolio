(function () {
  var nav = document.querySelector("[data-nav]");
  var burger = document.querySelector("[data-burger]");
  if (!nav || !burger) return;
  var icon = burger.querySelector("i");

  function setOpen(open) {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    icon.className = open ? "bi bi-x-lg" : "bi bi-list";
  }
  burger.addEventListener("click", function () { setOpen(!nav.classList.contains("open")); });
  nav.querySelectorAll(".t-links a").forEach(function (a) {
    a.addEventListener("click", function () { setOpen(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); burger.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (!nav.contains(e.target)) setOpen(false);
  });

  function onScroll() { nav.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

(function () {
  var root = document.querySelector("[data-demo]");
  if (!root) return;
  var code = root.querySelector("[data-code]");
  var state = root.querySelector("[data-state]");
  var explain = root.querySelector("[data-explain]");
  var steps = root.querySelectorAll("[data-step]");
  var buttons = root.querySelectorAll("[data-run]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timers = [];
  var last = "Procesado";

  function mark(n) {
    steps.forEach(function (li, i) { li.classList.toggle("on", i < n); });
  }
  function show(value, text) {
    state.textContent = value;
    state.className = value === "Error" ? "err" : value === "Procesado" ? "ok" : "";
    explain.textContent = text;
  }
  function later(fn, ms) {
    if (reduce) fn();
    else timers.push(setTimeout(fn, ms));
  }

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      timers.forEach(clearTimeout);
      timers = [];
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      var kind = btn.getAttribute("data-run");
      if (kind === "repetir") {
        code.textContent = "200";
        mark(1);
        show(last, "Ese id ya existía. La API devuelve el mensaje y no lo vuelve a encolar.");
        return;
      }
      last = kind === "fallar" ? "Error" : "Procesado";
      code.textContent = "202";
      mark(1);
      show("Pendiente", "La API guardó el mensaje y respondió sin esperar.");
      later(function () { mark(2); show("Pendiente", "El id del mensaje entró a la cola."); }, 500);
      later(function () {
        mark(3);
        show(last, last === "Error"
          ? "El worker no pudo procesar el contenido “fallar” y marcó el mensaje como Error."
          : "La API respondió de inmediato y el worker terminó el trabajo.");
      }, 1100);
    });
  });
  mark(3);
  state.className = "ok";
})();

(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

  function count(el) {
    var end = Number(el.getAttribute("data-count"));
    var start = null;
    function step(now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / 900, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var groups = [
    ".t-stats > div", ".t-logos", ".t-head", ".t-rpa", ".t-work", ".t-case", ".t-index", ".t-jobs > li",
    ".t-cap", ".t-arch", ".t-stack > div", ".t-degree", ".t-edu-grid > div", ".t-tools", ".t-flow li", ".t-know-card", ".t-ai-grid > div",
    ".t-contact-in > div", ".r-main > header", ".fo-repo-toc", ".fo-repo"
  ];
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      io.unobserve(el);
      el.classList.add("is-in");
      var num = el.querySelector("[data-count]");
      if (num) count(num);
      // Devuelve al elemento sus transiciones de hover al terminar la entrada.
      setTimeout(function () {
        el.classList.remove("t-reveal", "is-in");
        el.style.removeProperty("--t-delay");
      }, 1000);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

  groups.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) {
      el.classList.add("t-reveal");
      if (/t-(stats|cap|stack|ai-grid|flow|edu-grid|contact-in|work)/.test(sel)) el.style.setProperty("--t-delay", (i % 3) * 80 + "ms");
      io.observe(el);
    });
  });

  document.addEventListener("focusin", function (e) {
    var el = e.target.closest && e.target.closest(".t-reveal");
    if (el) el.classList.add("is-in");
  });
})();

(function () {
  var fab = document.querySelector("[data-fo-fab]");
  if (!fab) return;
  var mobile = window.matchMedia("(max-width: 640px)");
  var hero = document.querySelector(".t-hero");
  var lastY = window.scrollY;
  var idle;

  // La portada ya trae su botón de contacto.
  function inHero() { return !!hero && mobile.matches && hero.getBoundingClientRect().bottom > window.innerHeight * 0.6; }
  function show() { fab.classList.toggle("is-away", inHero()); }
  // En móvil el botón se aparta mientras se baja y vuelve al detenerse.
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    var delta = y - lastY;
    if (Math.abs(delta) < 6) return;
    lastY = y;
    clearTimeout(idle);
    if (!mobile.matches || delta < 0 || inHero()) { show(); return; }
    fab.classList.add("is-away");
    idle = setTimeout(show, 1200);
  }, { passive: true });
  window.addEventListener("resize", show);
  show();
})();

document.querySelectorAll("[data-spec]").forEach(function (root) {
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(tab); });
    tab.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    });
  });
});
