// The disco ball: thrown ahead of the next rival (or dropped behind), it floats up over the road and turns. Whoever drives under it has to dance for a moment. First the rules, then how it looks.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { say, pay, ground } = H, { clamp: cl, lerp } = G, { abs, sin, cos, min, max, PI, floor } = Math, R = Math.random, RI = G.RIDES;
  // dnc: seconds of dancing left. dna: until when nobody can make them dance again.
  G.EXTRA.push('dnc'); { const f = G.create; G.create = (...a) => { const s = f(...a); for (const p of s.p) { p.dnc = 0; p.dna = 0; p.dnb = 0; } return s; }; }
  G.ITEMS.disco = { n: 'Disco ball', c: 1 }; H.BEHIND.disco = 4; H.AHEAD.disco = 2;
  const FAR = 13, WIDE = 10, FLY = .85, UP = 7.6, find = (s, id) => s.p.find(p => p.id === id), plain = (T, x) => { const i = T.ix(x); return !T.gap[i] && !T.stick[i]; }, ok = q => !q.dead && !q.fin && !(q.safe > 0) && !(q.du > 0) && !(q.run > 0) && !(q.gho > 0) && !(q.sky > 0) && !(q.hid > 0) && !(q.vtx > 0);
  const near = (s, p, far, way = 1) => { let b = null, bd = far; for (const q of s.p) { if (q === p || !ok(q)) continue; const g = s.T.gapTo(p.s, q.s) * way; if (g > 1 && g < bd) { b = q; bd = g; } } return b; };
  M.use.disco = (s, p) => {
    const T = s.T, back = p.bk9 || p.in.y > .4 || p.pl === 1, q = back ? null : near(s, p, 150); let x = back ? p.s - 6 : p.s + max(80, (q ? T.gapTo(p.s, q.s) + q.v * FLY : 0) + 42); for (let k = 0; k < 30 && !plain(T, x); k++) x += back ? -5 : 5; if (T.run) x = cl(x, 8, T.len - 12); const w = T.width(x) / 2 - 3, d = cl(q ? q.d * .6 : p.d * .5, -w, w);
    s.acts.push({ id: s.id++, t: 0, k: 'disco', o: p.id, s: p.s + (back ? -2 : 3), d: p.d, h: p.h + 2, v: T.gapTo(p.s, x) / FLY, vd: (d - p.d) / FLY, vh: 15, r: FAR, end: 9.5, n: 0 });
  };
  const top = (T, x) => T.kind[T.ix(x)] ? 4.6 : UP;
  M.guess.disco = (s, a, dt) => { const T = s.T; if (a.hot) { a.h += (ground(s, a.s, a.d) + top(T, a.s) - a.h) * min(1, dt * 5); return; } a.s += a.v * dt; a.d += a.vd * dt; a.vh -= 34 * dt; a.h = max(1.4, a.h + a.vh * dt); };
  const CALL = ['Dance!', 'Shake it!', 'Boogie time!', 'Everybody dance!', 'Wiggle wiggle!'];
  M.act.disco = (s, a, dt) => {
    const T = s.T; M.guess.disco(s, a, dt); if (!a.hot) { if (a.t >= FLY) { a.hot = 1; a.s = T.run ? a.s : T.mod(a.s); a.v = a.vd = a.vh = 0; s.ev.push({ k: 'disco9', s: a.s, d: a.d }); } return; } if (a.t > a.end) { a.x = 1; s.ev.push({ k: 'discoend', s: a.s, d: a.d, h: a.h }); return; }
    const by = find(s, a.o); for (const q of s.p) {
      if (q.dnb === a.id || !ok(q) || abs(T.gapTo(a.s, q.s)) > FAR || abs(q.d - a.d) > WIDE || abs(q.h - a.h) > 12) continue; q.dnb = a.id;
      if (q.id === a.o) { q.bo = min(1, q.bo + .25); q.kick = max(q.kick, .6); say(s, q, 'Your party!', '#ffe08a'); continue; } if (q.dna > s.t) continue; if (q.sh > 0) { s.ev.push({ k: 'block', p: q.id }); continue; }
      q.dnc = q.kid ? 1.2 : q.bot ? 3 : 2.3; q.dna = s.t + q.dnc + 5; q.on = 0; q.dr = 0; q.tr = 0; q.las = 0; say(s, q, CALL[floor(R() * CALL.length)], '#ff9ae8'); s.ev.push({ k: 'dance9', p: q.id, o: a.o }); if (!by || by === q) continue; by.got = s.t; q.last = { id: by.id, t: s.t }; a.n = (a.n || 0) + 1; if (a.n > 1) { const n = a.n > 2 ? 40 : 80; pay(s, by, n); say(s, by, `Dance party! ${a.n} dancers! +$${n}`, '#ffe08a'); }
    }
  };
  M.each.push((s, dt) => { for (const p of s.p) if (p.dnc > 0) p.dnc = p.dead > 0 || p.fin || p.gho > 0 ? 0 : max(0, p.dnc - dt); });
  // Dancing: no shooting, a wiggle to the beat and a little less speed. Runs on a phone too, so that the wheel answers at once.
  G.BEAT = 2.1; M.own.push((s, p, dt) => { if (!(p.dnc > 0)) return; if (p.in.f || p.in.b) p.in = { ...p.in, f: 0, b: 0 }; if (p.air || p.spin > 0) return; const u = RI[p.ride].top * .7; if (p.v > u) p.v -= min(p.v - u, 36 * dt); p.m += sin(s.t * G.BEAT * PI) * dt * (p.kid ? 10 : 26); });
  M.wise.disco = (s, p) => p.pl === 1 ? !!near(s, p, 60, -1) : !!near(s, p, 120);
  // Robots keep to the side of a ball when there is room, one in three doesn't mind.
  M.think.push((s, p, o) => { if (p.dnc > 0) { o.f = o.w = 0; return; } if (p.q % 3 === 0 || p.fin || p.dead) return; const T = s.T; for (const a of s.acts) { if (a.k !== 'disco' || !a.hot || a.o === p.id) continue; const g = T.gapTo(p.s, a.s); if (g < -FAR || g > 20 + p.v) continue; const e = p.d - a.d; if (abs(e) >= WIDE + 1) continue; const half = T.width(a.s) / 2 - 1.5, up = a.d + WIDE < half, dn = a.d - WIDE > -half; if (up || dn) o.x = cl(o.x + (up && (e > 0 || !dn) ? .9 : -.9), -1, 1); } });

  // ---------- how it looks ----------
  const V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const { ON, DRAW } = G, rnd = (a, b) => a + R() * (b - a), M1 = new T.Matrix4, M2 = new T.Matrix4, S1 = new T.Vector3;
  // a mirror ball: rows of little tiles, some of them lit in a colour, and the ring it hangs from
  G.MINE.disco = q => { const TILE = ['#ff4fb8', '#38d8ff', '#ffe04a', '#8d6bff', '#5dff9a']; q.ball(.94, '#8f9ab0', { glow: -1 }, 16); let k = 0; for (let j = 0; j < 9; j++) { const u = (j + .5) / 9 * PI - PI / 2, r = cos(u), n = max(3, Math.round(r * 17)); for (let i = 0; i < n; i++) { const w = i / n * PI * 2 + j * .3, lit = k++ % 4 === 0; q.box(.06, .29, r * 5.1 / n, lit ? TILE[k % 5] : k % 3 ? '#e6eefc' : '#93a6c6', { x: cos(w) * r * .95, y: sin(u) * .95, z: -sin(w) * r * .95, ry: w, rz: u, glow: lit ? .45 : .06 }); } } q.cyl(.16, .2, .2, '#ffd34d', { y: .95, glow: -1 }, 10).ring(.16, .05, '#ffd34d', { y: 1.24, glow: -1 }, PI * 2, 14); };
  G.ARMPOOL.disco = [4, 1];
  // Spots of coloured light that wander over the road under the ball.
  const FLOOR = `uniform float t, k; varying vec2 u; void main() { vec3 c = vec3(0.); float s = 0., r = length(u) * 2.; for (int j = 0; j < 3; j++) { float f = float(j), R0 = .24 + f * .27, n = 5. + f * 4., a = atan(u.y, u.x) + t * (j == 1 ? -.7 : .55), w = (fract(a / 6.2832 * n) - .5) * 6.2832 / n * R0, o = floor(a / 6.2832 * n), d = length(vec2(w, r - R0)); float m = smoothstep(.105, .06, d); c = mix(c, .5 + .55 * cos(6.2832 * (o * .37 + f * .21 + floor(t * 2.1) * .13 + vec3(0., .33, .67))), m); s = max(s, m); } gl_FragColor = vec4(c * 1.15, s * .82 * k);
    #include <colorspace_fragment>
    }`;
  const kit = v => { if (v.dk9) return v.dk9; const L = []; for (let i = 0; i < 3; i++) { const m = new T.Mesh(v.K.flat, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u; void main() { u = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: FLOOR, side: T.DoubleSide })); m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; m.renderOrder = 1; v.sc.add(m); L.push(m); } v.dn9 = 0; return v.dk9 = L; };
  const LIGHT = [[2.6, .4, 1.6], [.3, 1.9, 2.6], [2.6, 2, .4], [1, .6, 2.8], [.4, 2.6, 1]];
  const arms = V.arms2; V.arms2 = function (s, dt) { arms.call(this, s, dt); const L = this.dk9; if (L) for (let i = this.dn9; i < L.length; i++) L[i].visible = false; this.dn9 = 0; if (dt > 0) for (const p of s.p) { if (!(p.dnc > 0) || R() > .35) continue; const c = this.cars[p.id]; if (c && c.show && c.f) this.glow.put({ x: c.c.x + rnd(-1.2, 1.2), y: c.c.y + rnd(1, 2), z: c.c.z + rnd(-1.2, 1.2), vx: c.f[0] * p.v * .9, vy: rnd(2, 5), vz: c.f[2] * p.v * .9, l: .5, s: .15, e: .04, c: LIGHT[floor(R() * 5)] }); } };
  DRAW.disco = function (s, a, dt) {
    if (!this.K || !this.AK) return; const L = kit(this), now = this.t, on = a.hot ? min(1, (a.t - FLY) * 3) * min(1, max(0, a.end - a.t) * 2.5) : 0, z = a.hot ? 1.2 + .95 * on : 1.2, q = this.pose(this.O, a.s, a.d, a.h, a.hot ? now * 1.3 : now * 9, a.hot ? 0 : now * 6, 0).p, x = q[0], y = q[1], w = q[2]; this.arm('disco', null, z * (a.hot && a.end - a.t < .25 ? max(.05, (a.end - a.t) * 4) : 1));
    if (!a.hot) { if (dt > 0) this.glow.put({ x, y, z: w, l: .4, s: .4, e: .05, c: LIGHT[floor(now * 9) % 5] }); return; }
    const m = L[this.dn9]; if (m) { this.dn9++; m.visible = true; m.material.uniforms.t.value = now; m.material.uniforms.k.value = on; this.pose(m, a.s, a.d, .07, 0); m.matrix.scale(S1.set(FAR * 2.1, 1, WIDE * 2.1)); }
    // Thin beams from the ball down to the road.
    const n = G.LITE ? 4 : 7; for (let i = 0; i < n; i++) { const b = now * (i % 2 ? .8 : -.65) + i * 6.28 / n, r = 5 + 4 * sin(now * .9 + i * 2), c = this.spotOf(a.s + cos(b) * r, a.d + sin(b) * r * .8, .1), X = c[0] - x, Y = c[1] - y, Z = c[2] - w, C = LIGHT[i % 5]; this.glow.put({ must: 1, x: x + X / 2, y: y + Y / 2, z: w + Z / 2, l: .03, s: .11, a: .4 * on, c: C, ax: [X, Y, Z] }); }
    this.glow.put({ x, y, z: w, l: .03, s: 2.9 + .4 * sin(now * 13), c: [.7, .7, .9], a: .4 * on });
  };
  ON.disco9 = function (s, e) { const q = this.spotOf(e.s, e.d, 4); for (let i = 0; i < 26; i++) { const a = R() * 6.28, v = rnd(4, 14); this.glow.put({ x: q[0], y: q[1], z: q[2], vx: cos(a) * v, vy: rnd(-2, 9), vz: sin(a) * v, l: rnd(.4, .9), s: .16, e: .03, c: LIGHT[i % 5], g: 8 }); } };
  ON.discoend = function (s, e) { const q = this.spotOf(e.s, e.d, e.h); for (let i = 0; i < 34; i++) { const a = R() * 6.28, v = rnd(3, 13); this.glow.put({ x: q[0], y: q[1], z: q[2], vx: cos(a) * v, vy: rnd(-3, 10), vz: sin(a) * v, l: rnd(.5, 1.1), s: .13, e: .03, c: i % 3 ? [1.6, 1.7, 2] : LIGHT[i % 5], g: 12 }); } };
  ON.dance9 = function (s, e) { const c = this.cars[e.p]; if (c) this.poof(c, 18, LIGHT[floor(R() * 5)], 1.3); };
  // The whole machine dances: hop, lean and twist on the beat.
  const morph = V.morph; V.morph = function (p, c, dt) { morph.call(this, p, c, dt); const k = c.dc9 = lerp(c.dc9 || 0, p.dnc > 0 ? 1 : 0, 1 - Math.exp(-(dt || .016) * 11)); if (k < .02) return; const b = this.t * G.BEAT * PI; c.g.matrix.multiply(M1.makeRotationY(sin(b) * .3 * k)).multiply(M2.makeRotationX(sin(b) * .2 * k).setPosition(0, abs(cos(b)) * .55 * k, 0)); };
  Object.assign(G.FAKEP, { dnc: 1 }); G.FAKE.push(s => { const p = s.p[0], at = (id, g, o) => ({ id, k: 'disco', s: p.s + g, d: 0, h: 5, v: 1, vd: 0, vh: 0, t: 2, end: 9, r: FAR, o: p.id, ...o }); return [at('gd1', 14, {}), at('gd2', 30, { hot: 1 })]; });
  // Over the picture: soft coloured lights sweep round the edges, the road stays clear.
  G.OVER.push((HU, c, s, v, p, cam, now, u) => { if (!(p.dnc > 0)) return; const { x, y, w, h } = v, a = min(1, p.dnc * 3) * .4; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const b = now * 1.7 + i * 1.047, X = x + w / 2 + cos(b) * w * .52, Y = y + h / 2 + sin(b) * h * .5, r = min(w, h) * .3, g = c.createRadialGradient(X, Y, 0, X, Y, r), C = ['255,79,184', '56,216,255', '255,224,74', '141,107,255', '93,255,154', '255,138,60'][i]; g.addColorStop(0, `rgba(${C},${a})`); g.addColorStop(1, `rgba(${C},0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); } c.restore(); });
})();
