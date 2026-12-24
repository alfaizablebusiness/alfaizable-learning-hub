/* =========================================================
   contact.js — email and Instagram cards from site.json (never invented),
   a copy-address button, and a validated contact form.
   The form opens the visitor's mail app only when a real email is set.
   ========================================================= */
(function () {
  "use strict";

  var D = window.AlfaData;
  var info = document.getElementById("contact-info");
  var social = document.getElementById("social-links");
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  if (!info) return;

  var ICON_MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  var ICON_IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg>';

  function emailCard(email) {
    if (!email) {
      return '<article class="ct-card"><div class="ct-ico">' + ICON_MAIL + '</div><p class="ct-label">Email</p>' +
        '<p class="ct-value ct-note-empty">To be provided</p></article>';
    }
    return '<article class="ct-card"><div class="ct-ico">' + ICON_MAIL + '</div><p class="ct-label">Email</p>' +
      '<p class="ct-value">' + D.esc(email) + '</p>' +
      '<div class="ct-actions"><a class="ct-btn" href="mailto:' + D.esc(email) + '">Send email</a>' +
      '<button type="button" class="ct-btn ct-btn--ghost" id="copy-email" data-email="' + D.esc(email) + '">Copy address</button></div></article>';
  }

  function instagramCard(url) {
    if (!url) {
      return '<article class="ct-card ct-card--ig"><div class="ct-ico">' + ICON_IG + '</div><p class="ct-label">Instagram</p>' +
        '<p class="ct-value">Profile will be added soon</p></article>';
    }
    var handle = "@" + String(url).replace(/\/+$/, "").split("/").pop();
    return '<article class="ct-card ct-card--ig"><div class="ct-ico">' + ICON_IG + '</div><p class="ct-label">Instagram</p>' +
      '<p class="ct-value">' + D.esc(handle) + '</p>' +
      '<div class="ct-actions"><a class="ct-btn" href="' + D.esc(url) + '" target="_blank" rel="noopener">Follow on Instagram</a></div></article>';
  }

  // Copy button (event delegation, so it works after rendering)
  info.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("#copy-email");
    if (!btn) return;
    var text = btn.getAttribute("data-email");
    var done = function () {
      btn.textContent = "Copied!";
      setTimeout(function () { btn.textContent = "Copy address"; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { window.prompt("Copy this address:", text); });
    } else {
      window.prompt("Copy this address:", text);
    }
  });

  function setStatus(msg, ok) {
    if (!status) return;
    status.textContent = msg;
    status.style.color = ok ? "var(--green-600)" : "var(--yellow-600)";
  }

  var contactEmail = null;

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      // Named fields are read via form.elements (form.name is the form's own property)
      var name = form.elements.fullName.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();
      if (!name || !email || !message) return setStatus("Please fill in name, email and message.", false);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus("Please enter a valid email address.", false);
      if (!contactEmail) return setStatus("Email delivery is not configured yet. Please use the contact details shown here.", false);
      var subject = encodeURIComponent("Website enquiry from " + name);
      var body = encodeURIComponent(message + "\n\n— " + name + " (" + email + ")");
      window.location.href = "mailto:" + contactEmail + "?subject=" + subject + "&body=" + body;
      setStatus("Opening your email app…", true);
    });
  }

  D.loadJSON("site.json").then(function (site) {
    var c = site.contact || {};
    var s = site.social || {};
    contactEmail = c.email || null;
    info.innerHTML = emailCard(contactEmail);
    social.innerHTML = instagramCard(s.instagram);
  }).catch(function (err) {
    D.showError(info, "Contact details could not be loaded. " + err.message);
  });
})();
