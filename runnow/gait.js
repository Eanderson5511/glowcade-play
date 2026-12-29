// Mile 307: how people walk and run. The foot on the ground stays put, the heel lands first, the toes push off, and everybody has their own walk.
'use strict';
(() => {
  const R = globalThis.RN, T = THREE, F = R.folk, C = R.C, V3 = (x, y, z) => new T.Vector3(x, y, z), J = (p, n) => p.J[F.ix[n]], sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); }, K = s => s === 'L' ? 1 : -1, TAU = Math.PI * 2;
  // st: length of a step, bob: up and down, sway: hips, tw: shoulders, arm: swing, lean: forward, wide: feet apart, elb: bent arms, head: nod
  const N = { st: 1, bob: 1, sway: 1, tw: 1, arm: 1, lean: 0, wide: 1, elb: 0, head: 0 };
  R.GAIT = { dez: { st: 1.05, bob: .8, sway: .7, tw: 1.3, arm: 1.1, wide: 1.25 }, june: { st: .88, bob: .8, sway: .9, tw: .7, arm: .7, wide: .8, elb: .3 }, theo: { st: 1.08, bob: 1.6, sway: 1.1, tw: 1.2, arm: 1.5, lean: .03, head: .05 }, carmen: { st: .98, bob: .7, sway: 2.1, tw: 1.2, arm: .9, wide: .45 }, micah: { st: .82, bob: 1.1, sway: .8, tw: .6, arm: .5, lean: .09, elb: .6, head: .03 }, wren: { st: .92, bob: .25, sway: .5, tw: .3, arm: .25, wide: .6 }, ruth: { st: .72, bob: .9, sway: 1.9, tw: .8, arm: .6, lean: .06, wide: 1.2 }, hank: { st: .95, bob: 1.1, sway: 1.6, tw: .9, arm: .7, lean: .05, wide: 1.5 }, finn: { st: 1.1, bob: 1.5, sway: 1.2, tw: 1.4, arm: 1.4, wide: 1.1 }, sage: { st: 1.02, bob: .7, sway: 1.8, tw: 1.1, arm: 1.2, wide: .6 }, andre: { st: .95, bob: 1.0, sway: .9, tw: 1.7, arm: 1.0, wide: 1.6, elb: .4 }, cop: { st: 1.0, bob: .6, sway: 1.0, tw: 1.3, arm: .45, wide: 1.7, elb: .35 } };
  R.poses.walk = (p, t) => {
    const run = C((p.sp - 2) / 2.4, 0, 1), sp = C(p.sp / 1.1, 0, 1); if (sp < .06) return R.poses.stand(p, t); const g = { ...N, ...(p.gait || {}) }, scare = C(p.face ? p.face.fear || 0 : 0, 0, 1) * (1 - run * .5), leg = J(p, 'hips').y;
    // D: how much of a step cycle a foot is on the ground; A: how far in front the heel lands. Cycle length is what the ground says, so nothing slides
    const D = .62 - .25 * run, cyc = (1.32 + 1.30 * run) * g.st * (1 - .16 * scare) * leg / .95 * (.62 + .38 * sp), A = D * cyc / 2, u0 = p.gw9 = ((p.gw9 || 0) + ((p.walk || 0) - (p.gl9 ?? p.walk ?? 0)) / cyc) % 1; p.gl9 = p.walk || 0; const w = u0 * TAU, W2 = w * 2, amp = sp;
    // lowest just after a heel lands, highest over the straight leg; in a run it is the other way round
    const low = Math.cos(W2 - .5), y = (-.020 - .055 * run - .02 * scare) - low * (.013 * (1 - run) * g.bob) + low * .034 * run * (g.bob * .5 + .5);
    p.root.set(Math.sin(w) * .022 * (1 - run * .6) * amp * (.6 + .4 * g.wide), y * amp, .0); const tw = Math.cos(w), sw = Math.sin(w);
    p.set('hips', .02 + (.11 * run + g.lean * .5 + .03 * scare) * amp, tw * .11 * amp, sw * .045 * g.sway * (1 - run * .5) * amp); p.set('spine', (.02 + .10 * run + g.lean * .6 + .09 * scare) * amp, -tw * .06 * amp, -sw * .030 * g.sway * amp);
    const lag = Math.cos(w - .28); p.set('chest', (.01 + .06 * run + g.lean * .4 + .08 * scare) * amp, -lag * (.13 + .07 * run) * g.tw * amp, -sw * .012 * g.sway * amp); p.set('neck', (-.09 * run - g.lean * .8 - .10 * scare) * amp, lag * .05 * amp, 0); p.set('head', (-.07 * run - g.lean * .5 - .05 * scare + Math.cos(W2 - 1.1) * (.010 + g.head)) * amp, lag * .05 * amp, sw * .012 * g.sway * amp);
    const cl = .11 - .08 * run - .10 * scare, up9 = Math.cos(w - .4) * .03 * amp; p.set('clavL', 0, 0, -cl - up9); p.set('clavR', 0, 0, cl - up9); p.solve();
    for (const S of ['L', 'R']) {
      const k = K(S), u = (u0 + (k > 0 ? 0 : .5)) % 1, f = J(p, 'foot' + S); let z, h, pt; const strike = -.34 * (1 - run * 1.1), off = .62 + .30 * run;
      if (u < D) { const q = u / D; z = A * (1 - 2 * q); pt = q < .16 ? strike * (1 - sm(q / .16)) : q > .52 ? off * Math.pow((q - .52) / .48, 1.6) : 0; h = pt > 0 ? Math.sin(pt) * .135 : -Math.sin(pt) * .045; if (pt > 0) z += (1 - Math.cos(pt)) * .13; }
      else { const v = (u - D) / (1 - D), m = -2 * A * (1 - D) / D, e = v * v * (3 - 2 * v), b = (v * v * v - 2 * v * v + v) * m, d = (v * v * v - v * v) * m; z = -A + 2 * A * e + b + d + (1 - Math.cos(off)) * .13 * (1 - v) * (1 - v); pt = off * (1 + .25 * Math.sin(Math.min(1, v * 3) * Math.PI)) * (1 - sm(v / .62)) + strike * sm((v - .45) / .5); h = Math.sin(off) * .135 * (1 - sm(v / .5)) + Math.sin(Math.PI * Math.pow(v, .8)) * (.045 + .30 * run) + Math.max(0, -Math.sin(strike) * .045) * sm((v - .6) / .4); }
      p.footTo(S, V3(f.x * (.55 - .22 * run) * g.wide + k * .012, f.y + h * amp, f.z + z * amp - .035 * run), null, pt * amp, k * .10);
    }
    const L = p.rest[F.ix.foreL].length() + p.rest[F.ix.handL].length(), H = R.HAND;
    for (let j = 0; j < 2; j++) { const S = j ? 'R' : 'L', k = K(S); if (p.busy && p.busy[j]) { H[p.busy[j]](p, S, t); continue; } const s = -Math.cos(w - .22 - .1 * run) * k * g.arm * (1 - .55 * scare), fw = Math.max(0, s), sh = J(p, 'arm' + S), el = g.elb * .22 + .34 * scare; p.handTo(S, V3(k * (Math.abs(sh.x) + .040 - .10 * run - .05 * fw - .06 * scare), sh.y - L * (.955 - .38 * run - el) + fw * (.075 + .15 * run) + Math.max(0, -s) * .02, .035 + s * (.20 + .13 * run) * amp + .17 * run + el * .5), V3(k * .32, -.15, -1), k * .55); p.palm(S, V3(-.1 * k, -1 + .85 * run + el, .15 + run + fw * .25), V3(-k, 0, .1)); p.curl(S, .5 + .8 * run + .4 * scare); }
  };
  if (!R.World) return; const set0 = R.World.prototype.set; R.World.prototype.set = function (v, s, dt, me) { this.P.forEach((p, i) => { if (!p.gait && s.cast[i]) p.gait = R.GAIT[s.cast[i].voice]; }); for (const c of [this.cop, this.cop2]) if (c && !c.gait) c.gait = R.GAIT.cop; return set0.call(this, v, s, dt, me); };
})();
// The wolf: up on two legs when it walks and sniffs, down on all fours when it runs.
(() => {
  const R = globalThis.RN, T = THREE, F = R.folk, C = R.C; if (!R.poses.beast) return; const V3 = (x, y, z) => new T.Vector3(x, y, z), J = (p, n) => p.J[F.ix[n]], sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); }, TAU = Math.PI * 2, up0 = R.poses.beast;
  // one paw of a gallop: on the ground for D of the time, moving back as fast as the ground does
  const paw = (u, D, A, lift) => { u = (u % 1 + 1) % 1; if (u < D) return [A * (1 - 2 * u / D), 0, C((u / D - .55) / .45, 0, 1)]; const v = (u - D) / (1 - D), m = -2 * A * (1 - D) / D, e = v * v * (3 - 2 * v); return [-A + 2 * A * e + (v * v * v - 2 * v * v + v) * m + (v * v * v - v * v) * m, Math.sin(Math.PI * Math.pow(v, .85)) * lift, 1 - sm(v * 1.6)]; };
  R.poses.beast = (p, t) => {
    const want = p.mood !== 'grab' && p.mood !== 'roar' && p.sp > 2.9 ? 1 : 0, q = p.four = (p.four || 0) + (want - (p.four || 0)) * .12; if (q < .5) { up0(p, t); return; }
    const cyc = 2.5 + .22 * Math.min(8, p.sp), D = .30, A = D * cyc / 2, u0 = p.gw9 = ((p.gw9 || 0) + ((p.walk || 0) - (p.gl9 ?? p.walk ?? 0)) / cyc) % 1; p.gl9 = p.walk || 0; const w = u0 * TAU, H = J(p, 'hips').y, bend = Math.cos(w - .6), side = Math.sin(t * 1.7) * .04;
    p.root.set(side * .3, -H * .36 + Math.sin(w + 2.4) * .075, -.10); p.set('hips', 1.02 - bend * .16, side, Math.sin(w) * .04); p.set('spine', .16 + bend * .20, 0, 0); p.set('chest', .10 + bend * .16, 0, -Math.sin(w) * .03); p.set('neck', -.55 - bend * .10, 0, 0); p.set('head', -.62 - bend * .10 + Math.sin(t * 9) * .02, Math.sin(t * 1.3) * .06, side); p.set('clavL', 0, -.18, -.10); p.set('clavR', 0, .18, .10); p.solve();
    for (const S of ['L', 'R']) { const k = S === 'L' ? 1 : -1, f = J(p, 'foot' + S), [z, h, o] = paw(u0 + .50 + (k > 0 ? 0 : .10), D, A, .34); p.footTo(S, V3(k * .15, f.y + .05 + h + o * .06, z * .62 - .06), V3(k * .5, .25, 1), .55 + o * .7, k * .12); }
    for (const S of ['L', 'R']) { const k = S === 'L' ? 1 : -1, [z, h, o] = paw(u0 + (k > 0 ? 0 : .12), D, A, .30), y = J(p, 'foot' + S).y; p.handTo(S, V3(k * (.17 + h * .1), y + .02 + h, .74 + z * .62), V3(k * .7, .5, -1), 0); p.palm(S, V3(0, -.35 - o * .65, 1 - o * .7), V3(0, -1, -.3 - o * .4)); p.curl(S, .25 + o * .5); }
  };
})();
