// Toasty, the toaster on wheels: won by finishing Picnic Panic. Its move: the lever goes down, four slices of toast pop out and hop along the road, and whoever they meet gets jam on the windshield.
// The model is made by tools/fast/rides9.py. How Toasty is won is in js/games/fastmenu.js.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { hurt, say, pay, ground } = H, { clamp: cl } = G, { abs, sin, cos, min, max, sign, PI, floor } = Math, R = Math.random, RI = G.RIDES, rnd = (a, b) => a + R() * (b - a);
  RI.toasty = { n: 'Toasty', what: 'Toaster on wheels', top: 64.1, acc: 34, turn: 1.5, grip: 9.4, eat: .9, hp: 136, m: 1.6, r: 1.25, l: 2.3, stunt: 1.2, col: '#0fb3a0' }; G.PACK_OF.toasty = 'toasty';
  // jm9: seconds of jam on the windshield.
  G.EXTRA.push('jm9'); { const f = G.create; G.create = (...a) => { const s = f(...a); for (const p of s.p) p.jm9 = 0; return s; }; }
  const find = (s, id) => s.p.find(p => p.id === id), gone = q => q.dead || q.fin || G.gone(q), near = (s, p, a, b, w) => s.p.some(q => { if (q === p || gone(q)) return 0; const g = s.T.gapTo(p.s, q.s); return g > a && g < b && abs(q.d - p.d) < w + g * .1; });
  G.SPECIAL.toasty = { n: 'Hot toast', what: 'Four slices hop ahead and leave jam on windshields', cd: 13, go: (s, p) => {
    const w = s.T.width(p.s) / 2 - 1.6; for (let i = 0; i < 4; i++) s.acts.push({ id: s.id++, t: 0, k: 'toast9', o: p.id, s: s.T.mod(p.s + 1 + i * .8), d: cl(p.d + (i % 2 ? .5 : -.5), -w, w), h: p.h + 2.4, v: p.v + 17 + i * 5, vd: [-5, 5, -1.6, 1.6][i], vh: 13 + i, i, end: 5 });
    if (!p.air && !s.T.stick[s.T.ix(p.s)]) { p.vh = 11; p.h += .06; p.air = 1; p.at = .3; } p.kick = max(p.kick, 1.1); s.ev.push({ k: 'toastup', p: p.id, s: p.s, d: p.d, h: p.h });
  }, want: (s, p) => near(s, p, 6, 80, 9) };
  M.guess.toast9 = (s, a, dt) => { const T = s.T, w = T.width(a.s) / 2 - 1.2; a.s += a.v * dt; if (!T.run) a.s = T.mod(a.s); a.d += a.vd * dt; if (abs(a.d) > w) { a.d = sign(a.d) * w; a.vd *= -1; } a.vh -= 32 * dt; a.h += a.vh * dt; const g = T.gap[T.ix(a.s)] ? -30 : ground(s, a.s, a.d, a.h + 1); if (a.h < g + .7) { a.h = g + .7; a.vh = 10.5; } };
  const SAY = ['Jam!', 'Toasted!', 'Breakfast is served!', 'Crunch!'];
  M.act.toast9 = (s, a, dt) => {
    M.guess.toast9(s, a, dt); const T = s.T; if (a.t > a.end || a.h < -9 || T.run && a.s > T.len - 6) { a.x = 1; s.ev.push({ k: 'crumbs', s: a.s, d: a.d, h: max(0, a.h) }); return; }
    for (const q of s.p) if (q.id !== a.o && !gone(q) && abs(T.gapTo(a.s, q.s)) < .8 + RI[q.ride].l * .7 && abs(q.d - a.d) < .9 + RI[q.ride].r * .7 && abs(q.h - a.h) < 2.2) {
      a.x = 1; s.ev.push({ k: 'crumbs', s: a.s, d: a.d, h: max(0, a.h) }); const o = find(s, a.o); s.why = ['special']; if (hurt(s, q, 11, o, { spin: q.kid ? .2 : .4, slow: .72 }) && !q.dead) { q.jm9 = q.kid ? 1.4 : 2.6; q.wob = max(q.wob || 0, q.kid ? .4 : 1.1); say(s, q, SAY[floor(R() * 4)], '#ff8a9c'); s.ev.push({ k: 'jam9', p: q.id }); } return;
    }
  };
  M.each.push((s, dt) => { for (const p of s.p) if (p.jm9 > 0) p.jm9 = p.dead > 0 || p.fin ? 0 : max(0, p.jm9 - dt); });
  // Warm toast smells good: driving close behind somebody fills its boost a little.
  M.ride.toasty = (s, p, dt) => { if (!p.on && !p.dead && near(s, p, 2, 16, 3)) p.bo = min(1, p.bo + dt * .035); };

  // ---------- how it looks ----------
  const V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const { ON, DRAW } = G, two = (x, y, z, ...o) => [[x, y, -z, ...o], [x, y, z, ...o]];
  { const at = [.18, 1.62, .94]; G.RIG.toasty = { seat: [at[0] + .06, at[1] + .42, 0, .42], high: at[1] + 1.42, wheels: [...two(1.24, .44, .98, 'toasty_w', 1), ...two(-1.2, .44, .98, 'toasty_w')], fire: two(-2.24, .86, .56, .16), guns: two(1.95, 1.6, .66), size: [2.35, 1.2], lean: 2.8, cam: 1.16, tall: 3 }; G.MAN.toasty = { pose: 'sit', at: [at[0], at[1], 0, at[2]], hands: [.7, 2.08, .17], hold: 'wheel' }; }
  const LOAF = [[-.4, -.5], [.4, -.5], [.4, .06], [.5, .16], [.52, .3], [.44, .42], [.28, .485], [0, .5], [-.28, .485], [-.44, .42], [-.52, .3], [-.5, .16], [-.4, .06]];
  G.MINE.toast9 = q => { for (const [k, d, c] of [[1.5, .26, '#b0622a'], [1.27, .3, '#d8954a'], [.92, .33, '#f6d49a']]) q.slab(LOAF.map(([x, y]) => [x * k, y * k]), d, c, { ry: PI / 2 }); for (const e of [-1, 1]) { q.ball(.34, '#d8203e', { x: e * .16, y: -.02, z: .06, sx: .22, sy: 1.1 }, 10); q.ball(.2, '#d8203e', { x: e * .16, y: -.3, z: -.14, sx: .25, sy: 1.3 }, 8); q.ball(.11, '#ff8a9c', { x: e * .23, y: .12, z: .14, sx: .3 }, 6); } }; G.ARMPOOL.toast9 = [28];
  const O = new T.Object3D(); O.matrixAutoUpdate = false;
  DRAW.toast9 = function (s, a) { this.pose(O, a.s, a.d, a.h, 0, 0, 0); this.arm('toast9', O.matrix.multiply(M1.makeRotationZ(-a.t * 7 - a.i)), 1.15); if (R() < .3) { const q = this.spotOf(a.s, a.d, a.h); this.smoke.put({ x: q[0], y: q[1], z: q[2], vx: rnd(-1, 1), vy: rnd(1, 3), vz: rnd(-1, 1), l: .5, s: .2, e: .7, c: [1, .95, .85], a: .35 }); } }; const M1 = new T.Matrix4();
  const bits = (v, q, n, c, z) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, u = rnd(2, 9); v.smoke.put({ x: q[0], y: q[1] + .4, z: q[2], vx: cos(a) * u, vy: rnd(3, 10), vz: sin(a) * u, l: rnd(.5, 1), s: rnd(.1, .26), e: .1, c: c[i % c.length], a: .95, g: 24, ...z }); } };
  ON.crumbs = function (s, e) { bits(this, this.spotOf(e.s, e.d, e.h), 18, [[.85, .56, .28], [.96, .8, .55], [.62, .34, .14]]); }; ON.jam9 = function (s, e) { const c = this.cars[e.p]; if (c && c.c) bits(this, [c.c.x, c.c.y + .8, c.c.z], 16, [[.85, .12, .24], [1, .35, .45]], { s: .22 }); };
  ON.toastup = function (s, e) { const c = this.cars[e.p]; if (!c || !c.c) return; bits(this, [c.c.x, c.c.y + 1.6, c.c.z], 14, [[1, .9, .7], [.9, .62, .32]]); this.shake(c.c.x, c.c.y, c.c.z, .12, 40); };
  Object.assign(G.FAKEP, { jm9: 1 }); G.FAKE.push(s => { const p = s.p[0]; return [{ id: 'gt9', k: 'toast9', s: p.s + 10, d: 1, h: 1.4, v: 1, vd: 0, vh: 0, i: 0, t: .3, end: 5, o: p.id }]; });
  // Over the picture: blobs of jam that slide down. The middle of the road stays clear.
  const BLOB = [[.08, .2, 1.1], [.2, .52, .8], [.1, .74, .7], [.9, .26, 1.15], [.8, .6, .75], [.93, .78, .8], [.34, .12, .7], [.68, .1, .8]];
  G.OVER = G.OVER || []; G.OVER.unshift((HU, c, s, v, p) => { if (!(p.jm9 > 0)) return; const { x, y, w, h } = v, k = min(1, p.jm9 * 2), t = 2.6 - p.jm9, r0 = min(w, h) * .13; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = k * .92; for (let i = 0; i < 8; i++) { const [a, b, z] = BLOB[i], r = r0 * z, X = x + a * w, Y = y + b * h + t * h * .035 * (1 + i % 3); c.fillStyle = i % 2 ? '#c81a38' : '#de2f4c'; c.beginPath(); for (let j = 0; j <= 36; j++) { const q = j / 36 * PI * 2, u = r * (1 + .16 * sin(q * 3 + i * 2) + .08 * sin(q * 5 + i)); c[j ? 'lineTo' : 'moveTo'](X + cos(q) * u, Y + sin(q) * u); } c.fill(); c.beginPath(); c.ellipse(X, Y + r * .7, r * .2, r * (.5 + t * .22), 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(X - r * .35, Y - r * .4, r * .22, r * .12, -.6, 0, 6.3); c.fill(); } c.restore(); });
})();
