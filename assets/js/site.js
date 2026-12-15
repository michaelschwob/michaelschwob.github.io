/* site.js: fills the lists on each page from data.js and wires up the menu
   and the publication filters. */
(function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var CV = "https://drive.google.com/file/d/14p0gaD2OM2fE_emWhfiYEyYtYGA0u65I/view";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function month(d) {
    var p = String(d).split("-");
    return (p[1] ? MONTHS[parseInt(p[1], 10) - 1] + " " : "") + p[0];
  }
  function authors(s) {
    return esc(s)
      .replace(/_([^_]+)_/g, "<u>$1</u>")
      .replace(/MR Schwob/g, "<strong>MR Schwob</strong>");
  }
  function inlineLinks(s) {
    return esc(s).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
  }
  function mainLink(links) {
    var order = ["Paper", "Preprint", "Publisher"];
    for (var i = 0; i < order.length; i++) if (links && links[order[i]]) return links[order[i]];
    for (var k in links) if (links.hasOwnProperty(k)) return links[k];
    return "";
  }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function fail(el) {
    el.innerHTML = '<p class="note">This list could not be loaded. My <a href="' + CV + '">CV</a> has the complete record.</p>';
  }

  /* ---------- publications ---------- */
  function pubItem(p, plain) {
    var url = mainLink(p.links);
    var title = url ? '<a href="' + esc(url) + '">' + esc(p.title) + "</a>" : esc(p.title);
    var venue;
    if (p.status) venue = esc(p.status.charAt(0).toUpperCase() + p.status.slice(1));
    else venue = (p.venue ? "<i>" + esc(p.venue) + "</i>, " : "") + esc(p.year);
    var meta = [];
    for (var k in p.links) {
      if (p.links.hasOwnProperty(k)) meta.push('<a href="' + esc(p.links[k]) + '">' + esc(k) + "</a>");
    }
    if (p.award) meta.push('<span class="award">' + esc(p.award) + "</span>");
    return '<li class="pub" data-themes="' + esc((p.themes || []).join(" ")) + '">' +
      '<p class="pub-title">' + title + "</p>" +
      '<p class="pub-authors">' + authors(p.authors) + "</p>" +
      (plain && p.status ? "" : '<p class="pub-venue">' + venue + "</p>") +
      (meta.length ? '<p class="pub-meta">' + meta.join("") + "</p>" : "") +
      "</li>";
  }

  function renderSelected(el, S) {
    var list = S.publications.filter(function (p) { return p.selected; });
    var n = parseInt(el.getAttribute("data-limit") || "4", 10);
    el.innerHTML = list.slice(0, n).map(function (p) { return pubItem(p, false); }).join("");
  }

  function renderTheme(el, S) {
    var key = el.getAttribute("data-theme-key");
    var list = S.publications.filter(function (p) { return (p.themes || []).indexOf(key) > -1; });
    el.innerHTML = list.map(function (p) {
      var url = mainLink(p.links);
      var t = url ? '<a href="' + esc(url) + '">' + esc(p.title) + "</a>" : esc(p.title);
      var v = p.status ? esc(p.status) : (p.venue ? "<i>" + esc(p.venue) + "</i>, " : "") + esc(p.year);
      return "<li>" + t + ' <span class="v">(' + v + ")</span></li>";
    }).join("");
  }

  function renderAll(el, S) {
    var pubs = S.publications;
    var books = pubs.filter(function (p) { return p.type === "book"; });
    var review = pubs.filter(function (p) { return p.type !== "book" && p.status === "in review"; });
    var preprints = pubs.filter(function (p) { return p.type !== "book" && p.status === "preprint"; });
    var papers = pubs.filter(function (p) { return p.type !== "book" && !p.status; });
    var years = [];
    papers.forEach(function (p) { if (years.indexOf(p.year) < 0) years.push(p.year); });
    years.sort(function (a, b) { return b - a; });

    var html = "";
    if (books.length) {
      html += '<section class="pub-section" aria-labelledby="h-books" data-group="book"><h2 id="h-books">Book</h2>' +
        '<ul class="pubs">' + books.map(function (p) { return pubItem(p, false); }).join("") + "</ul></section>";
    }
    if (review.length) {
      html += '<section class="pub-section" aria-labelledby="h-review"><h2 id="h-review">In Review</h2>' +
        '<ul class="pubs">' + review.map(function (p) { return pubItem(p, true); }).join("") + "</ul></section>";
    }
    if (preprints.length) {
      html += '<section class="pub-section" aria-labelledby="h-preprints"><h2 id="h-preprints">Preprints</h2>' +
        '<ul class="pubs">' + preprints.map(function (p) { return pubItem(p, true); }).join("") + "</ul></section>";
    }
    html += '<section class="pub-section" aria-labelledby="h-articles"><h2 id="h-articles">Journal Articles</h2>';
    years.forEach(function (y) {
      var inYear = papers.filter(function (p) { return p.year === y; });
      html += '<div class="year-group"><h3>' + esc(y) + '</h3><ul class="pubs">' + inYear.map(function (p) { return pubItem(p, false); }).join("") + "</ul></div>";
    });
    html += "</section>";
    el.innerHTML = html;
  }

  function wireFilters(bar, S) {
    var target = document.querySelector(bar.getAttribute("data-filters"));
    var status = document.querySelector("[data-filter-status]");
    if (!target) return;
    var keys = ["all"].concat(Object.keys(S.themes));
    bar.innerHTML = keys.map(function (k) {
      var label = k === "all" ? "All" : S.themes[k];
      return '<li><button type="button" data-key="' + esc(k) + '" aria-pressed="' + (k === "all") + '">' + esc(label) + "</button></li>";
    }).join("");
    var total = target.querySelectorAll(".pub").length;
    function apply(key) {
      var shown = 0;
      all(".pub-section").forEach(function (sec) {
        var any = false;
        Array.prototype.forEach.call(sec.querySelectorAll(".pub"), function (li) {
          var on = key === "all" || (" " + li.getAttribute("data-themes") + " ").indexOf(" " + key + " ") > -1;
          li.hidden = !on; if (on) { any = true; shown++; }
        });
        Array.prototype.forEach.call(sec.querySelectorAll(".year-group"), function (g) {
          g.hidden = !g.querySelector(".pub:not([hidden])");
        });
        sec.hidden = !any;
      });
      Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-key") === key ? "true" : "false");
      });
      if (status) {
        status.textContent = key === "all" ? "" : "Showing " + shown + " of " + total + " publications.";
      }
    }
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-key]");
      if (b) apply(b.getAttribute("data-key"));
    });
  }

  /* ---------- news, talks, people, grants ---------- */
  function newsItem(n) {
    return '<li><time datetime="' + esc(n.date) + '">' + esc(month(n.date)) + "</time><p>" + inlineLinks(n.text) + "</p></li>";
  }
  function renderNews(el, S) {
    var from = parseInt(el.getAttribute("data-from") || "0", 10);
    var to = el.hasAttribute("data-limit") ? from + parseInt(el.getAttribute("data-limit"), 10) : S.news.length;
    var items = S.news.slice(from, to);
    el.innerHTML = items.map(newsItem).join("");
    var holder = el.closest("[data-hide-empty]");
    if (holder && !items.length) holder.hidden = true;
  }
  function talkItem(t) {
    var extra = [];
    if (t.presenter) extra.push("Presented by " + esc(t.presenter) + ".");
    if (t.award) extra.push(esc(t.award) + ".");
    var video = t.video ? ' <a class="video" href="' + esc(t.video) + '">Video</a>' : "";
    return '<li><time datetime="' + esc(t.date) + '">' + esc(month(t.date)) + "</time><div>" +
      '<span class="t">' + esc(t.title) + "</span><br>" +
      '<span class="w">' + esc(t.where) + "." + (extra.length ? " " + extra.join(" ") : "") + "</span>" + video + "</div></li>";
  }
  function renderTalks(el, S) {
    var from = parseInt(el.getAttribute("data-from") || "0", 10);
    var to = el.hasAttribute("data-limit") ? from + parseInt(el.getAttribute("data-limit"), 10) : S.talks.length;
    el.innerHTML = S.talks.slice(from, to).map(talkItem).join("");
  }
  function renderStudents(el, S) {
    var level = el.getAttribute("data-level");
    el.innerHTML = S.students.filter(function (s) { return s.level === level; }).map(function (s) {
      return '<li><span class="n">' + esc(s.name) + "</span>" +
        (s.program ? '<span class="r">' + esc(s.program) + (s.completed ? ", " + esc(s.completed) : "") + "</span>" : "") +
        '<span class="r">' + esc(s.role) + "</span>" +
        (s.topic ? '<span class="d">' + esc(s.topic) + "</span>" : "") + "</li>";
    }).join("");
  }
  function renderGrants(el, S) {
    el.innerHTML = S.grants.map(function (g) {
      return '<li><p class="g-title">' + esc(g.title) + '</p><p class="g-meta">' + esc(g.sponsor) +
        (g.number ? " " + esc(g.number) : "") + ". " + esc(g.role) + ", " + esc(g.years) + "." +
        (g.amount ? ' <span class="g-amt">' + esc(g.amount) + "</span>" : "") + "</p></li>";
    }).join("");
  }

  var renderers = {
    "pubs-selected": renderSelected,
    "pubs-theme": renderTheme,
    "pubs-all": renderAll,
    "news": renderNews,
    "talks": renderTalks,
    "students": renderStudents,
    "grants": renderGrants
  };

  function renderLists() {
    var S = window.SITE;
    all("[data-list]").forEach(function (el) {
      var fn = renderers[el.getAttribute("data-list")];
      if (!fn) return;
      try {
        if (!S) throw new Error("data.js did not load");
        fn(el, S);
      } catch (e) {
        fail(el);
        if (window.console) console.warn("site:", e);
      }
    });
    if (S) all("[data-filters]").forEach(function (bar) { wireFilters(bar, S); });
  }

  /* ---------- menu on small screens ---------- */
  function wireMenu() {
    all(".nav").forEach(function (nav) {
      var btn = nav.querySelector(".nav-toggle");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("open")) {
          nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus();
        }
      });
    });
  }

  /* links that leave the site, and the CV, open in a new tab */
  function markExternal(root) {
    Array.prototype.forEach.call(root.querySelectorAll("a[href]"), function (a) {
      var h = a.getAttribute("href");
      if (a.hasAttribute("target")) return;
      if ((/^https?:\/\//i.test(h) && a.host !== location.host) || /\.pdf([?#]|$)/i.test(h)) {
        a.target = "_blank";
        a.rel = "noopener";
      }
    });
  }

  /* copy text in the click itself, so that it works in Safari and in embedded previews;
     calls done(true) on success and done(false) when no copy method is allowed */
  function copyText(s, done) {
    var t = document.createElement("textarea"), back = document.activeElement, ok = false;
    t.value = s;
    t.setAttribute("readonly", "");
    t.setAttribute("aria-hidden", "true");
    t.tabIndex = -1;
    t.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;";
    document.body.appendChild(t);
    t.select();
    t.setSelectionRange(0, s.length);
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(t);
    if (back && back.focus) back.focus({ preventScroll: true });
    if (ok || !(navigator.clipboard && navigator.clipboard.writeText)) { done(ok); return; }
    navigator.clipboard.writeText(s).then(function () { done(true); }, function () { done(false); });
  }

  /* The email icon opens the visitor's mail app and also copies the address,
     since many visitors write from webmail and have no mail app to open. */
  function wireEmail() {
    var a = document.querySelector("[data-copy-email]");
    if (!a) return;
    var addr = a.getAttribute("data-copy-email"), tip = a.querySelector(".tip"),
        live = document.querySelector("[data-copy-status]"), base = tip ? tip.textContent : "", timer;
    a.addEventListener("click", function () {
      copyText(addr, function (ok) {
        if (tip) tip.textContent = ok ? "Address copied" : addr;
        if (live) live.textContent = ok ? "Email address copied." : "";
        a.classList.add("is-flash");
        clearTimeout(timer);
        timer = setTimeout(function () {
          a.classList.remove("is-flash");
          if (tip) tip.textContent = base;
          if (live) live.textContent = "";
        }, 2600);
      });
    });
  }

  function init() { renderLists(); markExternal(document); wireMenu(); wireEmail(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
