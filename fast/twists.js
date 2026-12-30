// Twists: one silly rule for the whole race, picked before the start by the first player. Their names are in js/games/fastmenu.js (TWISTS), in this order.
// 1 Moon jumps, 2 Hot potato, 3 Endless boost, 4 Chicken crates, 5 Bumper cars, 6 Team race (teams.js), 7 Night race (night.js). The rule travels as one small act that stays until the end, so every phone knows it.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { say } = H, { clamp: cl } = G, { abs, sin, cos, min, max, PI } = Math, R = Math.random, RI = G.RIDES, rnd = (a, b) => a + R() * (b - a);
  // pt8: seconds until the potato pops, for whoever has it.
  G.EXTRA.push('pt8'); { const f = G.create; G.create = (L, o, ...a) => { const s = f(L, o, ...a), k = o && o.twist | 0; for (const p of s.p) { p.pt8 = 0; p.po8 = 0; } s.tw8 = k >= 1 && k <= 7 ? k : 0; if (s.tw8) s.acts.push({ id: 'tw8', k: 'twist', i: s.tw8, t: 0, s: 0, d: 0, h: 0, v: 0 }); return s; }; }
  const twist = G.twist = s => { for (const a of s.acts) if (a.k === 'twist') return a.i; return 0; }; M.act.twist = () => { };
  const NEWS = ['', 'Moon jumps! Everybody flies far.', 'Hot potato! Bump somebody to pass it on.', 'Endless boost! Hold it all day.', 'Chicken crates! Every crate has a chicken.', 'Bumper cars! Everything bounces.', '', 'Night race! Headlights on!'];

  // ---------- on phones too: gravity and boost ----------
  M.own.push((s, p, dt) => { const k = twist(s); if (k === 1) { if (p.air && !RI[p.ride].fly && p.vh < 20 && !(p.fal > 0) && !p.hole) p.vh += (s.T.def.grav || 30) * .55 * dt; } else if (k === 3 && !p.dead) p.bo = max(p.bo, .34); });

  // ---------- only where the race is worked out ----------
  const out = q => q.dead > 0 || q.fin || q.gho > 0 || q.hid > 0 || q.sky > 0 || q.run > 0 || q.du > 0 || q.cut > 0 || q.war > 0, next = (s, but) => { const L = s.p.filter(q => q !== but && !out(q) && !q.bad); return L.length ? L[Math.floor(R() * min(L.length, 9))] : null; };
  const SPLAT = ['Splat!', 'Mashed!', 'Extra butter!', 'Potato power!'];
  M.each.push((s, dt) => {
    const k = s.tw8; if (!k) return; if (!s.tn8 && s.t > .8) { s.tn8 = 1; if (NEWS[k]) s.ev.push({ k: 'news', txt: NEWS[k] }); }
    if (k === 2) {
      const p = s.p.find(q => q.pt8 > 0); if (!p) { s.potn = s.potn || s.t + 5; if (s.t < s.potn) return; const q = next(s, s.potl); if (!q) return; s.potn = 0; q.pt8 = 13; q.po8 = s.t + 1; s.ev.push({ k: 'potato', p: q.id }); say(s, q, 'You have the hot potato!', '#ffd34d'); return; }
      if (p.dead > 0 || p.fin) { p.pt8 = 0; s.potl = p; s.potn = s.t + 3; return; } p.pt8 = max(0, p.pt8 - dt); p.bo = min(1, p.bo + dt * .14);
      if (p.pt8 <= 0) { s.potl = p; s.potn = s.t + 4; s.ev.push({ k: 'potpop', p: p.id, s: p.s, d: p.d, h: p.h }); if (!(p.sh > 0)) { p.v *= p.kid ? .75 : .5; p.spin = max(p.spin, p.kid ? .35 : .9); if (!s.T.stick[s.T.ix(p.s)] && !RI[p.ride].fly) { p.vh = 12; p.h += .06; p.air = 1; p.at = .3; } } say(s, p, SPLAT[Math.floor(R() * 4)], '#ffd34d'); return; }
      if (s.t < p.po8) return; const A = RI[p.ride]; for (const q of s.p) if (q !== p && !out(q)) { const B = RI[q.ride]; if (abs(s.T.gapTo(p.s, q.s)) < (A.l + B.l) * .95 + 1.4 && abs(p.d - q.d) < A.r + B.r + 1.3 && abs(p.h - q.h) < 3.2) { q.pt8 = max(p.pt8, 4); p.pt8 = 0; q.po8 = s.t + 1.1; p.bo = min(1, p.bo + .3); p.kick = max(p.kick, .8); say(s, p, 'Phew! Passed it on!', '#8dff5a'); say(s, q, 'You have the hot potato!', '#ffd34d'); s.ev.push({ k: 'potato', p: q.id }); break; } }
    } else if (k === 4) { for (const e of s.ev) if ((e.k === 'crate' || e.k === 'lap') && e.p) { const p = s.p.find(q => q.id === e.p); if (p && p.item !== 'chicken' && !p.fin) { p.item = 'chicken'; p.cnt = 1; p.nx = s.t + rnd(.8, 3); } } }
    else if (k === 5) for (let a = 0; a < s.p.length; a++) for (let b = a + 1; b < s.p.length; b++) {
      const p = s.p[a], q = s.p[b]; if (abs(p.d - q.d) > 6 || out(p) || out(q) || s.t < max(p.po8, q.po8)) continue; const A = RI[p.ride], B = RI[q.ride], g = s.T.gapTo(p.s, q.s); if (abs(g) > (A.l + B.l) * .95 + .4 || abs(p.d - q.d) > A.r + B.r + .5 || abs(p.h - q.h) > 2.6) continue;
      const z = Math.sign(q.d - p.d || R() - .5), m = A.m + B.m; p.m -= z * 30 * B.m / m; q.m += z * 30 * A.m / m; if (abs(g) > 2) { const f = g > 0 ? p : q, l = f === p ? q : p; f.v *= .86; l.v += 7; } for (const c of [p, q]) { c.po8 = s.t + .7; if (!c.air && !RI[c.ride].fly && !s.T.stick[s.T.ix(c.s)]) { c.vh = 6.5; c.h += .06; c.air = 1; c.at = .3; } } s.ev.push({ k: 'boing', s: p.s, d: (p.d + q.d) / 2, h: p.h });
    }
  });
  // A robot with the potato goes after the nearest rival in front of it, and the others keep away.
  M.think.push((s, p, o) => { if (s.tw8 !== 2 || p.fin || p.dead) return; const T = s.T; if (p.pt8 > 0) { let b = null, bd = 90; for (const q of s.p) if (q !== p && !out(q)) { const g = T.gapTo(p.s, q.s); if (g > -4 && g < bd) { b = q; bd = g; } } if (b) { o.x = cl(o.x * .4 + (b.d - p.d) * .16, -1, 1); o.b = bd > 6 ? 1 : 0; } return; } const h = s.p.find(q => q.pt8 > 0); if (h && p.q % 2 && abs(T.gapTo(p.s, h.s)) < 14 && abs(h.d - p.d) < 7) o.x = cl(o.x + Math.sign(p.d - h.d || 1) * .5, -1, 1); });

  // ---------- how it looks ----------
  const V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const { ON, DRAW } = G, O = new T.Object3D; O.matrixAutoUpdate = false;
  G.MINE.potato8 = q => { q.ball(1, '#c98f52', { sx: 1.12, sy: .84, sz: .9 }, 16); for (const [x, y, z] of [[-.5, .55, .5], [.1, .7, -.45], [-.7, -.1, -.55], [-.2, -.55, .6], [.35, -.6, -.3]]) q.ball(.09, '#8a5a2c', { x: x * 1.05, y: y * .95, z, sy: .5 }, 6); for (const e of [-1, 1]) { q.ball(.24, '#fff', { x: .93, y: .2, z: e * .3, sx: .6 }, 9); q.ball(.13, '#1c1420', { x: 1.06, y: .2, z: e * .27, sx: .6 }, 7); q.box(.08, .07, .34, '#7a4a20', { x: 1.0, y: .48, z: e * .32, rx: e * .5 }); } q.ball(.2, '#6a2a18', { x: 1.02, y: -.22, sx: .4, sy: 1.1 }, 8); q.cone(.18, .4, '#5cb548', { y: .78, rz: .4 }, 5); q.cone(.16, .34, '#7ad05a', { y: .78, rz: -.5 }, 5); }; G.ARMPOOL.potato8 = [2];
  DRAW.twist = function (s, a) {
    if (a.i !== 2) return; for (const p of s.p) if (p.pt8 > 0) { const c = this.cars[p.id]; if (!c || !c.show && !s.wait) continue; const f = p.pt8 < 4 ? 9 : 4, z = 1 + .14 * abs(sin(this.t * f)) + (p.pt8 < 4 ? .25 : 0), hi = (c.rig && c.rig.high || 2.4) + .7; this.pose(O, p.s, p.d, p.h + hi + .25 * sin(this.t * 6), p.yaw || 0, 0, .15 * sin(this.t * 9)); this.arm('potato8', O.matrix, z); if (R() < .5) { const q = this.spotOf(p.s, p.d, p.h + hi + .8); this.smoke.put({ x: q[0], y: q[1], z: q[2], vx: rnd(-1, 1), vy: rnd(2, 4), vz: rnd(-1, 1), l: .6, s: .2, e: .8, c: p.pt8 < 4 ? [1, .55, .35] : [1, 1, 1], a: .5 }); } }
  };
  G.FAKE.push(s => [{ id: 'gt8', k: 'twist', i: 2, s: s.p[0].s, d: 0, h: 0, v: 0, t: 1 }]); Object.assign(G.FAKEP, { pt8: 6 });
  ON.potpop = function (s, e) { const q = this.spotOf(e.s, e.d, (e.h || 0) + 2.4); for (let i = 0; i < 40; i++) { const b = R() * 6.28, u = rnd(3, 13); this.smoke.put({ x: q[0], y: q[1], z: q[2], vx: cos(b) * u, vy: rnd(2, 12), vz: sin(b) * u, l: rnd(.6, 1.2), s: rnd(.15, .5), e: .3, c: i % 3 ? [1, .93, .68] : [.8, .56, .32], a: .95, g: 22 }); } this.shake(...q, .35, 50); };
  ON.potato = function (s, e) { const c = this.cars[e.p]; if (c && c.c) for (let i = 0; i < 12; i++) this.glow.put({ x: c.c.x, y: c.c.y + 2.6, z: c.c.z, vx: rnd(-6, 6), vy: rnd(1, 7), vz: rnd(-6, 6), l: .5, s: .14, e: .03, c: [2.4, 1.6, .4], g: 10 }); };
  // Over the picture: whoever has it sees the seconds, everybody else who has it.
  G.OVER = G.OVER || []; G.OVER.push((HU, c, s, v, p, cam, now, u) => { if (twist(s) !== 2 || s.wait > 0 || p.fin) return; const { x, y, w, h } = v, q = p.pt8 > 0 ? p : null; if (!q) return; const z = max(15, min(w, h * 1.3) * .044), n = Math.ceil(q.pt8), k = 1 + (q.pt8 < 4 ? .18 * abs(sin(now * 7)) : 0); HU.text(c, 'Hot potato! Bump somebody!', x + w / 2, y + h * .3, z, '#ffd34d', 'center', 1); HU.text(c, String(n), x + w / 2, y + h * .3 + z * 1.7 * k, z * 1.7 * k, q.pt8 < 4 ? '#ff6a4a' : '#ffffff', 'center', 1); });
})();
