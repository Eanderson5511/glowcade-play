// Nibbles, the wind-up mouse on cheese wheels: won by finishing the Tiny Cup. Its move: six little mice run ahead, and whoever they catch loses some boost, which they carry straight back to you.
// The model is made by tools/fast/rides12.py. How Nibbles is won is in js/games/fastmenu.js.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { hurt, say, ground } = H, { clamp: cl } = G, { abs, sin, cos, min, max, sign, PI, floor } = Math, R = Math.random, RI = G.RIDES, rnd = (a, b) => a + R() * (b - a);
  RI.nibbles = { n: 'Nibbles', what: 'Wind-up mouse', top: 63.9, acc: 39, turn: 1.64, grip: 9.6, eat: .92, hp: 112, m: 1.15, r: 1.2, l: 2.15, stunt: 1.35, col: '#a9a6b8' }; G.PACK_OF.nibbles = 'nibbles';
  const find = (s, id) => s.p.find(p => p.id === id), gone = q => q.dead || q.fin || G.gone(q), near = (s, p, a, b, w) => s.p.some(q => { if (q === p || gone(q)) return 0; const g = s.T.gapTo(p.s, q.s); return g > a && g < b && abs(q.d - p.d) < w + g * .1; });
  G.SPECIAL.nibbles = { n: 'Mouse party', what: 'Six little mice run ahead, steal boost and bring it to you', cd: 13, go: (s, p) => {
    const w = s.T.width(p.s) / 2 - 1.4; for (let i = 0; i < 6; i++) s.acts.push({ id: s.id++, t: 0, k: 'mice9', o: p.id, s: s.T.mod(p.s + 2 + i * 1.1), d: cl(p.d + (i % 3 - 1) * 1.6, -w, w), h: p.h, v: p.v + 14 + i * 3, vd: (i % 3 - 1) * 4, i, end: 5.2 });
    p.kick = max(p.kick, 1); s.ev.push({ k: 'squeak9', p: p.id, s: p.s, d: p.d, h: p.h });
  }, want: (s, p) => near(s, p, 6, 90, 9) };
  // Every mouse picks the nearest rival in front that no other mouse is after.
  M.guess.mice9 = (s, a, dt) => {
    const T = s.T, w = T.width(a.s) / 2 - 1.1; let b = null, bd = 60; for (const q of s.p) if (q.id !== a.o && !gone(q)) { const g = T.gapTo(a.s, q.s) + (q.q + a.i) % 3 * 9; if (g > -2 && g < bd) { b = q; bd = g; } } const v = b ? cl((b.d - a.d) * 2.6, -15, 15) : 5 * sin(a.t * 3 + a.i * 2); a.vd += cl(v - a.vd, -40 * dt, 40 * dt);
    a.s += a.v * dt; if (!T.run) a.s = T.mod(a.s); a.d += a.vd * dt; if (abs(a.d) > w) { a.d = sign(a.d) * w; a.vd *= -.7; } const g = T.gap[T.ix(a.s)] ? .6 : ground(s, a.s, a.d, a.h + 1.2); a.h += (max(0, g) - a.h) * min(1, dt * 14);
  };
  const SAY = ['Squeak! There goes your boost!', 'Mice! They took your boost!', 'Nibbled!', 'Squeaky thieves!'];
  M.act.mice9 = (s, a, dt) => {
    M.guess.mice9(s, a, dt); const T = s.T; if (a.t > a.end || T.run && a.s > T.len - 6) { a.x = 1; s.ev.push({ k: 'poof9', s: a.s, d: a.d, h: a.h }); return; }
    for (const q of s.p) if (q.id !== a.o && !gone(q) && abs(T.gapTo(a.s, q.s)) < .8 + RI[q.ride].l * .7 && abs(q.d - a.d) < .8 + RI[q.ride].r * .7 && abs(q.h - a.h) < 2.6) {
      a.x = 1; const o = find(s, a.o); s.ev.push({ k: 'poof9', s: a.s, d: a.d, h: a.h }); s.why = ['special']; if (hurt(s, q, 7, o, { slow: q.kid ? .85 : .74, spin: q.kid ? 0 : .22 }) && !q.dead) { const n = min(q.bo, q.kid ? .15 : .4); q.bo -= n; if (o && !o.dead) { o.bo = min(1, o.bo + max(.16, n * .7)); o.kick = max(o.kick, .4); } say(s, q, SAY[floor(R() * 4)], '#ffd84a'); if (o && !o.bot) say(s, o, 'Boost delivery!', '#ffd84a'); } return;
    }
  };
  // Small and quick: it slips through between two rivals and gets a little boost for it.
  M.ride.nibbles = (s, p, dt) => { if (p.dead || p.fin) return; let l = 0, r = 0; for (const q of s.p) if (q !== p && !gone(q) && abs(s.T.gapTo(p.s, q.s)) < 6) { const d = q.d - p.d; if (d > 0 && d < 5) r = 1; if (d < 0 && d > -5) l = 1; } if (l && r && s.t > (p.nb9 || 0)) { p.nb9 = s.t + 5; p.bo = min(1, p.bo + .3); p.kick = max(p.kick, .7); if (!p.bot) say(s, p, 'Squeezed through! Boost!', '#ffd84a'); } };

  // ---------- how it looks ----------
  const V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const { ON, DRAW } = G, two = (x, y, z, ...o) => [[x, y, -z, ...o], [x, y, z, ...o]];
  { const at = [-.18, 1.5, .94]; G.RIG.nibbles = { seat: [at[0] + .06, at[1] + .42, 0, .42], high: at[1] + 1.5, wheels: [...two(1.2, .43, .98, 'nibbles_w', 1), ...two(-1.2, .43, .98, 'nibbles_w')], fire: two(-2.16, .86, .46, .15), guns: two(1.75, 1.72, .86), size: [2.35, 1.2], lean: 3.2, cam: 1.16, tall: 3 }; G.MAN.nibbles = { pose: 'sit', at: [at[0], at[1], 0, at[2]], hands: [.36, 1.96, .17], hold: 'wheel' }; }
  G.MINE.mice9 = q => { q.ball(.62, '#b4b0c2', { y: .62, sx: 1.4 }, 12); q.ball(.42, '#b4b0c2', { x: .82, y: .82 }, 10); q.cone(.26, .5, '#b4b0c2', { x: 1.08, y: .74, rz: -PI / 2 }, 8); q.ball(.1, '#ff6f8f', { x: 1.6, y: .74 }, 6); for (const e of [-1, 1]) { q.ball(.32, '#b4b0c2', { x: .66, y: 1.28, z: e * .36, sx: .4 }, 9); q.ball(.23, '#ff9ab4', { x: .73, y: 1.28, z: e * .36, sx: .35 }, 8); q.ball(.08, '#1c2028', { x: 1.14, y: .96, z: e * .24 }, 6); q.ball(.16, '#ff9ab4', { x: .5, y: .12, z: e * .36, sy: .6 }, 6); q.ball(.16, '#ff9ab4', { x: -.5, y: .12, z: e * .36, sy: .6 }, 6); } q.tube([[-.8, .6, 0], [-1.3, .5, .2], [-1.7, .8, -.1], [-2, .7, .1]], .07, '#ff9ab4', {}, 6); q.slab([[-.42, -.3], [.42, 0], [-.42, .3]], .3, '#ffc83a', { x: 0, y: 1.36, rx: -PI / 2 }); }; G.ARMPOOL.mice9 = [26];
  const O = new T.Object3D(); O.matrixAutoUpdate = false; const M1 = new T.Matrix4();
  DRAW.mice9 = function (s, a) { if (a.t < 0) return; this.pose(O, a.s, a.d, a.h + .5 * abs(sin(a.t * 15 + a.i)), cl(-(a.vd || 0) * .03, -.5, .5), 0, 0); this.arm('mice9', O.matrix.multiply(M1.makeRotationZ(.22 * sin(a.t * 15 + a.i))), 1.25); };
  const puffs = (v, q, n, c) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, u = rnd(1.5, 5); v.smoke.put({ x: q[0], y: q[1] + .6, z: q[2], vx: cos(a) * u, vy: rnd(1, 4), vz: sin(a) * u, l: rnd(.35, .7), s: rnd(.15, .4), e: .6, c: c[i % c.length], a: .75, g: 3 }); } };
  ON.poof9 = function (s, e) { puffs(this, this.spotOf(e.s, e.d, e.h || 0), 9, [[1, .95, .8], [1, .82, .3]]); }; ON.squeak9 = function (s, e) { const c = this.cars[e.p]; if (c && c.c) puffs(this, [c.c.x, c.c.y + .6, c.c.z], 14, [[1, .82, .3], [1, 1, 1]]); };
  G.FAKE.push(s => { const p = s.p[0]; return [{ id: 'gm9', k: 'mice9', s: p.s + 10, d: 1, h: 0, v: 1, vd: 0, i: 0, t: .3, end: 5, o: p.id }]; });
})();
