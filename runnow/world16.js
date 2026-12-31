// Mile 307 in 3D: they don't stand still any more. In the jail and at dinner they walk round you, stop all at once, and look.
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.paint) return; const pr = R.World.prototype, C = R.C, [HX, HZ] = R.HALL, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); };
  // hands behind the back, like somebody with a lot of time
  const F = R.folk, V3 = (x, y, z) => new T.Vector3(x, y, z); R.HAND.back = (p, S) => { const k = S === 'L' ? 1 : -1, y = p.J[F.ix.hips].y; p.handTo(S, V3(k * .035, y + .06, -.17), V3(k * 1, .1, -.7)); p.palm(S, V3(-k * .7, -.6, 0), V3(0, 0, 1)); p.curl(S, .9, .5); };
  // out of every nine seconds they walk for six and stare for three: the same beat the secret jobs at the table wait for
  const walked = t => Math.floor(t / 9) * 6 + C(t % 9, 0, 6), stare = t => R.stare(t);
  const line = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { len: L[L.length - 1], at(s) { let i = 1; while (i < L.length - 1 && s > L[i]) i++; const k = C((s - L[i - 1]) / (L[i] - L[i - 1]), 0, 1), a = pts[i - 1], b = pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], b[1] - a[1])]; } }; };
  const X = 3.75, ring = line([[HX, HZ - 3.9], [HX + X - .8, HZ - 3.9], [HX + X, HZ - 3.1], [HX + X, HZ + 3.0], [HX + X - .8, HZ + 3.9], [HX - X + .8, HZ + 3.9], [HX - X, HZ + 3.0], [HX - X, HZ - 3.1], [HX - X + .8, HZ - 3.9], [HX, HZ - 3.9]]);
  // one person along a line: where they should be, how fast they may go, where they look when they stop
  const move = (p, path, to, dt, max, idle, loop) => {
    const m = p.m16 = p.m16 && p.m16.path === path ? p.m16 : { path, s: to, sp: 0, a: idle }; if (Math.abs(to - m.s) > 7) m.s = to; const d = C(to - m.s, -max * dt, max * dt); m.s += d; const v = dt > 0 ? Math.abs(d) / dt : 0; m.sp += (v - m.sp) * Math.min(1, dt * 7);
    const [x, z, a] = path.at(loop ? (m.s % path.len + path.len) % path.len : C(m.s, 0, path.len)), on = m.sp > .12, f = on ? d < 0 ? a + Math.PI : a : idle; m.a += wrap(f - m.a) * Math.min(1, dt * (on ? 6 : 3.4)); p.g.position.set(x, 0, z); p.g.rotation.set(0, m.a, 0); p.walk += Math.abs(d); p.st9 = (p.st9 || 0) + Math.abs(d); p.lx = x; p.lz = z; p.sp = m.sp; p.pose = on ? 'walk' : 'stand'; return m;
  };
  const film = v => v.cn && v.cn[0] !== 'me';

  // ---------- the dinner ----------
  const L4 = [[1.55, 1.55, 0, 1.55], [0, -1.55, -1.55, 0], [-1.55, 0, -1.55, -1.55], [1.9, 1.55, 0, 1.55]];
  const table0 = pr.table3; pr.table3 = function (v, s, dt, me) {
    table0.call(this, v, s, dt, me); if (s.ph !== 'pie') { this.sv16 = null; return; } if (film(v)) return; const D = s.done, t = v.T, e = this.eyeAt || this.cam.position, c = this.cop, c2 = this.cop2, T0 = 11, q = stare(t) ? 1 : 0, A = R.pl5.at;
    const to9 = p => Math.atan2(e.x - p.g.position.x, e.z - p.g.position.z); if (!this.sv16) { this.sv16 = { k: 0, z: [] }; c.m16 = c2.m16 = null; }
    // the officer goes round and round behind everybody. When the first pie is cut he walks back to his place
    let s9 = Math.max(0, walked(t) - walked(T0)) * .74; if (D.cut || t > 74) { const h = c.m16 ? c.m16.s : 0; s9 = this.sv16.home = this.sv16.home ?? Math.round(h / ring.len) * ring.len; } const m = move(c, ring, s9, dt, D.cut ? 1.75 : 1.5, to9(c), 1); if (m.sp > .12) c.busy = c.arms = ['back', 'back']; if (q || m.sp < .12) c.look = e.clone();
    this.two16 = this.two16 || line([[A.two[0], A.two[1]], [HX + 3.4, HZ - 5.0]]); const back = Math.max(0, walked(t) - walked(24)) * .5 % (this.two16.len * 2), m2 = move(c2, this.two16, D.cut ? 0 : back > this.two16.len ? this.two16.len * 2 - back : back, dt, 1.4, to9(c2)); if (m2.sp > .12) c2.arms = ['hang', 'hang'];
    // the women change places behind the chairs, then bend down to somebody's ear
    if (D.plates && this.pt9 > 3.6) { const n = Math.floor(t / 9) % 4, S = this.sv16; S.k += ((D.teeth ? .85 : q) - S.k) * Math.min(1, dt * (D.teeth ? 1.4 : 2.2)); this.lady.forEach((p, i) => { const g = p.g, side = i % 2 ? 1 : -1, z1 = D.teeth ? S.z[i] ?? L4[i][0] : L4[i][n], z = S.z[i] = (S.z[i] ?? L4[i][0]) + C(z1 - (S.z[i] ?? L4[i][0]), -dt * .62, dt * .62), u = sm(S.k), lone = !D.teeth && (n + i) % 2 ? .25 : 1; g.position.x = HX + side * (2.6 - .72 * u * lone); g.position.z = HZ + z; g.rotation.set(.20 * u * lone, -side * 1.5708, 0, 'YXZ'); p.near16 = u * lone; if (u * lone > .5 && !D.teeth) p.want9 = ''; }); } else for (const p of this.lady || []) p.near16 = 0;
  };

  // ---------- the questions ----------
  const off0 = pr.officer2; pr.officer2 = function (v, s, dt) {
    off0.call(this, v, s, dt); if (s.ph !== 'ask') { this.sv17 = null; return; } if (film(v)) return; const A = R.pl2.at, [ax, az] = A.ask, t = v.T, c = this.cop, c2 = this.cop2, e = this.eyeAt || this.cam.position, to9 = p => Math.atan2(e.x - p.g.position.x, e.z - p.g.position.z); if (!this.sv17) { this.sv17 = 1; c.m16 = null; if (c2) c2.m16 = null; }
    this.ask16 = this.ask16 || [line([[ax - 1.75, az - .22], [ax + 1.75, az - .22]]), line([[A.two[0], A.two[1]], [ax - 3.05, az + 2.7], [ax - 2.5, az + 3.1], [ax + 2.6, az + 3.1]])]; const [P1, P2] = this.ask16, saw = (u, l) => { u = u % (2 * l); return u > l ? 2 * l - u : u; };
    const m = move(c, P1, s.dz ? P1.len / 2 : saw(P1.len / 2 + walked(t) * .42, P1.len), dt, 1.3, to9(c) * .6); if (m.sp > .12) c.busy = c.arms = ['back', 'back']; if (!c2) return; const near = 4.6, w = Math.max(0, walked(t) - walked(9)) * .62, far = P2.len - near; const m2 = move(c2, P2, w < near ? w : near + saw(w - near, far), dt, 1.4, to9(c2)); if (m2.sp > .12) c2.busy = c2.arms = ['back', 'back']; else c2.busy = null;
  };
  // what you see: the same rule for everybody on the screen, so a slow line never shows two people in one spot
  const set16 = pr.set; pr.set = function (v, s, dt, me) {
    if (!v || !v.ps || v.cn || !R.elbow || !{ walk: 1, gas: 1, maze: 1, manor: 1, bank: 1, dorm: 1, mess: 1, lot: 1 }[s.ph]) return set16.call(this, v, s, dt, me); const L = this.el16 = this.el16 || []; L.length = v.ps.length; /* whoever is doing something stands where that is done, and everybody else makes room there */ const doing = i => { const a = this.P[i] && this.P[i].act21; return a && a.x !== undefined && !a.off ? a : null; }; v.ps.forEach((q, i) => { const o = L[i] = L[i] || {}, a = doing(i); if (a) { o.x = a.x; o.z = a.z; } else if (i === me && this.mine) { o.x = this.mine.x; o.z = this.mine.z; } else { o.x = q[0]; o.z = q[1]; } }); R.elbow(L, s.ph, i => i === me || doing(i)); const ps = v.ps; v.ps = ps.map((q, i) => { if (i === me || doing(i)) return q; const c = q.slice(); c[0] = L[i].x; c[1] = L[i].z; return c; }); try { return set16.call(this, v, s, dt, me); } finally { v.ps = ps; }
  };
})();
