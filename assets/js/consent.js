/* Shared with eldera.ee (/consent.js). */
/* Eldera.ee – cookie consent + GA4 (Google Consent Mode v2, basic mode).
   Same pattern as eldera.lv / eldera.lt: nothing is loaded and nothing is sent to Google
   until the visitor accepts analytics cookies. On acceptance gtag.js is loaded with every
   consent signal "denied" by default, then analytics_storage is updated to "granted".
   Ad signals stay denied. Choice stored in localStorage (eldera_cookie_consent). */
(function () {
  "use strict";
  var GA_ID = "G-ZHDFX528ML";
  var KEY = "eldera_cookie_consent";
  var VERSION = "2026-12-11";
  var lang = (document.documentElement.lang || "et").slice(0, 2) === "ru" ? "ru" : "et";
  var T = {
    et: {
      aria: "Küpsised",
      text: "Kasutame veebilehe toimimiseks vajalikke tehnilisi lahendusi. Sinu nõusolekul kasutame ka analüütikaküpsiseid (Google Analytics), et mõista, kuidas veebilehte kasutatakse. Ilma nõusolekuta Google Analyticsit ei laadita.",
      more: "Loe lähemalt", privacy: "https://eldera.ee/privaatsuspoliitika",
      necessary: "Vajalikud", necessaryText: "alati sees, tagavad veebilehe toimimise",
      analytics: "Analüütika", analyticsText: "Google Analytics, veebilehe kasutamise statistika",
      reject: "Keeldu kõigist", customize: "Kohanda", save: "Salvesta valik", accept: "Nõustu kõigiga"
    },
    ru: {
      aria: "Файлы cookie",
      text: "Мы используем технические решения, необходимые для работы сайта. С вашего согласия мы также используем аналитические cookie (Google Analytics), чтобы понимать, как используется сайт. Без согласия Google Analytics не загружается.",
      more: "Подробнее", privacy: "https://eldera.ee/ru/privaatsuspoliitika",
      necessary: "Необходимые", necessaryText: "всегда включены, обеспечивают работу сайта",
      analytics: "Аналитика", analyticsText: "Google Analytics, статистика использования сайта",
      reject: "Отклонить все", customize: "Настроить", save: "Сохранить выбор", accept: "Принять все"
    }
  }[lang];

  var loaded = false;
  function gtag() { window.dataLayer = window.dataLayer || []; window.dataLayer.push(arguments); }

  function loadGa() {
    if (loaded) return;
    loaded = true;
    window.gtag = gtag;
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", wait_for_update: 500 });
    gtag("set", "ads_data_redaction", true);
    gtag("js", new Date());
    gtag("config", GA_ID, { anonymize_ip: true });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
  }

  function purgeGaCookies() {
    var host = location.hostname, base = host.replace(/^(www|blog)\./, "");
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^(_ga|_gid|_gat)/.test(name)) {
        [host, "." + host, "." + base].forEach(function (d) {
          document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=" + d;
        });
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      }
    });
  }

  function apply(granted) {
    if (granted) {
      window["ga-disable-" + GA_ID] = false;
      loadGa();
      gtag("consent", "update", { analytics_storage: "granted" });
    } else {
      if (loaded) gtag("consent", "update", { analytics_storage: "denied" });
      window["ga-disable-" + GA_ID] = true;
      purgeGaCookies();
    }
  }

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return v && v.version === VERSION ? v : null; } catch (e) { return null; }
  }

  var CSS = ".ecb{position:fixed;left:0;right:0;bottom:0;z-index:1000;background:#fff;border:1px solid #e6ece8;box-shadow:0 10px 40px rgba(26,58,92,.25);padding:20px;max-height:90vh;overflow-y:auto;font:15px/1.5 Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#4a6b7a}" +
    "@media(min-width:640px){.ecb{left:16px;right:auto;bottom:16px;max-width:440px;border-radius:16px}}" +
    ".ecb p{margin:0 0 16px;font-size:.92rem}.ecb a{color:#1a3a5c;text-decoration:underline}" +
    ".ecb-d{border-top:1px solid #e6ece8;padding-top:10px;margin-bottom:14px}.ecb-d label{display:flex;gap:10px;align-items:flex-start;padding:6px 0;font-size:.9rem;cursor:pointer}" +
    ".ecb-d input{margin-top:4px;width:16px;height:16px;accent-color:#1a3a5c}.ecb-d strong{color:#1a3a5c}" +
    ".ecb-b{display:flex;flex-direction:column;gap:8px}@media(min-width:480px){.ecb-b{flex-direction:row}}" +
    ".ecb-b button{flex:1;padding:10px 14px;font:600 .9rem/1.2 inherit;font-family:inherit;color:#1a3a5c;background:#fff;border:1px solid #1a3a5c;border-radius:999px;cursor:pointer}" +
    ".ecb-b button.ecb-m{border-color:#e6ece8}.ecb-b button:hover{background:#f0f7e6}.ecb-b button:focus-visible{outline:3px solid #8fd16a;outline-offset:2px}";

  var box = null;
  function close() { if (box) { box.remove(); box = null; } }

  function choose(analytics) {
    var c = { necessary: true, analytics: !!analytics, version: VERSION, timestamp: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    apply(c.analytics);
    close();
  }

  function render(details) {
    close();
    if (!document.getElementById("ecb-css")) {
      var st = document.createElement("style"); st.id = "ecb-css"; st.textContent = CSS; document.head.appendChild(st);
    }
    var cur = read();
    box = document.createElement("div");
    box.className = "ecb";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", T.aria);
    box.setAttribute("data-testid", "cookie-banner");
    box.innerHTML = '<p>' + T.text + ' <a href="' + T.privacy + '">' + T.more + '</a></p>' +
      (details ? '<div class="ecb-d"><label><input type="checkbox" checked disabled><span><strong>' + T.necessary + '</strong> – ' + T.necessaryText + '</span></label>' +
        '<label><input type="checkbox" id="ecb-an"' + (cur && cur.analytics ? " checked" : "") + '><span><strong>' + T.analytics + '</strong> – ' + T.analyticsText + '</span></label></div>' : "") +
      '<div class="ecb-b"><button type="button" data-a="reject">' + T.reject + '</button>' +
      (details ? '<button type="button" class="ecb-m" data-a="save">' + T.save + '</button>' : '<button type="button" class="ecb-m" data-a="custom">' + T.customize + '</button>') +
      '<button type="button" data-a="accept">' + T.accept + '</button></div>';
    box.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (a === "reject") choose(false);
      else if (a === "accept") choose(true);
      else if (a === "custom") render(true);
      else if (a === "save") choose(document.getElementById("ecb-an").checked);
    });
    document.body.appendChild(box);
  }

  window.openCookieSettings = function () { render(true); };
  function init() {
    document.addEventListener("click", function (ev) {
      var t = ev.target && ev.target.closest && ev.target.closest("[data-cookie-settings]");
      if (t) { ev.preventDefault(); render(true); }
    });
    var saved = read();
    if (saved) apply(saved.analytics); else render(false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
