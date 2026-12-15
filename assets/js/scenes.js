/* scenes.js
   Live header graphics for the inner pages, each drawn in the browser from an
   idea in the research:
     data-scene="network"  gene flow along dyads between populations (Research)
     data-scene="sphere"   compositions as directions on the sphere (Publications)
     data-scene="mcmc"     a Metropolis sampler exploring a posterior (Teaching)
     data-scene="agents"   animals moving past detectors, as in capture-recapture (Students)
   Each scene pauses when it is off screen, has a pause button, and draws one
   still frame for readers who prefer reduced motion. data-seed sets the seed. */
(function () {
  "use strict";

  var mqReduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var mqDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var mqNarrow = window.matchMedia ? window.matchMedia("(max-width: 760px)") : null;
  var TAU = 2 * Math.PI;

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
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }
  function parseColor(s, fallback) {
    s = (s || "").trim();
    var m = /^#([0-9a-f]{6})$/i.exec(s);
    if (m) {
      var n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return fallback;
  }
  function rgba(c, a) {
    return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + a + ")";
  }
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* Poisson-disk points by dart throwing */
  function scatter(r, x0, x1, y0, y1, dmin, cap) {
    var pts = [];
    for (var k = 0; k < 4000 && pts.length < cap; k++) {
      var x = x0 + (x1 - x0) * r(), y = y0 + (y1 - y0) * r(), ok = true;
      for (var j = 0; j < pts.length; j++) {
        var dx = pts[j].x - x, dy = pts[j].y - y;
        if (dx * dx + dy * dy < dmin * dmin) { ok = false; break; }
      }
      if (ok) pts.push({ x: x, y: y });
    }
    return pts;
  }

  /* shaded relief with contour lines for a scalar field f(x, y) given in CSS pixels */
  function relief(S, ctx, f, levels) {
    var col = S.col, cell = S.W < 700 ? 8 : 10;
    var nx = Math.ceil(S.W / cell) + 2, ny = Math.ceil(S.H / cell) + 2;
    var g = new Float32Array(nx * ny), lo = Infinity, hi = -Infinity;
    for (var j = 0; j < ny; j++) {
      for (var i = 0; i < nx; i++) {
        var v = f(i * cell, j * cell);
        g[j * nx + i] = v;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    }
    var span = (hi - lo) || 1;
    var sc = document.createElement("canvas");
    sc.width = nx; sc.height = ny;
    var sctx = sc.getContext("2d"), img = sctx.createImageData(nx, ny), d = img.data;
    for (var jj = 0; jj < ny; jj++) {
      for (var ii = 0; ii < nx; ii++) {
        var o = jj * nx + ii;
        var gx = (g[jj * nx + Math.min(nx - 1, ii + 1)] - g[jj * nx + Math.max(0, ii - 1)]) / span;
        var gy = (g[Math.min(ny - 1, jj + 1) * nx + ii] - g[Math.max(0, jj - 1) * nx + ii]) / span;
        var nzx = -gx * 9, nzy = -gy * 9, len = Math.sqrt(nzx * nzx + nzy * nzy + 1);
        var lam = (-0.55 * nzx - 0.62 * nzy + 0.56) / len;
        var t = (g[o] - lo) / span;
        t = t * t * (3 - 2 * t);
        var shade = 0.62 + 0.7 * lam, c = mix(col.lo, col.hi, t), p = o * 4;
        d[p] = clamp(c[0] * shade, 0, 255); d[p + 1] = clamp(c[1] * shade, 0, 255);
        d[p + 2] = clamp(c[2] * shade, 0, 255); d[p + 3] = 255;
      }
    }
    sctx.putImageData(img, 0, 0);
    ctx.fillStyle = rgba(col.bg, 1);
    ctx.fillRect(0, 0, S.W, S.H);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sc, 0, 0, nx, ny, -cell / 2, -cell / 2, nx * cell, ny * cell);

    /* marching squares, every fourth level drawn as an index contour */
    var minor = new Path2D(), major = new Path2D();
    for (var l = 1; l < levels; l++) {
      var L = lo + span * l / levels, path = (l % 4 === 0) ? major : minor;
      for (var y = 0; y < ny - 1; y++) {
        for (var x = 0; x < nx - 1; x++) {
          var v0 = g[y * nx + x], v1 = g[y * nx + x + 1], v2 = g[(y + 1) * nx + x + 1], v3 = g[(y + 1) * nx + x];
          var idx = (v0 > L ? 8 : 0) | (v1 > L ? 4 : 0) | (v2 > L ? 2 : 0) | (v3 > L ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          var tX = (x + (L - v0) / (v1 - v0)) * cell, tY = y * cell;
          var rX = (x + 1) * cell, rY = (y + (L - v1) / (v2 - v1)) * cell;
          var bX = (x + (L - v3) / (v2 - v3)) * cell, bY = (y + 1) * cell;
          var lX = x * cell, lY = (y + (L - v0) / (v3 - v0)) * cell;
          switch (idx) {
            case 1: case 14: path.moveTo(lX, lY); path.lineTo(bX, bY); break;
            case 2: case 13: path.moveTo(bX, bY); path.lineTo(rX, rY); break;
            case 3: case 12: path.moveTo(lX, lY); path.lineTo(rX, rY); break;
            case 4: case 11: path.moveTo(tX, tY); path.lineTo(rX, rY); break;
            case 6: case 9: path.moveTo(tX, tY); path.lineTo(bX, bY); break;
            case 7: case 8: path.moveTo(lX, lY); path.lineTo(tX, tY); break;
            case 5: path.moveTo(lX, lY); path.lineTo(tX, tY); path.moveTo(bX, bY); path.lineTo(rX, rY); break;
            case 10: path.moveTo(tX, tY); path.lineTo(rX, rY); path.moveTo(lX, lY); path.lineTo(bX, bY); break;
          }
        }
      }
    }
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = rgba(col.line, 0.26); ctx.lineWidth = 0.9; ctx.stroke(minor);
    ctx.strokeStyle = rgba(col.line, 0.5); ctx.lineWidth = 1.3; ctx.stroke(major);
    return { lo: lo, hi: hi };
  }

  /* a field built from Gaussian bumps, in pixels */
  function bumps(r, S, count, x0) {
    var b = [];
    for (var k = 0; k < count; k++) {
      b.push({ x: x0 + (S.W - x0) * (r() * 1.2 - 0.1), y: S.H * (r() * 1.3 - 0.15),
               a: (r() < 0.5 ? -1 : 1) * (0.4 + 0.6 * r()), s: S.H * (0.12 + 0.22 * r()) });
    }
    return function (x, y) {
      var v = 0;
      for (var k = 0; k < b.length; k++) {
        var dx = x - b[k].x, dy = y - b[k].y;
        v += b[k].a * Math.exp(-(dx * dx + dy * dy) / (2 * b[k].s * b[k].s));
      }
      return v;
    };
  }

  /* ------------------------------------------------------------ network */
  var network = {
    setup: function (S) {
      var r = rng(S.seed * 131 + 7), W = S.W, H = S.H, narrow = S.narrow;
      var x0 = narrow ? 0.03 * W : 0.42 * W;
      /* resistance: a band across the landscape with a gap (a corridor), plus relief */
      var th = -0.5 + 0.25 * r(), nxv = -Math.sin(th), nyv = Math.cos(th);
      var px = x0 + 0.5 * (W - x0), py = 0.5 * H, gapS = (r() - 0.5) * 0.3 * (W - x0);
      var hills = bumps(r, S, 7, x0);
      S.res = function (x, y) {
        var dx = x - px, dy = y - py, dist = dx * nxv + dy * nyv, along = dx * nyv - dy * nxv;
        var band = Math.exp(-dist * dist / (2 * Math.pow(0.075 * H, 2)));
        var gap = 1 - 0.88 * Math.exp(-Math.pow(along - gapS, 2) / (2 * Math.pow(0.07 * H, 2)));
        return 0.15 + band * gap + 0.35 * hills(x, y);
      };
      var shade = relief(S, S.ctx.base, function (x, y) { return -S.res(x, y); }, 18);

      /* local speed of gene flow: fast on light ground, a crawl on the darkest,
         high-resistance ground, eased exactly as the relief shades resistance */
      var resLo = -shade.hi, resSpan = (shade.hi - shade.lo) || 1;
      var fast = narrow ? 84 : 118, slowdown = Math.log(14);
      S.speed = function (x, y) {
        var u = clamp((S.res(x, y) - resLo) / resSpan, 0, 1);
        return fast * Math.exp(-slowdown * u * u * (3 - 2 * u));
      };

      var dmin = clamp(0.2 * H, 46, 92);
      var nodes = scatter(r, x0 + 18, W - 22, 0.14 * H, 0.88 * H, dmin, narrow ? 14 : 22);
      var edges = [], seen = {};
      for (var i = 0; i < nodes.length; i++) {
        var near = nodes.map(function (n, j) {
          return { j: j, d: Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y) };
        }).sort(function (a, b) { return a.d - b.d; });
        for (var k = 1; k <= 3 && k < near.length; k++) {
          var j = near[k].j, key = Math.min(i, j) + ":" + Math.max(i, j);
          if (seen[key] || near[k].d > 2.4 * dmin) continue;
          seen[key] = 1;
          var sum = 0;
          for (var q = 0; q <= 12; q++) {
            var t = q / 12;
            sum += S.res(nodes[i].x + (nodes[j].x - nodes[i].x) * t, nodes[i].y + (nodes[j].y - nodes[i].y) * t);
          }
          /* the speed along the dyad, sampled from node a to node b */
          var sp = [];
          for (var q2 = 0; q2 <= 32; q2++) {
            var t2 = q2 / 32;
            sp.push(S.speed(nodes[i].x + (nodes[j].x - nodes[i].x) * t2, nodes[i].y + (nodes[j].y - nodes[i].y) * t2));
          }
          edges.push({ a: i, b: j, len: near[k].d, c: Math.exp(-2.6 * sum / 13), bias: 0.25 + 0.5 * r(), sp: sp });
        }
      }
      var cmax = 0;
      edges.forEach(function (e) { cmax = Math.max(cmax, e.c); });
      edges.forEach(function (e) { e.c /= cmax || 1; });
      S.nodes = nodes; S.edges = edges; S.packets = []; S.pulses = []; S.r = r;

      var ctx = S.ctx.base;
      ctx.lineCap = "round";
      edges.forEach(function (e) {
        var A = nodes[e.a], B = nodes[e.b];
        ctx.strokeStyle = rgba(S.col.line, 0.22 + 0.5 * e.c);
        ctx.lineWidth = 0.7 + 3.6 * Math.pow(e.c, 1.4);
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      });
      nodes.forEach(function (n) {
        ctx.beginPath(); ctx.arc(n.x, n.y, narrow ? 4.5 : 5.6, 0, TAU);
        ctx.fillStyle = rgba(S.col.siteLo, 1); ctx.fill();
        ctx.strokeStyle = rgba(S.col.ring, 0.9); ctx.lineWidth = 1.6; ctx.stroke();
      });
    },
    /* speed of packet p where it is now, in pixels per second */
    speedAt: function (p) {
      var sp = p.e.sp, f = (p.from === p.e.a ? p.t : 1 - p.t) * (sp.length - 1);
      var k = Math.min(sp.length - 2, Math.floor(f)), w = f - k;
      return sp[k] + (sp[k + 1] - sp[k]) * w;
    },
    spawn: function (S, e, t) {
      var fwd = S.r() < e.bias;
      var p = { e: e, from: fwd ? e.a : e.b, to: fwd ? e.b : e.a, t: t || 0 };
      p.v = this.speedAt(p);
      S.packets.push(p);
    },
    frame: function (S, dt) {
      var self = this;
      S.edges.forEach(function (e) {
        if (S.r() < (0.04 + 0.7 * Math.pow(e.c, 1.5)) * dt) self.spawn(S, e);
      });
      for (var i = S.packets.length - 1; i >= 0; i--) {
        var p = S.packets[i];
        p.v = this.speedAt(p);
        p.t += p.v * dt / p.e.len;
        if (p.t >= 1) { S.pulses.push({ n: p.to, t: 0 }); S.packets.splice(i, 1); }
      }
      for (var k = S.pulses.length - 1; k >= 0; k--) {
        S.pulses[k].t += dt / 1.1;
        if (S.pulses[k].t >= 1) S.pulses.splice(k, 1);
      }
      this.draw(S);
    },
    draw: function (S) {
      var ctx = S.ctx.top, col = S.col;
      ctx.clearRect(0, 0, S.W, S.H);
      S.pulses.forEach(function (q) {
        var n = S.nodes[q.n];
        ctx.beginPath(); ctx.arc(n.x, n.y, 6 + 14 * q.t, 0, TAU);
        ctx.strokeStyle = rgba(col.siteHi, 0.7 * (1 - q.t)); ctx.lineWidth = 1.5; ctx.stroke();
      });
      S.packets.forEach(function (p) {
        var A = S.nodes[p.from], B = S.nodes[p.to];
        /* the tail shows where the packet was a quarter second ago, so fast flow streaks and slow flow does not */
        var t = p.t, t0 = Math.max(0, t - clamp(0.26 * p.v, 2, 44) / p.e.len);
        var x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t;
        var x0 = A.x + (B.x - A.x) * t0, y0 = A.y + (B.y - A.y) * t0;
        var fade = Math.min(1, t / 0.12, (1 - t) / 0.12);
        ctx.strokeStyle = rgba(col.flow, 0.55 * fade); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fillStyle = rgba(col.flow, 0.18 * fade); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 2.3, 0, TAU); ctx.fillStyle = rgba(col.flow, fade); ctx.fill();
      });
    },
    still: function (S) {
      var self = this;
      S.edges.forEach(function (e) { if (S.r() < 0.25 + 0.7 * e.c) self.spawn(S, e, 0.25 + 0.5 * S.r()); });
      this.draw(S);
    }
  };

  /* ------------------------------------------------------------ sphere */
  var sphere = {
    setup: function (S) {
      var r = rng(S.seed * 977 + 3), W = S.W, H = S.H;
      var ctx = S.ctx.base;
      S.cx = S.narrow ? 0.5 * W : 0.76 * W;
      S.cy = 0.57 * H;
      S.R = S.narrow ? 0.36 * H : Math.min(0.37 * H, 0.2 * W);
      ctx.fillStyle = rgba(S.col.bg, 1);
      ctx.fillRect(0, 0, W, H);
      var glow = ctx.createRadialGradient(S.cx, S.cy, S.R * 0.2, S.cx, S.cy, S.R * 2.4);
      glow.addColorStop(0, rgba(S.col.hi, 0.55));
      glow.addColorStop(1, rgba(S.col.bg, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      /* faint rings around the sphere, like contours of a directional density */
      ctx.strokeStyle = rgba(S.col.line, 0.1); ctx.lineWidth = 1;
      for (var k = 1; k <= 6; k++) {
        ctx.beginPath(); ctx.arc(S.cx, S.cy, S.R * (1 + 0.28 * k), 0, TAU); ctx.stroke();
      }
      /* each composition is a fixed offset in the tangent plane of a moving mean */
      var pts = [];
      for (var i = 0; i < 170; i++) pts.push({ a: 0.24 * normal(r), b: 0.11 * normal(r) });
      S.pts = pts;
      S.t = 0;
    },
    rot: function (S, v) {
      /* rotate about the vertical axis by a slow sway, then tilt toward the viewer */
      var ph = 0.785 + Math.PI + 0.42 * Math.sin(0.16 * S.t), el = 0.5 + 0.08 * Math.sin(0.11 * S.t);
      var x = v[0] * Math.cos(ph) - v[1] * Math.sin(ph), y = v[0] * Math.sin(ph) + v[1] * Math.cos(ph), z = v[2];
      var y2 = y * Math.cos(el) - z * Math.sin(el), z2 = y * Math.sin(el) + z * Math.cos(el);
      return [x, y2, z2];
    },
    frame: function (S, dt) { S.t += dt; this.draw(S); },
    draw: function (S) {
      var ctx = S.ctx.top, col = S.col, self = this, R = S.R, cx = S.cx, cy = S.cy;
      ctx.clearRect(0, 0, S.W, S.H);
      function P(v) { var w = self.rot(S, v); return { x: cx + R * w[0], y: cy - R * w[2], z: w[1] }; }
      /* sphere body with soft shading */
      var shade = ctx.createRadialGradient(cx - 0.35 * R, cy - 0.4 * R, 0.1 * R, cx, cy, R);
      shade.addColorStop(0, rgba(col.hi, 0.55)); shade.addColorStop(1, rgba(col.lo, 0.35));
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = shade; ctx.fill();
      /* graticule */
      var front = new Path2D(), back = new Path2D(), i, k;
      function curve(fn) {
        var prev = null;
        for (var q = 0; q <= 72; q++) {
          var p = P(fn(q / 72 * TAU));
          if (prev) {
            var path = (p.z + prev.z) > 0 ? back : front;
            path.moveTo(prev.x, prev.y); path.lineTo(p.x, p.y);
          }
          prev = p;
        }
      }
      for (i = 0; i < 6; i++) {
        var lon = i * Math.PI / 6;
        curve(function (s) { return [Math.cos(s) * Math.cos(lon), Math.cos(s) * Math.sin(lon), Math.sin(s)]; });
      }
      for (k = -2; k <= 2; k++) {
        var lat = k * Math.PI / 6;
        curve(function (s) { return [Math.cos(lat) * Math.cos(s), Math.cos(lat) * Math.sin(s), Math.sin(lat)]; });
      }
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = rgba(col.line, 0.08); ctx.stroke(back);
      ctx.strokeStyle = rgba(col.line, 0.26); ctx.stroke(front);
      /* the positive orthant, bounded by three quarter circles */
      var arcs = [function (s) { return [Math.cos(s), Math.sin(s), 0]; },
                  function (s) { return [0, Math.cos(s), Math.sin(s)]; },
                  function (s) { return [Math.sin(s), 0, Math.cos(s)]; }];
      var patch = new Path2D(), edge = new Path2D();
      arcs.forEach(function (fn, j) {
        for (var q = 0; q <= 30; q++) {
          var p = P(fn(q / 30 * Math.PI / 2));
          if (q === 0) { if (j === 0) patch.moveTo(p.x, p.y); else patch.lineTo(p.x, p.y); edge.moveTo(p.x, p.y); }
          else { patch.lineTo(p.x, p.y); edge.lineTo(p.x, p.y); }
        }
      });
      patch.closePath();
      ctx.fillStyle = rgba(col.hi, 0.42); ctx.fill(patch);
      ctx.strokeStyle = rgba(col.flow, 0.75); ctx.lineWidth = 1.4; ctx.stroke(edge);
      /* the moving mean composition traces a loop inside the simplex */
      var w = 0.2 * S.t, p1 = 1 / 3 + 0.24 * Math.cos(w), p2 = 1 / 3 + 0.24 * Math.cos(w + TAU / 3), p3 = 1 - p1 - p2;
      var mu = [Math.sqrt(p1), Math.sqrt(p2), Math.sqrt(Math.max(0, p3))];
      var e1 = [mu[1], -mu[0], 0], n1 = Math.hypot(e1[0], e1[1]) || 1;
      e1 = [e1[0] / n1, e1[1] / n1, 0];
      var e2 = [mu[1] * e1[2] - mu[2] * e1[1], mu[2] * e1[0] - mu[0] * e1[2], mu[0] * e1[1] - mu[1] * e1[0]];
      var dots = [];
      S.pts.forEach(function (q, idx) {
        var v = [mu[0] + q.a * e1[0] + q.b * e2[0], mu[1] + q.a * e1[1] + q.b * e2[1], mu[2] + q.a * e1[2] + q.b * e2[2]];
        var zero = false;
        for (var c = 0; c < 3; c++) if (v[c] < 0) { v[c] = 0; zero = true; }
        var n = Math.hypot(v[0], v[1], v[2]) || 1;
        v = [v[0] / n, v[1] / n, v[2] / n];
        var p = P(v);
        dots.push({ x: p.x, y: p.y, z: p.z, zero: zero, ray: idx % 9 === 0 });
      });
      ctx.lineWidth = 1;
      dots.forEach(function (d) {
        if (!d.ray) return;
        ctx.strokeStyle = rgba(col.line, 0.16);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(d.x, d.y); ctx.stroke();
      });
      dots.sort(function (a, b) { return b.z - a.z; });
      dots.forEach(function (d) {
        ctx.beginPath(); ctx.arc(d.x, d.y, d.zero ? 3.2 : 2.3, 0, TAU);
        ctx.fillStyle = d.zero ? rgba(col.siteHi, 0.95) : rgba(col.flow, 0.85);
        ctx.fill();
      });
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU);
      ctx.strokeStyle = rgba(col.line, 0.55); ctx.lineWidth = 1.2; ctx.stroke();
    },
    still: function (S) { S.t = 7; this.draw(S); }
  };

  /* ------------------------------------------------------------ mcmc */
  var MCMC_STEP = 1 / 10; /* seconds per draw; each hop glides over most of the interval */
  var mcmc = {
    setup: function (S) {
      var W = S.W, H = S.H;
      S.cx = S.narrow ? 0.5 * W : 0.72 * W;
      S.cy = 0.45 * H;
      S.sc = S.narrow ? 0.2 * H : 0.235 * H;
      /* a banana-shaped posterior, a standard test case for samplers */
      S.logp = function (x, y) {
        var u = (x - S.cx) / S.sc, v = (y - S.cy) / S.sc;
        var b = v - 0.45 * u * u + 0.5;
        return -(u * u / (2 * 1.1) + b * b / (2 * 0.09));
      };
      relief(S, S.ctx.base, function (x, y) { return Math.exp(S.logp(x, y)); }, 14);
      this.reset(S);
    },
    reset: function (S) {
      var r = S.r = rng(S.seed * 7 + (S.round = (S.round || 0) + 1));
      S.x = S.cx + (r() < 0.5 ? -1 : 1) * 2.3 * S.sc;
      S.y = S.cy - 1.2 * S.sc + r() * 1.6 * S.sc;
      S.px = S.x; S.py = S.y; S.tau = 1;
      S.trail = [[S.x, S.y]]; S.rejects = []; S.n = 0; S.acc = 0; S.clock = 0; S.fade = 0;
      S.bins = new Float32Array(36);
      S.ctx.acc.clearRect(0, 0, S.W, S.H);
    },
    step: function (S) {
      var r = S.r, sd = 0.5 * S.sc;
      S.px = S.x; S.py = S.y; S.tau = 0;
      var x2 = S.x + sd * normal(r), y2 = S.y + 0.55 * sd * normal(r);
      var ctx = S.ctx.acc;
      if (Math.log(1 - r()) < S.logp(x2, y2) - S.logp(S.x, S.y)) {
        ctx.strokeStyle = rgba(S.col.flow, 0.09); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(S.x, S.y); ctx.lineTo(x2, y2); ctx.stroke();
        S.x = x2; S.y = y2; S.acc++;
      } else {
        S.rejects.push({ x: x2, y: y2, t: 0 });
      }
      S.n++;
      ctx.beginPath(); ctx.arc(S.x, S.y, 1.5, 0, TAU);
      ctx.fillStyle = rgba(S.col.flow, 0.45); ctx.fill();
      S.trail.push([S.x, S.y]);
      if (S.trail.length > 26) S.trail.shift();
      var b = Math.floor((S.x - (S.cx - 2.8 * S.sc)) / (5.6 * S.sc) * S.bins.length);
      if (b >= 0 && b < S.bins.length) S.bins[b]++;
    },
    frame: function (S, dt) {
      if (S.fade > 0) {
        S.fade -= dt;
        var ctx = S.ctx.acc;
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "rgba(0,0,0,0.08)"; ctx.fillRect(0, 0, S.W, S.H);
        ctx.globalCompositeOperation = "source-over";
        if (S.fade <= 0) this.reset(S);
      } else {
        S.clock += dt; S.tau += dt;
        while (S.clock > MCMC_STEP) { S.clock -= MCMC_STEP; this.step(S); }
        if (S.n > 1400) S.fade = 1.6;
      }
      for (var i = S.rejects.length - 1; i >= 0; i--) {
        S.rejects[i].t += dt / 0.9;
        if (S.rejects[i].t >= 1) S.rejects.splice(i, 1);
      }
      this.draw(S);
    },
    draw: function (S) {
      var ctx = S.ctx.top, col = S.col;
      ctx.clearRect(0, 0, S.W, S.H);
      /* marginal histogram of the draws along the bottom */
      var max = 1, nb = S.bins.length, x0 = S.cx - 2.8 * S.sc, bw = 5.6 * S.sc / nb, base = S.H - 6, hmax = Math.min(54, 0.15 * S.H);
      for (var i = 0; i < nb; i++) max = Math.max(max, S.bins[i]);
      for (var j = 0; j < nb; j++) {
        var h = hmax * S.bins[j] / max;
        if (h < 0.5) continue;
        ctx.fillStyle = rgba(col.line, 0.28);
        ctx.fillRect(x0 + j * bw + 1, base - h, bw - 2, h);
        ctx.fillStyle = rgba(col.flow, 0.7);
        ctx.fillRect(x0 + j * bw + 1, base - h, bw - 2, 1.5);
      }
      /* proposals that were rejected */
      ctx.lineWidth = 1.4;
      S.rejects.forEach(function (q) {
        var a = 0.75 * (1 - q.t), s = 3.5;
        ctx.strokeStyle = rgba(col.siteHi, a);
        ctx.beginPath(); ctx.moveTo(q.x - s, q.y - s); ctx.lineTo(q.x + s, q.y + s);
        ctx.moveTo(q.x - s, q.y + s); ctx.lineTo(q.x + s, q.y - s); ctx.stroke();
      });
      /* the head glides from the previous state to the current one */
      var e = Math.min(1, S.tau / (0.8 * MCMC_STEP)); e = e * e * (3 - 2 * e);
      var hx = S.px + (S.x - S.px) * e, hy = S.py + (S.y - S.py) * e;
      /* the recent path of the chain */
      for (var k = 1; k < S.trail.length; k++) {
        var p0 = S.trail[k - 1], p1 = k === S.trail.length - 1 ? [hx, hy] : S.trail[k];
        ctx.strokeStyle = rgba(col.flow, 0.85 * k / S.trail.length);
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(hx, hy, 9, 0, TAU); ctx.strokeStyle = rgba(col.siteHi, 0.45); ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.arc(hx, hy, 4.6, 0, TAU); ctx.fillStyle = rgba(col.siteHi, 1); ctx.fill();
      ctx.strokeStyle = rgba(col.ring, 0.9); ctx.lineWidth = 1.4; ctx.stroke();
    },
    still: function (S) {
      for (var i = 0; i < 900; i++) this.step(S);
      S.rejects = []; S.tau = 1;
      this.draw(S);
    }
  };

  /* ------------------------------------------------------------ agents */
  var agents = {
    setup: function (S) {
      var r = rng(S.seed * 389 + 1), W = S.W, H = S.H;
      var x0 = S.narrow ? 0.04 * W : 0.42 * W;
      relief(S, S.ctx.base, bumps(r, S, 9, x0), 16);
      var sp = clamp(0.13 * H, 30, 50), dets = [];
      for (var y = 0.16 * H; y < 0.9 * H; y += sp) {
        for (var x = x0 + sp / 2; x < W - 12; x += sp) dets.push({ x: x, y: y, glow: 0, n: 0 });
      }
      var n = S.narrow ? 10 : 18, ags = [];
      for (var k = 0; k < n; k++) {
        var c = [];
        for (var m = 0; m < 2 + Math.floor(r() * 2); m++) {
          c.push({ x: x0 + 20 + (W - x0 - 40) * r(), y: 0.15 * H + 0.75 * H * r() });
        }
        if (c.length > 1) c[1] = { x: clamp(c[0].x + (r() - 0.5) * 6 * sp, x0 + 10, W - 10), y: clamp(c[0].y + (r() - 0.5) * 4 * sp, 0.1 * H, 0.92 * H) };
        var a = { c: c, at: 0, x: c[0].x, y: c[0].y, vx: 0, vy: 0, tr: [] };
        ags.push(a);
      }
      S.dets = dets; S.ags = ags; S.sp = sp; S.r = r;
      S.ctx.acc.clearRect(0, 0, W, H);
    },
    move: function (S, dt) {
      var r = S.r, sp = S.sp;
      S.ags.forEach(function (a) {
        if (r() < 0.07 * dt) a.at = (a.at + 1) % a.c.length;
        var c = a.c[a.at];
        /* an Ornstein-Uhlenbeck pull toward the area in use, with damping and noise */
        a.vx += (-0.55 * (a.x - c.x) - 1.3 * a.vx) * dt + 1.4 * sp * Math.sqrt(dt) * normal(r);
        a.vy += (-0.55 * (a.y - c.y) - 1.3 * a.vy) * dt + 1.4 * sp * Math.sqrt(dt) * normal(r);
        a.x += a.vx * dt; a.y += a.vy * dt;
        a.tr.push([a.x, a.y]);
        if (a.tr.length > 40) a.tr.shift();
        S.dets.forEach(function (d) {
          if (Math.abs(d.x - a.x) < 0.32 * sp && Math.abs(d.y - a.y) < 0.32 * sp) {
            if (d.glow < 0.5) d.n++;
            d.glow = 1;
          }
        });
      });
      S.dets.forEach(function (d) { d.glow = Math.max(0, d.glow - dt / 1.4); });
    },
    frame: function (S, dt) { this.move(S, dt); this.draw(S); },
    draw: function (S) {
      var ctx = S.ctx.top, col = S.col;
      ctx.clearRect(0, 0, S.W, S.H);
      S.dets.forEach(function (d) {
        var s = 3.4;
        if (d.n) { ctx.fillStyle = rgba(col.flow, Math.min(0.38, 0.06 + 0.03 * d.n)); ctx.fillRect(d.x - s, d.y - s, 2 * s, 2 * s); }
        if (d.glow > 0) {
          ctx.fillStyle = rgba(col.siteHi, 0.9 * d.glow); ctx.fillRect(d.x - s, d.y - s, 2 * s, 2 * s);
          ctx.strokeStyle = rgba(col.siteHi, 0.5 * d.glow); ctx.lineWidth = 1;
          ctx.strokeRect(d.x - s - 4 * (1 - d.glow) - 2, d.y - s - 4 * (1 - d.glow) - 2, 2 * s + 8 * (1 - d.glow) + 4, 2 * s + 8 * (1 - d.glow) + 4);
        }
        ctx.strokeStyle = rgba(col.line, 0.55); ctx.lineWidth = 1;
        ctx.strokeRect(d.x - s, d.y - s, 2 * s, 2 * s);
      });
      S.ags.forEach(function (a) {
        for (var k = 1; k < a.tr.length; k++) {
          ctx.strokeStyle = rgba(col.flow, 0.5 * k / a.tr.length);
          ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(a.tr[k - 1][0], a.tr[k - 1][1]); ctx.lineTo(a.tr[k][0], a.tr[k][1]); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(a.x, a.y, 3.8, 0, TAU);
        ctx.fillStyle = rgba(col.flow, 1); ctx.fill();
        ctx.strokeStyle = rgba(col.ring, 0.9); ctx.lineWidth = 1.3; ctx.stroke();
      });
    },
    still: function (S) {
      for (var i = 0; i < 360; i++) this.move(S, 1 / 30);
      S.dets.forEach(function (d) { d.glow = d.glow > 0.6 ? d.glow : 0; });
      this.draw(S);
    }
  };

  var SCENES = { network: network, sphere: sphere, mcmc: mcmc, agents: agents };

  /* ------------------------------------------------------------ runner */
  function Runner(layer, scene) {
    this.layer = layer; this.scene = scene;
    this.seed = parseInt(layer.getAttribute("data-seed") || "7", 10);
    this.cv = {}; this.ctx = {};
    var names = ["base", "acc", "top"];
    for (var i = 0; i < names.length; i++) {
      var c = document.createElement("canvas");
      c.setAttribute("aria-hidden", "true");
      layer.appendChild(c);
      this.cv[names[i]] = c;
    }
    this.running = false; this.paused = false; this.inView = true; this.load = 0;
    this.readColors();
    this.bind();
    this.resize();
  }
  Runner.prototype.readColors = function () {
    var cs = getComputedStyle(document.documentElement);
    function v(n, fb) { return parseColor(cs.getPropertyValue(n), fb); }
    this.col = {
      bg: v("--field-bg", [23, 52, 42]), lo: v("--field-lo", [12, 35, 26]), hi: v("--field-hi", [66, 120, 95]),
      line: v("--field-line", [182, 209, 193]), flow: v("--field-flow", [241, 234, 214]),
      siteLo: v("--field-site-lo", [244, 239, 226]), siteHi: v("--field-site-hi", [231, 149, 179]),
      ring: v("--field-site-ring", [12, 31, 24])
    };
  };
  Runner.prototype.still = function () { return !!(mqReduce && mqReduce.matches); };
  Runner.prototype.bind = function () {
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
    var recolor = function () { self.readColors(); self.W = 0; self.resize(); };
    if (mqDark && mqDark.addEventListener) mqDark.addEventListener("change", recolor);
    if (window.MutationObserver) {
      this.mo = new MutationObserver(recolor);
      this.mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }
    if (window.IntersectionObserver) {
      this.io = new IntersectionObserver(function (entries) { self.inView = entries[0].isIntersecting; self.sync(); });
      this.io.observe(this.layer);
    }
    document.addEventListener("visibilitychange", function () { self.sync(); });
    if (mqReduce && mqReduce.addEventListener) mqReduce.addEventListener("change", function () { self.W = 0; self.resize(); });
    var host = this.layer.closest(".masthead") || document;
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
  Runner.prototype.resize = function () {
    var rect = this.layer.getBoundingClientRect();
    var W = Math.max(1, Math.round(rect.width)), H = Math.max(1, Math.round(rect.height));
    if (W === this.W && H === this.H) return;
    this.W = W; this.H = H;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.narrow = !!(mqNarrow && mqNarrow.matches);
    for (var k in this.cv) {
      this.cv[k].width = Math.round(W * this.dpr); this.cv[k].height = Math.round(H * this.dpr);
      this.ctx[k] = this.cv[k].getContext("2d");
      this.ctx[k].setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    this.scene.setup(this);
    if (this.still()) this.scene.still(this);
    else this.scene.frame(this, 1 / 30);
    this.sync();
  };
  Runner.prototype.sync = function () {
    var go = !this.still() && !this.paused && this.inView && !document.hidden;
    if (go && !this.running) {
      this.running = true; this.last = 0;
      var self = this;
      this.raf = requestAnimationFrame(function (ts) { self.tick(ts); });
    } else if (!go && this.running) {
      this.running = false;
      cancelAnimationFrame(this.raf);
    }
    if (this.toggle) this.toggle.hidden = this.still();
  };
  Runner.prototype.tick = function (ts) {
    if (!this.running) return;
    var self = this;
    this.raf = requestAnimationFrame(function (t2) { self.tick(t2); });
    if (this.last && ts - this.last < 30) return;
    var dt = this.last ? Math.min(0.06, (ts - this.last) / 1000) : 1 / 30;
    this.last = ts;
    this.scene.frame(this, dt);
  };

  function init() {
    var layers = document.querySelectorAll("[data-scene]");
    for (var i = 0; i < layers.length; i++) {
      var scene = SCENES[layers[i].getAttribute("data-scene")];
      if (!scene) continue;
      try { new Runner(layers[i], scene); } catch (e) { if (window.console) console.warn("scene:", e); }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
