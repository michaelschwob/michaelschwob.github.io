/* globe.js
   The globe in the Research section of the home page. Places from SITE.places
   appear year by year from 2019 to 2026: the globe turns to each place in turn,
   a point marks it, and the card beside the globe lists the work there. Readers
   can drag the globe, hover over or tap a point, or pick a year. Land is drawn
   as dots on a Fibonacci lattice of N points; LAND marks which lattice points
   fall on land in the 1:110m Natural Earth land polygons (public domain), read
   from the world-atlas package. The globe pauses off screen, and readers who
   prefer reduced motion see every place at once on a still globe. */
(function () {
  "use strict";

  var N = 26000;
  var LAND = "AAAAAAAAAAAAAABACAgJACEgJASMhKAAEJJCFkJACgkpISkgJIUEhJATEDJCgkDAABgaIQMgboBMhJABMBAADsDAgRkYIgdm4AAMmJEjM3NEDsTckZ05MkNi5knMmplJMfsk5u3Es7l3Ftv20tvc6ptvee0t/vWVtr/3d77+2tv8+ytve+3t/f21t///V/7++tv732tr9//tvO29t/P/d9bu21v5+ytv5/3trP23t/L3V97O21tZ+29n5e2tvN2/t/J2197K31sZu39v5e+svJy/t3Jy3tbK31kZO38n5e2srJS7szJzbk7K31lZOTMnZeSMnJS7k7JzZk7LzQlZOTMnZeaMnJybE/Jzbk7PzAl5OTMnZeeMnJ6ZE/JzZk7PzAm5PTMn5ufMnJ6ZE3JzZk7Pz4m5OTMn5+fcnJ6bs3J7bk7Pz6m5PTcn5+bcnJ6bc3Jzbk7Pzam5PTen5ubcnJ6fU3Nzbk7Ozbk5PTen5+bcnJybU3N7bk7Nzbk5OSen5+TcnJ6bU3Nzbk7Pybk5PTen5ubcnJqTU3N7bk7Nybk5PSen5ubcnJqTU3N7bk7NyTk5NSen5uTcjJ6TU3M6bk7NybkZNSenZmTcnJqTc3Nqbk7NybgZNSenZtScnJqTMTNqTk7NyDgZPScnZtScnJiTcTJqTk7NqDkZPadnZtScnJhRMTJyTk/NqDgZMadmZPScnJhRMTJiTs3NqTgZNaNiZMScnphTMTJiTs3JiTk5Mafi5MSMmpBTc3JiTs2JyTkxIadi5MSMmpETc3JqTs3JiRk1IadixMScmhGTc3JCTsWIiRk1ISZi5MScmhMTc2pCTsWIiRk1JSbn5IScmpETM2pCTsSIiTk1I6dn5JSMmBFTM2JCTs+IqRkxI6Zm5ISMnhFTM2pCRM/IKRk5I6bmxIScnhFTM3pCRM2ICRk9I6Zm9ISMmhFTMnpCTM2ICRk1I6Zk9ISMmhFTMmpCTM3oCRk1I6Zk1ISYmlFTMmpCTMmoKRk1J6Zk1ISYklFTMmpKTMmoKTk1pabk1ISYklNTMmpOTMmpKTElp6bk1JSYklNTcmpOTMkpKTElp6bklJSYklNQcmpKSckpKTElp6bklJSYklNQYkpKSckpKTElp6Tk1JSSklNQYkpKSckpKSUlp6DE1JySklNQakpOSckoKSUlp6DElJySklNQSkpOSYmoKCUlp6DUlJSSklNQSkpOSYmpKCUlp6DUlJSSElFQSkpOSakpOCUFp6CUFJSSklFSSgpOQakpOCUFpqSUFJSSUlFQSgpMSSkpKCUFo6SUFJSSUlFSSgpMSSkpKCWFoqaUFJiSUlNSSgpMSSkpICWloqaUFJiaUlJASgpNSSkpICWlgoaUFJiSUlJAagoNSSkpMCWFpoLUFBgSUlJASgoFASkpMCWlpILUFBoSUlJASgoFAampMiSkpIDUFAqSUlJBSEoFAampMCSkpICUFAoCUlNhSEgNAakpPASkpoCQFAoKUlNASEhNASkpNASkpoCQlAoCUlNQCEhNASEpFASkpoAQlIoCUlJYCEhNASEoFASkpqAQlJICQlJICEhNASEoBASEppAQkBICQlFICEhNASEoBQSEopAQkJoCQlFICAhNYSEoJQSEopAQkJoCQlBICAhFISEgJQSEopAQkAICQlAKCAhFISEgBQSEopAQEILCQlAKCAhFISEgBQWEoJAQEAJCQkAKKAhFYSEgBASEoBQQEJJCQkAKCghBISEgJASEgBRQEIpCQkBKKAgBIaEgJBSFgJRQEIpKQkBIKAgBIaEgBJSEgJBUEApKQkFIKAgBKaEgBJWEgJRQEApKQkEIKAgBIakgBJSFgpRQEApKQkEIKAoFIakgBJSEghBQFAJKQkEIKAsFKaEgBJSEghBQEAJKQkEIKAkFIaEgBJSEohBQFAJKQkEAKAkFIaAgBJSEggBQEApKUkEAKAlFJaAgBJSEggBQEAoKUEEAKElFBaAgFBSEggBQEIoKUEEAKAgFAaAgFBWgggBQkIoKQEEAKAAFAaAgFBWgggBQkAoKQEEgKgAFAaAgFBWAggBUgAoKQEEgKgAFAaAgFBWAgkBUgAoCQFEoKkAFAagAFBSAgkBUgAoCQEEoKgBFgagAFRSAglBUgIoCUQEoKAAFgagAFQSAAlBUgAoCUQEoKAAFoagAFQSgAlBUAAoCUREoKgAFoKgAFRSiAlBQAAoCUREqKgAFoKgAFRSiAlBUAApAUQEqKAQFoKAIFRSiAlBUBApAUQEqKEQFoKAIFBCiIlBUBIpIQREqKAQF4KgIFBCiIlRQDApIQREqIAQFoKAIFBCCIlRQDApIQREoIAQFoKAYFJCCIlRADApIUREoIAQFoKAYFJCDIlBADApIQREoIAYFoIAYFJCCIlRADApIQTEoIAUFoIAYFJCCIlRACApAQTEqIAVFoIAYFJCCIlRACApAASEqIAVFoIAYFICiIlBAiIpAASEoIEVFoIAQFICCQlBACgpAATEoIAUFoIAQFIACQlBAigrAATEoAAUFoIAUFIACQlAACgrAASEoAAUFoIAUFIACQlAACopAASEoAAWEoAAUFIACQlAACgpAASkoAAWEoAAUFIECQlAACgpAESgoAAWEoAgUFIEiUlAACghBESgoAAWEoAAUFIAiUFAACghBUSgoAkWkoAAUFIAiUFAACghBASgoAkWgoAAUEYCiUFAECghBASgoAkWhoAAUEYKiUFAEikhBASgiAEWhoAAUEYIiUFAEikJBASgiAEWhoAgUlYIiUEQEikJBASgiAEWgqAgUhYIiUEQAikJBESgqAEWgiAgUhYIiUEQAikARESgqAUWgiAgUhYIiUEQAikARESgKAUWgiAgUgSIiUEQAikARESgKBUSgiAgUgSIiUBQCikARESgKRUSgiAAUgSIiUBSCikARESgCRUSgKAAVgSIicBSKiEARESoCRUSgKAAVgSIicASKiEBRECoCRUSgKAQVgSIiVASKiEBRECoCRUSgCBQRgSIgVASKiEBRACoCRUCoCBQRgaIgVASKgEARKCICRUCoCBQBgaIgVASKgEARKCICRUCoCBQBgSJgRASKgFARKAICRUCICBQBgSJwRASKgFARKAICRUCICBQBoSJQBASKgFARKAICRcCICBQBoSJQBASKgBARKAICReCICBQBoSJQBASKgBERKAICRaAICBQBISJQBASKgBERKAJCRaAICBQBISJQBASKABEQKAJCRKAICBQBIyJQBASKABEQKAJCRKAICBQBIiBQBISIQBEQKABGQKAICBQBIiBQAISIQBEQKABGQKAACBABIiBQAISAQAEQIABEQKAACBGBAiBAAIiAQAEQIABEQIAACAGBAiBAAAiAAAEQIAIEQIAAEAABAiAAAAiAAAEQAAAEQIAAEAABAiAAAAiAAAEgAAAEQAAAEAABAiAAAAiAAAEgAAAEQAAAEAABAmAAAAiAAAEgAAAEQAAAEAgBAkAAAAiAAAAgAAAEAAAAEAgAAEAAAAgAAAAgEAAAgAAAEAAAAEAAAAAAAAAgEAAAgAAAEAAAAEAAAAAAAQAgAAAAgEAAAAABAEAgAAAAAQAAAAIAgEAAAAACAEAAAAAAgQAAAAIAgAAAAAACAEAAAAAAAQAAAAAAgAAAAAACAQAAAAAAAQAAAAQCgAAAAAACAAAAAAQAAQAAAAQCAAAAAAACAAAACAQAAAAAAAQAAAAAAAACAAAACAAAAAAAAAQAAAAQAAACAAAACAAAAAAAAAQAAAAQAAAAAAAACAAAACAAAAwAAAAQAAAAAAAACAAAACAAAAAAAAAQAAAAAAAAAAAAACAAAAAAAAAQAAAAQAAAAAAAASAAAAAAAAAAAAAAQAAAAAAAACAAAAAAAAAAAAAAQAAAAAAAACAAAAAAAAAQAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAACAAAABAACAAAAAgBIREAJCQEgJCAEhJSCkBJSQkBIRUkJKSkkJKCkhJaOkhJSektJTWkpKT2lpKT2tpaO0tJae0tJbWlpLz2lpPS2lp/f0tJ6e0vN6fkrP7/l5P7/n5/X8np/X8/t+3s/P+/l9P+/n9/28n5/X+3t+fu/v+/k9v7/39//+/v/f/////////w==";
  var TAU = 2 * Math.PI, DEG = Math.PI / 180;
  var HOLD = 1.35;        /* seconds that the tour rests on each place */

  var box = document.querySelector("[data-globe]");
  var S = window.SITE;
  if (!box || !S || !S.places || !S.places.length) return;
  var FIRST = Infinity, LAST = -Infinity;
  S.places.forEach(function (p) {
    p.works.forEach(function (w) { FIRST = Math.min(FIRST, w.year); LAST = Math.max(LAST, w.year); });
  });
  var stage = box.querySelector(".globe-stage");
  var label = box.querySelector(".globe-label");
  var card = box.querySelector("[data-globe-card]");
  var yearEl = box.querySelector("[data-globe-year]");
  var yearList = box.querySelector(".globe-years");
  if (yearList) {
    var yb = "";
    for (var yy = FIRST; yy <= LAST; yy++) yb += '<li><button type="button" data-year="' + yy + '">' + yy + "</button></li>";
    yearList.innerHTML = yb;
  }
  var yearBtns = Array.prototype.slice.call(box.querySelectorAll("[data-year]"));
  var toggle = box.querySelector("[data-globe-toggle]");
  var replay = box.querySelector("[data-globe-replay]");
  var hint = card ? card.innerHTML : "";
  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext && canvas.getContext("2d");
  if (!stage || !ctx) return;
  stage.insertBefore(canvas, stage.firstChild);

  var mqReduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var mqDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var reduce = !!(mqReduce && mqReduce.matches);

  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function parseColor(s, fallback) {
    var m = /^#([0-9a-f]{6})$/i.exec((s || "").trim());
    if (!m) return fallback;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutBack(t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function clock() { return (window.performance ? performance.now() : Date.now()) / 1000; }

  /* ---------- the land lattice, rebuilt from N and the land bits ---------- */
  var land = (function () {
    var bits = atob(LAND), GA = Math.PI * (3 - Math.sqrt(5)), xs = [], ys = [], zs = [];
    for (var i = 0; i < N; i++) {
      if (!((bits.charCodeAt(i >> 3) >> (i & 7)) & 1)) continue;
      var y = 1 - (2 * i + 1) / N, r = Math.sqrt(1 - y * y), th = GA * i;
      xs.push(r * Math.sin(th)); ys.push(y); zs.push(r * Math.cos(th));
    }
    return { x: new Float32Array(xs), y: new Float32Array(ys), z: new Float32Array(zs), n: xs.length };
  })();

  /* ---------- places, and the tour through them by year ---------- */
  function unit(lat, lon) {
    return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
  }
  var places = S.places.map(function (p, k) {
    var years = p.works.map(function (w) { return w.year; });
    var v = unit(p.lat * DEG, p.lon * DEG);
    return { k: k, name: p.name, lat: p.lat * DEG, lon: p.lon * DEG, v: v, works: p.works, people: p.with,
             extent: (p.extent || 0) * DEG, first: Math.min.apply(null, years),
             shown: false, born: -9, sx: 0, sy: 0, sz: -1 };
  });
  var steps = [];
  for (var yr = FIRST; yr <= LAST; yr++) {
    var any = false;
    for (var k = 0; k < places.length; k++) {
      if (places[k].works.some(function (w) { return w.year === yr; })) { steps.push({ year: yr, p: places[k] }); any = true; }
    }
    if (!any) steps.push({ year: yr, p: null });
  }

  /* ---------- state ---------- */
  var st = {
    lam: 112 * DEG, phi: 28 * DEG, size: 0, R: 0, dpr: 1, year: LAST, sel: LAST,
    mode: "wait", step: -1, phase: "", t: 0, dur: 0, from: null, to: null,
    glide: null, paused: false, current: null, hover: null, pick: null, pulses: [],
    seen: [], cardHold: false, spyHold: 0,
    down: null, drag: false, visible: false, started: false, running: false, last: 0, now: 0
  };
  var col = {};
  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    function v(name, fb) { return parseColor(cs.getPropertyValue(name), fb); }
    col = { sea: v("--band", [237, 243, 238]), ink: v("--ink", [21, 36, 30]), rule: v("--rule", [213, 223, 217]),
            point: v("--link", [134, 31, 65]), paper: v("--paper", [255, 255, 255]) };
    col.dark = (col.paper[0] + col.paper[1] + col.paper[2]) < 300;
    var t = col.dark ? 0.38 : 0.55;
    col.past = col.point.map(function (c, i) { return Math.round(c + (col.paper[i] - c) * t); });
  }

  /* ---------- rotation and projection ---------- */
  /* the globe turns by lam about its axis, then tilts by phi; a place at
     (lon, lat) sits at the center of the view when lam = -lon and phi = lat */
  function rot(v, out) {
    var cl = Math.cos(st.lam), sl = Math.sin(st.lam), cp = Math.cos(st.phi), sp = Math.sin(st.phi);
    var x1 = v[0] * cl + v[2] * sl, z1 = v[2] * cl - v[0] * sl;
    out[0] = x1; out[1] = v[1] * cp - z1 * sp; out[2] = v[1] * sp + z1 * cp;
    return out;
  }
  function centerVec() { return unit(st.phi, -st.lam); }
  function viewFor(p) { /* p has lat and lon in radians */
    var lam = -p.lon, phi = clamp(p.lat * 0.85, -25 * DEG, 45 * DEG);
    lam += Math.round((st.lam - lam) / TAU) * TAU;
    return { lam: lam, phi: phi };
  }
  function arc(a, b) { return Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)); }

  /* ---------- the list beside the globe ---------- */
  /* one entry for each place in each year that it has work; the list shows
     the years newest first, and within a year the place reached last on top */
  function worksIn(p, y) { return p.works.filter(function (w) { return w.year === y; }); }
  function placesIn(y) { return places.filter(function (p) { return worksIn(p, y).length > 0; }); }
  function allEntries() {
    var out = [];
    for (var y = FIRST; y <= LAST; y++) placesIn(y).forEach(function (p) { out.push({ year: y, p: p }); });
    return out;
  }
  function entryHTML(e, fresh) {
    return '<li data-k="' + e.p.k + '"' + (fresh ? ' class="is-new"' : "") + ">" +
      '<p class="globe-place">' + esc(e.p.name) + "</p>" +
      '<ul class="globe-works">' + worksIn(e.p, e.year).map(function (w) {
        return "<li>" + esc(w.text) + (w.with ? ' <span class="w">With ' + esc(w.with) + ".</span>" : "") + "</li>";
      }).join("") + "</ul>" +
      (e.p.people ? '<p class="globe-with">With ' + esc(e.p.people) + ".</p>" : "") + "</li>";
  }
  function renderList(fresh) {
    if (!card) return;
    var html = "";
    for (var y = LAST; y >= FIRST; y--) {
      var es = st.seen.filter(function (e) { return e.year === y; }).reverse();
      if (!es.length) continue;
      html += '<div class="globe-yr" data-yr="' + y + '"><h3 class="globe-yr-h">' + y + "</h3>" +
        '<ul class="globe-year-list">' + es.map(function (e) { return entryHTML(e, e === fresh); }).join("") + "</ul></div>";
    }
    card.innerHTML = html || hint;
    markHot();
    fadeEdge();
    if (fresh) {
      var li = card.querySelector("li.is-new");
      /* the first place of a year brings in its heading too */
      if (li) reveal(li.parentNode.children.length === 1 ? li.parentNode.parentNode : li);
    }
  }
  function reveal(el) {
    if (reduce || !el.animate) return;
    var cs = getComputedStyle(el), h = el.offsetHeight;
    el.style.boxSizing = "border-box"; el.style.overflow = "hidden";
    var open = el.animate([
      { height: "0px", paddingTop: "0px", paddingBottom: "0px" },
      { height: h + "px", paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom }
    ], { duration: 1000, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });
    el.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }],
      { duration: 900, delay: 350, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "backwards" });
    open.onfinish = function () { el.style.boxSizing = ""; el.style.overflow = ""; fadeEdge(); };
  }
  /* the entries of a hovered or tapped place stand out in the list */
  function markHot() {
    if (!card) return;
    var p = st.hover || st.pick;
    Array.prototype.forEach.call(card.querySelectorAll("li[data-k]"), function (li) {
      li.classList.toggle("is-hot", !!p && +li.getAttribute("data-k") === p.k);
    });
  }
  function scrollCard(top) {
    if (!card) return;
    st.spyHold = clock() + 0.9;
    if (reduce || !card.scrollTo) card.scrollTop = top; else card.scrollTo({ top: top, behavior: "smooth" });
  }
  function scrollToYear(y) {
    var sec = card && card.querySelector('[data-yr="' + y + '"]');
    if (sec) scrollCard(sec.offsetTop);
  }
  function scrollToPlace(p) {
    var li = card && card.querySelector('li[data-k="' + p.k + '"]');
    if (!li) return;
    var head = li.parentNode.parentNode.querySelector(".globe-yr-h");
    scrollCard(Math.max(0, li.offsetTop - (head ? head.offsetHeight : 0) - 4));
  }
  /* fade the bottom edge of the list while more of it sits below */
  function fadeEdge() {
    if (card) card.classList.toggle("can-scroll", card.scrollTop + card.clientHeight < card.scrollHeight - 4);
  }
  /* after the tour, scrolling the list moves the year to the one at its top */
  function spy() {
    fadeEdge();
    if (st.mode !== "free" || clock() < st.spyHold) return;
    var secs = card.querySelectorAll(".globe-yr");
    if (!secs.length) return;
    var y = +secs[0].getAttribute("data-yr");
    if (card.scrollTop + card.clientHeight >= card.scrollHeight - 2) y = +secs[secs.length - 1].getAttribute("data-yr");
    else for (var i = 0; i < secs.length; i++) if (secs[i].offsetTop <= card.scrollTop + 8) y = +secs[i].getAttribute("data-yr");
    if (y !== st.sel) { st.sel = y; setYear(y, true); if (!st.running) draw(); }
  }
  function inYear(p) {
    if (st.mode === "tour") return st.seen.some(function (e) { return e.p === p && e.year === st.year; });
    return st.mode === "free" && worksIn(p, st.sel).length > 0;
  }
  function active() { return st.hover || st.pick || (st.mode === "tour" && st.phase === "hold" ? st.current : null); }
  function placeLabel() {
    var p = active();
    if (!label) return;
    if (!p || p.sz < 0.05) { label.hidden = true; return; }
    label.hidden = false;
    if (label.textContent !== p.name) label.textContent = p.name;
    label.style.left = p.sx + "px";
    label.style.top = p.sy + "px";
    label.classList.toggle("is-left", p.sx > st.size * 0.5); /* the label takes the wider side */
  }
  function setYear(y, allPast) {
    st.year = y;
    if (yearEl) yearEl.textContent = y;
    yearBtns.forEach(function (b) {
      var by = +b.getAttribute("data-year"), past = allPast || by <= y;
      b.classList.toggle("is-past", past);
      b.parentNode.classList.toggle("is-past", past);
      if (by === y) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
  }

  /* ---------- the tour ---------- */
  function startTour() {
    st.mode = "tour"; st.step = -1; st.pick = null; st.current = null; st.pulses = []; st.glide = null;
    st.seen = [];
    places.forEach(function (p) { p.shown = false; });
    if (card) { card.innerHTML = hint; card.scrollTop = 0; fadeEdge(); }
    setYear(FIRST);
    nextStep();
    kick();
  }
  function nextStep() {
    st.step++;
    if (st.step >= steps.length) { endTour(false); return; }
    var s = steps[st.step];
    st.t = 0;
    if (s.p) {
      st.from = { lam: st.lam, phi: st.phi };
      st.to = viewFor(s.p);
      var a = arc(centerVec(), unit(st.to.phi, -st.to.lam));
      st.dur = a < 0.03 ? 0.25 : 0.55 + 0.85 * a / Math.PI;
      st.phase = "move";
    } else {
      setYear(s.year); /* a year without a new place still passes on the clock */
      st.phase = "hold"; st.dur = 0.8;
    }
  }
  function arrive(p) {
    var y = steps[st.step].year, e = { year: y, p: p };
    setYear(y);
    st.seen.push(e);
    if (!p.shown) { p.shown = true; p.born = clock(); }
    st.pulses.push({ p: p, t0: clock() });
    st.current = p;
    st.phase = "hold"; st.t = 0; st.dur = HOLD;
    renderList(e);
    if (card) { card.scrollTop = 0; fadeEdge(); }
  }
  /* the tour ends on the last year with every entry in the list */
  function endTour(userTookOver) {
    st.mode = "free";
    places.forEach(function (p) { if (!p.shown) { p.shown = true; p.born = userTookOver ? -9 : clock(); } });
    st.current = null;
    st.seen = allEntries();
    st.sel = LAST;
    setYear(LAST, true);
    renderList(null);
    if (card) { card.scrollTop = 0; fadeEdge(); }
    if (!userTookOver) glideTo(bestView(placesIn(LAST)));
  }
  /* a year button scrolls the list to that year and turns the globe toward its places */
  function pickYear(y) {
    if (st.mode !== "free") endTour(true);
    st.sel = y; st.pick = null;
    setYear(y, true);
    markHot();
    scrollToYear(y);
    var rows = placesIn(y);
    if (rows.length) glideTo(bestView(rows));
    kick();
  }
  /* the center that keeps the most of a year's places in view: their mean
     direction, or one of the places when they spread around the globe */
  function bestView(rows) {
    var m = [0, 0, 0], cands = [], lim = Math.cos(62 * DEG), best = null, most = -1;
    rows.forEach(function (p) { m[0] += p.v[0]; m[1] += p.v[1]; m[2] += p.v[2]; });
    var n = Math.sqrt(m[0] * m[0] + m[1] * m[1] + m[2] * m[2]);
    if (n > 1e-6) cands.push([m[0] / n, m[1] / n, m[2] / n]);
    rows.forEach(function (p) { cands.push(p.v); });
    cands.forEach(function (c) {
      var k = 0;
      rows.forEach(function (p) { if (c[0] * p.v[0] + c[1] * p.v[1] + c[2] * p.v[2] > lim) k++; });
      if (k > most) { most = k; best = c; }
    });
    return { lat: Math.asin(clamp(best[1], -1, 1)), lon: Math.atan2(best[0], best[2]) };
  }
  function glideTo(p) {
    var to = viewFor(p);
    if (reduce) { st.lam = to.lam; st.phi = to.phi; draw(); return; }
    var a = arc(centerVec(), unit(to.phi, -to.lam));
    st.glide = { from: { lam: st.lam, phi: st.phi }, to: to, t: 0, dur: 0.45 + 0.7 * a / Math.PI };
  }

  /* ---------- drawing ---------- */
  var tmp = [0, 0, 0];
  var LAT_LINES = [-60, -30, 0, 30, 60], LON_STEP = 30;
  function drawGraticule(cx, cy, R) {
    ctx.beginPath();
    var i, j, v, pen;
    for (i = 0; i < LAT_LINES.length; i++) {
      pen = false;
      for (j = 0; j <= 120; j++) {
        v = rot(unit(LAT_LINES[i] * DEG, j * 3 * DEG), tmp);
        if (v[2] > 0) { if (pen) ctx.lineTo(cx + R * v[0], cy - R * v[1]); else ctx.moveTo(cx + R * v[0], cy - R * v[1]); pen = true; } else pen = false;
      }
    }
    for (i = -180; i < 180; i += LON_STEP) {
      pen = false;
      for (j = -78; j <= 78; j += 3) {
        v = rot(unit(j * DEG, i * DEG), tmp);
        if (v[2] > 0) { if (pen) ctx.lineTo(cx + R * v[0], cy - R * v[1]); else ctx.moveTo(cx + R * v[0], cy - R * v[1]); pen = true; } else pen = false;
      }
    }
    ctx.strokeStyle = rgba(col.rule, col.dark ? 0.9 : 1);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  function drawLand(cx, cy, R) {
    var cl = Math.cos(st.lam), sl = Math.sin(st.lam), cp = Math.cos(st.phi), sp = Math.sin(st.phi);
    var r0 = Math.max(0.85, R * 0.0052), paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    var rad = [r0 * 0.62, r0 * 0.76, r0 * 0.9, r0];
    var X = land.x, Y = land.y, Z = land.z;
    for (var i = 0; i < land.n; i++) {
      var x1 = X[i] * cl + Z[i] * sl, z1 = Z[i] * cl - X[i] * sl;
      var z2 = Y[i] * sp + z1 * cp;
      if (z2 <= 0.02) continue;
      var y2 = Y[i] * cp - z1 * sp, b = z2 > 0.72 ? 3 : (z2 > 0.46 ? 2 : (z2 > 0.22 ? 1 : 0));
      var sx = cx + R * x1, sy = cy - R * y2, r = rad[b];
      paths[b].moveTo(sx + r, sy);
      paths[b].arc(sx, sy, r, 0, TAU);
    }
    var alpha = col.dark ? [0.14, 0.24, 0.36, 0.48] : [0.16, 0.3, 0.44, 0.58];
    for (var q = 0; q < 4; q++) { ctx.fillStyle = rgba(col.ink, alpha[q]); ctx.fill(paths[q]); }
  }
  function drawExtent(p, cx, cy, R) {
    var c = p.v, up = Math.abs(c[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    var u = [up[1] * c[2] - up[2] * c[1], up[2] * c[0] - up[0] * c[2], up[0] * c[1] - up[1] * c[0]];
    var ul = Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    var w = [c[1] * u[2] - c[2] * u[1], c[2] * u[0] - c[0] * u[2], c[0] * u[1] - c[1] * u[0]];
    var ca = Math.cos(p.extent), sa = Math.sin(p.extent), q = [0, 0, 0];
    ctx.beginPath();
    for (var j = 0; j <= 48; j++) {
      var th = TAU * j / 48, a = Math.cos(th), b = Math.sin(th);
      q[0] = ca * c[0] + sa * (a * u[0] + b * w[0]);
      q[1] = ca * c[1] + sa * (a * u[1] + b * w[1]);
      q[2] = ca * c[2] + sa * (a * u[2] + b * w[2]);
      var v = rot(q, tmp), x = v[0], y = v[1];
      if (v[2] < 0) { var n = Math.sqrt(x * x + y * y) || 1; x /= n; y /= n; } /* hold hidden parts on the rim */
      if (j === 0) ctx.moveTo(cx + R * x, cy - R * y); else ctx.lineTo(cx + R * x, cy - R * y);
    }
    ctx.closePath();
    ctx.fillStyle = rgba(col.point, col.dark ? 0.12 : 0.07);
    ctx.fill();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = rgba(col.point, 0.55);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  /* look: 0 for a place in another year (a muted pink), 1 for a place in the
     current year (which pings), 2 for the place that is hovered, tapped, or just reached */
  function drawPlace(p, cx, cy, R, look) {
    var a = clamp(p.sz * 5, 0, 1);
    if (a <= 0) return;
    var grow = clamp((st.now - p.born) / 0.5, 0, 1), s = grow < 1 ? Math.max(0, easeOutBack(grow)) : 1;
    var x = p.sx, y = p.sy;
    if (look === 0) {
      ctx.beginPath(); ctx.arc(x, y, 4 * s, 0, TAU);
      ctx.fillStyle = rgba(col.past, a); ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = rgba(col.paper, a); ctx.stroke();
      return;
    }
    var on = look === 2;
    /* a soft ping that repeats, offset a little from place to place */
    if (!reduce && !st.paused) {
      var ph = ((st.now + p.k * 0.37) % 2.6) / 1.7;
      if (ph < 1) {
        ctx.beginPath(); ctx.arc(x, y, 6 + 15 * ph, 0, TAU);
        ctx.lineWidth = 1.3; ctx.strokeStyle = rgba(col.point, 0.5 * Math.pow(1 - ph, 1.5) * a); ctx.stroke();
      }
    }
    ctx.beginPath(); ctx.arc(x, y, (on ? 13 : 10) * s, 0, TAU);
    ctx.fillStyle = rgba(col.point, (on ? 0.22 : 0.16) * a); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, (on ? 5.8 : 5) * s, 0, TAU);
    ctx.fillStyle = rgba(col.point, a); ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = rgba(col.paper, a); ctx.stroke();
    if (on) {
      ctx.beginPath(); ctx.arc(x, y, 9.5, 0, TAU);
      ctx.lineWidth = 1.2; ctx.strokeStyle = rgba(col.point, 0.7 * a); ctx.stroke();
    }
  }
  function draw() {
    if (!st.size) return;
    if (!st.running) st.now = clock();
    var R = st.R, cx = st.size / 2, cy = st.size / 2;
    ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    ctx.clearRect(0, 0, st.size, st.size);

    /* the sphere, lit softly from the upper left */
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU);
    ctx.fillStyle = rgba(col.sea, 1); ctx.fill();
    var g = ctx.createRadialGradient(cx - 0.38 * R, cy - 0.42 * R, R * 0.05, cx, cy, R * 1.02);
    g.addColorStop(0, col.dark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.75)");
    g.addColorStop(1, col.dark ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fill();
    drawGraticule(cx, cy, R);
    drawLand(cx, cy, R);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU);
    ctx.lineWidth = 1; ctx.strokeStyle = rgba(col.ink, col.dark ? 0.35 : 0.22); ctx.stroke();

    /* places: where each one falls on the screen, then the marks */
    var on = active(), i, p, v;
    for (i = 0; i < places.length; i++) {
      p = places[i]; v = rot(p.v, tmp);
      p.sx = cx + R * v[0]; p.sy = cy - R * v[1]; p.sz = v[2];
    }
    if (on && on.extent && on.shown) drawExtent(on, cx, cy, R);
    for (i = 0; i < st.pulses.length; i++) {
      var u = (st.now - st.pulses[i].t0) / 1.3, q = st.pulses[i].p;
      if (u < 0 || u > 1 || q.sz < 0.05) continue;
      ctx.beginPath(); ctx.arc(q.sx, q.sy, 6 + 26 * u, 0, TAU);
      ctx.lineWidth = 1.5; ctx.strokeStyle = rgba(col.point, 0.55 * (1 - u)); ctx.stroke();
    }
    for (i = 0; i < places.length; i++) if (places[i].shown && places[i] !== on && !inYear(places[i])) drawPlace(places[i], cx, cy, R, 0);
    for (i = 0; i < places.length; i++) if (places[i].shown && places[i] !== on && inYear(places[i])) drawPlace(places[i], cx, cy, R, 1);
    if (on && on.shown) drawPlace(on, cx, cy, R, 2);
    placeLabel();
  }

  /* ---------- the animation loop ---------- */
  function moving() {
    if (!st.visible || document.hidden) return false;
    if (st.glide || st.pulses.length) return true;
    if (st.paused) return false;
    return st.mode === "tour" || (st.mode === "free" && !reduce);
  }
  function kick() {
    if (!st.running && moving()) { st.running = true; st.last = 0; requestAnimationFrame(frame); }
    else if (!st.running) draw();
  }
  function frame(ts) {
    st.running = false;
    /* with only the pings to draw, every other frame is enough */
    if (st.mode === "free" && !st.glide && !st.pulses.length && !st.drag && st.last && ts - st.last < 30) {
      st.running = true; requestAnimationFrame(frame); return;
    }
    var dt = st.last ? Math.min(0.05, (ts - st.last) / 1000) : 0.016;
    st.last = ts; st.now = ts / 1000;
    var hold = st.paused || st.hover || st.drag || st.down || st.cardHold;
    if (st.mode === "tour" && !hold) {
      st.t += dt;
      if (st.phase === "move") {
        var e = easeInOut(Math.min(1, st.t / st.dur));
        st.lam = st.from.lam + (st.to.lam - st.from.lam) * e;
        st.phi = st.from.phi + (st.to.phi - st.from.phi) * e;
        if (st.t >= st.dur) arrive(steps[st.step].p);
      } else if (st.t >= st.dur) nextStep();
    } else if (st.glide && !st.drag) {
      var gl = st.glide;
      gl.t += dt;
      var f = easeInOut(Math.min(1, gl.t / gl.dur));
      st.lam = gl.from.lam + (gl.to.lam - gl.from.lam) * f;
      st.phi = gl.from.phi + (gl.to.phi - gl.from.phi) * f;
      if (gl.t >= gl.dur) st.glide = null;
    }
    st.pulses = st.pulses.filter(function (q) { return st.now - q.t0 < 1.3; });
    draw();
    if (moving() || places.some(function (q) { return st.now - q.born < 0.5; })) {
      st.running = true; requestAnimationFrame(frame);
    }
  }

  /* ---------- size ---------- */
  function resize() {
    var size = Math.round(stage.clientWidth);
    if (!size || size === st.size) return;
    st.size = size; st.R = size / 2 - 3; st.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size * st.dpr); canvas.height = Math.round(size * st.dpr);
    canvas.style.width = size + "px"; canvas.style.height = size + "px";
    draw();
  }

  /* ---------- pointer: drag to turn, hover or tap to find a place in the list ---------- */
  function nearest(x, y, radius) {
    var best = null, bd = radius * radius;
    places.forEach(function (p) {
      if (!p.shown || p.sz < 0.08) return;
      var dx = p.sx - x, dy = p.sy - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = p; }
    });
    return best;
  }
  function local(e) {
    var r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function setHover(p) {
    if (p === st.hover) return;
    st.hover = p;
    stage.style.cursor = p ? "pointer" : "";
    markHot();
    if (p) scrollToPlace(p);
    kick();
  }
  stage.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    var q = local(e);
    st.down = { x: q.x, y: q.y, lam: st.lam, phi: st.phi, moved: false, touch: e.pointerType !== "mouse" };
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
  });
  stage.addEventListener("pointermove", function (e) {
    var q = local(e);
    if (st.down) {
      var dx = q.x - st.down.x, dy = q.y - st.down.y;
      if (!st.down.moved && dx * dx + dy * dy > 16) {
        st.down.moved = true; st.drag = true; st.glide = null;
        stage.classList.add("is-dragging");
        if (st.mode !== "free") endTour(true);
        st.pick = null; setHover(null);
      }
      if (st.drag) {
        st.lam = st.down.lam + dx / st.R;
        st.phi = clamp(st.down.phi + dy / st.R, -70 * DEG, 70 * DEG);
        draw();
      }
      return;
    }
    if (e.pointerType === "mouse") setHover(nearest(q.x, q.y, 12));
  });
  function release(e, cancel) {
    var d = st.down;
    st.down = null; st.drag = false;
    stage.classList.remove("is-dragging");
    if (d && !d.moved && !cancel) {
      var q = local(e), p = nearest(q.x, q.y, d.touch ? 24 : 12);
      if (p && st.mode !== "free") endTour(true);
      st.pick = p && p !== st.pick ? p : null;
      markHot();
      if (st.pick) { glideTo(st.pick); scrollToPlace(st.pick); }
    }
    kick();
  }
  stage.addEventListener("pointerup", function (e) { release(e, false); });
  stage.addEventListener("pointercancel", function (e) { release(e, true); });
  stage.addEventListener("pointerleave", function () { if (!st.down) setHover(null); });

  /* ---------- the list holds the tour while someone reads or scrolls it ---------- */
  if (card) {
    card.addEventListener("scroll", spy, { passive: true });
    card.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") st.cardHold = true; });
    card.addEventListener("pointerleave", function () { st.cardHold = card.contains(document.activeElement); kick(); });
    card.addEventListener("focusin", function () { st.cardHold = true; });
    card.addEventListener("focusout", function () { st.cardHold = false; kick(); });
  }

  /* ---------- buttons ---------- */
  yearBtns.forEach(function (b) {
    b.addEventListener("click", function () { pickYear(+b.getAttribute("data-year")); });
  });
  function setPaused(p) {
    st.paused = p;
    if (toggle) { toggle.textContent = p ? "Play motion" : "Pause motion"; toggle.setAttribute("aria-pressed", p ? "true" : "false"); }
    kick();
  }
  if (toggle) toggle.addEventListener("click", function () { setPaused(!st.paused); });
  if (replay) replay.addEventListener("click", function () { setPaused(false); startTour(); });
  if (reduce) {
    if (toggle) toggle.hidden = true;
    if (replay) replay.hidden = true;
  }

  /* ---------- start ---------- */
  readColors();
  if (mqDark) {
    var onScheme = function () { readColors(); draw(); };
    if (mqDark.addEventListener) mqDark.addEventListener("change", onScheme); else if (mqDark.addListener) mqDark.addListener(onScheme);
  }
  if (reduce) {
    st.started = true;
    endTour(true);
    var v0 = viewFor(bestView(placesIn(LAST)));
    st.lam = v0.lam; st.phi = v0.phi;
  } else {
    setYear(FIRST);
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(function () { resize(); fadeEdge(); }).observe(stage); else window.addEventListener("resize", resize);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var en = entries[entries.length - 1];
      st.visible = en.isIntersecting;
      if (en.intersectionRatio >= 0.35 && !st.started) { st.started = true; startTour(); }
      kick();
    }, { threshold: [0, 0.35] }).observe(stage);
  } else {
    st.visible = true;
    if (!st.started) { st.started = true; startTour(); }
  }
  document.addEventListener("visibilitychange", kick);
})();
