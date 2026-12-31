// How driving feels: the high lines (a narrow bridge over the inside of a bend, with a hole to jump), slipstream, perfect corners, set-ups, and robots that defend and make mistakes. First the rules, then how it looks.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { clamp: cl, lerp, smooth: sm } = G, { abs, sin, cos, sign, min, max, PI, floor } = Math, { say, pay } = H, ev = (s, k, o) => s.ev.push({ k, ...o });
  G.EXTRA.push('dft');
  // Where each level's high line starts (metres), how long it is and on which side. Found with tools/fast/high-room.mjs and high-pick.mjs: room above the road, a bend, nothing else in the way.
  G.HIGH = { kitchen: [[1582, 160, -1]], bath: [[1330, 220, -1]], picnic: [[2806, 220, -1]], parade: [[2454, 220, -1]], rift: [[7932, 220, 1]], getaway: [[1126, 220, 1]], ember: [[774, 105, 1]], jingle: [[718, 160, 1]], vinewild: [[1286, 220, -1]], siege: [[2842, 105, -1]], tower: [[366, 160, -1]], coral: [[2486, 105, 1]], body: [[7138, 220, 1]], blood: [[2702, 105, -1]], moon: [[386, 105, 1]], pharaoh: [[1778, 220, 1]], neon: [[282, 105, 1]], canyon: [[1674, 220, -1]], doom: [[1662, 220, -1]], zoo: [[954, 130, 1]], kaiju: [[1278, 220, 1]], lantern: [[2562, 130, -1]], aussie: [[1644, 106, -1]], erie: [[2230, 220, 1]], stlouis: [[2334, 220, -1]], iceage: [[1402, 80, -1]], casino: [[2134, 130, 1]], story: [[882, 220, 1]], sky: [[3368, 190, 1], [6044, 220, 1]], plush: [[1858, 220, -1]], tidal: [[1238, 220, -1], [7206, 220, -1]], hole: [[2130, 190, -1]] };
  const UP = 32, TALL = 2.7;
  G.highs = T => ((G.HIGH || {})[T.def.id] || []).filter(([s, len]) => s + len < T.len + (T.run ? 0 : T.len)).map(([s, len, sd], id) => ({ id, s, len, sd, w: 5.6, h: 5.8, gap: len >= 130 ? [len * .62, len * .62 + 13] : 0 }));
  // Its height q metres from its foot (-1: nothing there), and how far from the middle of the road it runs.
  const tall = G.highH = (l, q) => q < 0 || q > l.len || l.gap && q > l.gap[0] && q < l.gap[1] ? -1 : q < UP ? l.h * sm(q / UP) : l.h + (q > l.len - 9 ? .9 * ((q - l.len + 9) / 9) ** 2 : 0), mid = G.highD = (T, l, q) => l.sd * (T.width(l.s + q) / 2 - l.w / 2 - 1);
  // The deck under somebody at height h, or 0. Whoever is well below it drives on underneath.
  G.deck = (T, x, d, h) => { for (const l of T.highs) { const q = T.gapTo(l.s, x); if (q < 0 || q > l.len || abs(d - mid(T, l, q)) > l.w / 2 + .5) continue; const y = tall(l, q); if (y > 0 && h > y - 1.1) return y; } return 0; };
  // Under the bridge and beside its ramp: nobody goes through either.
  G.under = (s, p, r, dt) => { const T = s.T; p.hl = 0; for (const l of T.highs) { const q = T.gapTo(l.s, p.s); if (q < -2 || q > l.len + 2) continue; const y = tall(l, cl(q, 0, l.len)), e = p.d - mid(T, l, q), w = l.w / 2 + .5; if (y < 0) continue; if (abs(e) <= w && p.h > y - 1.1) { p.hl = q > UP * .7 && p.h < y + 1.2 ? 1 : 0; p.d -= e * min(1, dt * .8); if (q > UP * .5) p.hq = l.id + 1; continue; } const W = l.w / 2 + r.r * .8; if (abs(e) > W || p.h > y) continue; if (y < TALL + .5) { if (y > 1.1) p.d += (sign(e) || -l.sd) * min(W - abs(e), 1); } else if (p.h > y - .45 - TALL) { p.h = max(0, y - .45 - TALL); p.vh = min(p.vh, 0); if (p.fh > p.h) p.fh = p.h; } } };

  // Set-ups: 0 balanced, 1 for speed (long straights), 2 for grip (many bends). [top speed, steering, grip]
  G.TUNE = [[1, 1, 1], [1.022, .93, .86], [.978, 1.09, 1.2]];
  // Which one suits a level: how much of it is bends.
  G.bendy = T => T.bendy9 != null ? T.bendy9 : (T.bendy9 = T.kr.reduce((a, k) => a + (abs(k) > .0055 ? 1 : 0), 0) / T.n);

  // Slipstream: close behind somebody the air pulls you along, more and more. Full, and then you pull out: a slingshot.
  G.tow = (s, p, dt) => {
    const T = s.T; let on = 0; for (const q of s.p) if (q !== p && !q.dead && abs(q.d - p.d) < 2.7 && abs(q.h - p.h) < 3) { const g = T.gapTo(p.s, q.s); if (g > 3.5 && g < 32) { on = 1; break; } }
    const f = p.dft || 0; if (on && p.v > 30 && !p.air && !(p.spin > 0)) { p.dft = min(1, f + dt / (p.bot ? 3.2 : 1.7)); return 1.03 + .04 * p.dft; }
    if (f >= .7 && !p.air && !(p.spin > 0)) { p.dft = 0; if (!p.bot || p.sk > .97) { p.kick = max(p.kick, p.bot ? .35 : .5 + .5 * f); ev(s, 'sling', { p: p.id }); if (!p.bot) say(s, p, 'Slingshot!', '#7fe6ff'); } } else p.dft = f > .01 ? max(0, f - dt * 1.6) : 0; return 1;
  };

  // Bends worth driving well: where each starts and ends, which way it goes, and its inside point.
  G.bends = T => T.bends9 = T.bends9 || (() => { const n = T.n, L = [], ok = i => abs(T.kr[i]) > .003 && !T.stick[i] && !T.hold[i] && !T.gap[i]; let o = 0; if (!T.run) while (o < n && ok(o)) o++; for (let j = 0; j < n; j++) { const a = (o + j) % n; if (!ok(a)) continue; let ang = 0, m = 0, e = 0; const sd = sign(T.kr[a]); for (; j + e < n && ok((a + e) % n) && sign(T.kr[(a + e) % n]) === sd; e++) { const k = abs(T.kr[(a + e) % n]); ang += k * 2; m += k * 2 * e; } if (ang > .42 && e > 14 && e < 220) { const s = T.mod(a * 2), x = T.mod((a + m / ang) * 2), half = T.width(x) / 2, lim = min(half, (sd > 0 ? T.hi[T.ix(x)] : -T.lo[T.ix(x)])); L.push({ s, len: e * 2, x: T.gapTo(s, x), at: x, sd, d: sd * (lim - 2.6), near: lim * .4, deck: T.highs.some(l => { const g = T.gapTo(l.s, x); return g > -20 && g < l.len + 20; }) }); } j += e; } return L; })();
  M.each.push((s, dt) => {
    const T = s.T, B = G.bends(T); for (const p of s.p) {
      if (p.dead) { p.cn9 = p.hq = p.hl = 0; continue; } if (p.hl && !G.deck(T, p.s, p.d, p.h)) p.hl = 0;
      // over the end of a high line without falling off
      if (p.hq) { const l = T.highs[p.hq - 1], q = T.gapTo(l.s, p.s); if (q > l.len) { p.hq = 0; if (p.h > l.h - 3) { p.kick = max(p.kick, .9); if (!p.bot) { say(s, p, 'Shortcut!', '#ffd34d'); pay(s, p, 25); } ev(s, 'shortcut', { p: p.id }); } } else if (q < 0 || q > UP && p.h < l.h - 3.2) p.hq = 0; }
      if (p.bot || p.auto || p.fin) continue; const c = p.cn9;
      if (!c) { for (const [k, b] of B.entries()) { const g = T.gapTo(b.s, p.s); if (g >= 0 && g < min(20, b.len * .3) && p.cnl !== k) { p.cn9 = { k, t: s.t, hp: p.hp, ok: p.v > G.RIDES[p.ride].top * .55 }; p.cnl = k; break; } } continue; }
      const b = B[c.k], g = T.gapTo(b.s, p.s), half = T.width(p.s) / 2; if (abs(p.d) > half + .4 || p.scr > c.t || p.spin > 0 || p.ice > 0 || p.hp < c.hp - 3 || p.v < G.RIDES[p.ride].top * .5) c.ok = 0; if (abs(g - b.x) < 13 && p.d * b.sd > b.near) c.hit = 1;
      if (g > b.len || g < -5) { p.cn9 = 0; if (c.ok && c.hit && g > 0) { p.kick = max(p.kick, .75); p.bo = min(1, p.bo + .08); say(s, p, 'Perfect corner!', '#7dffb0'); pay(s, p, 10); ev(s, 'corner', { p: p.id }); } }
    }
  });

  // Robots: some of them close the door once when somebody comes up behind, and every now and then each of them gets one wrong.
  M.think.push((s, p, o) => {
    if (!p.bot || p.air || s.t < 6) return; const T = s.T;
    if (!(p.er9 > 0)) p.er9 = s.t + 9 + (p.q * 7.3) % 14; if (s.t > p.er9) { if (s.t > p.er9 + .9) p.er9 = s.t + 13 + H.rnd(0, 16) + (p.sk - .95) * 120; else if (!(p.hl || p.hq)) { o.x = cl(o.x * .25 + sin(p.er9 * 9) * .5, -1, 1); o.b = 0; o.d = 0; o.y = p.q % 3 ? 0 : 1; return; } }
    if (p.q % 3 || p.hl) return; if (!(s.t < p.df9)) { p.dfd = null; if (!(s.t < p.dn9)) for (const q of s.p) if (!q.bot && !q.dead && q.v > p.v - 2) { const g = T.gapTo(q.s, p.s); if (g > 5 && g < 24 && abs(q.d - p.d) < 7) { p.dfd = q.d; p.df9 = s.t + 1.1; p.dn9 = s.t + 7; break; } } }
    if (p.dfd != null) { const half = T.width(p.s) / 2 - 3; o.x = cl(o.x * .5 + cl((cl(p.dfd, -half, half) - p.d) * .1 - p.yaw * 2, -.6, .6), -1, 1); }
  });
})();
// ---------- how it looks ----------
(() => {
  const T = window.THREE, G = window.GGF; if (!T || !G.View) return; const V = G.View.prototype, ON = G.ON, { clamp: cl } = G, { sin, cos, PI, min, max, floor, abs } = Math, H = G.highH, D = G.highD;
  const pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const word = (w, h, t, px) => pic(w, h, g => { g.fillStyle = '#ffb81e'; g.font = `italic 900 ${px}px "Unbounded", "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + px * .04, w * .94); });
  // Everything of one kind goes into one mesh.
  const bag = () => { const P = [], U = [], I = []; return { quad(a, b, c, d, u = [0, 0, 1, 0, 0, 1, 1, 1]) { const v = P.length / 3; P.push(...a, ...b, ...c, ...d); U.push(...u); I.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); }, mesh(m) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return new T.Mesh(g, m); } }; };
  V.feel = function () {
    const { tr, sc } = this, sp = G.spot(), at = (s, d, h) => [...tr.put(s, d, h, sp).p], rail = new T.MeshBasicMaterial({ color: new T.Color(.25, 1.5, 2.3), toneMapped: false, side: T.DoubleSide }), lip = new T.MeshBasicMaterial({ color: new T.Color(2.4, .55, .08), toneMapped: false, side: T.DoubleSide }), iron = new T.MeshStandardMaterial({ color: '#3a3f47', roughness: .5, metalness: .75, side: T.DoubleSide });
    const text = new T.MeshBasicMaterial({ map: word(1024, 192, 'SHORTCUT', 150), transparent: true, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), board = new T.MeshBasicMaterial({ map: pic(1024, 256, (g, w, h) => { g.fillStyle = '#14161b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffb81e'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#ffb81e'; g.font = 'italic 900 128px "Unbounded", "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SHORTCUT', w / 2, h / 2 + 8, w * .86); }), side: T.DoubleSide });
    const put = (m, s, sh) => { if (sh) m.castShadow = m.receiveShadow = true; m.userData.high = 1; sc.add(m); if (tr.run) this.along.push([m, s]); return m; };
    for (const l of tr.highs) {
      const deck = bag(), glow = bag(), ends = bag(), steel = bag(), arrows = bag(), sign = bag(), letters = bag(), w = l.w / 2, X = q => l.s + q, runs = l.gap ? [[0, l.gap[0]], [l.gap[1], l.len]] : [[0, l.len]], d = q => D(tr, l, q), y = q => H(l, q), low = q => max(-.05, y(q) - .45);
      for (const [a, b] of runs) { const n = Math.ceil((b - a) / 1.5), Q = i => min(b - .001, max(a + .001, a + (b - a) * i / n)); for (let i = 0; i < n; i++) { const p = Q(i), q = Q(i + 1), v0 = p, v1 = q; deck.quad(at(X(p), d(p) + w, y(p)), at(X(p), d(p) - w, y(p)), at(X(q), d(q) + w, y(q)), at(X(q), d(q) - w, y(q)), [1, v0, 0, v0, 1, v1, 0, v1]);
          for (const e of [1, -1]) { steel.quad(at(X(p), d(p) + e * w, low(p)), at(X(p), d(p) + e * w, y(p)), at(X(q), d(q) + e * w, low(q)), at(X(q), d(q) + e * w, y(q))); for (const [o, h0, h1] of [[0, 0, .2], [.18, 0, .2]]) glow.quad(at(X(p), d(p) + e * (w - o), y(p) + h0), at(X(p), d(p) + e * (w - o), y(p) + h1), at(X(q), d(q) + e * (w - o), y(q) + h0), at(X(q), d(q) + e * (w - o), y(q) + h1)); glow.quad(at(X(p), d(p) + e * w, y(p) + .2), at(X(p), d(p) + e * (w - .18), y(p) + .2), at(X(q), d(q) + e * w, y(q) + .2), at(X(q), d(q) + e * (w - .18), y(q) + .2)); }
          if (y(p) > .5) steel.quad(at(X(p), d(p) - w, low(p)), at(X(p), d(p) + w, low(p)), at(X(q), d(q) - w, low(q)), at(X(q), d(q) + w, low(q))); }
        for (const q of [a, b]) if (q > 0) { const z = q === a ? q + .001 : q - .001; ends.quad(at(X(z), d(z) - w, low(z)), at(X(z), d(z) + w, low(z)), at(X(z), d(z) - w, y(z)), at(X(z), d(z) + w, y(z))); const s = q === a ? .5 : -.5; ends.quad(at(X(z), d(z) - w, y(z) + .03), at(X(z), d(z) + w, y(z) + .03), at(X(z + s), d(z) - w, y(z) + .03), at(X(z + s), d(z) + w, y(z) + .03)); } }
      for (let i = 0; i < 18; i++) { const p = 1.5 + i * 1.6, q = p + 1.6; arrows.quad(at(X(p), d(p) - 1.7, y(p) + .06), at(X(p), d(p) + 1.7, y(p) + .06), at(X(q), d(q) - 1.7, y(q) + .06), at(X(q), d(q) + 1.7, y(q) + .06), [0, p, 1, p, 0, q, 1, q]); }
      // the word on the road, in pieces, so that it lies flat on every road
      for (let i = 0; i < 8; i++) { const p = -17 + i * 1.5, q = p + 1.5, c = d(0); for (let j = 0; j < 4; j++) { const e = -3.6 + j * 1.8, f = e + 1.8; letters.quad(at(X(p), c + e, .04), at(X(p), c + f, .04), at(X(q), c + e, .04), at(X(q), c + f, .04), [j / 4, i / 8, (j + 1) / 4, i / 8, j / 4, (i + 1) / 8, (j + 1) / 4, (i + 1) / 8]); } }
      // it hangs on arms from outside the road
      const box = (s, a, b, t) => { const [d0, h0] = a, [d1, h1] = b, L = Math.hypot(d1 - d0, h1 - h0) || 1, nx = -(h1 - h0) / L * t, ny = (d1 - d0) / L * t, C = [[d0 + nx, h0 + ny], [d1 + nx, h1 + ny], [d0 - nx, h0 - ny], [d1 - nx, h1 - ny]], F = e => C.map(([u, v]) => at(s + e * t, u, v)), A = F(-1), B = F(1); steel.quad(A[0], A[1], A[2], A[3]); steel.quad(B[0], B[1], B[2], B[3]); steel.quad(A[0], A[1], B[0], B[1]); steel.quad(A[2], A[3], B[2], B[3]); };
      let first = 1; for (let q = 34; q < l.len - 2; q += 19) { if (y(q) < 0 || l.gap && abs(q - (l.gap[0] + l.gap[1]) / 2) < 9) continue; const i = tr.ix(X(q)), half = tr.W[i] / 2, wall = l.sd > 0 ? tr.hi[i] : -tr.lo[i], out = l.sd * (tr.kind[i] === 'bridge' ? half + .5 : min(half + 6.4, max(half + .6, wall + .4))), e = d(q) + l.sd * w, h = y(q) - .3; box(X(q), [out, -2], [out, h - 1.4], .26); box(X(q), [out, h - 1.5], [e - l.sd * 1.4, h], .2); box(X(q), [out, h - 1.5], [out, h - .1], .2); box(X(q), [out, h], [e, h], .14);
        if (first) { first = 0; const c = e + l.sd * 3.4; box(X(q), [e + l.sd * 1, h], [e + l.sd * 1, h + 3.4], .12); box(X(q), [e + l.sd * 5.8, h], [e + l.sd * 5.8, h + 3.4], .12); box(X(q), [e, h], [e + l.sd * 6, h], .14); sign.quad(at(X(q) - .3, c - 3.4, h + 1.7), at(X(q) - .3, c + 3.4, h + 1.7), at(X(q) - .3, c - 3.4, h + 3.4), at(X(q) - .3, c + 3.4, h + 3.4)); } }
      const mid = X(l.len / 2); put(deck.mesh(this.plate), mid, 1); put(steel.mesh(iron), mid, 1); put(glow.mesh(rail), mid); put(ends.mesh(lip), mid); put(sign.mesh(board), mid); { const m = put(arrows.mesh(this.padM), mid); m.renderOrder = 1; const n = put(letters.mesh(text), mid); n.renderOrder = 1; }
    }
    // the inside of a bend worth driving well: a painted kerb
    const B = G.bends(tr).filter(b => !b.deck); if (B.length) { const kerb = new T.MeshStandardMaterial({ map: pic(64, 64, g => { g.fillStyle = '#d8261c'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 64, 32); }), roughness: .7, polygonOffset: true, polygonOffsetFactor: -3, side: T.DoubleSide }); kerb.map.wrapT = T.RepeatWrapping; const one = tr.run ? null : bag(); for (const b of B) { const g = one || bag(), n = 13; for (let i = 0; i < n; i++) { const p = b.at - 13 + i * 2, q = p + 2, z = .5 + 1 * (1 - abs((i + .5) / n * 2 - 1)); g.quad(at(p, b.d - z, .035), at(p, b.d + z, .035), at(q, b.d - z, .035), at(q, b.d + z, .035), [0, p / 3, 1, p / 3, 0, q / 3, 1, q / 3]); } if (!one) { const m = put(g.mesh(kerb), b.at); m.receiveShadow = true; } } if (one) put(one.mesh(kerb), 0).receiveShadow = true; }
  };
  const kit0 = V.armKit; V.armKit = function () { kit0.call(this); this.feel(); };
  const burst = (n, col, k) => function (s, e) { const c = this.cars[e.p]; if (c && c.f) this.poof(c, n, col, k); };
  ON.sling = burst(26, [.4, 1.6, 2.4], 1.6); ON.corner = burst(18, [.4, 2.2, 1], 1.3); ON.shortcut = burst(34, [2.6, 1.7, .3], 1.8);
  // The camera stays under the bridge with whoever drives below it.
  const keep0 = V.keep; V.keep = function (pos, s) { keep0.call(this, pos, s); const tr = this.tr; for (const l of tr.highs) { const q = tr.gapTo(l.s, s); if (q < 0 || q > l.len) continue; const y = H(l, q); if (y < 3) continue; const o = tr.put(s, 0, 0, this.sq), x = pos.x - o.p[0], v = pos.y - o.p[1], z = pos.z - o.p[2], d = x * o.r[0] + v * o.r[1] + z * o.r[2], h = x * o.u[0] + v * o.u[1] + z * o.u[2], e = abs(d - D(tr, l, q)) - l.w / 2; if (e > 1.2 || h > y + 1 || h < y - 1.3) continue; const m = (y - 1.3 - h) * (1 - max(0, e) / 1.2); pos.x += o.u[0] * m; pos.y += o.u[1] * m; pos.z += o.u[2] * m; } };
  // Lines of rushing air at the edges, and how full the slipstream is.
  G.OVER = G.OVER || []; G.OVER.push((HU, c, s, v, p, cam, now, u, n) => {
    const { x, y, w, h } = v, top = G.RIDES[p.ride].top, fast = p.dead || p.fin ? 0 : cl((p.v / top - .92) * 2.2, 0, .55) + (p.on || p.kick > 0 ? .4 : 0) + (p.dft || 0) * .25;
    if (fast > .05 && !HU.o.calm && n < 5) { const N = n > 2 ? 9 : 16, X = x + w / 2, Y = y + h * .45, R = Math.hypot(w, h) * .5, f = floor(now * 22); c.save(); c.fillStyle = `rgba(235,246,255,${.3 * fast})`; c.beginPath(); for (let i = 0; i < N; i++) { const r1 = sin(i * 91.7 + f * 12.9898) * 43758.5453, r = r1 - floor(r1), a = (i + r) / N * PI * 2, k = .72 + .2 * ((r * 7) % 1), b = .0035 + .004 * ((r * 13) % 1); c.moveTo(X + cos(a) * R * k, Y + sin(a) * R * k); c.lineTo(X + cos(a - b) * R * 1.1, Y + sin(a - b) * R * 1.1); c.lineTo(X + cos(a + b) * R * 1.1, Y + sin(a + b) * R * 1.1); } c.fill(); c.restore(); }
    const f = p.dft || 0; if (f > .08 && !p.bot && !(p.inc > 0) && !p.fin) { const full = f >= .7, W = u * 26, X = x + w * (HU.o.thumbs && w < h ? .38 : .5), Y = y + h - u * (HU.o.thumbs && w < u * 214 ? 21 : 7); /* on a narrow phone it stands above the speed */ c.globalAlpha = min(1, f * 4); c.fillStyle = 'rgba(8,9,12,.55)'; c.beginPath(); c.roundRect(X - W / 2, Y, W, u * 2.4, u * 1.2); c.fill(); c.fillStyle = full ? '#7dffb0' : '#7fe6ff'; c.beginPath(); c.roundRect(X - W / 2, Y, max(u * 2.4, W * min(1, f)), u * 2.4, u * 1.2); c.fill(); HU.text(c, full ? 'Pull out!' : 'Slipstream', X, Y - u * 1.6, u * 4, full ? '#7dffb0' : '#fff', 'center', full ? 1 : 0, .22); c.globalAlpha = 1; }
  });
})();
