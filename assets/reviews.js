/* FANDANGO TECH NG — client review form. No reviews are pre-filled or invented. */
(function () {
  "use strict";
  var form = document.getElementById("review-form");
  if (!form) return;
  var picker = document.getElementById("star-picker");
  var ratingInput = document.getElementById("review-rating");
  var err = document.getElementById("review-error");
  var list = document.getElementById("review-list");
  var empty = document.getElementById("review-empty");
  var emailBtn = document.getElementById("review-email");
  var PHONE = "2349030348778", MAIL = "yallmeetfandango@gmail.com";
  var KEY = "ft-review-previews";
  var rating = 0;

  function lang() { try { return localStorage.getItem("ft-lang") || "en"; } catch (e) { return "en"; } }
  function t(key, fallback) {
    var l = lang(), d = (window.FT_I18N || {})[l];
    return (l !== "en" && d && d[key]) ? d[key] : fallback;
  }
  function starWord(n) { return n === 1 ? t("star_one", "star") : t("star_many", "stars"); }

  for (var i = 1; i <= 5; i++) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "star-btn"; b.dataset.value = String(i);
    b.textContent = "★"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
    picker.appendChild(b);
  }
  var stars = Array.prototype.slice.call(picker.querySelectorAll(".star-btn"));
  picker.setAttribute("role", "radiogroup");
  function paint(hover) {
    stars.forEach(function (s, idx) {
      var n = idx + 1;
      s.classList.toggle("is-on", n <= rating);
      s.classList.toggle("is-hover", !!hover && n <= hover && n > rating);
      s.setAttribute("aria-checked", n === rating ? "true" : "false");
      s.setAttribute("aria-label", n + " " + starWord(n));
    });
  }
  stars.forEach(function (s) {
    s.addEventListener("click", function () { rating = Number(s.dataset.value); ratingInput.value = String(rating); paint(); });
    s.addEventListener("mouseenter", function () { paint(Number(s.dataset.value)); });
    s.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        var fwd = e.key === "ArrowRight" || e.key === "ArrowUp";
        if (document.documentElement.dir === "rtl" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) fwd = !fwd;
        rating = Math.min(5, Math.max(1, rating + (fwd ? 1 : -1)));
        ratingInput.value = String(rating); paint(); stars[rating - 1].focus();
      }
    });
  });
  picker.addEventListener("mouseleave", function () { paint(); });
  paint();

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function save(arr) { try { localStorage.setItem(KEY, JSON.stringify(arr.slice(-10))); } catch (e) {} }
  function render() {
    var arr = load();
    list.textContent = "";
    arr.forEach(function (r) {
      var li = document.createElement("li"); li.className = "review-card";
      var top = document.createElement("div"); top.className = "review-card__top";
      var st = document.createElement("span"); st.className = "review-card__stars"; st.setAttribute("aria-label", r.rating + " " + starWord(r.rating));
      for (var n = 1; n <= 5; n++) { var sp = document.createElement("span"); sp.textContent = "★"; if (n > r.rating) sp.className = "off"; st.appendChild(sp); }
      var badge = document.createElement("span"); badge.className = "review-card__badge"; badge.textContent = t("review_pending", "Pending verification");
      top.appendChild(st); top.appendChild(badge);
      var who = document.createElement("p"); who.className = "review-card__who"; who.textContent = r.name;
      li.appendChild(top); li.appendChild(who);
      if (r.service) { var sv = document.createElement("p"); sv.className = "review-card__svc"; sv.textContent = r.service; li.appendChild(sv); }
      var tx = document.createElement("p"); tx.className = "review-card__text"; tx.textContent = r.text;
      li.appendChild(tx);
      list.appendChild(li);
    });
    if (empty) empty.hidden = arr.length > 0;
  }

  function collect() {
    return {
      rating: rating,
      name: document.getElementById("review-name").value.trim(),
      service: document.getElementById("review-service").value,
      text: document.getElementById("review-text").value.trim()
    };
  }
  function validate(r) {
    if (!r.rating) return t("review_err_rating", "Please select a rating from 1 to 5 stars.");
    if (!r.name) return t("review_err_name", "Please enter your name or company.");
    if (!r.text) return t("review_err_text", "Please write a short review.");
    return "";
  }
  function message(r) {
    return ["FANDANGO TECH NG — Client Review", "", "Rating: " + r.rating + "/5 " + "★".repeat(r.rating), "Client / Company: " + r.name, "Service: " + (r.service || "Not specified"), "Review:", r.text, "", "Submitted from the FANDANGO TECH NG website for verification."].join("\n");
  }
  function submit(channel) {
    var r = collect();
    var msg = validate(r);
    err.hidden = !msg; err.textContent = msg;
    if (msg) return;
    var arr = load(); arr.push(r); save(arr); render();
    var body = message(r);
    if (channel === "email") {
      window.location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent("Client review — " + r.name) + "&body=" + encodeURIComponent(body);
    } else {
      window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(body), "_blank", "noopener,noreferrer");
    }
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); submit("whatsapp"); });
  if (emailBtn) emailBtn.addEventListener("click", function () { submit("email"); });
  document.addEventListener("ft:langchange", function () { paint(); render(); if (!err.hidden) err.hidden = true; });
  render();
})();
