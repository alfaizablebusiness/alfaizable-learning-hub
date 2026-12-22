/* =========================================================
   data.js — loads JSON content with caching and clear errors.
   Public pages only render items where published === true.
   ========================================================= */
(function () {
  "use strict";

  var cache = {};

  /**
   * Fetch a JSON file from /data relative to the site root.
   * @param {string} name  file name, e.g. "books.json"
   * @returns {Promise<any>}
   */
  function loadJSON(name) {
    var root = (document.body && document.body.dataset.root) || "";
    if (cache[name]) return cache[name];
    cache[name] = fetch(root + "data/" + name, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("Could not load " + name + " (" + res.status + ")");
        return res.json();
      })
      .catch(function (err) {
        delete cache[name];
        throw err;
      });
    return cache[name];
  }

  /** Keep only published items. Accepts an array or an object with an "items" array. */
  function publishedOnly(data) {
    var list = Array.isArray(data) ? data : (data && data.items) || [];
    return list.filter(function (item) { return item && item.published === true; });
  }

  /** Escape text before inserting into innerHTML. */
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /** Prefix a relative asset path with the current site root. */
  function assetUrl(path) {
    if (!path) return "";
    if (/^https?:\/\//.test(path)) return path;
    var root = (document.body && document.body.dataset.root) || "";
    return root + path;
  }

  /** Show a friendly message in a container when loading fails. */
  function showError(container, message) {
    if (!container) return;
    container.innerHTML = '<div class="notice notice--warn" role="alert">' + esc(message) + "</div>";
  }

  window.AlfaData = {
    loadJSON: loadJSON,
    publishedOnly: publishedOnly,
    esc: esc,
    assetUrl: assetUrl,
    showError: showError
  };
})();
