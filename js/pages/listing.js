/* =========================================================
   listing.js — shared logic for list pages:
   Learning Library, PDF Library, Educational Videos,
   Social Posts, Announcements, Articles, Our Team.
   Each page sets body[data-page]; the config below picks the data and renderer.
   ========================================================= */
(function () {
  "use strict";

  var D = window.AlfaData;
  var R = window.AlfaRender;
  var page = document.body.dataset.page;
  var mount = document.getElementById("listing");
  var toolbar = document.getElementById("toolbar");
  var meta = document.getElementById("result-meta");
  var state = { q: "", cat: "all" };

  // ---------- Modal (PDF preview and video player) ----------
  var modal = document.getElementById("modal");
  var modalTitle = document.getElementById("modal-title");
  var modalBody = document.getElementById("modal-body");
  var lastFocus = null;

  function openModal(title, html) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    var close = modal.querySelector(".icon-btn");
    if (close) close.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    modalBody.innerHTML = ""; // stops any playing video
    if (lastFocus) lastFocus.focus();
  }

  if (modal) {
    modal.querySelector("[data-close]").addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
    });
  }

  function embedUrl(src) {
    // YouTube and Vimeo links become embeddable; other URLs are shown as links.
    var yt = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/.exec(src);
    if (yt) return { type: "iframe", url: "https://www.youtube-nocookie.com/embed/" + yt[1] };
    var vm = /vimeo\.com\/(\d+)/.exec(src);
    if (vm) return { type: "iframe", url: "https://player.vimeo.com/video/" + vm[1] };
    return { type: "link", url: src };
  }

  function playVideo(v) {
    var html;
    if (v.type === "local" && v.src) {
      html = '<video class="modal__frame" style="height:auto;max-height:72vh" controls preload="metadata" src="' +
        D.esc(D.assetUrl(v.src)) + '"></video>';
    } else if (v.src) {
      var e = embedUrl(v.src);
      html = e.type === "iframe"
        ? '<iframe class="modal__frame" src="' + D.esc(e.url) + '" title="' + D.esc(v.title) +
          '" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
        : '<p>This video is hosted externally. <a href="' + D.esc(e.url) + '" target="_blank" rel="noopener">Open video</a></p>';
    } else {
      html = '<p>The video file for this item has not been added yet.</p>';
    }
    if (v.description) html += '<p style="margin-top:1rem">' + D.esc(v.description) + "</p>";
    openModal(v.title, html);
  }

  // Event delegation for dynamically rendered buttons
  document.addEventListener("click", function (e) {
    var pv = e.target.closest("[data-preview]");
    if (pv) {
      e.preventDefault();
      openModal(pv.dataset.title, '<iframe class="modal__frame" src="' + D.esc(pv.dataset.preview) + '#toolbar=1" title="PDF preview: ' + D.esc(pv.dataset.title) + '"></iframe>');
      return;
    }
    var vb = e.target.closest("[data-video]");
    if (vb && mount) {
      var list = mount.__items || [];
      var item = list.find(function (x) { return x.id === vb.dataset.video; });
      if (item) playVideo(item._raw || item);
    }
  });

  // ---------- Filtering helpers ----------
  function matches(item, fields) {
    if (state.q) {
      var text = fields.map(function (f) { return String(item[f] || ""); }).join(" ").toLowerCase();
      if (text.indexOf(state.q) === -1) return false;
    }
    if (state.cat !== "all" && item.category !== state.cat) return false;
    return true;
  }

  function categoriesOf(items) {
    var set = {};
    items.forEach(function (i) { if (i.category) set[i.category] = true; });
    return Object.keys(set).sort();
  }

  function buildToolbar(items, withCategory) {
    if (!toolbar) return;
    var cats = withCategory ? categoriesOf(items) : [];
    var chips = cats.length
      ? '<div class="chip-group" role="group" aria-label="Filter by category">' +
        ['all'].concat(cats).map(function (c) {
          return '<button class="chip" type="button" data-cat="' + D.esc(c) + '" aria-pressed="' + (c === state.cat) + '">' +
            D.esc(c === "all" ? "All" : c) + "</button>";
        }).join("") + "</div>"
      : "";
    toolbar.innerHTML =
      '<label class="visually-hidden" for="search">Search</label>' +
      '<input class="input" id="search" type="search" placeholder="Search…" value="' + D.esc(state.q) + '">' + chips;
    toolbar.querySelector("#search").addEventListener("input", function (e) {
      state.q = e.target.value.trim().toLowerCase();
      draw();
    });
    toolbar.querySelectorAll("[data-cat]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.cat = b.dataset.cat;
        buildToolbar(items, withCategory);
        draw();
      });
    });
  }

  // ---------- Page configs ----------
  var CONFIG = {
    "pdf-library": {
      file: "pdfs.json", sort: "date", filter: true, fields: ["title", "description", "category", "level"],
      empty: ["No PDFs published yet", "Upload PDFs through the local admin panel and publish them."],
      render: R.pdfCard, grid: "grid grid--3"
    },
    "videos": {
      file: "videos.json", sort: "date", filter: true, fields: ["title", "description", "category"],
      empty: ["No videos published yet", "Educational videos will appear here once published."],
      render: R.videoCard, grid: "grid grid--3"
    },
    "social-posts": {
      file: "social.json", sort: "date", filter: true, fields: ["title", "caption", "platform"],
      empty: ["No social posts yet", "Published posts will appear here."],
      render: R.socialCard, grid: "grid grid--3"
    },
    "announcements": {
      file: "announcements.json", sort: "date", filter: false, fields: ["title", "body"],
      empty: ["No announcements yet", "Published announcements will appear here."],
      render: function (a) { return R.announcementItem(a); }, grid: "timeline"
    },
    "articles": {
      file: "articles.json", sort: "date", filter: false, fields: ["title", "summary", "author"],
      empty: ["No articles yet", "Published essays will appear here."],
      render: R.articleCard, grid: "article-list"
    },
    "team": {
      file: "team.json", sort: "name", filter: false, fields: ["name", "designation", "bio"],
      empty: ["Team profiles coming soon", "Team members will be added through the admin panel."],
      render: R.teamCard, grid: "grid grid--4 team-grid"
    },
    "library": {
      multi: ["pdfs.json", "books.json", "videos.json", "articles.json", "topics.json", "gallery.json"],
      sort: "date", filter: true, fields: ["title", "description", "category", "level"],
      empty: ["Nothing published yet", "Resources from every section appear here once published."],
      grid: "grid grid--3"
    }
  };

  var cfg = CONFIG[page];
  if (!cfg || !mount) return;

  // Unified shape for the Library, so all types render the same way
  function normaliseLibrary(file, data) {
    var list = D.publishedOnly(data);
    var type = file.replace(".json", "");
    return list.map(function (x) {
      var base = { id: x.id, title: x.title, description: x.description || x.summary || "", category: x.category || "", level: x.level || "", date: x.date || "", type: type, _raw: x };
      if (type === "pdfs") {
        base.href = D.assetUrl(x.file); base.cta = "Open PDF";
      } else if (type === "books") {
        base.href = D.assetUrl("pages/digital-books.html") + "#" + encodeURIComponent(x.id); base.cta = "Read";
      } else if (type === "videos") {
        base.cta = "Watch"; base.video = true;
      } else if (type === "articles") {
        base.href = D.assetUrl("pages/articles.html") + "#" + encodeURIComponent(x.id); base.cta = "Read article";
      } else if (type === "topics") {
        base.type = "lessons"; base.href = D.assetUrl("pages/topics.html") + "#" + encodeURIComponent(x.id); base.cta = "Open subject";
      } else if (type === "gallery") {
        base.type = "images"; base.href = D.assetUrl("pages/gallery.html"); base.cta = "View";
      }
      return base;
    });
  }

  function renderLibraryCard(x) {
    var badge = '<span class="badge badge--royal type-pill">' + D.esc(x.type) + "</span>";
    var action = x.href
      ? '<a class="btn btn--secondary btn--small" href="' + D.esc(x.href) + '">' + D.esc(x.cta) + "</a>"
      : x.video
        ? '<button class="btn btn--secondary btn--small" type="button" data-video="' + D.esc(x.id) + '">' + D.esc(x.cta) + "</button>"
        : "";
    return '<article class="card"><div class="card__body"><div class="btn-row">' + badge +
      (x.category ? '<span class="badge">' + D.esc(x.category) + "</span>" : "") +
      (x.level ? '<span class="badge badge--green">' + D.esc(x.level) + "</span>" : "") +
      '</div><h3 class="card__title">' + D.esc(x.title) + '</h3><p class="card__text">' + D.esc(x.description) +
      '</p><div class="card__actions">' + action + "</div></div></article>";
  }

  var items = [];

  function draw() {
    var filtered = items.filter(function (i) { return matches(i, cfg.fields); });
    if (cfg.sort === "name") {
      filtered.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    } else if (cfg.sort === "date") {
      filtered.sort(function (a, b) {
        if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
        return String(b.date || "").localeCompare(String(a.date || ""));
      });
    }
    mount.__items = items;
    if (meta) {
      meta.textContent = items.length
        ? filtered.length + " of " + items.length + " item" + (items.length === 1 ? "" : "s")
        : "";
    }
    if (!filtered.length) {
      mount.className = cfg.grid;
      mount.innerHTML = R.emptyState(
        items.length ? "No results" : cfg.empty[0],
        items.length ? "Try a different search or category." : cfg.empty[1]
      );
      return;
    }
    mount.className = cfg.grid;
    if (page === "announcements") {
      mount.innerHTML = filtered.map(cfg.render).join("");
      return;
    }
    if (page === "library") {
      mount.innerHTML = filtered.map(renderLibraryCard).join("");
      return;
    }
    mount.innerHTML = filtered.map(function (x) { return cfg.render(x); }).join("");
  }

  function init(data) {
    items = data;
    if (page === "library") {
      // Library shows every type; category chips use the combined list
    }
    buildToolbar(items, cfg.filter);
    draw();
  }

  if (cfg.multi) {
    Promise.all(cfg.multi.map(function (f) {
      return D.loadJSON(f).then(function (d) { return normaliseLibrary(f, d); }).catch(function () { return []; });
    })).then(function (groups) {
      var all = [].concat.apply([], groups);
      init(all);
    });
    // Library uses its own card layout, so the video/pdf lookups go through href
  } else {
    D.loadJSON(cfg.file).then(function (d) {
      init(D.publishedOnly(d));
    }).catch(function (err) {
      D.showError(mount, "Content could not be loaded. " + err.message);
    });
  }
})();
