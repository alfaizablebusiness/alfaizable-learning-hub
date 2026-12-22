/* =========================================================
   gallery.js — filterable gallery with full-screen lightbox.
   Desktop: keyboard navigation, captions. Mobile: swipe, tap to open.
   ========================================================= */
(function () {
  "use strict";

  var D = window.AlfaData;
  var R = window.AlfaRender;
  var grid = document.getElementById("gallery");
  var filters = document.getElementById("gallery-filters");
  if (!grid) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var all = [];
  var visible = [];
  var current = 0;
  var lb = document.getElementById("lightbox");
  var lbStage = document.getElementById("lb-stage");
  var lbCount = document.getElementById("lb-count");
  var lastFocus = null;

  function applyFilter(cat) {
    visible = cat === "all" ? all.slice() : all.filter(function (g) { return g.category === cat; });
    if (!visible.length) {
      grid.innerHTML = R.emptyState("No images in this category", "Choose another filter.");
      return;
    }
    grid.innerHTML = visible.map(R.galleryItem).join("");
    // Staggered reveal, honouring reduced motion
    var items = grid.querySelectorAll(".gallery__item");
    if (reduceMotion) return;
    items.forEach(function (node, i) {
      node.classList.add("is-entering");
      setTimeout(function () { node.classList.remove("is-entering"); }, 60 * i + 20);
      node.style.transitionDelay = (i * 60) + "ms";
    });
  }

  function renderFilters() {
    if (!filters) return;
    var cats = {};
    all.forEach(function (g) { if (g.category) cats[g.category] = true; });
    var list = ["all"].concat(Object.keys(cats).sort());
    if (list.length < 2) { filters.innerHTML = ""; return; }
    filters.innerHTML = list.map(function (c) {
      return '<button class="chip" type="button" data-cat="' + D.esc(c) + '" aria-pressed="' + (c === "all") + '">' +
        (c === "all" ? "All" : D.esc(c)) + "</button>";
    }).join("");
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]");
      if (!b) return;
      filters.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", String(c === b)); });
      applyFilter(b.dataset.cat);
    });
  }

  function slide(index) {
    var g = visible[index];
    if (!g) return;
    current = index;
    var media = g.type === "video"
      ? '<video controls playsinline preload="metadata" src="' + D.esc(D.assetUrl(g.src)) + '"></video>'
      : '<img src="' + D.esc(D.assetUrl(g.src)) + '" alt="' + D.esc(g.alt || g.title) + '">';
    lbStage.innerHTML = '<figure class="lightbox__figure">' + media +
      '<figcaption>' + D.esc(g.title) + (g.caption ? "<br>" + D.esc(g.caption) : "") + "</figcaption></figure>";
    lbCount.textContent = (index + 1) + " / " + visible.length;
  }

  function openLb(index) {
    lastFocus = document.activeElement;
    slide(index);
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    lb.querySelector(".lightbox__close").focus();
  }

  function closeLb() {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    var v = lbStage.querySelector("video");
    if (v) v.pause();
    lbStage.innerHTML = "";
    if (lastFocus) lastFocus.focus();
  }

  function step(d) {
    if (!visible.length) return;
    slide((current + d + visible.length) % visible.length);
  }

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-index]");
    if (btn) openLb(parseInt(btn.dataset.index, 10));
  });

  lb.querySelector(".lightbox__close").addEventListener("click", closeLb);
  lb.querySelector(".lightbox__nav--prev").addEventListener("click", function () { step(-1); });
  lb.querySelector(".lightbox__nav--next").addEventListener("click", function () { step(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });

  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });

  // Swipe on mobile
  var sx = null;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    sx = null;
  }, { passive: true });

  D.loadJSON("gallery.json").then(function (data) {
    all = D.publishedOnly(data);
    if (!all.length) {
      grid.innerHTML = R.emptyState("The gallery is empty", "Published images and videos will appear here.");
      return;
    }
    renderFilters();
    applyFilter("all");
  }).catch(function (err) {
    D.showError(grid, "The gallery could not be loaded. " + err.message);
  });
})();
