// Mile 307: running for your life. The whole body does it: elbows bent and pumping from hip to chin, shoulders against hips, a lean into every bend,
// chest going for air, and now and then a foot that catches on something. Nobody runs in step with anybody else.
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.poses) return; const F = R.folk, C = R.C, V3 = (x, y, z) => new T.Vector3(x, y, z), J = (p, n) => p.J[F.ix[n]], K = s => s === 'L' ? 1 : -1, TAU = Math.PI * 2, sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); };
  const walk0 = R.poses.walk; R.poses.walk = (p, t, dt = 0) => {
    const run = sm((p.sp - 2.6) / 1.8); p.rn26 = run; if (run < .02) { p.tn26 = 0; return walk0(p, t, dt); } const g = p.gait || {}, id = p.id26 = p.id26 ?? Math.random() * 9;
    // how sharply this one turns right now, felt a moment later in the whole body
    const ya = p.g.rotation.y, d9 = dt > 0 && p.py26 !== undefined ? C(Math.atan2(Math.sin(ya - p.py26), Math.cos(ya - p.py26)) / dt, -2.5, 2.5) : 0; p.py26 = ya; p.tn26 = (p.tn26 || 0) + (d9 - (p.tn26 || 0)) * Math.min(1, dt * 4);
    // a stumble: the body falls forward over its feet and the arms fly out, then the steps catch it
    p.nx26 = (p.nx26 ?? 3 + id * .9) - dt; if (p.nx26 < 0) { p.nx26 = 7 + Math.random() * 8; p.sb26 = 1; } p.sb26 = Math.max(0, (p.sb26 || 0) - dt * 1.5); const sb = Math.sin(sm(p.sb26) * Math.PI) * run, me = p.nohead ? 1 : 0;
    walk0(p, t, dt); const w = (p.gw9 || 0) * TAU, tw = Math.cos(w), sw = Math.sin(w), ln = C(-p.tn26 * .16, -.24, .24) * run, air = Math.sin(t * 7.2 + id) * run, wob = Math.sin(t * 1.9 + id * 3) * .03;
    p.root.x += ln * .12; p.root.y -= .05 * sb; const add = (b, x, y, z) => { const q = p.b(b), e = add.e || (add.e = new T.Euler()), h = add.q || (add.q = new T.Quaternion()); q.multiply(h.setFromEuler(e.set(x, y, z, 'XYZ'))); };
    add('hips', (.05 + .16 * sb) * run, 0, ln * .55); add('spine', .06 * run + .18 * sb + air * .012, 0, ln * .45); add('chest', .05 * run + air * .022, -tw * .16 * run * (g.tw || 1) * .8, ln * .25 + wob * run); add('neck', -.07 * run - .16 * sb - air * .02, tw * .07 * run, -ln * .55); add('head', -.05 * run - .10 * sb - air * .015, tw * .06 * run, -ln * .55 - wob * run);
    const up = air * .035; p.set('clavL', 0, 0, .02 * run - up); p.set('clavR', 0, 0, -.02 * run + up); p.solve(); if (p.face && !p.talk) p.face.jaw = Math.max(p.face.jaw || 0, (.05 + .045 * air) * run);
    for (const S of ['L', 'R']) {
      const f = 1, k = K(S), s = -Math.cos(w - .30) * k, a = p.at('arm' + S, V3()), fw = Math.max(0, s), bk = Math.max(0, -s), lit = p.busy && p.busy[S === 'L' ? 0 : 1] ? .72 : 1, h0 = p.at('hand' + S, V3());
      // forward: the hand comes up to the chin and a little across. Back: the fist passes the hip and the elbow goes high
      const to = V3(a.x - k * (.02 + .10 * fw * lit) + k * .035 * bk, a.y - .30 + (.17 * fw * lit - .06 * bk) + me * .035, a.z + .13 + (.24 * fw - .27 * bk) * lit + me * .07); to.lerp(V3(a.x + k * .34, a.y - .02 + .1 * Math.sin(t * 13 + k), a.z + .26), sb * .8);
      h0.lerp(to, run); p.handTo(S, h0, V3(k * (.34 + .2 * bk), -.45, -1), k * .55); p.palm(S, V3(-.22 * k, .35 * fw - .45 * bk - .05, 1), V3(-k, .1, .05)); p.curl(S, 1.05 - .75 * sb);
    }
  };
})();
