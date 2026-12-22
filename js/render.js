/* =========================================================
   render.js — shared card and item builders for every page.
   Only published items should be passed in (see AlfaData.publishedOnly).
   ========================================================= */
(function () {
  "use strict";

  var D = window.AlfaData;
  var esc = D.esc;
  var assetUrl = D.assetUrl;

  function fmtDate(value) {
    if (!value) return "";
    var d = new Date(value);
    if (isNaN(d.getTime())) return esc(value);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function cover(src, alt, cls) {
    if (!src) return '<div class="ph" aria-hidden="true"></div>';
    return '<img class="' + (cls || "cover") + '" src="' + esc(assetUrl(src)) + '" alt="' + esc(alt || "") +
      '" loading="lazy" decoding="async">';
  }

  function emptyState(title, text) {
    return '<div class="empty-state"><h3>' + esc(title) + "</h3><p>" + esc(text) + "</p></div>";
  }

  function badges(list) {
    return list.filter(Boolean).map(function (b) {
      return '<span class="badge">' + esc(b) + "</span>";
    }).join("");
  }

  function pdfCard(p) {
    var file = assetUrl(p.file);
    return (
      '<article class="card">' + cover(p.cover, p.title) +
      '<div class="card__body">' +
      '<div class="btn-row">' + badges([p.category, p.level]) + "</div>" +
      '<h3 class="card__title">' + esc(p.title) + "</h3>" +
      '<p class="card__text">' + esc(p.description || "") + "</p>" +
      '<p class="card__meta">' + fmtDate(p.date) + "</p>" +
      '<div class="card__actions">' +
      '<button class="btn btn--primary btn--small" type="button" data-preview="' + esc(file) + '" data-title="' + esc(p.title) + '">Preview</button>' +
      '<a class="btn btn--secondary btn--small" href="' + esc(file) + '" target="_blank" rel="noopener">Open</a>' +
      '<a class="btn btn--ghost btn--small" href="' + esc(file) + '" download>Download</a>' +
      "</div></div></article>"
    );
  }

  function bookCard(b) {
    var href = assetUrl("pages/digital-books.html") + "#" + encodeURIComponent(b.id);
    return (
      '<article class="book-card">' + cover(b.cover, b.title) +
      '<div class="book-card__body">' +
      '<div class="btn-row">' + badges([b.category, b.level]) + "</div>" +
      "<h3>" + esc(b.title) + "</h3>" +
      "<p>" + esc(b.author || "") + "</p>" +
      '<a class="btn btn--secondary btn--small" href="' + esc(href) + '">Read</a>' +
      "</div></article>"
    );
  }

  function videoCard(v) {
    var thumb = v.thumbnail ? cover(v.thumbnail, v.title) : '<div class="ph" aria-hidden="true"></div>';
    return (
      '<article class="card">' +
      '<button class="video-thumb" type="button" data-video="' + esc(v.id) + '" aria-label="Play ' + esc(v.title) + '" style="all:unset;cursor:pointer;position:relative;display:block">' +
      thumb +
      '<span aria-hidden="true" style="position:absolute;inset:0;display:grid;place-items:center">' +
      '<span style="width:56px;height:56px;border-radius:50%;background:rgba(20,86,192,.92);color:#fff;display:grid;place-items:center;font-size:1.3rem;box-shadow:var(--shadow-md)">▶</span></span>' +
      "</button>" +
      '<div class="card__body">' +
      '<div class="btn-row">' + badges([v.category, v.level]) + "</div>" +
      '<h3 class="card__title">' + esc(v.title) + "</h3>" +
      '<p class="card__text">' + esc(v.description || "") + "</p>" +
      "</div></article>"
    );
  }

  function articleCard(a) {
    var href = assetUrl("pages/articles.html") + "#" + encodeURIComponent(a.id);
    return (
      '<article class="card">' + cover(a.cover, a.title) +
      '<div class="card__body">' +
      '<p class="card__meta">' + esc(a.author ? "By " + a.author + " · " : "") + fmtDate(a.date) + "</p>" +
      '<h3 class="card__title"><a href="' + esc(href) + '" style="color:inherit">' + esc(a.title) + "</a></h3>" +
      '<p class="card__text">' + esc(a.summary || "") + "</p>" +
      '<div class="card__actions"><a class="btn btn--secondary btn--small" href="' + esc(href) + '">Read article</a></div>' +
      "</div></article>"
    );
  }

  function socialCard(s) {
    var link = s.url ? '<a class="btn btn--secondary btn--small" href="' + esc(s.url) + '" target="_blank" rel="noopener">View post</a>' : "";
    return (
      '<article class="card social-card">' + cover(s.image, s.title) +
      '<div class="card__body">' +
      '<span class="social-card__platform">' + esc(s.platform || "Social") + "</span>" +
      '<h3 class="card__title">' + esc(s.title) + "</h3>" +
      '<p class="card__text">' + esc(s.caption || "") + "</p>" +
      '<p class="card__meta">' + fmtDate(s.date) + "</p>" +
      '<div class="card__actions">' + link + "</div></div></article>"
    );
  }

  function announcementItem(a) {
    return (
      '<li class="timeline__item' + (a.pinned ? " timeline__item--pinned" : "") + '">' +
      '<div class="timeline__date">' + (a.pinned ? "PINNED · " : "") + fmtDate(a.date) + "</div>" +
      "<h3>" + esc(a.title) + "</h3>" +
      '<p style="margin:0;color:var(--color-text)">' + esc(a.body || "") + "</p></li>"
    );
  }

  function teamCard(m) {
    var links = [];
    var social = m.social || {};
    Object.keys(social).forEach(function (k) {
      if (social[k]) links.push('<a href="' + esc(social[k]) + '" target="_blank" rel="noopener">' + esc(k) + "</a>");
    });
    return (
      '<article class="card team-card">' +
      (m.photo ? '<img class="team-card__photo" src="' + esc(assetUrl(m.photo)) + '" alt="Photograph of ' + esc(m.name) + '" loading="lazy">' : '<div class="ph team-card__photo" aria-hidden="true"></div>') +
      '<div class="card__body team-card__body">' +
      "<h3 class=\"card__title\">" + esc(m.name) + "</h3>" +
      '<p class="team-card__role">' + esc(m.designation || "") + "</p>" +
      '<p class="card__text">' + esc(m.bio || "") + "</p>" +
      (links.length ? '<div class="team-card__links">' + links.join("") + "</div>" : "") +
      "</div></article>"
    );
  }

  function galleryItem(g, index) {
    var ratio = g.ratio === "tall" ? " gallery__item--tall" : g.ratio === "wide" ? " gallery__item--wide" : g.ratio === "square" ? " gallery__item--square" : "";
    var media = g.type === "video"
      ? '<video src="' + esc(assetUrl(g.src)) + '" preload="none" muted playsinline' + (g.thumbnail ? ' poster="' + esc(assetUrl(g.thumbnail)) + '"' : "") + "></video>"
      : (g.src ? '<img src="' + esc(assetUrl(g.thumbnail || g.src)) + '" alt="' + esc(g.alt || g.title) + '" loading="lazy" decoding="async">' : "");
    return (
      '<button class="gallery__item' + ratio + '" type="button" data-index="' + index + '" aria-label="Open ' + esc(g.title) + '">' +
      media +
      (g.type === "video" ? '<span class="gallery__badge">Video</span>' : "") +
      '<span class="gallery__caption">' + esc(g.title) + "</span></button>"
    );
  }

  window.AlfaRender = {
    fmtDate: fmtDate,
    cover: cover,
    emptyState: emptyState,
    pdfCard: pdfCard,
    bookCard: bookCard,
    videoCard: videoCard,
    articleCard: articleCard,
    socialCard: socialCard,
    announcementItem: announcementItem,
    teamCard: teamCard,
    galleryItem: galleryItem
  };
})();
