// When a machine is blown up its wheels fly off: they bounce, roll on down the road, wobble and fall over. Only the picture; whoever drives again has all wheels back on.
'use strict';
(() => {
  const G = window.GGF, V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const { sin, cos, abs, max, min, PI } = Math, R = Math.random, N = 28;
  const make = v => { // a tire with a pale hub, lying on its side axis (z)
    const P = [], C = [], ring = [[.52, .5, '#c9ccd2'], [.56, .5, '#1d1f24'], [.93, .44, '#1d1f24'], [1, .3, '#2b2e35'], [1, -.3, '#2b2e35'], [.93, -.44, '#1d1f24'], [.56, -.5, '#1d1f24'], [.52, -.5, '#c9ccd2']], n = 14, c = new T.Color();
    const pt = (q, a) => { P.push(cos(a) * q[0], sin(a) * q[0], q[1]); c.set(q[2]); C.push(c.r, c.g, c.b); }, tri = (a, b, d) => { pt(...a); pt(...b); pt(...d); };
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; for (let k = 0; k + 1 < ring.length; k++) { const p = ring[k], q = ring[k + 1]; tri([p, a], [q, a], [q, b]); tri([p, a], [q, b], [p, b]); } const h1 = [0, .4, i % 3 ? '#8a8f99' : '#5b606b'], h2 = [0, -.4, h1[2]]; tri([h1, a], [ring[0], a], [ring[0], b]); tri([h2, a], [ring[7], b], [ring[7], a]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
    const m = new T.InstancedMesh(g, new T.MeshLambertMaterial({ vertexColors: true }), N); m.frustumCulled = false; m.count = 1; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setMatrixAt(0, new T.Matrix4().makeScale(.001, .001, .001)); v.sc.add(m); return { m, L: [], o: { matrix: new T.Matrix4() }, z: new T.Vector3() };
  };
  const wreck = V.wreck; V.wreck = function (s, p, c, dt) {
    const first = !c.wr; wreck.call(this, s, p, c, dt); const K = this.tir9, ride = G.RIDES[p.ride]; if (c.kin || c.rig.soft || ride.fly || ride.hover || !c.wheels.length || !K) return;
    if (first) { const v = min(p.v, 60); for (const w of c.wheels.slice(0, 4)) { if (K.L.length >= N) K.L.shift(); const q = w.h.position, sd = q.z < 0 ? -1 : 1; K.L.push({ s: p.s + q.x, d: p.d + q.z, h: max(p.h, 0) + w.r, r: w.r, vs: v * (.45 + R() * .75) + 4, vd: sd * (1.5 + R() * 5), vh: 7 + R() * 8, a: R() * 6, tip: 0, tv: 0, yaw: 0, l: 5 + R() * 2, sd }); } }
    if (!c.off9) { c.off9 = 1; for (const w of c.wheels) w.h.visible = false; }
  };
  const arms = V.arms2; V.arms2 = function (s, dt) {
    arms.call(this, s, dt); const K = this.tir9 = this.tir9 || make(this), tr = this.tr;
    for (const p of s.p) { const c = this.cars[p.id]; if (c && c.off9 && !(p.dead > 0)) { c.off9 = 0; for (const w of c.wheels) w.h.visible = true; } }
    if (!K.L.length) { if (K.live) { K.live = 0; K.m.count = 0; } return; } K.live = 1;
    const t = min(dt || 0, .05); let k = 0;
    K.L = K.L.filter(w => { w.l -= t; if (w.l <= 0 || w.h < -30) return false; const i = tr.ix(w.s), out = tr.gap[i] || abs(w.d) > tr.W[i] / 2 + 3, lie = w.r * (abs(cos(w.tip)) + .4 * abs(sin(w.tip)));
      w.vh -= 28 * t; w.h += w.vh * t; w.s += w.vs * t; w.d += w.vd * t; if (!out && w.h < lie && w.h > -1.5) { w.h = lie; w.vh = w.vh < -2.5 ? -w.vh * .56 : 0; w.vd *= .8; if (w.vs > 9) w.tv += (R() - .5) * 1.2; }
      if (w.h <= lie + .02) { const slow = max(0, 9 - w.vs) / 9; w.tv += (w.sd * slow * 5 + sin(w.tip) * 7 * slow - w.tip * 6 * (1 - slow)) * t; w.vs *= Math.exp(-(.35 + abs(sin(w.tip)) * 2.6) * t); w.vd *= Math.exp(-1.2 * t); } w.tip += w.tv * t; if (abs(w.tip) > PI / 2) { w.tip = PI / 2 * Math.sign(w.tip); w.tv *= -.35; } w.a -= w.vs / w.r * t; const g = min(1, w.l * 2) * w.r;
      this.pose(K.o, w.s, w.d, w.h, Math.atan2(w.vd, max(w.vs, 1)) * .7, w.tip, w.a); K.o.matrix.scale(K.z.set(g, g, g * .85)); K.m.setMatrixAt(k++, K.o.matrix); return true; });
    K.m.count = k; K.m.instanceMatrix.needsUpdate = true;
  };
})();
