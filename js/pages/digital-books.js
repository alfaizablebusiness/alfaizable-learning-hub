/* =========================================================
   digital-books.js — realistic page-turn book reader.
   Uses the page-flip library (St.PageFlip, MIT) loaded in digital-books.html.
   - Wide screens: two pages side by side, pages curl when turned.
   - Phones (portrait): one page at a time, the library switches automatically.
   - Books with reader pages (images or text) use this reader.
   - Books with only a PDF (no pages) open in the PDF viewer.
   Controls: prev/next, page jump, progress, zoom, full screen,
   keyboard arrows, Home/End, drag or swipe, reduced-motion safe.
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
  var pageFlip = null;
  var zoom = 1;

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

  /** One page element, as the page-flip library expects (a child of the book host). */
  function makePage(p, num) {
    var page = document.createElement("div");
    page.className = "page";
    var inner = document.createElement("div");
    inner.className = "page__inner";

    if (p && p.type === "image" && p.src) {
      var img = document.createElement("img");
      img.src = D.assetUrl(p.src);
      img.alt = p.alt || ("Page " + num);
      img.loading = "lazy";
      img.decoding = "async";
      inner.appendChild(img);
    } else if (p && p.type === "text" && p.text) {
      String(p.text).split(/\n{2,}/).forEach(function (t) {
        var para = document.createElement("p");
        para.textContent = t; // textContent: safe against HTML in the data
        inner.appendChild(para);
      });
    } else {
      var blank = document.createElement("div");
      blank.className = "reader__blank";
      blank.textContent = "This page has not been added yet.";
      inner.appendChild(blank);
    }

    var folio = document.createElement("span");
    folio.className = "page__folio";
    folio.textContent = String(num);
    inner.appendChild(folio);
    page.appendChild(inner);
    return page;
  }

  function updateControls(index) {
    var total = pagesOf(book).length;
    el.num.value = String(index + 1);
    el.num.max = String(total || 1);
    el.total.textContent = "of " + total;
    el.prev.disabled = index <= 0;
    el.next.disabled = index >= total - 1;
    el.progress.style.width = total ? ((index + 1) / total) * 100 + "%" : "0%";
  }

  function updateHash(index) {
    if (!book) return;
    history.replaceState(null, "", "#" + encodeURIComponent(book.id) + "/" + (index + 1));
  }

  /** (Re)build the flip-book. Used when opening a book and when zoom changes. */
  function buildBook(startIndex) {
    if (!window.St || !window.St.PageFlip) {
      el.stage.innerHTML = '<div class="notice notice--warn" style="margin:1rem">The page-turn reader could not load. Check your internet connection and refresh.</div>';
      return;
    }
    if (pageFlip && typeof pageFlip.destroy === "function") {
      try { pageFlip.destroy(); } catch (e) { /* already gone */ }
    }
    pageFlip = null;
    el.stage.innerHTML = "";

    var host = document.createElement("div");
    host.className = "flip-host";
    el.stage.appendChild(host);

    var pages = pagesOf(book);
    pages.forEach(function (p, i) { host.appendChild(makePage(p, i + 1)); });

    var z = zoom;
    pageFlip = new window.St.PageFlip(host, {
      width: 520,
      height: 700,
      size: "stretch",
      minWidth: Math.round(260 * z),
      maxWidth: Math.round(1000 * z),
      minHeight: Math.round(360 * z),
      maxHeight: Math.round(1400 * z),
      showCover: false,
      drawShadow: true,
      maxShadowOpacity: 0.5,
      flippingTime: reduceMotion ? 1 : 900,
      usePortrait: true,
      startPage: Math.max(0, Math.min(pages.length - 1, startIndex || 0)),
      useMouseEvents: true,
      swipeDistance: 30,
      autoSize: true
    });
    pageFlip.loadFromHTML(host.querySelectorAll(".page"));

    pageFlip.on("flip", function (e) {
      updateControls(e.data);
      updateHash(e.data);
    });
    var now = pageFlip.getCurrentPageIndex();
    updateControls(now);
  }

  function openPdf(b) {
    // Fallback only (book has no reader pages yet). Hide the viewer toolbar and sidebar
    // so it looks like a book, not a document editor. Chrome/Edge honour these flags.
    var src = D.assetUrl(b.file) + "#toolbar=0&navpanes=0&view=FitH";
    el.stage.innerHTML = '<iframe class="modal__frame" style="height:70vh;background:#fff" src="' +
      D.esc(src) + '" title="' + D.esc(b.title) + '"></iframe>';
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
    var start = Math.max(0, (parseInt(pageNo, 10) || 1) - 1);
    buildBook(start < pagesOf(book).length ? start : 0);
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

  el.prev.addEventListener("click", function () { if (pageFlip) pageFlip.flipPrev(); });
  el.next.addEventListener("click", function () { if (pageFlip) pageFlip.flipNext(); });
  el.num.addEventListener("change", function () {
    var n = parseInt(el.num.value, 10);
    if (pageFlip && !isNaN(n)) pageFlip.turnToPage(Math.max(0, Math.min(pagesOf(book).length - 1, n - 1)));
    el.num.value = String(pageFlip ? pageFlip.getCurrentPageIndex() + 1 : 1);
  });

  function setZoom(z) {
    zoom = Math.max(0.8, Math.min(1.8, Math.round(z * 10) / 10));
    if (!book || !pageFlip) return;
    buildBook(pageFlip.getCurrentPageIndex());
  }
  el.zoomIn.addEventListener("click", function () { setZoom(zoom + 0.2); });
  el.zoomOut.addEventListener("click", function () { setZoom(zoom - 0.2); });

  el.full.addEventListener("click", function () {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (el.reader.requestFullscreen) {
      el.reader.requestFullscreen().catch(function () {});
    }
  });

  // Keep the book sized correctly when entering or leaving full screen
  document.addEventListener("fullscreenchange", function () {
    if (pageFlip && typeof pageFlip.update === "function") pageFlip.update();
  });

  document.addEventListener("keydown", function (e) {
    if (viewer.hidden || !pageFlip) return;
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); pageFlip.flipNext(); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); pageFlip.flipPrev(); }
    if (e.key === "Home") { e.preventDefault(); pageFlip.turnToPage(0); }
    if (e.key === "End") { e.preventDefault(); pageFlip.turnToPage(pagesOf(book).length - 1); }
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
