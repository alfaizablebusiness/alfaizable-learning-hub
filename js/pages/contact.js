/* =========================================================
   contact.js — contact details from site.json (never invented),
   social links (hidden when empty), and a validated contact form.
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

  var labels = {
    address: "Address", phone: "Phone", email: "Email", whatsapp: "WhatsApp", website: "Website"
  };
  var socialLabels = {
    facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", linkedin: "LinkedIn", x: "X", tiktok: "TikTok"
  };

  function renderContact(c) {
    var rows = Object.keys(labels).map(function (k) {
      var v = c[k];
      var value = v
        ? (k === "email" ? '<a href="mailto:' + D.esc(v) + '">' + D.esc(v) + "</a>" :
           k === "website" ? '<a href="' + D.esc(v) + '" target="_blank" rel="noopener">' + D.esc(v) + "</a>" :
           D.esc(v))
        : '<span style="color:var(--color-muted)">To be provided</span>';
      return "<div><dt>" + labels[k] + "</dt><dd>" + value + "</dd></div>";
    }).join("");
    info.innerHTML = "<dl>" + rows + "</dl>";
    return c.email;
  }

  function renderSocial(s) {
    if (!social) return;
    var links = Object.keys(socialLabels).filter(function (k) { return s[k]; }).map(function (k) {
      return '<a class="btn btn--secondary btn--small" href="' + D.esc(s[k]) + '" target="_blank" rel="noopener">' + socialLabels[k] + "</a>";
    });
    social.innerHTML = links.length
      ? links.join("")
      : '<span style="color:var(--color-muted);font-size:var(--fs-sm)">Social profile links will be added when available.</span>';
  }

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
    contactEmail = renderContact(site.contact || {});
    renderSocial(site.social || {});
  }).catch(function (err) {
    D.showError(info, "Contact details could not be loaded. " + err.message);
  });
})();
