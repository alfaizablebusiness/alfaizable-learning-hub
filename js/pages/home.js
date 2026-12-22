/* Homepage: loads published content and renders each section. */
(function () {
  "use strict";
  var D = window.AlfaData;
  var R = window.AlfaRender;

  var LIMIT = 3;

  // Featured items first (featured === true), then newest, capped at LIMIT.
  function pick(items, sortKey) {
    var list = D.publishedOnly(items);
    list.sort(function (a, b) {
      if (!!b.featured !== !!a.featured) return b.featured ? 1 : -1;
      return String(b[sortKey] || "").localeCompare(String(a[sortKey] || ""));
    });
    return list.slice(0, LIMIT);
  }

  function setHtml(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function setCount(id, n) {
    var el = document.getElementById(id);
    if (el) el.textContent = String(n);
  }

  function load(name) {
    return D.loadJSON(name).catch(function (err) {
      console.warn(err);
      return { items: [] };
    });
  }

  Promise.all([
    load("pdfs.json"), load("books.json"), load("videos.json"), load("topics.json"),
    load("gallery.json"), load("social.json"), load("articles.json"),
    load("announcements.json"), load("team.json")
  ]).then(function (r) {
    var pdfs = r[0], books = r[1], videos = r[2], topics = r[3], gallery = r[4],
      social = r[5], articles = r[6], announcements = r[7], team = r[8];

    // Hero stats (published only)
    setCount("stat-resources", D.publishedOnly(pdfs).length + D.publishedOnly(books).length + D.publishedOnly(videos).length);
    setCount("stat-lessons", D.publishedOnly(topics).length);
    setCount("stat-team", D.publishedOnly(team).length);

    var pdfList = pick(pdfs, "date");
    setHtml("home-pdfs", pdfList.length
      ? pdfList.map(R.pdfCard).join("")
      : R.emptyState("No PDF resources yet", "Published PDFs will appear here."));

    var bookList = pick(books, "date");
    setHtml("home-books", bookList.length
      ? bookList.map(R.bookCard).join("")
      : R.emptyState("No digital books yet", "Published books will appear here."));

    var videoList = pick(videos, "date");
    setHtml("home-videos", videoList.length
      ? videoList.map(R.videoCard).join("")
      : R.emptyState("No videos yet", "Published educational videos will appear here."));

    var subjects = pick(topics, "date");
    setHtml("home-topics", subjects.length
      ? subjects.map(function (s) {
          return '<article class="card"><div class="card__body"><span class="badge badge--royal">' + D.esc(s.level || "Subject") +
            '</span><h3 class="card__title">' + D.esc(s.title) + '</h3><p class="card__text">' + D.esc(s.description || "") +
            '</p><div class="card__actions"><a class="btn btn--secondary btn--small" href="pages/topics.html#' + encodeURIComponent(s.id) + '">Open subject</a></div></div></article>';
        }).join("")
      : R.emptyState("No topics yet", "Subjects and lessons will appear here once published."));

    var galleryList = D.publishedOnly(gallery).slice(0, 6);
    setHtml("home-gallery", galleryList.length
      ? galleryList.map(function (g, i) { return R.galleryItem(g, i); }).join("")
      : R.emptyState("Gallery is empty", "Published gallery images will appear here."));

    setHtml("home-social", (function () {
      var list = pick(social, "date");
      return list.length ? list.map(R.socialCard).join("") : R.emptyState("No social posts yet", "Published posts will appear here.");
    })());

    setHtml("home-articles", (function () {
      var list = pick(articles, "date");
      return list.length ? list.map(R.articleCard).join("") : R.emptyState("No articles yet", "Published essays and articles will appear here.");
    })());

    var ann = D.publishedOnly(announcements).sort(function (a, b) {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      return String(b.date || "").localeCompare(String(a.date || ""));
    }).slice(0, 4);
    setHtml("home-announcements", ann.length
      ? '<ol class="timeline">' + ann.map(R.announcementItem).join("") + "</ol>"
      : R.emptyState("No announcements", "Latest announcements will appear here."));

    var members = pick(team, "name").slice(0, 4);
    setHtml("home-team", members.length
      ? members.map(R.teamCard).join("")
      : R.emptyState("Team profiles coming soon", "Team members will be added through the admin panel."));

    // The homepage has no modal or lightbox: preview, play and gallery
    // actions open the dedicated page instead.
    var root = document.body.dataset.root || "";
    document.querySelector("main").addEventListener("click", function (e) {
      if (e.target.closest("[data-preview]")) {
        e.preventDefault();
        window.location.href = root + "pages/pdf-library.html";
      } else if (e.target.closest("[data-video]")) {
        window.location.href = root + "pages/videos.html";
      } else if (e.target.closest("[data-index]")) {
        window.location.href = root + "pages/gallery.html";
      }
    });
  }).catch(function (err) {
    D.showError(document.querySelector("main"), "The website content could not be loaded. " + err.message);
  });
})();
