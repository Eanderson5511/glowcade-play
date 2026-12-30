// The winners' party: when everybody is home, the first three stand on blocks by the start, in front of the crowd, and show off the victory move they picked in the garage. The others park behind them. A press on Boost skips it.
// Every screen makes its own from the places it already knows, so nothing extra travels but the number of each move.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, { abs, sin, cos, min, max, PI, floor, tan } = Math, R = Math.random; G.PARTY = 7.4;
  // vm9: the victory move, 1 to 8 (fastmenu.js has their names). It is only sent once somebody is in.
  G.EXTRA.push('vm9'); { const f = G.create; G.create = (L, ...a) => { const s = f(L, ...a); for (const p of s.p) { const q = Array.isArray(L) && L.find(q => q.id === p.id); p.vm9 = 0; p.vmv = q && q.vm >= 1 && q.vm <= 8 ? q.vm | 0 : 1 + (p.i || 0) % 5; } return s; }; }
  M.each.push(s => { for (const p of s.p) if (p.fin && !p.vm9) p.vm9 = p.vmv; });
  // Two across the line at almost the same moment, and one of them a person: a photo finish, with flashes from both sides.
  M.each.push(s => { const L = s.p.filter(p => p.fin && !p.fq9).sort((a, b) => a.fin - b.fin); for (const p of L) { p.fq9 = 1; const q = s.fl9; s.fl9 = p; if (!q || p.bot && q.bot || p.ft - q.ft > .2 || p.fin !== q.fin + 1) continue; const g = max(.01, p.ft - q.ft); s.ev.push({ k: 'photo9', p: p.id, q: q.id, s: p.s, d: 0, h: 0 }, { k: 'news', txt: `Photo finish! ${q.n} by ${g.toFixed(2)} seconds` }); } });
  { const step = G.step; G.step = (s, ...a) => { const o = step(s, ...a); if (s.over && !s.pt9) { s.pt9 = 1; if (s.T.def.war == null) s.ev.push({ k: 'party9', s: s.T.start, d: 0, h: 0 }); } return o; }; }

  const V = G.View && G.View.prototype, T = window.THREE, SP = G.Show && G.Show.prototype; if (!V || !T || !SP) return; const { DRAW } = G, rnd = (a, b) => a + R() * (b - a), M1 = new T.Matrix4, M2 = new T.Matrix4, O = new T.Object3D, X = new T.Vector3; O.matrixAutoUpdate = false;
  if (G.ON) G.ON.photo9 = function (s, e) { const w = this.tr.width(e.s) / 2 + 4; for (let i = 0; i < (this.calm ? 3 : 10); i++) { const q = this.spotOf(this.tr.mod(e.s + rnd(-14, 16)), (i % 2 ? 1 : -1) * (w + rnd(0, 4)), rnd(1.4, 3)); this.glow.put({ x: q[0], y: q[1], z: q[2], l: rnd(.1, .4), s: this.calm ? .8 : rnd(1.6, 2.8), e: .1, c: this.calm ? [1, 1, 1.1] : [3, 3, 3.3], must: 1 }); } };
  // The blocks: round, with a coloured rim and the place on the front.
  const DIG = { 1: [[0, 0, .3, 1.5], [.22, .52, .34, .26]], 2: [[0, .65, 1, .24], [0, 0, 1, .24], [0, -.65, 1, .24], [-.4, .33, .24, .7], [.4, -.33, .24, .7]], 3: [[0, .65, 1, .24], [.06, 0, .8, .24], [0, -.65, 1, .24], [-.4, .33, .24, .7], [-.4, -.33, .24, .7]] }, HI = [2.4, 1.6, 1], TOP = ['#ffc53a', '#d4dde9', '#dc8f50'];
  [1, 2, 3].forEach((n, k) => { G.MINE['pod' + n] = q => { const h = HI[k], u = min(1.05, max(.64, h * .5)), z = u * .86, y = max(h * .5, u); q.cyl(3.2, 3.4, h, '#2d3a66', {}, 30); q.cyl(3.46, 3.46, .2, TOP[k], { y: .02, glow: .12 }, 30); q.cyl(3.28, 3.28, .18, TOP[k], { y: h - .16, glow: .12 }, 30); q.cyl(u, u, .16, TOP[k], { glow: .25, x: 3.34, y, rz: -PI / 2 }, 24); for (const [a, b, w, t] of DIG[n]) q.box(.12, t * z * .8, w * z * .8, '#1c2340', { x: 3.54, y: y + (b - t / 2) * z * .8, z: a * z * .8 }); }; G.ARMPOOL['pod' + n] = [2]; });
  DRAW.pod9 = function (s, a) { this.pose(O, a.s, a.d, 0, 0, 0, 0); this.arm('pod' + a.i, O.matrix); };
  G.FAKE.push(s => { const p = s.p[0]; return [1, 2, 3].map(i => ({ id: 'gp' + i, k: 'pod9', s: p.s + 16, d: (i - 2) * 7, h: 0, v: 0, i, t: 1, o: p.id })); });

  // ---------- the moves ----------
  const morph = V.morph; V.morph = function (p, c, dt) {
    morph.call(this, p, c, dt); if (!p.pod9) return; const t = this.t + p.pod9 * .37, m = c.g.matrix, L = c.rig && c.rig.size ? c.rig.size[0] : 2.2, k = p.vm9;
    if (k === 2) m.multiply(M1.makeRotationY(t * 4.6)); else if (k === 3) { const j = abs(sin(t * 5.2)), q = 1 - .16 * max(0, 1 - j * 4); m.multiply(M1.makeTranslation(0, j * 1.15, 0)).multiply(M2.makeScale(2 - q, q, 2 - q)); }
    else if (k === 4) { const u = (t % 1.75) / 1.05; if (u < 1) m.multiply(M1.makeTranslation(0, sin(u * PI) * 3.3 + .8, 0)).multiply(M2.makeRotationZ(u * PI * 2)).multiply(M1.makeTranslation(0, -.8, 0)); }
    else if (k === 5) m.multiply(M1.makeTranslation(-L * .55, 0, 0)).multiply(M2.makeRotationZ(.52 + .1 * sin(t * 7))).multiply(M1.makeTranslation(L * .55, 0, 0)).multiply(M2.makeRotationY(.5 * sin(t * 1.6)));
    else if (k === 6) { m.multiply(M1.makeTranslation(0, .18 * abs(sin(t * 7)), 0)); if (dt > 0 && t > (c.fw9 || 0)) { c.fw9 = t + .28; const C = [[3, .6, .4], [.5, 1.6, 3], [3, 2.2, .5], [.6, 2.6, 1]][floor(R() * 4)], x = c.c.x + rnd(-2, 2), y = c.c.y + rnd(5, 8), z = c.c.z + rnd(-2, 2); for (let i = 0; i < 3; i++) this.glow.put({ x: c.c.x, y: c.c.y + 1.5 + i, z: c.c.z, vy: 14, l: .25, s: .16, e: .04, c: [3, 2.4, 1.2] }); for (let i = 0; i < 26; i++) { const b = R() * 6.28, h = rnd(-1, 1), y9 = Math.sqrt(1 - h * h), w = rnd(4, 7); this.glow.put({ x, y, z, vx: cos(b) * y9 * w, vy: h * w + 1, vz: sin(b) * y9 * w, l: rnd(.5, .9), s: .14, e: .03, c: C, g: 6, must: 1 }); } } if (c.fw9 > t + 1) c.fw9 = 0; }
    else if (k === 7) { const u = .5 - .5 * cos(t * 1.9), z = 1 + .55 * u; m.multiply(M1.makeTranslation(0, 1.5 * u, 0)).multiply(M2.makeScale(z, z, z)).multiply(M1.makeRotationX(.12 * sin(t * 5) * u)); }
    else if (k === 8) { const a = t * 5.2; m.multiply(M1.makeRotationY(a)).multiply(M2.makeTranslation(1.15, 0, 0)).multiply(M1.makeRotationZ(.1)); if (dt > 0 && R() < .7) this.smoke.put({ x: c.c.x + rnd(-1.6, 1.6), y: c.c.y + .1, z: c.c.z + rnd(-1.6, 1.6), vx: rnd(-1, 1), vy: rnd(.5, 1.6), vz: rnd(-1, 1), l: rnd(.5, .9), s: .4, e: 1.6, c: [.85, .85, .88], a: .45 }); }
  };

  // ---------- the party ----------
  const CAL = ['dead', 'spin', 'emp', 'ice', 'sh', 'safe', 'air', 'on', 'dr', 'yaw', 'th', 'vh', 'st', 'v', 'war', 'cut', 'run', 'sky', 'du', 'hid', 'gho', 'fal', 'tw', 'glu', 'slk', 'wob', 'tr', 'las', 'item', 'tk', 'pod9'];
  SP.podium = function (s) {
    G.photo9 = null;
    const T9 = s.T; if (this.K9 && this.K9.gone || T9.def.war != null || !s.p.some(p => !p.bot && p.fin) || s.p.length < 3) return null; const L = [...s.p].sort((a, b) => a.pl - b.pl), ok = x => { for (let q = -14; q <= 22; q += 4) { const i = T9.ix(x + q); if (T9.gap[i] || T9.stick[i] || T9.kind[i] === 'tunnel' || T9.kind[i] === 'cave') return 0; } return !T9.crates.some(c => abs(T9.gapTo(c.s, x)) < 5); };
    let x = T9.run ? T9.line(T9.laps) - 40 : T9.start + 36; for (let k = 0; k < 40 && !ok(x); k++) x -= 5; const w = T9.width(x) / 2;
    const P = L.map((p, k) => { const q = { ...p }; for (const f of G.EXTRA) if (f !== 'vm9' && typeof q[f] === 'number') q[f] = 0; for (const f of CAL) q[f] = f === 'item' ? '' : 0; q.vm9 = q.vm9 || p.vmv || 1; q.fin = 1; q.hp = max(1, q.hp); if (k < 3) { q.s = x; q.d = [0, -7, 7][k]; q.h = HI[k]; q.pod9 = k + 1; if (q.vm9 === 1) q.dnc = 1; } else { const j = k - 3, n = floor(j / 4); q.s = x - 10 - n * 7; q.d = ((j % 4) - 1.5) * min(6, w * .52); q.h = 0; } if (G.RIDES[q.ride].fly) q.h += k < 3 ? .1 : .3; return q; });
    const me = L.filter(p => !p.bot), top = L[0]; return { pod: 1, u: 0, x, P, L, txt: top.tm9 ? G.teamTxt(s).replace(/ [\d].*/, '!').replace('A tie!!', 'A tie!') : top.n === 'You' ? 'You win!' : `${top.n} wins!`, me };
  };
  // One picture of the party, taken by itself on every phone that shows the race. js/games/fastcard.js puts it on the results, to save or share. It stays on the phone.
  const snap = (S, Q, s) => {
    const g = S.gl, W = g.width, H = g.height, w = min(W, H * 1.4), h = min(H, w / 1.4), cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 1000; cv.height = 860; c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 1000, 860); c.drawImage(g, (W - w) / 2, (H - h) * (H > W ? .5 : .5), w, h, 30, 30, 940, 940 / 1.4 | 0);
    G.photo9 = { cv, id: s.T.def.id, top: Q.L.slice(0, 3).map(p => p.n), txt: Q.txt };
  };
  const replay = SP.replay, again = SP.again, pic = SP.pic; SP.replay = function (s) { const P = this.podium(s); this.nx9 = null; if (replay.call(this, s)) { this.nx9 = P; return true; } if (!P) return false; this.rp = P; return true; };
  const COL = [[1, .8, .25], [1, .35, .3], [.3, .75, 1], [.42, 1, .6], [1, .55, .82], [.65, .45, 1]];
  SP.again = function (s, dt) {
    const Q = this.rp; if (!Q.pod) { again.call(this, s, dt); if (!this.rp && this.nx9) { this.rp = this.nx9; this.nx9 = null; } return; } Q.u += dt; if (Q.u > G.PARTY) { this.rp = null; return; }
    const v = this.V, tr = v.tr, A = (x, d, h) => { const o = tr.put(x, d, h, v.sp).p; return new T.Vector3(o[0], o[1], o[2]); }, f = Q.f = Q.f || { cam: new T.PerspectiveCamera(50, 1, .3, 6000), P: new T.Vector3, F: new T.Vector3 }, asp = this.w / this.h, fov = asp < 1 ? 74 : 46, e = min(1, Q.u / 2.2), k = 1 - (1 - e) ** 3, D = max(17, 11.4 / (tan(fov * PI / 360) * asp)) * (1.35 - .35 * k), a = .55 * (1 - k) + .16 * sin(Q.u * .8);
    const look = A(Q.x, 0, 2.9), pos = A(Q.x + cos(a) * D, sin(a) * D * .8, 2.6 + D * .13); pos.y = max(pos.y, v.W.level(pos.x, pos.z) + 1.4); f.cam.aspect = asp; f.cam.fov = fov; f.cam.position.copy(pos); f.cam.up.set(0, 1, 0); f.cam.lookAt(look); f.cam.updateProjectionMatrix(); f.cam.updateMatrixWorld(); f.P.copy(look); f.F.copy(look).sub(pos).setY(0).normalize(); f.s = Q.x; f.u = Q.u; f.q = { secs: 99, txt: Q.txt };
    Q.got = Q.got || new Proxy({}, { get: () => 1e9 }); /* crates and coins make room for the blocks */ const s9 = { ...s, T: s.T, got: Q.got, p: Q.P, shots: [], acts: [1, 2, 3].map((i, j) => ({ id: 'pod' + i, k: 'pod9', i, s: Q.x, d: [0, -7, 7][j], h: 0, v: 0, t: Q.u, o: Q.P[0].id })).concat(s.acts.filter(a => a.k === 'twist' && a.i === 7)) /* a night race stays dark */, wait: 0, over: 1 }; for (const p of Q.P) { const c = v.cars[p.id]; if (c) { c.tau = .16; if (Q.u < dt * 1.5) c.dc9 = 0; } }
    const calm = this.o.calm ? .35 : 1; if (dt > 0) for (let i = 0; i < (G.LITE ? 2 : 4) * calm; i++) { const q = tr.put(Q.x + rnd(-6, 9), rnd(-13, 13), rnd(8, 12), v.sp).p; v.smoke.put({ x: q[0], y: q[1], z: q[2], vx: rnd(-1.5, 1.5), vy: rnd(-4, -2), vz: rnd(-1.5, 1.5), l: rnd(2, 3), s: rnd(.13, .22), e: .13, c: COL[floor(R() * 6)], a: 1, g: .6 }); }
    if (!Q.b || Q.u > Q.b) { Q.b = Q.u + rnd(.5, .9); const q = tr.put(Q.x - 12, rnd(-16, 16), rnd(12, 17), v.sp).p, c = COL[floor(R() * 6)].map(z => z * 2.2); for (let i = 0; i < 34 * calm; i++) { const b = R() * 6.28, h = rnd(-1, 1), z = rnd(6, 11), y = Math.sqrt(1 - h * h); v.glow.put({ x: q[0], y: q[1], z: q[2], vx: cos(b) * y * z, vy: h * z + 2, vz: sin(b) * y * z, l: rnd(.7, 1.3), s: .16, e: .03, c, g: 6 }); } }
    v.scene = f; v.eyes = [f.s]; v.frame(s9, dt, this.now, []); v.draw(s9, [{ x: 0, y: 0, w: this.w, h: this.h, id: Q.P[0].id, cam: f }], dt);
    const c = this.c, H = this.H, u = min(this.w, this.h * 1.6) / 100; c.setTransform(this.ud, 0, 0, this.ud, 0, 0); c.clearRect(0, 0, this.w, this.h); this.lay = ''; const px = max(18, u * 5.2), y0 = this.h * (asp < 1 ? .16 : .13); H.text(c, Q.txt, this.w / 2, y0 + (1 - k) * -px * 2, px, '#ffd45a', 'center', 1);
    for (let j = 0; j < 3; j++) { const p = Q.P[j]; X.copy(A(Q.x + 3.4, p.d, -.5)).project(f.cam); if (X.z > 1) continue; H.text(c, p.n, (X.x * .5 + .5) * this.w, (.5 - X.y * .5) * this.h + px * .55, max(12, px * (j ? .42 : .5)), '#ffffff', 'center', 1); }
    const me = Q.me.find(p => p.pl > 3); if (me && Q.me.length === 1) H.text(c, `You came ${me.pl}th. Next time that block is yours!`, this.w / 2, this.h * .93, max(12, px * .36), '#dfe8ff', 'center', 0); else if (Q.u > 2) H.text(c, 'Boost to go on', this.w / 2, this.h * .95, max(11, px * .3), '#dfe8ff', 'center', 0);
  };
  // A phone with its own picture sees on its own when the race is over.
  SP.pic = function (s, ...a) { if (this.o.thumbs) { if (!s.over) this.pd9 = 0; else if (!this.pd9 && !this.rp) { this.pd9 = 1; this.rp = this.podium(s); } } if (this.o.thumbs) { const on = !!(this.rp && this.rp.pod); if (on !== !!this.pc9) { this.pc9 = on; document.body.classList.toggle('fpty', on); } } const out = pic.call(this, s, ...a), Q = this.rp; if (this.o.thumbs && Q && Q.pod) Q.t0 = Q.t0 || performance.now(); if (this.o.thumbs && Q && Q.pod && !Q.snap && (Q.u > 2.8 || Q.u > .2 && performance.now() - Q.t0 > 3000)) /* a slow phone draws few pictures, so the clock on the wall counts too */ { Q.snap = 1; try { snap(this, Q, s); } catch (e) { } } return out; };
  // During the party the driving buttons get out of the way; only Boost stays, to go on.
  const end = SP.end; SP.end = function () { if (this.pc9) document.body.classList.remove('fpty'); return end.call(this); };
})();
