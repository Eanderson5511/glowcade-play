// Hot stove plates in the road: on a level with a list of plates each one warms up, glows red and cools down again, over and over. Whoever drives over a red one hops up, faster than before, with a little boost.
// When a plate is hot comes from the clock of the race, so every phone and the big screen agree.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, { say } = G.H, { clamp: cl } = G, { abs, sin, cos, hypot, min, max, PI } = Math, R = Math.random, LAP = 5.2;
  const list = T => T.plt9 = T.plt9 || (T.def.plates || []).map(([at, d, r, f]) => ({ s: T.at(at), d, r, f }));
  // 0 cold, 1 red hot: a third of the time cold, then it warms up, stays hot and cools down
  const heat = G.heat9 = (t, f) => { const k = (t / LAP + f) % 1; return k < .3 ? 0 : k < .48 ? (k - .3) / .18 : k < .86 ? 1 : (1 - k) / .14; };
  const OW = ['Hot hot hot!', 'Toasty tires!', 'Sizzle!', 'Ooh! Ah! Ow!'];
  M.each.push((s, dt) => {
    const T = s.T; if (!T.def.plates) return; const L = list(T);
    for (const p of s.p) { if (p.air || p.dead > 0 || p.fin || p.h > 1 || p.war > 0 || G.RIDES[p.ride].fly || s.t < (p.ho9 || 0)) continue; for (const q of L) if (heat(s.t, q.f) > .85 && hypot(T.gapTo(p.s, q.s), p.d - q.d) < q.r) { p.ho9 = s.t + 1.1; p.vh = 10.5; p.h += .06; p.air = 1; p.at = .3; p.v += p.kid ? 3 : 5; p.kick = max(p.kick, .9); p.bo = min(1, p.bo + .1); s.ev.push({ k: 'hot9', p: p.id, s: p.s, d: p.d, h: p.h }); if (!p.bot) say(s, p, OW[Math.floor(R() * 4)], '#ffb05a'); break; } }
  });

  // ---------- how it looks ----------
  const V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const { ON } = G;
  const arms = V.arms2; V.arms2 = function (s, dt) {
    arms.call(this, s, dt); if (!s.T.def.plates) return; const L = list(s.T); let m = this.plt9;
    if (!m) { const g = new T.PlaneGeometry(2, 2).rotateX(-PI / 2), O = new T.Object3D(); O.matrixAutoUpdate = false; g.setAttribute('q', new T.InstancedBufferAttribute(new Float32Array(L.length), 1).setUsage(T.DynamicDrawUsage)); m = this.plt9 = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { t: { value: 0 } }, vertexShader: 'attribute float q; varying vec2 u; varying float k; void main() { u = position.xz; k = q; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: `uniform float t; varying vec2 u; varying float k; void main() { float r = length(u), a = smoothstep(1., .97, r), w = smoothstep(.25, .5, abs(fract(r * 4.6 + atan(u.y, u.x) / 6.283) - .5) * 1.6), rim = smoothstep(.9, .93, r); vec3 c = mix(vec3(.05, .045, .06), vec3(.13, .12, .15), w); vec3 h = mix(vec3(.75, .05, .0), vec3(1.6, .55, .12), w * (.75 + .25 * sin(t * 9. + r * 8.))); c = mix(c, h, k * mix(.45, 1., w)); c = mix(c, mix(vec3(.55), vec3(1.5, .5, .15), k), rim); gl_FragColor = vec4(c, a);
    #include <colorspace_fragment>
    }` }), L.length); m.frustumCulled = false; m.renderOrder = 1; L.forEach((q, i) => { this.pose(O, q.s, q.d, .05, 0); O.matrix.scale(new T.Vector3(q.r, 1, q.r)); m.setMatrixAt(i, O.matrix); }); this.sc.add(m); }
    const A = m.geometry.attributes.q; L.forEach((q, i) => { const h = heat(s.t, q.f); A.array[i] = h; if (h > .9 && R() < (G.LITE ? .04 : .1)) { const o = this.spotOf(q.s + (R() - .5) * q.r, q.d + (R() - .5) * q.r, .3); this.smoke.put({ x: o[0], y: o[1], z: o[2], vx: 0, vy: 2 + R() * 2, vz: 0, l: .9, s: .4, e: 1.4, c: [1, .96, .9], a: .28 }); } }); A.needsUpdate = true; m.material.uniforms.t.value = this.t;
  };
  ON.hot9 = function (s, e) { const q = this.spotOf(e.s, e.d, .4); for (let i = 0; i < 18; i++) { const a = R() * 6.283, w = 2 + R() * 6; this.glow.put({ x: q[0], y: q[1], z: q[2], vx: cos(a) * w, vy: 3 + R() * 7, vz: sin(a) * w, l: .3 + R() * .4, s: .12, e: .03, c: [3, 1.2, .3], g: 16 }); if (i < 8) this.smoke.put({ x: q[0], y: q[1], z: q[2], vx: cos(a) * w * .5, vy: 2 + R() * 3, vz: sin(a) * w * .5, l: .7, s: .5, e: 1.6, c: [1, 1, 1], a: .4 }); } };
})();
