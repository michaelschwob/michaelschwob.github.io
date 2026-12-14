/* field.js
   Draws a latent spatio-temporal process behind the page headers.
   The process is a sum of Gaussian radial basis functions whose amplitudes and
   centers drift slowly in time, plus a gentle linear trend. Contour lines trace
   the process, points mark observation sites that record it, and particles move
   down its gradient with a little diffusion (an advection-diffusion process).
   Elements with a data-field attribute get a field:
     data-field="hero"    animated, responds to the pointer, has a pause button
     data-field="header"  one still frame with streamlines
   data-seed sets the random seed, so each page has its own landscape. */
(function () {
  "use strict";

  var mqReduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var mqDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var mqNarrow = window.matchMedia ? window.matchMedia("(max-width: 760px)") : null;

  /* seeded random numbers (mulberry32) */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normal(r) {
    var u = 1 - r(), v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function parseColor(s, fallback) {
    s = (s || "").trim();
    var m = /^#([0-9a-f]{6})$/i.exec(s);
    if (m) {
      var n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
    if (m) return [+m[1], +m[2], +m[3]];
    return fallback;
  }
  function rgba(c, a) {
    return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + a + ")";
  }
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }

  var LEVEL_STEP = 0.14, LEVEL_MIN = -2.52, LEVEL_COUNT = 37, TRAIL = 40, STRIDE = 2;

  function Field(layer) {
    this.layer = layer;
    this.kind = layer.getAttribute("data-field") || "header";
    this.seed = parseInt(layer.getAttribute("data-seed") || "7", 10);
    this.animated = this.kind === "hero";
    this.base = this.canvas();
    this.flow = this.canvas();
    this.top = this.canvas();
    this.small = document.createElement("canvas");
    this.t = 40 + this.seed * 13.7;
    this.frame = 0;
    this.running = false;
    this.paused = false;
    this.inView = true;
    this.pointer = { x: 0, y: 0, amp: 0, target: 0 };
    this.cell = 9;
    this.cellBoost = 0;
    this.load = 0;
    this.readColors();
    this.makeBumps();
    this.bind();
    this.resize();
  }

  Field.prototype.canvas = function () {
    var c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    this.layer.appendChild(c);
    return c;
  };

  Field.prototype.readColors = function () {
    var cs = getComputedStyle(document.documentElement);
    this.col = {
      bg: parseColor(cs.getPropertyValue("--field-bg"), [23, 52, 42]),
      lo: parseColor(cs.getPropertyValue("--field-lo"), [16, 40, 31]),
      hi: parseColor(cs.getPropertyValue("--field-hi"), [47, 92, 71]),
      line: parseColor(cs.getPropertyValue("--field-line"), [182, 209, 193]),
      flow: parseColor(cs.getPropertyValue("--field-flow"), [241, 234, 214]),
      siteLo: parseColor(cs.getPropertyValue("--field-site-lo"), [244, 239, 226]),
      siteHi: parseColor(cs.getPropertyValue("--field-site-hi"), [231, 149, 179]),
      ring: parseColor(cs.getPropertyValue("--field-site-ring"), [12, 31, 24])
    };
  };

  /* a fixed pool of basis functions at two scales (broad relief and local detail);
     the number in use grows with the aspect ratio */
  Field.prototype.makeBumps = function () {
    var r = rng(this.seed * 7919 + 17), broad = [], fine = [];
    function bump(lo, hi, amp, base) {
      return {
        u: -0.1 + 1.2 * r(),
        v: -0.15 + 1.3 * r(),
        A: (r() < 0.5 ? -1 : 1) * (amp[0] + (amp[1] - amp[0]) * r()),
        base: base,
        ell: lo + (hi - lo) * r(),
        w: (2 * Math.PI) / (28 + 44 * r()),
        ph: 2 * Math.PI * r(),
        rr: 0.03 + 0.08 * r(),
        dw: (2 * Math.PI) / (50 + 80 * r()) * (r() < 0.5 ? -1 : 1),
        dph: 2 * Math.PI * r()
      };
    }
    for (var k = 0; k < 16; k++) broad.push(bump(0.2, 0.36, [0.45, 0.85], 0.62));
    for (var m = 0; m < 56; m++) fine.push(bump(0.065, 0.15, [0.3, 0.75], 0.25));
    this.broad = broad; this.fine = fine;
    this.trend = { x: 0.35 * normal(r), y: 0.5 * normal(r) };
  };

  Field.prototype.bind = function () {
    var self = this;
    if (window.ResizeObserver) {
      this.ro = new ResizeObserver(function () {
        if (self.rq) return;
        self.rq = requestAnimationFrame(function () { self.rq = 0; self.resize(); });
      });
      this.ro.observe(this.layer);
    } else {
      window.addEventListener("resize", function () { self.resize(); });
    }
    var recolor = function () { self.readColors(); self.redraw(); };
    if (mqDark && mqDark.addEventListener) mqDark.addEventListener("change", recolor);
    if (window.MutationObserver) {
      this.mo = new MutationObserver(recolor);
      this.mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    }
    if (!this.animated) return;

    if (window.IntersectionObserver) {
      this.io = new IntersectionObserver(function (entries) {
        self.inView = entries[0].isIntersecting;
        self.sync();
      });
      this.io.observe(this.layer);
    }
    document.addEventListener("visibilitychange", function () { self.sync(); });
    if (mqReduce && mqReduce.addEventListener) mqReduce.addEventListener("change", function () { self.redraw(); self.sync(); });

    var host = this.layer.closest(".masthead") || this.layer;
    host.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var rect = self.layer.getBoundingClientRect();
      var px = e.clientX - rect.left, py = e.clientY - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height || px < rect.width * self.spawnFrom) {
        self.pointer.target = 0; return;
      }
      self.pointer.x = px / self.H; self.pointer.y = py / self.H;
      self.pointer.target = 1;
    });
    host.addEventListener("pointerleave", function () { self.pointer.target = 0; });

    this.toggle = host.querySelector("[data-field-toggle]");
    if (this.toggle) {
      this.toggle.addEventListener("click", function () {
        self.paused = !self.paused;
        self.toggle.setAttribute("aria-pressed", self.paused ? "true" : "false");
        self.toggle.textContent = self.paused ? "Play motion" : "Pause motion";
        self.sync();
      });
    }
  };

  Field.prototype.still = function () {
    return !this.animated || (mqReduce && mqReduce.matches);
  };

  Field.prototype.resize = function () {
    var rect = this.layer.getBoundingClientRect();
    var W = Math.max(1, Math.round(rect.width)), H = Math.max(1, Math.round(rect.height));
    if (W === this.W && H === this.H && this.grid) return;
    this.W = W; this.H = H;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cvs = [this.base, this.flow, this.top];
    for (var i = 0; i < 3; i++) {
      cvs[i].width = Math.round(W * this.dpr);
      cvs[i].height = Math.round(H * this.dpr);
    }
    this.aspect = W / H;
    var narrow = mqNarrow && mqNarrow.matches;
    this.spawnFrom = this.kind === "hero" ? (narrow ? 0 : 0.34) : (narrow ? 0.1 : 0.36);
    this.siteFrom = this.kind === "hero" ? (narrow ? 0.03 : 0.5) : (narrow ? 0.3 : 0.52);
    this.cell = (W < 700 ? 8 : 9) + this.cellBoost;
    this.nx = Math.ceil(W / this.cell) + 2;
    this.ny = Math.ceil(H / this.cell) + 2;
    this.grid = new Float32Array(this.nx * this.ny);
    this.small.width = this.nx; this.small.height = this.ny;
    this.sctx = this.small.getContext("2d");
    this.img = this.sctx.createImageData(this.nx, this.ny);
    this.pool = this.broad.slice(0, Math.min(16, Math.round(4 + 3 * this.aspect)))
      .concat(this.fine.slice(0, Math.min(56, Math.round(8 + 10 * this.aspect))));
    this.K = this.pool.length;
    this.makeSites();
    this.makeParticles();
    this.redraw();
    this.sync();
  };

  /* Poisson-disk sites, seeded so they stay put */
  Field.prototype.makeSites = function () {
    var r = rng(this.seed * 104729 + 3), sites = [];
    var x0 = this.siteFrom * this.aspect + 0.04, x1 = this.aspect - 0.05;
    var y0 = this.kind === "hero" ? 0.16 : 0.12, y1 = 0.9;
    var dmin = this.kind === "hero" ? 0.125 : 0.15;
    var area = Math.max(0, (x1 - x0) * (y1 - y0));
    var target = Math.min(this.kind === "hero" ? 26 : 16, Math.round(area / (dmin * dmin * 2.1)));
    for (var tries = 0; tries < 3000 && sites.length < target; tries++) {
      var x = x0 + (x1 - x0) * r(), y = y0 + (y1 - y0) * r(), ok = true;
      for (var j = 0; j < sites.length; j++) {
        var dx = sites[j].x - x, dy = sites[j].y - y;
        if (dx * dx + dy * dy < dmin * dmin) { ok = false; break; }
      }
      if (ok) sites.push({ x: x, y: y, e: 0.12 * normal(r) });
    }
    this.sites = sites;
  };

  Field.prototype.makeParticles = function () {
    var area = this.W * this.H * (1 - this.spawnFrom);
    var n = this.animated ? clamp(Math.round(area / 1900), 140, 620) : 0;
    this.N = n;
    this.px = new Float32Array(n); this.py = new Float32Array(n);
    this.age = new Float32Array(n); this.life = new Float32Array(n);
    this.hx = new Float32Array(n * TRAIL); this.hy = new Float32Array(n * TRAIL);
    this.pr = rng(this.seed * 31 + 5);
    for (var i = 0; i < n; i++) { this.spawn(i); this.age[i] = this.life[i] * this.pr(); }
  };

  Field.prototype.spawn = function (i) {
    var r = this.pr, x, y;
    if (this.sites.length && r() < 0.35) {
      var s = this.sites[Math.floor(r() * this.sites.length)];
      x = s.x + 0.03 * normal(r); y = s.y + 0.03 * normal(r);
    } else {
      x = (this.spawnFrom + (1 - this.spawnFrom) * r()) * this.aspect;
      y = r();
    }
    this.px[i] = x; this.py[i] = y; this.age[i] = 0; this.life[i] = 2.6 + 5 * r();
    for (var k = 0; k < TRAIL; k++) { this.hx[i * TRAIL + k] = x; this.hy[i * TRAIL + k] = y; }
  };

  /* current basis-function parameters */
  Field.prototype.update = function () {
    var K = this.K, t = this.t, a = this.aspect;
    if (!this.bx || this.bx.length !== K + 1) {
      this.bx = new Float32Array(K + 1); this.by = new Float32Array(K + 1);
      this.ba = new Float32Array(K + 1); this.bi = new Float32Array(K + 1); this.bc = new Float32Array(K + 1);
    }
    for (var k = 0; k < K; k++) {
      var b = this.pool[k];
      this.bx[k] = b.u * a + b.rr * Math.cos(b.dw * t + b.dph);
      this.by[k] = b.v + b.rr * Math.sin(b.dw * t + b.dph);
      this.ba[k] = b.A * (b.base + (1 - b.base) * Math.sin(b.w * t + b.ph));
      this.bi[k] = 1 / (2 * b.ell * b.ell);
      this.bc[k] = 7.3 * b.ell * b.ell;
    }
    var p = this.pointer;
    this.bx[K] = p.x; this.by[K] = p.y; this.ba[K] = 1.05 * p.amp;
    this.bi[K] = 1 / (2 * 0.085 * 0.085); this.bc[K] = 9 * 0.085 * 0.085;
  };

  Field.prototype.phi = function (x, y) {
    var s = this.trend.x * (x / this.aspect - 0.5) + this.trend.y * (y - 0.5);
    for (var k = 0; k <= this.K; k++) {
      var a = this.ba[k];
      if (a === 0) continue;
      var dx = x - this.bx[k], dy = y - this.by[k], d2 = dx * dx + dy * dy;
      if (d2 < this.bc[k]) s += a * Math.exp(-d2 * this.bi[k]);
    }
    return s;
  };

  Field.prototype.gradInto = function (x, y, out) {
    var gx = this.trend.x / this.aspect, gy = this.trend.y;
    for (var k = 0; k <= this.K; k++) {
      var a = this.ba[k];
      if (a === 0) continue;
      var dx = x - this.bx[k], dy = y - this.by[k], d2 = dx * dx + dy * dy;
      if (d2 < this.bc[k]) {
        var e = -2 * this.bi[k] * a * Math.exp(-d2 * this.bi[k]);
        gx += e * dx; gy += e * dy;
      }
    }
    out[0] = gx; out[1] = gy;
  };

  /* evaluate the process on the grid, one basis function at a time */
  Field.prototype.fillGrid = function () {
    var g = this.grid, nx = this.nx, ny = this.ny, h = this.cell / this.H;
    var tx = this.trend.x / this.aspect, ty = this.trend.y, cx = -0.5 * this.trend.x - 0.5 * ty;
    for (var j = 0; j < ny; j++) {
      var row = j * nx, base = cx + ty * j * h;
      for (var i = 0; i < nx; i++) g[row + i] = base + tx * i * h;
    }
    for (var k = 0; k <= this.K; k++) {
      var a = this.ba[k];
      if (a === 0) continue;
      var r = Math.sqrt(this.bc[k]), inv = this.bi[k];
      var i0 = Math.max(0, Math.floor((this.bx[k] - r) / h)), i1 = Math.min(nx - 1, Math.ceil((this.bx[k] + r) / h));
      var j0 = Math.max(0, Math.floor((this.by[k] - r) / h)), j1 = Math.min(ny - 1, Math.ceil((this.by[k] + r) / h));
      for (var jj = j0; jj <= j1; jj++) {
        var dy = jj * h - this.by[k], dy2 = dy * dy, rw = jj * nx;
        for (var ii = i0; ii <= i1; ii++) {
          var dx = ii * h - this.bx[k];
          g[rw + ii] += a * Math.exp(-(dx * dx + dy2) * inv);
        }
      }
    }
  };

  /* shaded relief: color by value, lit from the upper left */
  Field.prototype.drawBase = function () {
    var ctx = this.base.getContext("2d"), nx = this.nx, ny = this.ny, g = this.grid, d = this.img.data;
    var lo = this.col.lo, hi = this.col.hi, h = this.cell / this.H;
    var lx = -0.55, ly = -0.62, lz = 0.56;
    for (var j = 0; j < ny; j++) {
      for (var i = 0; i < nx; i++) {
        var o = j * nx + i, v = g[o];
        var gx = (g[j * nx + Math.min(nx - 1, i + 1)] - g[j * nx + Math.max(0, i - 1)]) / (2 * h);
        var gy = (g[Math.min(ny - 1, j + 1) * nx + i] - g[Math.max(0, j - 1) * nx + i]) / (2 * h);
        var nzx = -gx * 0.1, nzy = -gy * 0.1, len = Math.sqrt(nzx * nzx + nzy * nzy + 1);
        var lam = (nzx * lx + nzy * ly + lz) / len;
        var t = clamp(0.5 + v * 0.3, 0, 1);
        t = t * t * (3 - 2 * t);
        var shade = 0.6 + 0.72 * lam;
        var p = o * 4;
        d[p] = clamp((lo[0] + (hi[0] - lo[0]) * t) * shade, 0, 255);
        d[p + 1] = clamp((lo[1] + (hi[1] - lo[1]) * t) * shade, 0, 255);
        d[p + 2] = clamp((lo[2] + (hi[2] - lo[2]) * t) * shade, 0, 255);
        d[p + 3] = 255;
      }
    }
    this.sctx.putImageData(this.img, 0, 0);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = rgba(this.col.bg, 1);
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.drawImage(this.small, 0, 0, nx, ny, -this.cell / 2, -this.cell / 2, nx * this.cell, ny * this.cell);
    this.drawContours(ctx);
  };

  /* marching squares, one path for ordinary contours and one for index contours */
  Field.prototype.drawContours = function (ctx) {
    var g = this.grid, nx = this.nx, ny = this.ny, c = this.cell;
    var minor = new Path2D(), major = new Path2D();
    for (var j = 0; j < ny - 1; j++) {
      for (var i = 0; i < nx - 1; i++) {
        var v0 = g[j * nx + i], v1 = g[j * nx + i + 1], v2 = g[(j + 1) * nx + i + 1], v3 = g[(j + 1) * nx + i];
        var mn = Math.min(v0, v1, v2, v3), mx = Math.max(v0, v1, v2, v3);
        var l0 = Math.ceil((mn - LEVEL_MIN) / LEVEL_STEP), l1 = Math.floor((mx - LEVEL_MIN) / LEVEL_STEP);
        if (l1 < l0) continue;
        for (var l = Math.max(0, l0); l <= Math.min(LEVEL_COUNT - 1, l1); l++) {
          var L = LEVEL_MIN + l * LEVEL_STEP;
          var idx = (v0 > L ? 8 : 0) | (v1 > L ? 4 : 0) | (v2 > L ? 2 : 0) | (v3 > L ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          var p = (l % 5 === 0) ? major : minor;
          var tX = (i + (L - v0) / (v1 - v0)) * c, tY = j * c;
          var rX = (i + 1) * c, rY = (j + (L - v1) / (v2 - v1)) * c;
          var bX = (i + (L - v3) / (v2 - v3)) * c, bY = (j + 1) * c;
          var lX = i * c, lY = (j + (L - v0) / (v3 - v0)) * c;
          switch (idx) {
            case 1: case 14: p.moveTo(lX, lY); p.lineTo(bX, bY); break;
            case 2: case 13: p.moveTo(bX, bY); p.lineTo(rX, rY); break;
            case 3: case 12: p.moveTo(lX, lY); p.lineTo(rX, rY); break;
            case 4: case 11: p.moveTo(tX, tY); p.lineTo(rX, rY); break;
            case 6: case 9: p.moveTo(tX, tY); p.lineTo(bX, bY); break;
            case 7: case 8: p.moveTo(lX, lY); p.lineTo(tX, tY); break;
            case 5: p.moveTo(lX, lY); p.lineTo(tX, tY); p.moveTo(bX, bY); p.lineTo(rX, rY); break;
            case 10: p.moveTo(tX, tY); p.lineTo(rX, rY); p.moveTo(lX, lY); p.lineTo(bX, bY); break;
          }
        }
      }
    }
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = rgba(this.col.line, 0.3); ctx.lineWidth = 0.9; ctx.stroke(minor);
    ctx.strokeStyle = rgba(this.col.line, 0.58); ctx.lineWidth = 1.35; ctx.stroke(major);
  };

  /* observation sites: each records the process at its location, with error */
  Field.prototype.drawSites = function () {
    var ctx = this.top.getContext("2d"), small = this.W < 700;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.W, this.H);
    var R = small ? 3.4 : 4.2, halo = small ? 7.5 : 9.5;
    for (var s = 0; s < this.sites.length; s++) {
      var st = this.sites[s], x = st.x * this.H, y = st.y * this.H;
      var y_obs = this.phi(st.x, st.y) + st.e;
      var t = clamp(0.5 + y_obs * 0.6, 0, 1);
      var c = [this.col.siteLo[0] + (this.col.siteHi[0] - this.col.siteLo[0]) * t,
               this.col.siteLo[1] + (this.col.siteHi[1] - this.col.siteLo[1]) * t,
               this.col.siteLo[2] + (this.col.siteHi[2] - this.col.siteLo[2]) * t];
      ctx.beginPath(); ctx.arc(x, y, halo, 0, 6.2832);
      ctx.strokeStyle = rgba(this.col.siteLo, 0.22); ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, R, 0, 6.2832);
      ctx.fillStyle = rgba(c, 1); ctx.fill();
      ctx.strokeStyle = rgba(this.col.ring, 0.9); ctx.lineWidth = 1.5; ctx.stroke();
    }
  };

  Field.prototype.velocity = function (x, y, out) {
    this.gradInto(x, y, out);
    var gx = out[0], gy = out[1];
    var vx = -0.05 * gx - 0.009 * gy, vy = -0.05 * gy + 0.009 * gx;
    var sp = Math.sqrt(vx * vx + vy * vy), cap = 0.22;
    if (sp > cap) { vx *= cap / sp; vy *= cap / sp; }
    out[0] = vx; out[1] = vy;
  };

  Field.prototype.stepParticles = function (dt) {
    var v = [0, 0], r = this.pr, n = this.N, head = this.frame % TRAIL, sd = 0.0022 * Math.sqrt(dt);
    for (var i = 0; i < n; i++) {
      this.age[i] += dt;
      var x = this.px[i], y = this.py[i];
      if (this.age[i] > this.life[i] || x < -0.02 || y < -0.02 || y > 1.02 || x > this.aspect + 0.02) {
        this.spawn(i); continue;
      }
      this.velocity(x, y, v);
      /* particles that have settled into a basin leave sooner */
      if (v[0] * v[0] + v[1] * v[1] < 0.0004) this.age[i] += 2.5 * dt;
      x += v[0] * dt + sd * normal(r);
      y += v[1] * dt + sd * normal(r);
      this.px[i] = x; this.py[i] = y;
      this.hx[i * TRAIL + head] = x; this.hy[i * TRAIL + head] = y;
    }
  };

  Field.prototype.drawParticles = function () {
    var ctx = this.flow.getContext("2d"), n = this.N, H = this.H, head = this.frame % TRAIL;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.W, H);
    ctx.lineCap = "round";
    ctx.lineWidth = this.W < 700 ? 1.05 : 1.3;
    var SEG = Math.floor((TRAIL - 1) / STRIDE);
    for (var band = 0; band < 3; band++) {
      for (var k = 1; k <= SEG; k++) {
        var path = new Path2D(), any = false;
        var a = (head - (k - 1) * STRIDE + TRAIL) % TRAIL, b = (head - k * STRIDE + TRAIL) % TRAIL;
        for (var i = 0; i < n; i++) {
          var f = Math.min(1, this.age[i] / 0.7, (this.life[i] - this.age[i]) / 0.9);
          var bnd = f > 0.66 ? 2 : (f > 0.33 ? 1 : 0);
          if (bnd !== band) continue;
          var x0 = this.hx[i * TRAIL + a], y0 = this.hy[i * TRAIL + a];
          var x1 = this.hx[i * TRAIL + b], y1 = this.hy[i * TRAIL + b];
          if (x0 === x1 && y0 === y1) continue;
          path.moveTo(x0 * H, y0 * H); path.lineTo(x1 * H, y1 * H); any = true;
        }
        if (!any) continue;
        ctx.strokeStyle = rgba(this.col.flow, (0.7 * (band + 1) / 3) * Math.pow(1 - (k - 1) / SEG, 1.3));
        ctx.stroke(path);
      }
    }
  };

  /* a still frame: streamlines traced from seeded starting points */
  Field.prototype.drawStreamlines = function () {
    var ctx = this.flow.getContext("2d"), H = this.H, r = rng(this.seed * 17 + 11), v = [0, 0];
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.W, H);
    var seeds = clamp(Math.round(this.W * H * (1 - this.spawnFrom) / 2400), 90, 380), STEPS = 26, chunks = [];
    for (var c = 0; c < STEPS; c++) chunks.push(new Path2D());
    for (var s = 0; s < seeds; s++) {
      var x = (this.spawnFrom + (1 - this.spawnFrom) * r()) * this.aspect, y = r();
      for (var k = 0; k < STEPS; k++) {
        this.velocity(x, y, v);
        var sp = Math.sqrt(v[0] * v[0] + v[1] * v[1]);
        if (sp < 1e-4) break;
        var nx2 = x + v[0] / sp * 0.011, ny2 = y + v[1] / sp * 0.011;
        chunks[k].moveTo(x * H, y * H); chunks[k].lineTo(nx2 * H, ny2 * H);
        x = nx2; y = ny2;
      }
    }
    ctx.lineCap = "round"; ctx.lineWidth = 1.05;
    for (var q = 0; q < STEPS; q++) {
      ctx.strokeStyle = rgba(this.col.flow, 0.4 * (1 - q / STEPS));
      ctx.stroke(chunks[q]);
    }
  };

  Field.prototype.redraw = function () {
    if (!this.grid) return;
    this.update();
    this.fillGrid();
    this.drawBase();
    this.drawSites();
    if (this.still()) this.drawStreamlines();
    else this.drawParticles();
  };

  Field.prototype.sync = function () {
    var go = this.animated && !this.still() && !this.paused && this.inView && !document.hidden;
    if (go && !this.running) {
      this.running = true; this.last = 0;
      var self = this;
      this.raf = requestAnimationFrame(function (ts) { self.tick(ts); });
    } else if (!go && this.running) {
      this.running = false;
      cancelAnimationFrame(this.raf);
    }
    if (this.toggle) this.toggle.hidden = !this.animated || this.still();
  };

  Field.prototype.tick = function (ts) {
    if (!this.running) return;
    var self = this;
    this.raf = requestAnimationFrame(function (t2) { self.tick(t2); });
    if (this.last && ts - this.last < 30) return;
    var dt = this.last ? Math.min(0.06, (ts - this.last) / 1000) : 1 / 30;
    this.last = ts;
    var t0 = performance.now();
    this.t += dt;
    this.frame++;
    var p = this.pointer;
    p.amp += (p.target - p.amp) * 0.08;
    if (Math.abs(p.amp) < 1e-3 && p.target === 0) p.amp = 0;
    this.update();
    this.fillGrid();
    this.drawBase();
    this.drawSites();
    this.stepParticles(dt);
    this.drawParticles();
    /* back off on slow machines */
    this.load = 0.9 * this.load + 0.1 * (performance.now() - t0);
    if (this.load > 22 && this.cellBoost < 6) {
      this.cellBoost += 2; this.load = 0; this.W = 0; this.resize();
    }
  };

  function init() {
    var layers = document.querySelectorAll("[data-field]");
    for (var i = 0; i < layers.length; i++) {
      try { new Field(layers[i]); } catch (e) { if (window.console) console.warn("field:", e); }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
