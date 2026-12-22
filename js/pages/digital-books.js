/* =========================================================
   digital-books.js — interactive book reader.
   Supports structured pages (image or text per page) and PDF-based books.
   Features: 3D-style page turn, prev/next, page number jump, progress bar,
   fullscreen, zoom, keyboard arrows, touch swipe, reduced-motion fallback.
   ========================================================= */
(function () {
  "use strict";

  var D = window.AlfaData;
  var shelf = document.getElementById("shelf");
  var viewer = document.getElementById("viewer");
  if (!shelf || !viewer) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var books = [];
  var book = null;
  var index = 0;
  var zoom = 1;
  var busy = false;

  var el = {
    title: document.getElementById("reader-title"),
    stage: document.getElementById("reader-stage"),
    reader: document.getElementById("reader"),
    progress: document.querySelector(".reader__progress > span"),
    num: document.getElementById("page-num"),
    total: document.getElementById("page-total"),
    prev: document.getElementById("prev-page"),
    next: document.getElementById("next-page"),
    zoomIn: document.getElementById("zoom-in"),
    zoomOut: document.getElementById("zoom-out"),
    full: document.getElementById("fullscreen")
  };

  function pageEl(p) {
    if (p.type === "image" && p.src) {
      return '<img src="' + D.esc(D.assetUrl(p.src)) + '" alt="' + D.esc(p.alt || ("Page " + (index + 1))) + '" loading="lazy">';
    }
    if (p.type === "text" && p.text) {
      var paras = String(p.text).split(/\n{2,}/).map(function (t) { return "<p>" + D.esc(t) + "</p>"; }).join("");
      return '<div class="reader__page--text">' + paras + "</div>";
    }
    return "<p>This page has not been added yet.</p>";
  }

  function renderPage(direction, animate) {
    var pages = book.pages || [];
    var p = pages[index] || {};
    var html = pageEl(p);
    var pageNode = document.createElement("div");
    pageNode.className = "reader__page" + (p.type === "text" ? " reader__page--text-wrap" : "");
    pageNode.innerHTML = html;
    pageNode.setAttribute("role", "img");
    pageNode.setAttribute("aria-label", "Page " + (index + 1) + " of " + pages.length);
    pageNode.style.setProperty("--zoom", zoom);

    if (!animate || reduceMotion) {
      el.stage.innerHTML = "";
      el.stage.appendChild(pageNode);
      updateControls();
      return;
    }

    // Turn: current page leaves, new page enters from the opposite angle
    var current = el.stage.querySelector(".reader__page");
    busy = true;
    if (current) {
      current.classList.add(direction > 0 ? "is-out-next" : "is-out-prev");
    }
    setTimeout(function () {
      pageNode.classList.add(direction > 0 ? "is-in-next" : "is-in-prev");
      el.stage.innerHTML = "";
      el.stage.appendChild(pageNode);
      // force reflow, then animate to rest
      void pageNode.offsetWidth;
      pageNode.style.transition = "";
      pageNode.classList.remove("is-in-next", "is-in-prev");
      busy = false;
    }, 280);
    updateControls();
  }

  function updateControls() {
    var total = (book.pages || []).length;
    el.num.value = String(index + 1);
    el.num.max = String(total || 1);
    el.total.textContent = "of " + (total || 1);
    el.prev.disabled = index <= 0;
    el.next.disabled = index >= total - 1;
    el.progress.style.width = total ? ((index + 1) / total) * 100 + "%" : "0%";
  }

  function goTo(n, animate) {
    var total = (book.pages || []).length;
    if (!total || busy) return;
    var target = Math.max(0, Math.min(total - 1, n));
    if (target === index) return;
    var dir = target > index ? 1 : -1;
    index = target;
    renderPage(dir, animate !== false);
    history.replaceState(null, "", "#" + encodeURIComponent(book.id) + "/" + (index + 1));
  }

  function openBook(id, pageNo) {
    book = books.find(function (b) { return b.id === id; });
    if (!book) return;
    index = Math.max(0, (parseInt(pageNo, 10) || 1) - 1);
    viewer.hidden = false;
    el.title.textContent = book.title + (book.author ? " · " + book.author : "");
    markActive();

    if (book.file && /\.pdf$/i.test(book.file)) {
      // PDF-based resource: use the browser's PDF viewer
      el.stage.innerHTML = '<iframe class="modal__frame" style="height:70vh;background:#fff" src="' +
        D.esc(D.assetUrl(book.file)) + '" title="' + D.esc(book.title) + '"></iframe>';
      el.num.disabled = el.prev.disabled = el.next.disabled = true;
      el.progress.style.width = "100%";
      el.total.textContent = "PDF";
      return;
    }
    el.num.disabled = false;
    if (!(book.pages || []).length) {
      el.stage.innerHTML = '<p style="color:#fff;text-align:center">This book has no pages yet. Add pages through the admin panel.</p>';
      el.num.disabled = el.prev.disabled = el.next.disabled = true;
      el.total.textContent = "of 0";
      return;
    }
    if (index >= book.pages.length) index = 0;
    renderPage(1, false);
    viewer.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function markActive() {
    shelf.querySelectorAll(".book-card").forEach(function (c) {
      c.classList.toggle("is-active", c.dataset.id === (book && book.id));
    });
  }

  function renderShelf(list) {
    if (!list.length) {
      shelf.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>No digital books published yet</h3><p>Books added through the admin panel will appear here.</p></div>';
      viewer.hidden = true;
      return;
    }
    shelf.innerHTML = list.map(function (b) {
      return '<article class="book-card" data-id="' + D.esc(b.id) + '">' +
        (b.cover ? '<img class="cover" src="' + D.esc(D.assetUrl(b.cover)) + '" alt="Cover of ' + D.esc(b.title) + '" loading="lazy">' : '<div class="ph" aria-hidden="true"></div>') +
        '<div class="book-card__body"><h3>' + D.esc(b.title) + "</h3><p>" + D.esc(b.author || "") +
        '</p><button class="btn btn--secondary btn--small" type="button" data-open="' + D.esc(b.id) + '">Open book</button></div></article>';
    }).join("");
    viewer.hidden = true;
  }

  shelf.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-open]");
    if (btn) openBook(btn.dataset.open, 1);
  });

  el.prev.addEventListener("click", function () { goTo(index - 1); });
  el.next.addEventListener("click", function () { goTo(index + 1); });
  el.num.addEventListener("change", function () {
    var n = parseInt(el.num.value, 10);
    if (!isNaN(n)) goTo(n - 1);
    el.num.value = String(index + 1);
  });

  function setZoom(z) {
    zoom = Math.max(0.8, Math.min(1.8, z));
    var page = el.stage.querySelector(".reader__page");
    if (page) page.style.setProperty("--zoom", zoom);
  }
  el.zoomIn.addEventListener("click", function () { setZoom(zoom + 0.1); });
  el.zoomOut.addEventListener("click", function () { setZoom(zoom - 0.1); });

  el.full.addEventListener("click", function () {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (el.reader.requestFullscreen) {
      el.reader.requestFullscreen().catch(function () {});
    }
  });

  // Keyboard navigation while the viewer is on screen
  document.addEventListener("keydown", function (e) {
    if (viewer.hidden) return;
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); goTo(index + 1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); goTo(index - 1); }
    if (e.key === "Home") { e.preventDefault(); goTo(0); }
    if (e.key === "End") { e.preventDefault(); goTo(((book && book.pages) || []).length - 1); }
  });

  // Touch swipe on the page stage
  var startX = null;
  el.stage.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  el.stage.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) goTo(index + (dx < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });

  // Load data, then open a book from the URL hash (e.g. #book-id/3)
  D.loadJSON("books.json").then(function (data) {
    books = D.publishedOnly(data);
    renderShelf(books);
    var hash = decodeURIComponent(location.hash.slice(1));
    if (hash) {
      var parts = hash.split("/");
      if (books.some(function (b) { return b.id === parts[0]; })) openBook(parts[0], parts[1]);
    }
  }).catch(function (err) {
    D.showError(shelf, "Books could not be loaded. " + err.message);
  });
})();
