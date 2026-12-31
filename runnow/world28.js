// Mile 307 in 3D: the suitcases. The hand has the handle, so the suitcase goes where the hand goes: behind you on its wheels, at your side on the stairs, and up into the trunk
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.paint) return; const F = R.folk, C = R.C, V3 = (x, y, z) => new T.Vector3(x, y, z), J = (p, n) => p.J[F.ix[n]], sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), PI = Math.PI, pr = R.World.prototype, Q = R.BAG28, AX = Q.ax, AZ = Q.az;
  const CO = ['#3a7a9a', '#d8703a', '#c04a5a', '#5a9a6a', '#7a62a8', '#e0b040'], INCAR = { open: 1, car: 1, cop: 1, pop: 1, crash: 1, walk: 1 };
  pr.make28 = function () {
    const st = this.st; this.bag18 = CO.map((c, i) => {
      const g = st.piece([{ k: 'soft', x: 0, y: .05, z: 0, w: .40, h: .58, d: .24, rr: .05, c, shine: .5 }, { k: 'soft', x: 0, y: .12, z: .125, w: .30, h: .34, d: .03, rr: .012, n: 3, c: '#2a2c32' }, ...[-1, 1].flatMap(q => [{ k: 'cyl', x: q * .15 - .02, y: .035, z: -.08, r0: .035, h: .03, lean: -1.5708, c: '#1a1a1e', n: 12 }, { k: 'box', x: q * .085, y: .625, z: 0, w: .022, h: .035, d: .022, c: '#1a1a1e' }]), { k: 'soft', x: 0, y: .650, z: 0, w: .19, h: .022, d: .030, rr: .010, n: 3, c: '#1a1a1e' }, { k: 'box', x: .10, y: .40, z: .145, w: .07, h: .10, d: .004, c: ['#f8e070', '#fff', '#98dca8'][i % 3] }]);
      const bar = g.bar28 = st.piece([...[-1, 1].map(q => ({ k: 'box', x: q * .10, y: .60, z: -.08, w: .014, h: .40, d: .014, c: '#a8acb2', shine: 1.4 })), { k: 'soft', x: 0, y: .99, z: -.08, w: .23, h: .03, d: .035, rr: .012, n: 3, c: '#1a1a1e' }], { in: g }); g.bar28 = bar; g.rotation.order = 'YXZ'; g.visible = false; return g;
    });
  };
  // the hand is on the handle, wherever that is right now
  R.HAND.roll28 = (p, s) => { const h = p.hd28, grab = R.grab27; if (!h) return R.HAND.hang(p, s, p.t); grab(p, s, h.e, h.p, h.f, h.n, 0, 1.35, .015); };
  const dorm0 = pr.Pdorm; pr.Pdorm = function (p, q, i, me, dt) { const b = this.bag18; this.bag18 = null; dorm0.call(this, p, q, i, me, dt); this.bag18 = b; const on = p.hd28 && !p.act21; p.arms = on ? ['hang', 'roll28'] : ['hang', 'hang']; p.busy = on ? [null, 'roll28'] : null; };
  const M = new T.Matrix4(), M2 = new T.Matrix4(), qa = new T.Quaternion(), e1 = new T.Euler(), one = V3(1, 1, 1), H = V3(), W = V3();
  const phase0 = pr.phase2; pr.phase2 = function (ph) { phase0.call(this, ph); this.shk28 = undefined; if (this.bag18) this.bag18.forEach(g => { g.h28 = undefined; g.fz28 = null; g.hv28 = 0; }); this.P.forEach(p => { p.hd28 = null; }); };
  const set0 = pr.set; pr.set = function (v, s, dt, me) { // after everybody stands where they stand
    set0.call(this, v, s, dt, me); const ph = s.ph, day = ph === 'dorm' || ph === 'mess' || ph === 'lot'; if (day && !this.bag18) this.make28(); if (!this.bag18) return; const bg = v.bg || [];
    this.bag18.forEach((g, i) => {
      const p = this.P[i], c9 = s.cast[i], a = p && p.act21, k = bg.indexOf(i); g.visible = !!c9 && (day || INCAR[ph] && k >= 0 && this.car.g.visible); if (!g.visible || !p) { if (p) p.hd28 = null; return; }
      const free = () => { p.hd28 = null; };
      // up and in, by its own two hands
      if (ph === 'lot' && a && a.id === 'l_bag' && a.e > .02 && !a.off) { const o = a.o; if (g.parent !== this.S) this.S.add(g); if (o && o.Mb) { p.g.updateMatrixWorld(); M.copy(o.Mb).premultiply(p.g.matrixWorld); if (!g.from28) { g.updateMatrixWorld(); g.from28 = g.matrixWorld.clone(); } const e = sm(a.e); this.pose28(g, g.from28, M, e); g.bar28.position.y = -.39 * Math.max(e, g.c28 || 0); g.hv28 = 1; } return free(); }
      g.from28 = null;
      // it is in the car, and stays there
      if (k >= 0 && (ph !== 'lot' || g.hv28 || !(a && a.id === 'l_bag'))) { const [x, y, z] = Q.slot(k); if (g.parent !== this.car.g) this.car.g.add(g); g.position.set(x, y, z); g.rotation.set(0, 0, 0); g.scale.setScalar(Q.small); g.bar28.position.y = -.39; return free(); }
      if (g.parent !== this.S) this.S.add(g); g.scale.setScalar(1); const own = ph !== 'dorm' || (v.bh || []).includes(i);
      if (!own) { const [x, z] = Q.row(i); g.position.set(x, 0, z); g.rotation.set(0, 0, 0); g.bar28.position.y = 0; g.h28 = undefined; return free(); }
      if (ph === 'dorm' && a && a.id === 'd_bag' && a.u < .55) return free(); if (g.h28 === undefined) g.h28 = ph === 'dorm' ? 0 : 1;
      const busy = a && a.id !== 'd_bag', P = p.g.position, ya = p.g.rotation.y, stairs = ph === 'mess' ? sm((P.x - R.MESS[0] + 16.7) / .5) * (1 - sm((P.x - R.MESS[0] + 10.0) / .5)) : 0;
      // the hands are needed for something else: it stands and waits
      if (busy) { if (!g.fz28) g.fz28 = 1; g.rotation.x += (0 - g.rotation.x) * Math.min(1, dt * 7); g.position.y += (R.floor28(ph, g.position) - g.position.y) * Math.min(1, dt * 7); g.b28 = 0; return free(); }
      if (g.fz28) { g.fz28 = null; g.b28 = 0; } g.b28 = Math.min(1, (g.b28 ?? 1) + dt / .45); g.h28 = Math.min(1, g.h28 + dt / .7);
      const h = sm(g.h28), sp = p.sp || 0; g.k28 = (g.k28 || 0) + (C(sp * .9 - .1, 0, 1) - (g.k28 || 0)) * Math.min(1, dt * 6); g.c28 = (g.c28 || 0) + (stairs - (g.c28 || 0)) * Math.min(1, dt * 8); const c = sm(g.c28), roll = sm(g.k28) * (1 - c) * h, hip = J(p, 'hips').y;
      // where the handle is, in the person's own space: taken in front, then round their right side and behind
      const u = 1 - h, hy = mix(1.0, Math.min(.86, hip - .07), roll), th = Math.acos(C((hy - .035) / .97, -1, 1)); H.set(u * u * -.10 + 2 * u * h * -.72 + h * h * -.27, hy, u * u * .40 + 2 * u * h * .24 + h * h * mix(-.17, -.19, roll)); const rel = mix(-PI * h, -PI / 2, c), yw = ya + rel; g.y28 = g.y28 === undefined || g.b28 < .1 ? yw : g.y28 + wrap(yw - g.y28) * Math.min(1, dt * (h < 1 ? 14 : 7)); const off = C(wrap(g.y28 - yw), -.9, .9), yb = yw + off;
      // on its wheels it leans; on the stairs it hangs at the side by the short handle on top
      M.compose(V3(0, 0, 0), qa.setFromEuler(e1.set(-th * (1 - c), yb - ya, 0, 'YXZ')), one); W.set(0, AX, AZ).applyMatrix4(M); const sh = J(p, 'armR'), arm = J(p, 'foreR').distanceTo(sh) + J(p, 'handR').distanceTo(J(p, 'foreR')), low = sh.y - arm * .96 - .10, cy = low - .661; W.set(mix(H.x - W.x, -.34, c), mix(H.y - W.y, cy + .012 * Math.sin((p.walk || 0) * 9), c), mix(H.z - W.z, .02, c)); M.setPosition(W); g.bar28.position.y = -.39 * c; p.g.updateMatrixWorld(); M.premultiply(p.g.matrixWorld);
      if (g.b28 < 1) { g.updateMatrixWorld(); this.pose28(g, M2.copy(g.matrixWorld), M, 1 - Math.pow(1 - sm(g.b28), dt * 60 * .35)); } else M.decompose(g.position, g.quaternion, g.scale);
      g.updateMatrixWorld(); const hd = p.hd28 = p.hd28 || { p: V3(), f: V3(), n: V3(), e: 0 }; H.set(0, mix(AX, .661, c), mix(AZ, 0, c)).applyMatrix4(g.matrixWorld); p.g.worldToLocal(H); hd.p.copy(H); const back = h * (1 - c); hd.f.set(.02, mix(-.40, -1, Math.max(back, c)), mix(1, .15, Math.max(back, c))); hd.n.set(c, mix(-1, -.1, Math.max(back, c)), mix(-.40, -1, back) * (1 - c)); hd.e = Math.min(1, hd.e + dt / .3); if (hd.p.distanceTo(sh) > arm * 1.45) hd.e = Math.min(hd.e, .4);
    });
    // the last one pulls the back door down
    if (ph === 'lot') { const q = this.P.find(p => p.act21 && p.act21.id === 'l_shut'); if (q && q.act21.o && q.act21.o.shut !== undefined) this.shk28 = Math.max(this.shk28 || 0, q.act21.o.shut); else if (this.shk28 !== undefined && this.shk28 < 1) this.shk28 = Math.min(1, this.shk28 + dt * 2); }
  };
  R.floor28 = (ph, q) => ph === 'mess' ? R.messY(q.x, q.z) : 0;
  const pa = V3(), pb = V3(), ka = new T.Quaternion(), kb = new T.Quaternion(), sa = V3(), sb = V3();
  pr.pose28 = function (g, A, B, k) { A.decompose(pa, ka, sa); B.decompose(pb, kb, sb); g.position.lerpVectors(pa, pb, k); g.quaternion.slerpQuaternions(ka, kb, k); g.scale.lerpVectors(sa, sb, k); };
})();
