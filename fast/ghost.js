// The ghost: your best race on every level, kept on this device and driven again as a see-through car beside you. A little number says how far ahead of it or behind it you are.
// Only a picture: the ghost touches nobody and nothing, and the race knows nothing about it.
'use strict';
(() => {
  const G = window.GGF; if (!G || !G.Show || !G.View) return; const S = G.Show.prototype, { clamp: cl } = G, { abs, max, min, round, floor } = Math, STEP = .2, OUT = '|storm|';
  const shop = () => window.GC && GC.store, key = s => 'fastghost.' + s.tr, name = p => String(p.n || '').trim();
  // What is kept: { v, n: name, t: seconds, l: laps, r: ride, c: colour, d: driver, i, x: [place on the way, sideways, height] in tenths of a metre, one after another, five times a second }.
  const load = s => { try { const g = shop() && shop().get(key(s), null); return g && g.v === 1 && g.t > 20 && g.l === s.laps && Array.isArray(g.x) && g.x.length > 60 && g.x.every(Number.isFinite) ? g : null; } catch (e) { return null; } };
  G.ghostOf = load;
  const at = (g, t, o) => { const n = g.x.length / 3 - 1, f = cl(t / STEP, 0, n), i = min(n - 1, floor(f)), u = f - i, a = i * 3, X = g.x; o.s = (X[a] + (X[a + 3] - X[a]) * u) / 10; o.d = (X[a + 1] + (X[a + 4] - X[a + 1]) * u) / 10; o.h = (X[a + 2] + (X[a + 5] - X[a + 2]) * u) / 10; o.v = max(0, (X[a + 3] - X[a]) / 10 / STEP); o.w = (X[a + 4] - X[a + 1]) / 10 / STEP; o.end = f >= n; return o; };
  // When was the ghost at this place? It only ever goes on from where it was, so this is quick.
  const when = (g, x, m) => { const n = g.x.length / 3, X = g.x; let i = m.i || 0; x *= 10; while (i < n - 2 && X[(i + 1) * 3] < x) i++; while (i > 0 && X[i * 3] > x) i--; m.i = i; const a = X[i * 3], b = X[(i + 1) * 3]; return (i + (b > a ? cl((x - a) / (b - a), 0, 1) : 0)) * STEP; };
  // Follows everybody who is watched here, and keeps the best one when they are home.
  const follow = (W, s, ids, evs) => {
    if (s.wait > 0 || !(s.t >= 0)) return; if (W.on == null) W.on = s.t < 9 ? 1 : 0; /* a slow phone may see the race a few seconds late */ if (!W.on) return;
    for (const p of s.p) {
      if (p.bot || ids && ids.length && !ids.includes(p.id)) continue; const m = W.m[p.id] = W.m[p.id] || { x: [], i: 0 }; if (m.fin || m.no) continue;
      // What was missed at the start is filled in: from standing still to where they are now.
      if (!m.x.length && s.t > STEP) { const n = floor(s.t / STEP), b = p.s - p.v * s.t * .5; for (let i = 0; i < n; i++) m.x.push(round((b + (p.s - b) * (i * STEP / s.t) ** 2) * 10), round(p.d * 10), max(0, round(p.h * 10))); }
      while (m.x.length / 3 * STEP <= s.t) m.x.push(round(p.s * 10), round(p.d * 10), round(p.h * 10)); if (m.x.length > 9000) { m.no = 1; continue; }
      if (!p.fin) continue; m.fin = 1; const t = p.ft > 5 ? p.ft : s.t, g = W.g; if (t < 20 || s.p.some(q => q.war > 0)) continue; const best = W.best || g; if (best && best.t <= t) { if (g) m.dl = t - g.t; continue; }
      const k = { v: 1, n: name(p), t: round(t * 100) / 100, l: s.laps, r: p.ride, c: p.col || '', d: p.dv || '', i: p.i, x: m.x }; W.best = k; try { shop() && shop().set(key(s), k); } catch (e) { /* the device is full: then there is just no ghost */ }
      if (g) { m.dl = t - g.t; evs.push({ k: 'say', p: p.id, txt: `Ghost beaten by ${(g.t - t).toFixed(1)} s!`, c: '#8dff9a' }); } else evs.push({ k: 'say', p: p.id, txt: 'Your ghost is saved!', c: '#cfe8ff' });
    }
  };
  // The car itself, made before the start with everything else.
  const LIKE = p => ({ ...p, id: 'ghost9', bot: 1, gho: 5, dead: 0, spin: 0, hurt: 0, safe: 0, sh: 0, on: 0, kick: 0, gun: 0, mf: 0, las: 0, air: 0, vh: 0, tr: 0, dr: 0, ice: 0, emp: 0, st: 0, yaw: 0, th: 0, hid: 0, run: 0, du: 0, war: 0, sky: 0, cut: 0, dnc: 0, vtx: 0, tw: 0, flat: 0, item: '', hp: p.mx });
  const frame = V => {
    const old = V.frame; V.frame = function (s, dt, now, evs) {
      const r = old.call(this, s, dt, now, evs), W = this.gh9; if (!W || !W.g || this.scene && !(s.wait > 0)) return r; const g = W.g; let q = W.q; if (!q) { const p = s.p.find(p => !p.bot) || s.p[0]; q = W.q = LIKE(p); q.ride = G.RIDES[g.r] && G.has(g.r) ? g.r : 'comet'; q.col = g.c; q.dv = g.d; q.i = g.i || 0; q.hp = q.mx = 100; W.car = this.car(q); }
      const o = at(g, s.wait > 0 ? 0 : s.t, W.o), c = W.car; q.s = o.s; q.d = o.d; q.h = max(0, o.h); q.v = o.v; q.yaw = q.th = o.v > 5 ? cl(Math.atan2(o.w, o.v), -.5, .5) : 0; const G0 = G.ground(s, q.s, q.d, q.h + 1); q.air = q.h > G0 + .5 ? 1 : 0;
      // Out of the way when it is right inside somebody who is watching, or too far off to matter.
      let near = 1e9, far = 1e9; for (const id of W.ids || []) { const p = s.p.find(p => p.id === id); if (!p) continue; const e = s.T.gapTo(p.s, q.s); far = min(far, abs(e)); if (abs(e) < 7 && e > -9 && abs(p.d - q.d) < 2.6) near = min(near, abs(e)); }
      const warm = s.wait > 0 && !W.seen, show = warm || !o.end && near > 6 && far < 170; if (s.wait > 0) W.warm = (W.warm || 0) + 1; if (!show) { c.g.visible = c.sh.visible = false; return r; } q.gho = 5; const sm = this.smoke, gl = this.glow; this.smoke = this.glow = NONE; try { this.drive(s, q, c, dt); } finally { this.smoke = sm; this.glow = gl; } if (dt > 0 && q.v > 12 && !(s.wait > 0)) gl.put({ x: c.c.x, y: c.c.y + .5, z: c.c.z, l: .55, s: .5, e: .12, c: [.3, .6, 1], a: .45, fade: 1 }); c.sh.visible = false; return r;
    };
  }, NONE = { put: () => ({}) };
  frame(G.View.prototype);
  const start = (H, s, ids) => { let W = H.gh9; if (!W) W = H.gh9 = { m: {}, o: {}, no: H.o.noghost || OUT.includes('|' + s.tr + '|') ? 1 : 0, g: null }; if (!W.go) { W.go = 1; if (!W.no) W.g = load(s); } if (H.V) H.V.gh9 = W; if (H.H) H.H.gh9 = W; W.ids = ids && ids.length ? ids : s.p.filter(p => !p.bot).map(p => p.id); return W; };
  const ready = S.ready9; S.ready9 = function (s, ids, ...a) { start(this, s, ids); return ready.call(this, s, ids, ...a); };
  const pic = S.frame; S.frame = function (s, evs, dt, ids) { const W = start(this, s, ids); if (!W.no) follow(W, s, W.ids, evs); return pic.call(this, s, evs, dt, ids); };
  // The number: above the health bar, green while you are ahead.
  G.OVER.push((H, c, s, v, p, cam, now, u) => {
    const W = H.gh9, g = W && W.g; if (!g || p.bot || s.wait > 0 || s.t < 2) return; const m = W.m[p.id]; if (!m || m.no) return; const e = m.fin ? m.dl : s.t - when(g, p.s, m); if (e == null || !Number.isFinite(e)) return; m.e = m.e == null ? e : m.e + (e - m.e) * .12; const { x, y, w, h } = v, M = u * 3.4, bw = min(w * .4, u * 52), k = m.fin ? e : m.e, a = abs(k), txt = (k > .05 ? '+' : k < -.05 ? '\u2212' : '') + (a < 100 ? a.toFixed(1) : round(a)) + ' s';
    H.text(c, txt, x + M + bw, y + h - M - u * 13.6, u * 4.2, k > .05 ? '#ff9a8a' : '#8dff9a', 'right', 1, .22); const W9 = c.measureText(txt).width; H.text(c, bw > u * 44 ? 'Ghost' : '', x + M + bw - W9 - u * 1.6, y + h - M - u * 13.6, u * 3.4, '#cfe8ff', 'right', 0, .22);
  });
})();
