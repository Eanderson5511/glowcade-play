// Soap bubbles you can ride in: on a level with a list of bubbles they hang over the road. Drive into one and it carries you over everybody for a moment, then it pops.
// Sudsy the bathtub (sudsy.js) blows its own. p.bub: seconds left inside a bubble. Bubbles that were used come back a little later.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, { say } = G.H, { clamp: cl } = G, { abs, sin, cos, min, max, PI } = Math, R = Math.random, SECS = 2.7, BACK = 4;
  G.EXTRA.push('bub'); { const f = G.create; G.create = (...a) => { const s = f(...a); for (const p of s.p) p.bub = 0; return s; }; }
  const list = G.bubbles9 = T => T.bub9 = T.bub9 || (T.def.bubbles || []).map(([at, d]) => ({ s: T.at(at), d }));
  const soon = (T, x) => { for (let q = 0; q <= 34; q += 4) if (T.stick[T.ix(x + q)]) return 1; return 0; };
  M.each.push((s, dt) => {
    const T = s.T, L = list(T), B = s.bb9 = s.bb9 || L.map(() => 0);
    for (const p of s.p) {
      if (p.bub > 0) { p.bub -= dt; if (p.bub <= 0 || p.dead > 0 || p.fin || p.hole || p.fal > 0 || soon(T, p.s)) { p.bub = 0; s.ev.push({ k: 'bubpop', p: p.id, s: p.s, d: p.d, h: p.h }); if (!p.dead) p.kick = max(p.kick, .5); } continue; }
      if (p.dead > 0 || p.fin || p.h > 7 || p.war > 0 || p.sky > 0 || p.hid > 0 || G.RIDES[p.ride].fly || T.stick[T.ix(p.s)]) continue;
      for (let j = 0; j < L.length; j++) if (s.t >= B[j] && abs(T.gapTo(p.s, L[j].s)) < 4 && abs(p.d - L[j].d) < 3.7) { p.bub = SECS; p.vh = max(p.vh, 9); p.h += .06; p.air = 1; p.at = .3; p.bo = min(1, p.bo + .2); p.kick = max(p.kick, .7); B[j] = s.t + BACK; s.ev.push({ k: 'bubin', p: p.id, i: j, s: p.s, d: p.d, h: p.h }); if (!p.bot) say(s, p, 'Bubble ride!', '#a8ecff'); break; }
    }
  });
  // Inside a bubble you hang in the air. Runs on a phone too.
  M.own.push((s, p, dt) => { if (p.bub > 0 && p.air && !p.dead) p.vh += (s.T.def.grav || 30) * dt + cl((5.4 + .5 * sin(s.t * 3) - p.h) * 2.4 - p.vh, -22, 22) * min(1, dt * 5); });

  // ---------- how it looks ----------
  const V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const { ON } = G, S1 = new T.Vector3(), O = new T.Object3D(); O.matrixAutoUpdate = false;
  const make = (v, n) => { const m = new T.InstancedMesh(new T.SphereGeometry(1, 22, 16), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 n, e, q; void main() { q = position; vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.); n = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * position); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: `uniform float t; varying vec3 n, e, q; void main() { vec3 N = normalize(n); float f = 1. - max(0., dot(N, normalize(e))), w = f * 2.2 + .35 * sin(q.y * 4. + t * 1.4 + sin(q.x * 3. - t)); vec3 c = .62 + .38 * cos(6.283 * (w + vec3(0., .33, .67))); float g = smoothstep(.93, .985, dot(N, normalize(vec3(-.45, .7, .55)))) + .5 * smoothstep(.975, .995, dot(N, normalize(vec3(.5, -.55, .67)))); gl_FragColor = vec4(mix(c, vec3(1.), .35) + g, clamp(.09 + .75 * f * f + g, 0., .95));
    #include <colorspace_fragment>
    }` }), n); m.frustumCulled = false; m.renderOrder = 6; m.instanceMatrix.setUsage(T.DynamicDrawUsage); v.sc.add(m); return m; };
  const arms = V.arms2; V.arms2 = function (s, dt) {
    arms.call(this, s, dt); const L = list(s.T), m = this.bub9 = this.bub9 || make(this, L.length + 34), B = this.bb9 = this.bb9 || {}; let k = 0; m.material.uniforms.t.value = this.t;
    L.forEach((b, j) => { const u = cl((this.t - (B[j] || -99)) / .6, 0, 1); if (u <= 0) return; const z = 3.1 * u * (1 + .03 * sin(this.t * 3 + j)); this.pose(O, b.s, b.d, 3.4 + .4 * sin(this.t * 1.3 + j * 2), 0); O.matrix.scale(S1.set(z * (1 + .03 * sin(this.t * 4 + j)), z, z)); m.setMatrixAt(k++, O.matrix); });
    for (const p of s.p) if (p.bub > 0 && k < m.instanceMatrix.count) { const c = this.cars[p.id]; if (!c || !c.show) continue; const z = 3.5 + .12 * sin(this.t * 9); this.pose(O, p.s, p.d, p.h + 1.2, 0); O.matrix.scale(S1.set(z * 1.08, z * (1 + .04 * sin(this.t * 11)), z)); m.setMatrixAt(k++, O.matrix); }
    if (this.soap9) { for (const [x, d, h, z] of this.soap9) if (k < m.instanceMatrix.count) { this.pose(O, x, d, h, 0); O.matrix.scale(S1.set(z, z, z)); m.setMatrixAt(k++, O.matrix); } this.soap9.length = 0; }
    m.count = k; m.instanceMatrix.needsUpdate = true;
  };
  const drops = (v, q, n, u) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, h = R() * 2 - 1, y = Math.sqrt(1 - h * h), w = u * (.6 + R() * .6); v.glow.put({ x: q[0] + cos(a) * y * 2.6, y: q[1] + h * 2.6, z: q[2] + sin(a) * y * 2.6, vx: cos(a) * y * w, vy: h * w + 2, vz: sin(a) * y * w, l: .35 + R() * .4, s: .1, e: .03, c: [[.7, 1.5, 2], [1.9, 1, 1.7], [1.6, 1.7, .9]][i % 3], g: 12 }); } };
  ON.bubin = function (s, e) { if (e.i >= 0) (this.bb9 = this.bb9 || {})[e.i] = this.t + BACK; drops(this, this.spotOf(e.s, e.d, 3.4), 10, 5); }; ON.bubpop = function (s, e) { drops(this, this.spotOf(e.s, e.d, (e.h || 0) + 1.2), G.LITE ? 14 : 28, 9); };
})();
