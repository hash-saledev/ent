/* AURUM Motors — multilingual engine (EN default, RU, AR + RTL) */

(function () {
  "use strict";

  var LANGS = ["en", "ru", "ar"];
  var RTL = { ar: true };
  var current = "en";

  function dict(code) {
    return (window.TRANSLATIONS && window.TRANSLATIONS[code]) || {};
  }

  function normalize(code) {
    code = String(code || "").toLowerCase();
    return LANGS.indexOf(code) !== -1 ? code : "en";
  }

  function detect() {
    var saved = null;
    try { saved = Store.get(Store.keys.lang, null); } catch (e) { saved = null; }
    return normalize(saved || "en");
  }

  function interpolate(str, vars) {
    if (!vars) return str;
    return String(str).replace(/\{(\w+)\}/g, function (match, name) {
      return Object.prototype.hasOwnProperty.call(vars, name) ? vars[name] : match;
    });
  }

  function t(key, vars) {
    var value = dict(current)[key];
    if (value === undefined || value === null) value = dict("en")[key];
    if (value === undefined || value === null) return key;
    return interpolate(value, vars);
  }

  function has(key) {
    return dict(current)[key] !== undefined || dict("en")[key] !== undefined;
  }

  function apply(root) {
    root = root || document;
    root.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    root.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (key) el.innerHTML = t(key);
    });
    root.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-ph");
      if (key) el.setAttribute("placeholder", t(key));
    });
    root.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      if (key) el.setAttribute("aria-label", t(key));
    });
    root.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-title");
      if (key) el.setAttribute("title", t(key));
    });
  }

  function updateDocumentMeta() {
    document.documentElement.lang = current;
    document.documentElement.dir = RTL[current] ? "rtl" : "ltr";
    document.documentElement.setAttribute("data-lang", current);
  }

  function updateSwitcher() {
    var label = document.getElementById("lang-current");
    if (label) label.textContent = current.toUpperCase();
    document.querySelectorAll("#lang-menu [data-lang]").forEach(function (btn) {
      var isActive = btn.getAttribute("data-lang") === current;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-current", isActive ? "true" : "false");
    });
  }

  function init() {
    current = detect();
    updateDocumentMeta();
    updateSwitcher();
    apply(document);
    var year = new Date().getFullYear();
    var copy = document.getElementById("footer-copy");
    if (copy) copy.textContent = t("footer.copyright", { year: year });
  }

  function setLang(code) {
    code = normalize(code);
    if (code === current) return;
    current = code;
    try { Store.set(Store.keys.lang, current); } catch (e) { /* ignore */ }
    updateDocumentMeta();
    updateSwitcher();
    apply(document);
    var year = new Date().getFullYear();
    var copy = document.getElementById("footer-copy");
    if (copy) copy.textContent = t("footer.copyright", { year: year });
    document.dispatchEvent(new CustomEvent("aurum:lang", { detail: { lang: current } }));
  }

  window.I18N = {
    LANGS: LANGS,
    init: init,
    t: t,
    has: has,
    apply: apply,
    setLang: setLang,
    current: function () { return current; },
    isRTL: function () { return !!RTL[current]; },
    label: function (code) {
      return { en: "English", ru: "Русский", ar: "العربية" }[code] || code;
    }
  };
})();
