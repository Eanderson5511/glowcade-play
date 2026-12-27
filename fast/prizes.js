// The rides people unlock: what they can do, where everything sits on them, and their special moves. How each one is won is in js/games/fastmenu.js.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { hurt, say } = H, { clamp: cl } = G, abs = Math.abs, sin = Math.sin, R = Math.random, RI = G.RIDES, rnd = (a, b) => a + R() * (b - a);
  Object.assign(RI, {
    scoops: { n: 'Scoops', what: 'Ice cream truck', top: 64.1, acc: 30, turn: 1.4, grip: 9.2, eat: .9, hp: 142, m: 1.8, r: 1.45, l: 2.45, col: '#f04a98' },
    blip: { n: 'Blip', what: 'Flying saucer', top: 63.5, acc: 41, turn: 1.7, grip: 6.4, eat: .97, hp: 88, m: .95, r: 1.9, l: 2.1, fly: [1.3, 12, 12], col: '#7a46e0' }
  });
  Object.assign(G.PACK_OF, { scoops: 'scoops', blip: 'blip' }); G.EXTRA.push('crm');
  const find = (s, id) => s.p.find(p => p.id === id), gap = (s, p, q) => s.T.gapTo(p.s, q.s), near = (s, p, a, b, w, k = 0) => s.p.filter(q => { if (q === p || q.dead || q.fin || q.gho > 0) return 0; const g = gap(s, p, q); return g > a && g < b && abs(q.d - p.d) < w + abs(g) * k && abs(q.h - p.h) < 14; }).sort((x, y) => gap(s, p, x) - gap(s, p, y));

  // ---------- Scoops: three scoops, each finds a rival ahead and lands on the windshield ----------
  G.SPECIAL.scoops = { n: 'Triple scoop', what: 'Ice cream lands on three rivals ahead', cd: 12, go: (s, p) => { const L = near(s, p, 2, 95, 12, .12); for (let i = 0; i < 3; i++) { const q = L[i] || L[0]; s.acts.push({ id: s.id++, k: 'icec', o: p.id, tg: q ? q.id : '', i, s: p.s + 1, d: p.d + (i - 1) * .7, h: p.h + 3, v: p.v + 40, vd: (i - 1) * 5, t: 0, end: q ? .55 + i * .16 + gap(s, p, q) * .004 : 1 }); } }, want: (s, p) => near(s, p, 4, 80, 9, .1).length > 0 };
  M.guess.icec = (s, a, dt) => { a.s = s.T.mod(a.s + a.v * dt); a.d += a.vd * dt; const k = cl(a.t / a.end, 0, 1); a.h = 1.6 + (1 - k) * 1.6 + sin(k * 3.14) * 4.5; };
  M.act.icec = (s, a, dt) => {
    const q = a.tg && find(s, a.tg), rem = Math.max(.03, a.end - a.t); if (a.tg && (!q || q.dead || q.fin)) { a.x = 1; return; }
    if (q) { a.v = q.v + s.T.gapTo(a.s, q.s) / rem; a.vd = (q.d - a.d) / rem; } M.guess.icec(s, a, dt); if (q) a.h += q.h; if (a.t < a.end) return; a.x = 1; s.ev.push({ k: 'scoop', s: a.s, d: a.d, h: q ? q.h + 1 : 0, i: a.i }); if (!q) return; s.why = ['special'];
    if (hurt(s, q, 9, find(s, a.o)) && !q.dead) { q.crm = 2.6; q.slw = Math.max(q.slw || 0, 1.8); q.wob = Math.max(q.wob || 0, q.kid ? .4 : .9); say(s, q, 'Brain freeze!', '#ffb3cf'); }
  };

  // ---------- Blip: lifts the next rival into the air and puts them down behind ----------
  G.SPECIAL.blip = { n: 'Beam me up', what: 'Lifts the next rival and drops them behind you', cd: 14, go: (s, p) => { const q = near(s, p, 0, 70, 12, .1).find(q => !(q.sh > 0) && !(q.safe > 0) && !(q.tw > 0) && !(q.run > 0) && !(q.sky > 0)); s.acts.push({ id: s.id++, k: 'beam', o: p.id, tg: q ? q.id : '', s: p.s, d: p.d, h: p.h, t: 0, end: q ? (q.kid ? 1.1 : 1.6) : .6 }); if (q) say(s, q, 'Beamed up!', '#a8ff7a'); }, want: (s, p) => near(s, p, 3, 50, 8, .1).length > 0 };
  M.act.beam = (s, a, dt) => {
    const p = find(s, a.o), q = a.tg && find(s, a.tg), T = s.T; if (!p || p.dead || p.fin || a.tg && (!q || q.dead || q.fin)) { a.x = 1; return; } a.s = p.s; a.d = p.d; a.h = p.h; if (q && RI[p.ride].fly && T.kind[T.ix(p.s)] !== 'tunnel') p.fh = Math.min(11.5, p.fh + dt * 26);
    if (q) { const g = T.gapTo(p.s, q.s), rem = Math.max(.12, a.end - a.t); q.tw = Math.max(q.tw || 0, .2); q.v = cl(p.v - (g + 10) / rem, 6, 150); q.d += cl(p.d - q.d, -1, 1) * Math.min(abs(p.d - q.d), 7 * dt); q.m = 0; q.last = { id: p.id, t: s.t, why: [0, 'special'] }; if (g < -8 || a.t >= a.end) { a.x = 1; q.tw = 0; s.why = ['special']; hurt(s, q, 12, p, { spin: q.kid ? .4 : .9, slow: .7 }); s.ev.push({ k: 'dropped', s: q.s, d: q.d, h: q.h }); } } else if (a.t >= a.end) a.x = 1;
  };
  M.each.push((s, dt) => { for (const p of s.p) if (p.crm > 0) p.crm = p.dead ? 0 : Math.max(0, p.crm - dt); });

  // ---------- how they look ----------
  const V = G.View && G.View.prototype; if (!V) return; const T = window.THREE, two = (x, y, z, ...o) => [[x, y, -z, ...o], [x, y, z, ...o]], { DRAW, ON } = G;
  Object.assign(G.RIG, {
    scoops: { seat: [-.34, 2.05, 0, .42], wheels: [...two(1.38, .46, 1.0, 'scoops_w', 1), ...two(-1.22, .46, 1.0, 'scoops_w')], fire: two(-2.66, 1.36, .5, .21), guns: two(2.25, 1.3, .52), size: [2.35, 1.25], lean: 2.8, cam: 1.16, high: 3.1, tall: 3 },
    blip: { seat: [-.12, 1.66, 0, .42], spins: [['blip_w', 0, .76, 0, 'y', 2.4]], fire: two(-2.14, .92, .16, .13), guns: two(2.05, 1.1, .5), size: [2.1, 2.1], lean: -4, cam: 1.1, high: 2.5, tall: 2.2 }
  });
  Object.assign(G.MAN, { scoops: { pose: 'sit', at: [-.4, 1.62, 0, .96], hands: [-.02, 2.24, .19], hold: 'wheel' }, blip: { pose: 'sit', at: [-.24, 1.2, 0, .92], hands: [.28, 1.5, .1], hold: 'wheel' } });
  const FLAV = ['#ff86ab', '#fff3dc', '#8fe6c2'].map(c => new T.Color(c)), RGB = [[1, .55, .7], [1, .95, .85], [.55, .9, .75]];
  const ball = (v, put, i) => { if (!v.iceM) { const g = new T.IcosahedronGeometry(.85, 2), m = v.iceM = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), 24); m.frustumCulled = false; for (let k = 0; k < 24; k++) m.setColorAt(k, FLAV[k % 3]); m.count = 0; v.sc.add(m); } const m = v.iceM; if (v.iceT !== v.t) { v.iceT = v.t; m.count = 0; } if (m.count > 23) return; const O = v.O2 = v.O2 || Object.assign(new T.Object3D(), { matrixAutoUpdate: false }); put(O); m.setMatrixAt(m.count, O.matrix); m.setColorAt(m.count++, FLAV[i % 3]); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; };
  DRAW.icec = function (s, a) { ball(this, O => this.pose(O, a.s, a.d, a.h, a.t * 9, 0, a.t * 11), a.i); if (R() < .6) { const q = this.spotOf(a.s, a.d, a.h), c = RGB[a.i % 3]; this.smoke.put({ x: q[0], y: q[1], z: q[2], vx: rnd(-2, 2), vy: 0, vz: rnd(-2, 2), l: .35, s: .3, e: .1, c, a: .9, g: 9 }); } };
  ON.scoop = function (s, e) { const q = this.spotOf(e.s, e.d, (e.h || 0) + .8), c = RGB[(e.i || 0) % 3]; for (let k = 0; k < 14; k++) { const a = R() * 6.28, v = rnd(4, 13); this.smoke.put({ x: q[0], y: q[1], z: q[2], vx: Math.cos(a) * v, vy: rnd(3, 10), vz: sin(a) * v, l: rnd(.35, .7), s: rnd(.25, .5), e: .15, c, a: .95, g: 22 }); } };
  ON.dropped = function (s, e) { const q = this.spotOf(e.s, e.d, 0); this.dust(q[0], q[1], q[2], 12, 3, [.8, 1, .75], .8, 11); };
  // The light: a wide soft column from the saucer down to whoever hangs in it, with rings that climb.
  DRAW.beam = function (s, a) {
    const c = this.cars[a.o], b = this.cars[a.tg]; if (!c || !c.show || this.beamT === this.t + a.o) return; this.beamT = this.t + a.o; const A = c.c, B = b ? [b.c.x, b.c.y - 1, b.c.z] : [A.x, A.y - 7, A.z], e = [B[0] - A.x, B[1] - A.y, B[2] - A.z], on = Math.min(1, a.t * 6), p = find(s, a.o), k9 = p ? p.v : 0, f = c.f || [0, 0, 0];
    for (const [w, col, al] of [[2.6, [.12, .75, .1], .6], [1.2, [.25, 1, .2], .6]]) this.glow.put({ x: A.x + e[0] / 2, y: A.y + e[1] / 2, z: A.z + e[2] / 2, l: .03, s: w * on, c: col, ax: e.map(x => x * 1.1), a: al });
    for (let i = 0; i < 3; i++) { const t = R(), w = R() * 6.28; this.glow.put({ x: A.x + e[0] * t + Math.cos(w) * 1.6, y: A.y + e[1] * t, z: A.z + e[2] * t + sin(w) * 1.6, vx: f[0] * k9, vy: 9, vz: f[2] * k9, l: .25, s: .16, e: .05, c: [1, 2.4, .7], a: .9 }); }
  };
  const drive = V.drive; V.drive = function (s, p, c, dt) { const out = drive.call(this, s, p, c, dt); if (p.crm > 0 && c.show && c.g) { const k = Math.min(1, p.crm * 2.2), rig = c.rig; ball(this, O => { O.matrix.copy(c.g.matrixWorld).multiply(this.iceO = (this.iceO || new T.Matrix4()).makeTranslation(rig.size[0] * .35, (rig.seat ? rig.seat[1] : 1.2) + .25, 0)).multiply((this.iceS = this.iceS || new T.Matrix4()).makeScale(1.25 * k, .8 * k, 1.25 * k)); }, p.i || 0); } return out; };
  const frame = V.frame; V.frame = function (s, dt, now, evs) { if (this.iceM && !s.p.some(p => p.crm > 0) && !s.acts.some(a => a.k === 'icec')) this.iceM.count = 0; return frame.call(this, s, dt, now, evs); };
  if (G.FAKE) G.FAKE.push(s => { const p = s.p[0], q = s.p[1] || p; return [{ id: 'pz1', k: 'icec', o: p.id, tg: q.id, i: 0, s: p.s + 9, d: 0, h: 2, v: 1, vd: 0, t: .2, end: 1 }]; });
})();
