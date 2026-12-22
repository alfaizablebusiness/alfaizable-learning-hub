/* =========================================================
   articles.js — article list and reader.
   #article-id in the URL opens the full article layout.
   ========================================================= */
(function () {
  "use strict";

  var D = window.AlfaData;
  var R = window.AlfaRender;
  var mount = document.getElementById("listing");
  if (!mount) return;

  var articles = [];

  function paragraphs(text) {
    return String(text || "").split(/\n{2,}/).map(function (p) { return "<p>" + D.esc(p) + "</p>"; }).join("");
  }

  function showList() {
    document.title = "Study Essays and Articles | ALFAIZABLE Learning Hub";
    if (!articles.length) {
      mount.className = "article-list";
      mount.innerHTML = R.emptyState("No articles yet", "Published essays and articles will appear here.");
      return;
    }
    mount.className = "article-list";
    mount.innerHTML = articles.map(R.articleCard).join("");
  }

  function showArticle(id) {
    var a = articles.find(function (x) { return x.id === id; });
    if (!a) { showList(); return; }
    document.title = a.title + " | ALFAIZABLE Learning Hub";
    var related = (a.related || []).map(function (rid) {
      return articles.find(function (x) { return x.id === rid; });
    }).filter(Boolean);
    mount.className = "";
    mount.innerHTML =
      '<article class="article">' +
      '<p><a href="#" data-back>← All articles</a></p>' +
      (a.cover ? '<img class="article__cover" src="' + D.esc(D.assetUrl(a.cover)) + '" alt="" loading="lazy">' : "") +
      "<h1>" + D.esc(a.title) + "</h1>" +
      '<div class="article__meta">' +
      (a.author ? "<span>By " + D.esc(a.author) + "</span>" : "") +
      (a.date ? "<span>" + R.fmtDate(a.date) + "</span>" : "") + "</div>" +
      '<div class="article__body">' + paragraphs(a.body) + "</div>" +
      (related.length
        ? '<section style="margin-top:3rem"><h2 style="font-size:var(--fs-lg)">Related resources</h2><div class="grid grid--3">' +
          related.map(R.articleCard).join("") + "</div></section>"
        : "") +
      "</article>";
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function route() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id) showArticle(id); else showList();
  }

  mount.addEventListener("click", function (e) {
    if (e.target.closest("[data-back]")) {
      e.preventDefault();
      history.pushState(null, "", location.pathname);
      route();
    }
  });

  window.addEventListener("hashchange", route);

  D.loadJSON("articles.json").then(function (data) {
    articles = D.publishedOnly(data).sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
    route();
  }).catch(function (err) {
    D.showError(mount, "Articles could not be loaded. " + err.message);
  });
})();
