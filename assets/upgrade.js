/* FANDANGO TECH NG — built-in language switcher + legal modals. 100% client-side, no external API or cost. */
(function () {
  "use strict";

  /* ---------- Legal modals ---------- */
  var lastFocus = null;
  function openModal(id) {
    var m = document.getElementById(id);
    if (!m) return;
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.classList.add("modal-open");
    var c = m.querySelector(".legal-modal__close");
    if (c) c.focus();
  }
  function closeModals() {
    var open = document.querySelectorAll(".legal-modal:not([hidden])");
    if (!open.length) return;
    open.forEach(function (m) { m.hidden = true; });
    document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll("[data-modal-open]").forEach(function (btn) {
    btn.addEventListener("click", function () { openModal(btn.getAttribute("data-modal-open")); });
  });
  document.querySelectorAll(".legal-modal").forEach(function (m) {
    m.querySelectorAll("[data-modal-close]").forEach(function (el) {
      el.addEventListener("click", closeModals);
    });
    m.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = m.querySelectorAll("button, a[href]");
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModals(); });

  /* ---------- Translations ---------- */
  var T = window.FT_I18N || {};
  var LANGS = ["en", "fr", "ig", "es", "pt", "ar", "zh"];
  var ATTRS = ["placeholder", "aria-label", "content", "title"];
  var select = document.getElementById("lang-select");
  var textOriginals = [];
  var attrOriginals = [];

  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    textOriginals.push([el, el.getAttribute("data-i18n"), el.textContent]);
  });
  ATTRS.forEach(function (attr) {
    document.querySelectorAll("[data-i18n-" + attr + "]").forEach(function (el) {
      attrOriginals.push([el, attr, el.getAttribute("data-i18n-" + attr), el.getAttribute(attr) || ""]);
    });
  });

  function apply(lang) {
    if (LANGS.indexOf(lang) < 0) lang = "en";
    var dict = lang === "en" ? {} : (T[lang] || {});
    var html = document.documentElement;
    html.setAttribute("lang", lang === "zh" ? "zh-Hans" : lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    textOriginals.forEach(function (o) {
      o[0].textContent = dict[o[1]] || o[2];
    });
    attrOriginals.forEach(function (o) {
      o[0].setAttribute(o[1], dict[o[2]] || o[3]);
    });
    if (select && select.value !== lang) select.value = lang;
    try { localStorage.setItem("ft-lang", lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent("ft:langchange", { detail: { lang: lang } }));
  }

  if (select) select.addEventListener("change", function () { apply(select.value); });

  var saved = "en";
  try { saved = localStorage.getItem("ft-lang") || "en"; } catch (e) {}
  var q = new URLSearchParams(location.search).get("lang");
  apply(q && LANGS.indexOf(q) >= 0 ? q : saved);

  /* ---------- Quote builder messages (existing builder logic untouched) ---------- */
  var form = document.getElementById("quote-form");
  var err = document.getElementById("quote-error");
  var preview = document.getElementById("quote-preview-text");
  var ERR_KEYS = {
    "Select at least one service.": "err_service",
    "Enter your full name.": "err_name",
    "Enter the organisation or brand name.": "err_brand",
    "Provide a concise description of the project requirements.": "err_brief"
  };
  var EMPTY = "Select services and complete the required fields to preview the brief.";
  function isEmptyPreview(t) {
    if (t === EMPTY) return true;
    return LANGS.some(function (l) { return T[l] && T[l].preview_empty === t; });
  }
  function refreshQuoteText() {
    var lang = "en";
    try { lang = localStorage.getItem("ft-lang") || "en"; } catch (e) {}
    var dict = lang === "en" ? {} : (T[lang] || {});
    if (err && !err.hidden) {
      var k = ERR_KEYS[err.textContent];
      if (!k) LANGS.forEach(function (l) { if (!k && T[l]) Object.keys(ERR_KEYS).forEach(function (en) { if (T[l][ERR_KEYS[en]] === err.textContent) k = ERR_KEYS[en]; }); });
      if (k) err.textContent = dict[k] || Object.keys(ERR_KEYS).filter(function (en) { return ERR_KEYS[en] === k; })[0];
    }
    if (preview && isEmptyPreview(preview.textContent)) preview.textContent = dict.preview_empty || EMPTY;
  }
  if (form) {
    ["input", "change", "submit"].forEach(function (ev) { form.addEventListener(ev, function () { setTimeout(refreshQuoteText, 0); }); });
    var em = document.getElementById("send-email");
    if (em) em.addEventListener("click", function () { setTimeout(refreshQuoteText, 0); });
  }
  document.addEventListener("ft:langchange", refreshQuoteText);
  setTimeout(refreshQuoteText, 0);
})();
