/* =========================================================
   layout.js — renders the shared header and footer on every page.
   Pages contain <div id="site-header"></div> and <div id="site-footer"></div>
   and set <body data-root="../"> for pages inside /pages/ (or "" at the root).
   ========================================================= */
(function () {
  "use strict";

  var ROOT = (document.body && document.body.dataset.root) || "";

  // Single navigation source for the whole site.
  var NAV = [
    { label: "Home", href: "index.html", page: "home" },
    {
      label: "Learning",
      page: "learning",
      children: [
        { label: "Learning Library", href: "pages/library.html", page: "library" },
        { label: "PDF Library", href: "pages/pdf-library.html", page: "pdf-library" },
        { label: "Digital Books", href: "pages/digital-books.html", page: "digital-books" },
        { label: "Educational Videos", href: "pages/videos.html", page: "videos" },
        { label: "Topics and Lessons", href: "pages/topics.html", page: "topics" }
      ]
    },
    { label: "Gallery", href: "pages/gallery.html", page: "gallery" },
    { label: "Articles", href: "pages/articles.html", page: "articles" },
    { label: "Social", href: "pages/social-posts.html", page: "social-posts" },
    { label: "Announcements", href: "pages/announcements.html", page: "announcements" },
    { label: "About", href: "pages/about.html", page: "about" },
    { label: "Team", href: "pages/team.html", page: "team" },
    { label: "Contact", href: "pages/contact.html", page: "contact" }
  ];

  // Footer groups (all 13 public pages are reachable from here)
  var FOOTER_GROUPS = [
    {
      title: "Learn",
      links: [
        { label: "Learning Library", href: "pages/library.html" },
        { label: "PDF Library", href: "pages/pdf-library.html" },
        { label: "Digital Books", href: "pages/digital-books.html" },
        { label: "Educational Videos", href: "pages/videos.html" },
        { label: "Topics and Lessons", href: "pages/topics.html" }
      ]
    },
    {
      title: "Explore",
      links: [
        { label: "Educational Gallery", href: "pages/gallery.html" },
        { label: "Study Essays and Articles", href: "pages/articles.html" },
        { label: "Social Posts", href: "pages/social-posts.html" },
        { label: "Announcements", href: "pages/announcements.html" }
      ]
    },
    {
      title: "Organisation",
      links: [
        { label: "About", href: "pages/about.html" },
        { label: "Our Team", href: "pages/team.html" },
        { label: "Contact", href: "pages/contact.html" }
      ]
    }
  ];

  var CURRENT = document.body.dataset.page || "";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function logoSvg() {
    // Simple mark: royal-blue book shape with green and yellow accents
    return (
      '<svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
      '<rect width="40" height="40" rx="9" fill="#1456C0"/>' +
      '<path d="M9 12.5c4.2-1.6 8.1-1.2 11 .9 2.9-2.1 6.8-2.5 11-.9v16c-4.2-1.6-8.1-1.2-11 .9-2.9-2.1-6.8-2.5-11-.9z" fill="#FFFFFF"/>' +
      '<path d="M20 13.4v15.9" stroke="#1456C0" stroke-width="1.4"/>' +
      '<circle cx="31" cy="9" r="3.2" fill="#20B832"/>' +
      '<circle cx="9.5" cy="31" r="2.2" fill="#F5C52B"/>' +
      "</svg>"
    );
  }

  function brandHtml() {
    return (
      '<a class="brand" href="' + ROOT + 'index.html" aria-label="ALFAIZABLE Business home">' +
      logoSvg() +
      '<span class="brand__text"><span class="brand__name">ALFAIZABLE</span>' +
      '<span class="brand__sub">Business · Learning Hub</span></span></a>'
    );
  }

  function isActive(item) {
    if (item.page === CURRENT) return true;
    return !!(item.children && item.children.some(function (c) { return c.page === CURRENT; }));
  }

  function desktopNavHtml() {
    var items = NAV.map(function (item, i) {
      if (item.children) {
        var childLinks = item.children.map(function (c) {
          var aria = c.page === CURRENT ? ' aria-current="page"' : "";
          return '<li><a class="dropdown__link" href="' + ROOT + c.href + '"' + aria + ">" + esc(c.label) + "</a></li>";
        }).join("");
        return (
          '<li class="dropdown">' +
          '<button class="nav__link dropdown__toggle" type="button" aria-expanded="false" aria-controls="dd-' + i + '"' +
          (isActive(item) ? ' aria-current="true"' : "") + ">" +
          esc(item.label) + ' <span aria-hidden="true" class="caret">▾</span></button>' +
          '<ul class="dropdown__menu" id="dd-' + i + '">' + childLinks + "</ul></li>"
        );
      }
      var aria2 = item.page === CURRENT ? ' aria-current="page"' : "";
      return '<li><a class="nav__link" href="' + ROOT + item.href + '"' + aria2 + ">" + esc(item.label) + "</a></li>";
    }).join("");
    return '<nav class="nav" aria-label="Main navigation"><ul class="nav__list">' + items + "</ul></nav>";
  }

  function mobileNavHtml() {
    var rows = [];
    NAV.forEach(function (item) {
      if (item.children) {
        item.children.forEach(function (c) { rows.push(c); });
      } else {
        rows.push(item);
      }
    });
    var links = rows.map(function (r) {
      var aria = r.page === CURRENT ? ' aria-current="page"' : "";
      return '<li><a class="mobile-nav__link" href="' + ROOT + r.href + '"' + aria + ">" + esc(r.label) + "</a></li>";
    }).join("");
    return (
      '<div class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">' +
      '<ul class="mobile-nav__list">' + links + "</ul>" +
      '<a class="btn btn--primary mobile-nav__cta" href="' + ROOT + 'pages/contact.html">Contact us</a>' +
      "</div>"
    );
  }

  function renderHeader() {
    var mount = document.getElementById("site-header");
    if (!mount) return;
    mount.innerHTML =
      '<a class="skip-link" href="#main">Skip to content</a>' +
      '<header class="site-header"><div class="container site-header__inner">' +
      brandHtml() +
      desktopNavHtml() +
      '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu"><span></span></button>' +
      "</div></header>" +
      mobileNavHtml();
  }

  function renderFooter() {
    var mount = document.getElementById("site-footer");
    if (!mount) return;
    var groups = FOOTER_GROUPS.map(function (g) {
      var links = g.links.map(function (l) {
        return '<li><a href="' + ROOT + l.href + '">' + esc(l.label) + "</a></li>";
      }).join("");
      return '<div><h2 class="footer-title">' + esc(g.title) + '</h2><ul class="footer-list">' + links + "</ul></div>";
    }).join("");

    mount.innerHTML =
      '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
      '<div class="footer-brand">' + brandHtml() +
      '<p style="margin-top:1rem;max-width:40ch;color:#C7CFDD">A professional online learning platform by ALFAIZABLE Business.</p></div>' +
      groups +
      "</div>" +
      '<div class="footer-bottom"><span>© <span data-year></span> ALFAIZABLE Business. All rights reserved.</span>' +
      '<span><a href="' + ROOT + 'pages/contact.html">Contact</a></span></div>' +
      "</div></footer>";

    var y = mount.querySelector("[data-year]");
    if (y) y.textContent = new Date().getFullYear();
  }

  function bindHeaderBehaviour() {
    var toggle = document.querySelector(".nav-toggle");
    var drawer = document.getElementById("mobile-nav");
    if (toggle && drawer) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
        drawer.classList.toggle("is-open", !open);
        document.body.style.overflow = open ? "" : "hidden";
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) toggle.click();
      });
    }

    // Desktop dropdowns: open on click, close on outside click or Escape
    var toggles = document.querySelectorAll(".dropdown__toggle");
    toggles.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var expanded = btn.getAttribute("aria-expanded") === "true";
        toggles.forEach(function (other) {
          other.setAttribute("aria-expanded", "false");
          other.parentElement.classList.remove("is-open");
        });
        btn.setAttribute("aria-expanded", String(!expanded));
        btn.parentElement.classList.toggle("is-open", !expanded);
      });
    });
    document.addEventListener("click", function () {
      toggles.forEach(function (b) {
        b.setAttribute("aria-expanded", "false");
        b.parentElement.classList.remove("is-open");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        toggles.forEach(function (b) {
          b.setAttribute("aria-expanded", "false");
          b.parentElement.classList.remove("is-open");
        });
      }
    });
  }

  renderHeader();
  renderFooter();
  bindHeaderBehaviour();
})();
