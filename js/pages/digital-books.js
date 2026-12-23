/* =========================================================
   digital-books.js — book reader with an open-book (2-page) view.
   - Desktop/tablet: two pages side by side (left + right), like a real book.
   - Mobile (max-width 760px): one page at a time.
   - Books with reader pages (images or text) use this reader.
   - Books with only a PDF (and no pages) fall back to the PDF viewer.
   Controls: prev/next, page jump, progress, zoom, full screen,
   keyboard arrows (Home/End too), touch swipe, reduced-motion safe.
   ========================================================= */
(function () {
  "use strict";

  var D = window.AlfaData;
  var shelf = document.getElementById("shelf");
  var viewer = document.getElementById("viewer");
  if (!shelf || !viewer) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobileMq = window.matchMedia("(max-width: 760px)");
  var books = [];
  var book = null;
  var index = 0;     // index of the left page (or the only page on mobile)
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

  function pagesOf(b) { return (b && b.pages) || []; }
  function perView() { return mobileMq.matches ? 1 : 2; }

  /** Snap an index to the start of a spread (even numbers when showing 2 pages). */
  function snap(n) {
    return perView() === 2 ? n - (n % 2) : n;
  }

  function pageInner(p, num) {
    if (!p) return '<div class="reader__blank" aria-hidden="true"></div>';
    if (p.type === "image" && p.src) {
      return '<img src="' + D.esc(D.assetUrl(p.src)) + '" alt="' + D.esc(p.alt || ("Page " + num)) + '" loading="lazy" decoding="async">';
    }
    if (p.type === "text" && p.text) {
      var paras = String(p.text).split(/\n{2,}/).map(function (t) { return "<p>" + D.esc(t) + "</p>"; }).join("");
      return '<div class="reader__text">' + paras + "</div>";
    }
    return '<div class="reader__blank">This page has not been added yet.</div>';
  }

  /** Build the spread (one or two pages) for the current index. */
  function spreadHtml() {
    var pages = pagesOf(book);
    var n = perView();
    var left = '<div class="reader__page reader__page--left">' + pageInner(pages[index], index + 1) +
      '<span class="reader__folio">' + (index + 1) + "</span></div>";
    if (n === 1) return '<div class="reader__spread reader__spread--single">' + left + "</div>";
    var rightIdx = index + 1;
    var right = '<div class="reader__page reader__page--right">' +
      (rightIdx < pages.length
        ? pageInner(pages[rightIdx], rightIdx + 1) + '<span class="reader__folio">' + (rightIdx + 1) + "</span>"
        : '<div class="reader__blank" aria-hidden="true"></div>') +
      "</div>";
    return '<div class="reader__spread">' + left + right + "</div>";
  }

  function updateControls() {
    var total = pagesOf(book).length;
    var n = perView();
    var last = Math.min(total, index + n);
    var shown = n === 2 && index + 1 < total
      ? (index + 1) + "–" + last
      : String(index + 1);
    el.num.value = String(index + 1);
    el.num.max = String(total || 1);
    el.total.textContent = "of " + total + " (showing " + shown + ")";
    el.prev.disabled = index <= 0;
    el.next.disabled = index + n >= total;
    el.progress.style.width = total ? (last / total) * 100 + "%" : "0%";
  }

  function render(direction, animate) {
    el.stage.innerHTML = spreadHtml();
    var spread = el.stage.querySelector(".reader__spread");
    if (spread) spread.style.setProperty("--zoom", zoom);
    updateControls();
    if (!animate || reduceMotion || !spread) return;
    // Slide-in from the side the reader is moving towards
    spread.classList.add(direction > 0 ? "is-in-next" : "is-in-prev");
    void spread.offsetWidth; // force reflow
    spread.classList.remove("is-in-next", "is-in-prev");
  }

  /** Turn to a page. Moves by one spread (two pages on wide screens). */
  function goTo(target, animate) {
    var total = pagesOf(book).length;
    if (!total || busy) return;
    var t = Math.max(0, Math.min(total - 1, snap(target)));
    if (t === index) return;
    var dir = t > index ? 1 : -1;
    index = t;
    busy = true;
    var spread = el.stage.querySelector(".reader__spread");
    if (spread && animate !== false && !reduceMotion) {
      spread.classList.add(dir > 0 ? "is-out-next" : "is-out-prev");
      setTimeout(function () { render(dir, true); busy = false; }, 220);
    } else {
      render(dir, false);
      busy = false;
    }
    history.replaceState(null, "", "#" + encodeURIComponent(book.id) + "/" + (index + 1));
  }

  function step(dir) { goTo(index + dir * perView()); }

  function openPdf(b) {
    el.stage.innerHTML = '<iframe class="modal__frame" style="height:70vh;background:#fff" src="' +
      D.esc(D.assetUrl(b.file)) + '" title="' + D.esc(b.title) + '"></iframe>';
    el.num.disabled = el.prev.disabled = el.next.disabled = true;
    el.progress.style.width = "100%";
    el.total.textContent = "PDF";
  }

  function openBook(id, pageNo) {
    book = books.find(function (b) { return b.id === id; });
    if (!book) return;
    viewer.hidden = false;
    el.title.textContent = book.title + (book.author ? " · " + book.author : "");
    markActive();

    var hasPages = pagesOf(book).length > 0;
    if (!hasPages && book.file && /\.pdf$/i.test(book.file)) {
      openPdf(book);
      return;
    }
    el.num.disabled = false;
    el.prev.disabled = el.next.disabled = false;
    if (!hasPages) {
      el.stage.innerHTML = '<p style="color:#fff;text-align:center">This book has no pages yet.</p>';
      el.num.disabled = el.prev.disabled = el.next.disabled = true;
      el.total.textContent = "of 0";
      return;
    }
    index = snap(Math.max(0, (parseInt(pageNo, 10) || 1) - 1));
    if (index >= pagesOf(book).length) index = 0;
    render(1, false);
    viewer.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function markActive() {
    shelf.querySelectorAll(".book-card").forEach(function (c) {
      c.classList.toggle("is-active", !!book && c.dataset.id === book.id);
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

  el.prev.addEventListener("click", function () { step(-1); });
  el.next.addEventListener("click", function () { step(1); });
  el.num.addEventListener("change", function () {
    var n = parseInt(el.num.value, 10);
    if (!isNaN(n)) goTo(n - 1);
    el.num.value = String(index + 1);
  });

  function setZoom(z) {
    zoom = Math.max(0.8, Math.min(1.8, z));
    var spread = el.stage.querySelector(".reader__spread");
    if (spread) spread.style.setProperty("--zoom", zoom);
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

  document.addEventListener("keydown", function (e) {
    if (viewer.hidden) return;
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    var total = pagesOf(book).length;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); step(-1); }
    if (e.key === "Home") { e.preventDefault(); goTo(0); }
    if (e.key === "End") { e.preventDefault(); goTo(total - 1); }
  });

  // Touch swipe on the page area
  var startX = null;
  el.stage.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  el.stage.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    startX = null;
  }, { passive: true });

  // Re-layout when the screen crosses the mobile breakpoint
  mobileMq.addEventListener("change", function () {
    if (!book || viewer.hidden || !pagesOf(book).length) return;
    index = snap(index);
    render(1, false);
  });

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
