/* =========================================================
   topics.js — lesson player.
   Data: subjects > topics > modules > lessons (see README).
   Desktop: two columns (sidebar + content). Mobile: menu toggle above content.
   ========================================================= */
(function () {
  "use strict";

  var D = window.AlfaData;
  var nav = document.getElementById("lesson-nav");
  var content = document.getElementById("lesson-content");
  var toggle = document.getElementById("lesson-menu-toggle");
  var sidebar = document.getElementById("lesson-sidebar");
  if (!nav || !content) return;

  var subjects = [];
  var lessonIndex = []; // flat list for prev/next
  var currentId = null;

  function flatten() {
    lessonIndex = [];
    subjects.forEach(function (s) {
      (s.structure || []).forEach(function (t) {
        (t.modules || []).forEach(function (m) {
          (m.lessons || []).forEach(function (l) {
            lessonIndex.push({ subject: s, topic: t, module: m, lesson: l });
          });
        });
      });
    });
  }

  function renderNav() {
    nav.innerHTML = subjects.map(function (s) {
      var topics = (s.structure || []).map(function (t) {
        var mods = (t.modules || []).map(function (m) {
          var lessons = (m.lessons || []).map(function (l) {
            return '<li><a class="lesson-sidebar__link" href="#' + encodeURIComponent(l.id) +
              '" data-lesson="' + D.esc(l.id) + '" aria-current="false">' + D.esc(l.title) + "</a></li>";
          }).join("");
          return '<details open><summary>' + D.esc(m.title) + '</summary><ul class="lesson-sidebar__list">' + lessons + "</ul></details>";
        }).join("");
        return '<details open><summary>' + D.esc(t.title) + "</summary>" + mods + "</details>";
      }).join("");
      return '<details open><summary>' + D.esc(s.title) + "</summary>" + topics + "</details>";
    }).join("");
  }

  function findLesson(id) {
    return lessonIndex.find(function (x) { return x.lesson.id === id; });
  }

  function paragraphs(text) {
    return String(text || "").split(/\n{2,}/).map(function (p) { return "<p>" + D.esc(p) + "</p>"; }).join("");
  }

  function renderLesson(id) {
    var hit = findLesson(id) || lessonIndex[0];
    if (!hit) {
      content.innerHTML = '<div class="empty-state"><h3>No lessons published yet</h3><p>Subjects, topics and lessons will appear here once added in the admin panel.</p></div>';
      return;
    }
    var l = hit.lesson;
    currentId = l.id;

    nav.querySelectorAll("[data-lesson]").forEach(function (a) {
      a.setAttribute("aria-current", String(a.dataset.lesson === l.id));
    });

    var media = "";
    if (l.video) {
      media = l.videoType === "local"
        ? '<video controls preload="none" style="width:100%;border-radius:var(--radius-md);margin:1rem 0" src="' + D.esc(D.assetUrl(l.video)) + '"></video>'
        : '<div style="position:relative;aspect-ratio:16/9;margin:1rem 0"><iframe loading="lazy" title="' + D.esc(l.title) + '" style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:var(--radius-md)" src="' + D.esc(l.video) + '" allowfullscreen></iframe></div>';
    }
    var images = (l.images || []).map(function (img) {
      return '<figure style="margin:1rem 0"><img src="' + D.esc(D.assetUrl(img.src)) + '" alt="' + D.esc(img.alt || "") +
        '" loading="lazy" style="border-radius:var(--radius-md)"><figcaption style="font-size:var(--fs-xs);color:var(--color-muted)">' +
        D.esc(img.caption || "") + "</figcaption></figure>";
    }).join("");
    var pdf = l.pdf ? '<p><a class="btn btn--secondary btn--small" href="' + D.esc(D.assetUrl(l.pdf)) + '" target="_blank" rel="noopener">Open lesson PDF</a></p>' : "";
    var notes = l.notes ? '<div class="lesson-notes"><strong>Reading notes</strong><div>' + paragraphs(l.notes) + "</div></div>" : "";

    var quiz = "";
    if (l.quiz && l.quiz.length) {
      quiz = '<section class="quiz" aria-labelledby="quiz-title"><h2 id="quiz-title" style="font-size:var(--fs-lg)">Practice quiz</h2><form id="quiz-form">' +
        l.quiz.map(function (q, qi) {
          return '<fieldset><legend>' + (qi + 1) + ". " + D.esc(q.question) + "</legend>" +
            q.options.map(function (opt, oi) {
              return '<label><input type="radio" name="q' + qi + '" value="' + oi + '"> <span>' + D.esc(opt) + "</span></label>";
            }).join("") + "</fieldset>";
        }).join("") +
        '<button class="btn btn--primary" type="submit">Check answers</button> <span class="quiz__result" id="quiz-result" aria-live="polite"></span></form></section>';
    }

    content.innerHTML =
      '<p class="eyebrow">' + D.esc(hit.subject.title) + " · " + D.esc(hit.topic.title) + " · " + D.esc(hit.module.title) + "</p>" +
      "<h1 style=\"font-size:var(--fs-2xl)\">" + D.esc(l.title) + "</h1>" +
      (l.summary ? '<p class="lead">' + D.esc(l.summary) + "</p>" : "") +
      media +
      '<div class="prose">' + paragraphs(l.body) + "</div>" +
      images + pdf + notes + quiz +
      '<nav class="btn-row" aria-label="Lesson navigation" style="margin-top:2rem">' + navButtons(hit) + "</nav>";

    var form = document.getElementById("quiz-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var score = 0;
        l.quiz.forEach(function (q, qi) {
          var chosen = form.querySelector('input[name="q' + qi + '"]:checked');
          if (chosen && Number(chosen.value) === Number(q.answer)) score++;
        });
        document.getElementById("quiz-result").textContent = "Score: " + score + " / " + l.quiz.length;
      });
    }

    var h1 = content.querySelector("h1");
    if (h1 && toggle) h1.setAttribute("tabindex", "-1");
  }

  function navButtons(hit) {
    var i = lessonIndex.indexOf(hit);
    var prev = lessonIndex[i - 1];
    var next = lessonIndex[i + 1];
    return (prev ? '<a class="btn btn--secondary btn--small" href="#' + encodeURIComponent(prev.lesson.id) + '">← ' + D.esc(prev.lesson.title) + "</a>" : "") +
      (next ? '<a class="btn btn--primary btn--small" href="#' + encodeURIComponent(next.lesson.id) + '">' + D.esc(next.lesson.title) + " →</a>" : "");
  }

  window.addEventListener("hashchange", function () {
    var h = decodeURIComponent(location.hash.slice(1));
    if (h && h !== currentId) renderLesson(h);
    if (sidebar && window.innerWidth < 900 && !sidebar.hidden) closeMobileMenu();
  });

  nav.addEventListener("click", function (e) {
    if (e.target.closest("[data-lesson]") && window.innerWidth < 900) closeMobileMenu();
  });

  function openMobileMenu() {
    sidebar.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
  }

  function closeMobileMenu() {
    sidebar.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }

  if (toggle && sidebar) {
    sidebar.hidden = window.innerWidth < 900;
    toggle.addEventListener("click", function () {
      if (sidebar.hidden) openMobileMenu(); else closeMobileMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 900) sidebar.hidden = false;
    });
  }

  D.loadJSON("topics.json").then(function (data) {
    subjects = D.publishedOnly(data);
    flatten();
    renderNav();
    var h = decodeURIComponent(location.hash.slice(1));
    renderLesson(h);
  }).catch(function (err) {
    D.showError(content, "Lessons could not be loaded. " + err.message);
  });
})();
