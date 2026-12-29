// Run Now: the last places. The yard behind the house, the pool under the waterfall, the long trail and the graves. Numbers only.
'use strict';
(() => {
  const R = globalThis.RN, C = R.C, rnd = R.hash;
  R.POOL = [900, 400, -31.3]; R.YARD = [R.HALL[0], R.HALL[1] - 6]; R.GRAVE = [-1100, 600]; const [PX, PZ] = R.POOL;
  // ---------- the long trail: metres along it (s), metres to the right (o) ----------
  const X0 = -300, Z0 = -2000, L = 1480, tx = s => 34 * Math.sin(s / 112) + 11 * Math.sin(s / 45 + 2) - 10, td = s => 34 / 112 * Math.cos(s / 112) + 11 / 45 * Math.cos(s / 45 + 2);
  const TR = R.trail = { L, a: s => -Math.atan(td(s)), at(s, o = 0) { const a = TR.a(s); return [X0 + tx(s) + Math.cos(a) * o, Z0 - s - Math.sin(a) * o]; }, of(x, z) { let s = Z0 - z; for (let i = 0; i < 4; i++) { const a = TR.a(s), [px, pz] = TR.at(s); s += -(x - px) * Math.sin(a) - (z - pz) * Math.cos(a); } const a = TR.a(s), [px, pz] = TR.at(s); return [s, (x - px) * Math.cos(a) - (z - pz) * Math.sin(a)]; }, gy(s, o) { const d = Math.max(0, Math.abs(o) - 6.4); return 2.5 * Math.sin(s / 41) + .55 * Math.sin(s / 14 + 1) + .07 * Math.sin(s * .5 + o * .6) + d * d * .035 * C(1 - d / 34, .2, 1); }, obs: [], trees: [], far: [], W: 5.9 };
  // things in the way: trees and rocks to steer round, logs to jump
  for (let s = 90, i = 0; s < L - 60; i++) { const h = rnd(i * 7 + 3), k = h < .28 ? 'log' : h < .80 ? 'tree' : 'rock', o = (rnd(i * 11 + 4) - .5) * 9.6; TR.obs.push({ s, k, o: k === 'log' ? o * .45 : o, w: k === 'log' ? 3.3 : k === 'rock' ? .85 : .5, r: (rnd(i * 5) - .5) * .4 }); if (k === 'tree' && rnd(i * 13) < .45) TR.obs.push({ s: s + 3, k, o: o > 0 ? o - 5.4 : o + 5.4, w: .5, r: 0 }); s += 27 + rnd(i * 17) * 15 - Math.min(9, s / 130); }
  for (let i = 0; i < 5200; i++) { const s = -40 + i * (L + 130) / 5200, side = rnd(i * 3 + 21) < .5 ? -1 : 1; TR.far.push([s, side * (9.4 + Math.pow(rnd(i * 5 + 14), 1.15) * 36), .7 + rnd(i * 7 + 3) * .9, rnd(i * 9) * 6.28]); }
  for (let i = 0; i < 1500; i++) { const s = -36 + i * (L + 110) / 1500, side = rnd(i * 3 + 9) < .5 ? -1 : 1; TR.trees.push([s, side * (8.0 + Math.pow(rnd(i * 5 + 4), 1.5) * 20), .6 + rnd(i * 7) * .8, rnd(i) * 6.28]); }

  // ---------- the pool under the falls: walk about, find the radio, find what is under the tarp ----------
  R.shoreY = (x, z) => { const u = x - PX, v = z - PZ, d = C((-v - 27) / 7, 0, 1), k = C((Math.abs(u) - 13) / 9, 0, 1) + C((-v - 50) / 9, 0, 1); return -.42 + .62 * d * d * (3 - 2 * d) + .05 * Math.sin(u * .7) * Math.cos(v * .8) + k * k * 2.2 - 1.25 * Math.exp(-Math.pow((u - 3.4) / .95, 4)) * C((-v - 27) / 1.5, 0, 1); };
  R.bank = () => {
    const P = new R.Plan(), wood = { t: 'wood', c: '#5a5a3e', u: 1 }, y = (x, z) => R.shoreY(PX + x, PZ + z); P.move(PX, R.POOL[2], PZ, () => {
      P.plane(0, 0, -44, 62, 40, { t: 'gravel', u: 2.4, c: '#8c8a84', n: 88, f: (x, z) => R.shoreY(x, z) }); for (let i = 0; i < 46; i++) { const a = rnd(i * 3) * 2 - 1, x = a * 21, z = -27 - rnd(i * 5) * 30, r = .3 + rnd(i * 7) ** 2 * 1.3; if (Math.hypot(x + 6.5, z + 38) < 3 || Math.hypot(x - 7.5, z + 44) < 5 || Math.hypot(x - 1, z + 33) < 4.5 || Math.hypot(x - 2.6, z + 41) < 3 || Math.abs(x - 3.4) < 1.7 || Math.hypot(x + 1.5, z + 47) < 3) continue; P.ball(x, y(x, z) - .1, z, r, { t: 'rock', ru: 2, c: '#7c7a80', n: 9, m: 6, solid: r > .55 ? .95 : 0, f: (p, q, c) => .8 + .28 * Math.abs(Math.sin(p * 4 + i) * Math.cos(q * 5 + c * 3)) }); }
      // what the river brought down: a crate, a pack, a jacket on a branch
      { const h = y(-6.5, -38); P.box(-6.5, h, -38, 1.2, .62, .8, { ...wood, ry: .3 }); P.box(-6.2, h + .62, -38.5, 1.24, .05, .84, { ...wood, ry: .5, tilt: .5, solid: 0 }); P.box(-6.5, h + .25, -37.58, .5, .2, .02, { t: 'sledno', fit: 1, ry: .3, solid: 0, bump: 0 }); P.spot('crate', -6.5, h + .6, -38, 'Look in the crate', { r: 2 }); }
      { const h = y(.6, -41.5); P.ball(.6, h + .28, -41.5, .34, { t: 'cloth', c: '#4a5036', sx: 1, sy: 1.15, sz: .72 }); P.box(.6, h + .30, -41.2, .34, .26, .10, { t: 'cloth', c: '#3e442e', solid: 0 }); P.spot('pack', .6, h + .4, -41.5, 'Look in the backpack', { r: 1.9 }); }
      { const h = y(-1.5, -47); P.cyl(-1.5, h - .2, -47, .20, 2.4, { t: 'bark', r1: .12 }); P.q.push({ k: 'bar', a9: [0, 1.5, 0], b9: [.9, 2.0, .3], w: .07, t: 'bark', x: PX - 1.5, y: R.POOL[2] + h, z: PZ - 47, g: '' }); P.ball(-.9, h + 1.45, -46.85, .30, { t: 'cloth', c: '#6a4a2a', sx: .8, sy: 1.5, sz: .4 }); P.spot('coat', -1.1, h + 1.4, -46.9, 'Look in the jacket', { r: 1.9 }); }
      P.spot('tarp', 7.5, y(7.5, -44) + .7, -44, 'Pull off the tarp', { r: 2.6 }); P.spot('sled', 7.5, y(7.5, -44) + .7, -44, 'Get on a speedster', { r: 3.2 });
      P.wall(0, -56, 60, 1); P.wall(0, -26, 60, 1); for (const s of [-1, 1]) P.wall(s * 18, -42, 1, 34); P.wall(7.5, -45.6, 6, .8);
      for (let i = 0; i < 6; i++) P.mark('b' + i, 1 + (i % 3 - 1) * 1.3, -31.5 - (i / 3 | 0) * 1.4, 0); P.mark('mid', 0, -38);
    }); return P; };
  R.pl6 = R.bank();

  // ---------- the jump: where somebody is in the air at time t. i: which of the six ----------
  R.EDGE = 2.6; R.CATCH = 5.4; R.arc = (i, t, hold) => { const lane = (i - 2.5) * 1.5, u = (t - R.EDGE) / R.CATCH; if (u <= 0) return [PX + lane, .55 + .05 * Math.sin(t * 5 + i), PZ + 1.2 - (t - R.EDGE) * -7.5 - (i % 2) * 1.4]; const k = C(u, 0, 1.75), hu = hold ? Math.min(k, 1) : k, rx = Math.sin(i * 2.2) * .22, m = hu < 1 ? hu * hu * (3 - 2 * hu) : 1; return [PX + lane * (1 - m) + rx * m + (hold ? 0 : (k > 1 ? (k - 1) * lane * .9 : 0)), .55 + 5.2 * hu - 13.6 * hu * hu + i * .62 * m, PZ + 1.2 - (i % 2) * 1.4 * (1 - m) - 25.2 * hu]; };
  R.ROPE = [PX, PZ - 24]; R.ropeY = t => 9 + .8 * Math.sin(t * .9);
})();
