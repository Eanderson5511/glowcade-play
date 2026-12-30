// Weight. Every body sits on springs above its wheels: it leans out of a bend and swings back, squats when it takes off, dips its nose when it slows down, and sinks in after a landing. Light ones are quick and bouncy, heavy ones slow.
// Only the picture. The rules of the race know nothing of it.
'use strict';
(() => {
  const G = window.GGF, V = G.View && G.View.prototype; if (!V) return; const { clamp: cl } = G, { abs, sign, min, max, sqrt } = Math, RI = G.RIDES;
  // One spring: x runs after to, with speed v. w: how quick, z: how much it is held back (1: no swinging at all)
  const spring = (q, k, to, w, z, dt) => { q[k + 'v'] += (w * w * (to - q[k]) - 2 * z * w * q[k + 'v']) * dt; q[k] += q[k + 'v'] * dt; };
  // Called by drive() in view.js before a machine is placed. Sets c.roll and c.pitch and gives back how far the body sinks in.
  V.sway = function (p, c, dt, acc, lat) {
    const q = c.sw9 = c.sw9 || { r: 0, rv: 0, p: 0, pv: 0, h: 0, hv: 0, air: 0, vh: 0, hu: 0 }, ride = RI[p.ride], m = max(.6, ride.m), fly = ride.fly || c.kin || ride.hover, w = 13.5 / sqrt(sqrt(m)), z = fly ? .62 : .36;
    if (!(dt > 0)) return q.h; const tr = fly || c.rig.lean < 0 ? lat * c.rig.lean : cl(lat * c.rig.lean * .8, -.15, .15), tp = cl(acc * .0014, -.06, .05) + (p.air ? cl(p.vh * .012, -.22, .22) : 0);
    if (q.air && !p.air) { const hit = min(1, max(0, -q.vh - 2) / 16); q.hv -= (fly ? .8 : 2.1) * hit; q.pv -= .9 * hit; q.rv += (p.i % 2 ? 1 : -1) * .5 * hit; } q.air = p.air; q.vh = p.vh || 0;
    if (p.hurt > q.hu + .05) { q.rv += (p.st > 0 ? -1 : p.st < 0 ? 1 : p.i % 2 ? 1 : -1) * 1.5 / sqrt(m); q.hv += .5; } q.hu = p.hurt || 0;
    for (let t = min(dt, .1); t > .0001; t -= 1 / 90) { const u = min(t, 1 / 90); spring(q, 'r', tr, w * .82, z, u); spring(q, 'p', tp, w, z + .1, u); spring(q, 'h', p.air && !fly ? .07 : 0, w * 1.25, z, u); }
    const lim = fly || c.rig.lean < 0 ? .6 : .2; q.r = cl(q.r, -lim, lim); if (abs(q.r) === lim) q.rv = 0; q.h = cl(q.h, -.14, .1); c.roll = q.r; c.pitch = q.p; return q.h;
  };
  // The wheels stay on the road while the body moves above them.
  V.treads = function (p, c) { const q = c.sw9; if (!q || c.kin || c.rig.soft || !c.wheels.length) return; for (const w of c.wheels) w.h.position.y = w.r - cl(q.h + (q.p - (p.air ? cl(p.vh * .012, -.22, .22) : 0)) * w.h.position.x - q.r * w.h.position.z, -.14, .24);
    if (c.rig.lean > 0) for (const w of c.wheels) w.h.rotation.x = -q.r; };
})();
