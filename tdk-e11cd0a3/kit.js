/* Photon Bounce demo kit: shared engine for every trade template.
 *
 * A page sets window.CONFIG (business name, city, phone, accent colour,
 * hours, FAQ...) and then loads this file. The engine:
 *   - lets URL parameters override the brand (?n=Name&c=City&p=Phone&a=hex&t=Tagline),
 *     so one hosted template serves every lead with no copy;
 *   - paints the brand (title, logo monogram, accent colour, [data-k] text);
 *   - adds the demo ribbon with Customer view / Owner view;
 *   - keeps sample records per viewer in localStorage (nothing leaves the browser);
 *   - runs a scripted front-desk assistant from CONFIG.faq.
 * All lead text goes in through textContent, never innerHTML.
 */
(function () {
  "use strict";
  var base = window.CONFIG || {};
  var C = JSON.parse(JSON.stringify(base));
  var params = new URLSearchParams(location.search);
  var MAP = { n: "name", c: "city", p: "phone", a: "accent", t: "tagline", addr: "address", e: "email" };
  var fromUrl = false;
  Object.keys(MAP).forEach(function (k) {
    var v = params.get(k);
    if (v && v.trim()) { C[MAP[k]] = v.trim().slice(0, 90); if (k === "n") fromUrl = true; }
  });
  var templateMode = !fromUrl && params.get("lock") === null;

  /* Memory copy first, so the demo still works where storage is blocked (private windows). */
  var MEM = {};
  function safeGet(key) {
    if (Object.prototype.hasOwnProperty.call(MEM, key)) return MEM[key];
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, val) { MEM[key] = val; try { localStorage.setItem(key, val); } catch (e) { /* private window */ } }
  function safeDel(key) { delete MEM[key]; try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }

  var BRAND_KEY = "demokit-brand-" + (C.template || "x");
  if (templateMode) {
    var saved = safeGet(BRAND_KEY);
    if (saved) { try { Object.assign(C, JSON.parse(saved)); } catch (e) { /* ignore */ } }
  }

  function cleanHex(v) {
    var s = String(v || "").replace(/^#/, "").trim();
    if (/^[0-9a-f]{3}$/i.test(s)) s = s.split("").map(function (ch) { return ch + ch; }).join("");
    return /^[0-9a-f]{6}$/i.test(s) ? "#" + s.toLowerCase() : null;
  }
  function inkFor(hex) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function lin(c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    var L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    return L > 0.4 ? "#111318" : "#ffffff";
  }
  function initials(name) {
    var words = String(name || "").replace(/[^A-Za-z0-9 &'-]/g, " ").split(/\s+/).filter(function (w) {
      return w && !/^(the|and|of|&|llc|inc|co)$/i.test(w);
    });
    return ((words[0] || "?")[0] + ((words[1] || "")[0] || "")).toUpperCase();
  }
  function fill(str) {
    return String(str == null ? "" : str).replace(/\{(\w+)\}/g, function (m, k) { return C[k] != null ? C[k] : m; });
  }

  /* Element helper: h("div", {class: "x", onclick: fn}, "text", child) */
  function h(tag, props) {
    var el = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else if (k === "style") el.style.cssText = v;
      else el.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var kid = arguments[i];
      if (kid == null || kid === false) continue;
      if (Array.isArray(kid)) kid.forEach(function (k2) { if (k2 != null) el.append(k2.nodeType ? k2 : String(k2)); });
      else el.append(kid.nodeType ? kid : String(kid));
    }
    return el;
  }

  /* Per-viewer sample data, namespaced by template and business */
  var NS = "demokit:" + (C.template || "x") + ":" + String(C.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-") + ":";
  function get(key, def) { var v = safeGet(NS + key); if (v == null) return def; try { return JSON.parse(v); } catch (e) { return def; } }
  function set(key, val) { safeSet(NS + key, JSON.stringify(val)); }
  function seed(key, val) { if (safeGet(NS + key) == null) set(key, val); return get(key, val); }
  function resetAll() {
    Object.keys(MEM).forEach(function (k) { if (k.indexOf(NS) === 0) delete MEM[k]; });
    try {
      var drop = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(NS) === 0) drop.push(k); }
      drop.forEach(safeDel);
    } catch (e) { /* ignore */ }
  }

  /* Hours: CONFIG.hours[0..6] = [open, close] in decimal hours, or null. Sunday is 0. */
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function fmtHour(x) {
    var hr = Math.floor(x), mn = Math.round((x - hr) * 60), ap = hr >= 12 ? "PM" : "AM", h12 = hr % 12 || 12;
    return h12 + (mn ? ":" + String(mn).padStart(2, "0") : "") + " " + ap;
  }
  function hoursFor(d) { return (C.hours || [])[d.getDay()] || null; }
  function hoursText(d) { var hh = hoursFor(d); return hh ? fmtHour(hh[0]) + " – " + fmtHour(hh[1]) : "Closed"; }
  function isOpenNow() { var now = new Date(), hh = hoursFor(now), t = now.getHours() + now.getMinutes() / 60; return !!hh && t >= hh[0] && t < hh[1]; }
  function openDays(n, fromTomorrow) {
    var out = [], d = new Date(); d.setHours(0, 0, 0, 0);
    if (fromTomorrow) d.setDate(d.getDate() + 1);
    for (var guard = 0; out.length < n && guard < 40; guard++) {
      if (hoursFor(d)) out.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return out;
  }
  function hash(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  /* Time slots for a day; some look already booked, the same ones on every visit. */
  function slots(d, stepMin, busyShare, key) {
    var hh = hoursFor(d); if (!hh) return [];
    var out = [], now = new Date();
    for (var t = hh[0]; t + stepMin / 60 <= hh[1] + 1e-9; t += stepMin / 60) {
      var at = new Date(d); at.setHours(Math.floor(t), Math.round((t % 1) * 60), 0, 0);
      var busy = (hash(C.name + (key || "") + at.toISOString()) % 100) < (busyShare * 100);
      if (at <= now) busy = true;
      out.push({ at: at, label: fmtHour(t), busy: busy });
    }
    return out;
  }
  function fmtDay(d) { return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }
  function fmtWhen(iso) { var d = new Date(iso); return fmtDay(d) + ", " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function ref(prefix) { return (prefix || "R") + "-" + String(Date.now()).slice(-5); }

  var toastTimer;
  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) { t = h("div", { class: "toast", role: "status" }); document.body.append(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  }

  /* Paint the brand */
  function paint() {
    var hex = cleanHex(C.accent) || "#0f766e";
    document.documentElement.style.setProperty("--accent", hex);
    document.documentElement.style.setProperty("--accent-ink", inkFor(hex));
    document.title = (C.name || "Demo") + (C.titleSuffix ? " · " + C.titleSuffix : "");
    document.querySelectorAll("[data-k]").forEach(function (el) {
      var v = C[el.getAttribute("data-k")];
      el.textContent = v == null ? "" : fill(v);
    });
    document.querySelectorAll("[data-fill]").forEach(function (el) {
      if (!el.dataset.tpl) el.dataset.tpl = el.textContent;
      el.textContent = fill(el.dataset.tpl);
    });
    document.querySelectorAll(".logo").forEach(function (el) {
      el.textContent = "";
      if (C.logoUrl) el.append(h("img", { src: C.logoUrl, alt: "" }));
      else el.textContent = initials(C.name);
    });
    document.querySelectorAll("[data-tel]").forEach(function (el) {
      var digits = String(C.phone || "").replace(/[^0-9+]/g, "");
      if (digits) el.setAttribute("href", "tel:" + digits);
    });
  }

  /* Views */
  var ownerHooks = [];
  function showView(v) {
    document.querySelectorAll("[data-view]").forEach(function (el) { el.hidden = el.getAttribute("data-view") !== v; });
    document.querySelectorAll(".seg button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === v)); });
    if (v === "owner") ownerHooks.forEach(function (fn) { fn(); });
    var ask = document.querySelector(".ask-btn"); if (ask) ask.hidden = v !== "customer";
    var pnl = document.querySelector(".ask-panel"); if (pnl && v !== "customer") pnl.hidden = true;
    try { history.replaceState(null, "", v === "owner" ? "#owner" : location.pathname + location.search); } catch (e) { /* sandboxed */ }
    window.scrollTo(0, 0);
  }

  function ribbon() {
    var seg = h("div", { class: "seg", role: "group", "aria-label": "Switch view" },
      h("button", { type: "button", "data-v": "customer", onclick: function () { showView("customer"); } }, "Customer view"),
      h("button", { type: "button", "data-v": "owner", onclick: function () { showView("owner"); } }, C.ownerLabel || "Owner view"));
    var tools = h("div", { class: "tools" }, seg,
      h("button", { type: "button", class: "linkish", onclick: function () { resetAll(); location.reload(); } }, "Reset demo"));
    if (templateMode) tools.append(h("button", { type: "button", class: "linkish", onclick: toggleRebrand }, "Rebrand"));
    var note = h("div", { class: "note" }, "Working demo for ", h("b", { text: C.name || "" }), " · sample data, nothing is sent · built by Photon Bounce");
    var bar = h("div", { class: "ribbon" }, h("div", { class: "wrap" }, note, tools));
    document.body.prepend(bar);
  }

  var rebrandEl;
  function toggleRebrand() {
    if (rebrandEl) { rebrandEl.hidden = !rebrandEl.hidden; return; }
    function field(label, key, type) {
      var inp = h("input", { id: "rb-" + key, type: type || "text", value: type === "color" ? (cleanHex(C.accent) || "#0f766e") : (C[key] || "") });
      inp.addEventListener("input", update);
      return h("label", { for: "rb-" + key }, label, inp);
    }
    var out = h("div", { class: "out" });
    var copyBtn = h("button", { type: "button", class: "btn small", onclick: copyLink }, "Copy lead link");
    rebrandEl = h("div", { class: "rebrand" }, h("div", { class: "wrap" },
      field("Business name", "name"), field("City", "city"), field("Phone", "phone"), field("Tagline", "tagline"),
      field("Brand colour", "accent", "color"), copyBtn, out));
    document.querySelector(".ribbon").after(rebrandEl);
    function update() {
      ["name", "city", "phone", "tagline"].forEach(function (k) { C[k] = document.getElementById("rb-" + k).value; });
      C.accent = document.getElementById("rb-accent").value;
      safeSet(BRAND_KEY, JSON.stringify({ name: C.name, city: C.city, phone: C.phone, tagline: C.tagline, accent: C.accent }));
      paint(); document.querySelector(".ribbon .note b").textContent = C.name;
      out.textContent = leadLink();
    }
    out.textContent = leadLink();
  }
  function leadLink() {
    var baseUrl = C.publicUrl || location.href.split(/[?#]/)[0];
    var q = new URLSearchParams();
    q.set("n", C.name || ""); if (C.city) q.set("c", C.city); if (C.phone) q.set("p", C.phone);
    var hex = cleanHex(C.accent); if (hex) q.set("a", hex.slice(1));
    if (C.tagline && C.tagline !== base.tagline) q.set("t", C.tagline);
    var mode = params.get("m"); if (mode) q.set("m", mode);
    return baseUrl + "?" + q.toString();
  }
  function copyLink() {
    var link = leadLink();
    var done = function () { toast("Lead link copied"); };
    try {
      navigator.clipboard.writeText(link).then(done, function () { selectOut(); });
    } catch (e) { selectOut(); }
    function selectOut() {
      var out = rebrandEl.querySelector(".out"); var r = document.createRange(); r.selectNodeContents(out);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); toast("Link selected, press Ctrl+C");
    }
  }

  /* Scripted front-desk assistant */
  function assistant() {
    var faq = C.faq || []; if (!faq.length) return;
    var log = h("div", { class: "ask-log", "aria-live": "polite" });
    var input = h("input", { id: "ask-input", type: "text", placeholder: "Ask a question", "aria-label": "Your question", autocomplete: "off" });
    var form = h("form", { class: "ask-form", onsubmit: function (e) { e.preventDefault(); ask(input.value); input.value = ""; } },
      input, h("button", { class: "btn small", type: "submit" }, "Send"));
    var sugg = h("div", { class: "ask-sugg" }, faq.slice(0, 3).map(function (f) {
      return h("button", { type: "button", class: "chip", onclick: function () { ask(f.q); } }, f.q);
    }));
    var panel = h("div", { class: "ask-panel", hidden: true, role: "dialog", "aria-label": "Questions" },
      h("div", { class: "ask-head" }, h("strong", { text: fill(C.assistantName || "Ask {name}") }),
        h("button", { type: "button", "aria-label": "Close", onclick: function () { panel.hidden = true; } }, "×")),
      log, sugg, form);
    var btn = h("button", { type: "button", class: "btn ask-btn", onclick: function () { panel.hidden = !panel.hidden; if (!panel.hidden) input.focus(); } }, "Questions? Ask us");
    document.body.append(panel, btn);
    say(fill(C.assistantHello || "Hi! I answer questions for {name} any time, day or night. What can I help with?"), "bot");
    function say(text, who) { log.append(h("div", { class: "msg " + who, text: text })); log.scrollTop = log.scrollHeight; }
    function ask(q) {
      q = String(q || "").trim(); if (!q) return;
      say(q, "me");
      var words = q.toLowerCase();
      var best = null, bestScore = 0;
      faq.forEach(function (f) {
        var s = 0; (f.keys || []).forEach(function (k) { if (words.indexOf(k) !== -1) s += k.length > 4 ? 2 : 1; });
        if (s > bestScore) { bestScore = s; best = f; }
      });
      var answer = best ? fill(best.a) : fill(C.assistantFallback || "Good question. I've passed it to the team at {name} and they'll get back to you. For anything urgent, call {phone}.");
      if (!best) {
        var inbox = get("questions", []); inbox.unshift({ q: q, at: new Date().toISOString() }); set("questions", inbox.slice(0, 30));
      }
      setTimeout(function () { say(answer, "bot"); }, 350);
    }
  }

  window.DEMO = {
    cfg: C, h: h, get: get, set: set, seed: seed, reset: resetAll, toast: toast, fill: fill,
    openDays: openDays, slots: slots, hoursText: hoursText, isOpenNow: isOpenNow, fmtDay: fmtDay,
    fmtWhen: fmtWhen, fmtHour: fmtHour, money: money, ref: ref, DAYS: DAYS,
    onOwner: function (fn) { ownerHooks.push(fn); },
    show: showView,
    start: function () {
      paint(); ribbon(); assistant();
      var hoursEl = document.querySelector("[data-hours]");
      if (hoursEl) {
        hoursEl.textContent = "";
        for (var i = 1; i <= 7; i++) {
          var d = new Date(); d.setDate(d.getDate() + ((i - d.getDay() + 7) % 7));
          hoursEl.append(h("dt", { text: DAYS[i % 7] }), h("dd", { text: hoursText(d) }));
        }
      }
      var open = document.querySelector("[data-open]");
      if (open) { open.textContent = ""; open.append(h("span", { class: "dot" + (isOpenNow() ? "" : " closed") }), isOpenNow() ? "Open now · until " + fmtHour(hoursFor(new Date())[1]) : "Closed now · " + nextOpenText()); }
      showView(location.hash === "#owner" ? "owner" : "customer");
    }
  };
  function nextOpenText() {
    var d = openDays(1, !(hoursFor(new Date()) && new Date().getHours() < hoursFor(new Date())[0]))[0];
    return d ? "opens " + fmtDay(d) + " at " + fmtHour(hoursFor(d)[0]) : "";
  }
})();
