// Princess Adventure: what makes the animals and the family feel alive. They notice what she does, answer a moment later,
// find something to do when she stands still, speed up and slow down softly, and nobody stands inside anybody.
(() => {
  const P = window.PL, C = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), PI = Math.PI;
  // Speeds: quick to start, slower to stop, and softly into the last step.
  P.pace = (q, d, sp, dt, thru) => { const want = thru ? sp : Math.min(sp, Math.sqrt(15 * d) + .12), v = q.vv || 0; q.vv = v < want ? Math.min(want, Math.max(v, .5) + 11 * dt) : Math.max(want, v - 20 * dt); return q.vv; };
  // Two bodies that are too close slide apart. Only the one that may move does.
  P.apart = (M, q, o, R, dt, k = 7) => { let x = q.x - o.x, z = q.z - o.z, d = Math.hypot(x, z); if (d >= R) return 0; if (d < .01) { const a = (q.sa9 = q.sa9 ?? Math.random() * 6.28); x = Math.sin(a); z = Math.cos(a); d = 1; } const s = (R - Math.min(d, R)) * Math.min(1, dt * k) + .002, nx = q.x + x / d * s, nz = q.z + z / d * s; if (M.free(nx, nz, .16)) { q.x = nx; q.z = nz; } else if (M.free(q.x - z / d * s, q.z + x / d * s, .16)) { q.x -= z / d * s; q.z += x / d * s; } return 1; };
  // What each of them likes to do while she stands still. The number says how much, and it drops for a while after doing it.
  const HABITS = {
    pup: { sniffy: [1, 2.6], tail: [.8, 1.7], bow: [.9, 1.4], sit: [1, 4], look: [.7, 2.2], nap: [0, 9] },
    freddy: { wash: [1.1, 3.4], stretch: [.8, 1.8], roll: [.6, 2.4], look: [1, 3], nap: [0, 14] },
  };
  const pick = (q, kind, still) => { const H = HABITS[kind], n = q.t; let best = null, b9 = -1; q.did9 = q.did9 || {}; for (const k in H) { let v = H[k][0] * rnd(.5, 1); if (k === 'nap') v = still > 22 ? .5 + (still - 22) * .03 : 0; const ago = n - (q.did9[k] ?? -99); if (ago < 24) v *= .15 + ago / 30; if (v > b9) { b9 = v; best = k; } } q.did9[best] = n; return [best, H[best][1] * rnd(.85, 1.2)]; };
  const clear = q => { q.tw = 0; q.lean = 0; q.bow = 0; q.sniff = 0; q.sleep = 0; q.pitch = 0; q.turn = 0; if (q.hab) q.hab = null; };
  // One frame of a habit: only the pose changes, never the place.
  const pose = (q, h, dt) => { h.t += dt; const u = C(h.t / h.d, 0, 1), e = Math.sin(Math.min(1, Math.min(u, 1 - u) * 5) * PI / 2), t = h.t; switch (h.k) {
    case 'sniffy': q.sniff = u > .08 && u < .92 ? 1 : 0; q.sit = 0; q.turn = Math.sin(t * 2.4) * .5 * e; break;
    case 'tail': q.sit = 0; q.tw = u * PI * 4 * (h.s || 1); q.lean = .12 * e * (h.s || 1); q.fun = Math.max(q.fun, .1); if (u >= 1) q.tw = 0; break;
    case 'bow': q.sit = 0; q.bow = -.3 * e; q.fun = Math.max(q.fun, .1); if (u > .9 && !h.j) { h.j = 1; q.hop(1.5); } break;
    case 'sit': q.sit = 1; q.turn = Math.sin(t * .9) * .4 * e; break;
    case 'look': q.sit = 1; q.pitch = -.35 * e; q.turn = Math.sin(t * .8 + (h.s || 1)) * .7 * e; break;
    case 'wash': q.sit = 1; q.pitch = .32 * e + Math.sin(t * 7) * .1 * e; q.turn = .55 * e * (h.s || 1); break;
    case 'stretch': q.sit = 0; q.bow = -.34 * Math.sin(u * PI); q.pitch = -.25 * Math.sin(u * PI); break;
    case 'roll': q.sit = 1; q.lean = 1.35 * e * (h.s || 1); q.fun = Math.max(q.fun, .05); break;
    case 'nap': q.sit = 1; q.sleep = u > .08 && u < .94 ? 1 : 0; break; } return u < 1; };
  // W: the view. L: whoever this phone follows. calm: no scene and no lesson, so they are free.
  P.wits = (W, M, s, dt, L, calm) => {
    const Q = [[W.b.pup, 'pup'], [W.b.freddy, 'freddy']], A = W.wit9 = W.wit9 || { still: 0, act: '', air: 0, n: 0 };
    if (!calm || !L) { if (A.on) { A.on = 0; for (const [q] of Q) if (q) clear(q); } A.still = 0; return; } A.on = 1;
    A.still = L.v > .25 || L.jy > .02 ? 0 : A.still + dt; const act = L.act && L.act.k || '', up = L.jy > .05;
    const jump = up && !A.air, spin = act === 'spin' && A.act !== 'spin', glad = /cheer|dance|hug/.test(act) && A.act !== act; A.air = up; A.act = act;
    const people = Object.values(W.f).filter(f => f.g.visible !== false), roy = W.roy ? Object.values(W.roy).filter(f => f.g.visible) : [];
    for (const [q, kind] of Q) { if (!q || !q.g.visible || L.riding && L.kind9 === 'bike' && kind === 'freddy') { if (q && q.hab) clear(q); continue; }
      const near = Math.hypot(L.x - q.x, L.z - q.z) < 3.2, D = q.due9 = q.due9 || []; // they answer a moment later, each in its own way
      if (near && jump && Math.random() < (kind === 'pup' ? .75 : .35)) D.push([rnd(.18, .42), 'hop']); if (near && spin) D.push([rnd(.2, .45), kind === 'pup' ? 'tail' : 'hop']); if (near && glad) D.push([rnd(.15, .5), 'glad']);
      for (let i = D.length - 1; i >= 0; i--) if ((D[i][0] -= dt) <= 0) { const k = D.splice(i, 1)[0][1]; if (k === 'hop') { if (q.hab) clear(q); q.hop(kind === 'pup' ? 2 : 1.5); q.fun = .5; } else if (k === 'glad') { q.fun = 1; q.hop(1.3); } else if (!q.hab || q.hab.k !== 'tail') { clear(q); q.hab = { k: 'tail', d: 1.1, t: 0, s: Math.random() < .5 ? 1 : -1 }; } } if (D.length > 3) D.length = 3;
      const busy = q.v > .4 || s.ph === 'seek'; if (q.hab) { if (busy && q.hab.k !== 'tail' || !pose(q, q.hab, dt)) { clear(q); q.wt9 = rnd(1.2, 4); } } else if (!busy && A.still > (kind === 'pup' ? 3 : 4.2) && (q.wt9 = (q.wt9 ?? 1) - dt) <= 0) { const [k, d] = pick(q, kind, A.still); q.hab = { k, d, t: 0, s: Math.random() < .5 ? 1 : -1 }; if (k === 'bow' && Math.random() < .5) W.play('bark', W.loud(q.x, q.z) * .3); }
      // out of her way: a step to the side when she walks straight at them, and never inside anybody
      const dx = q.x - L.x, dz = q.z - L.z, d = Math.hypot(dx, dz); if (L.v > .9 && d < 1 && d > .05) { const f = [-Math.sin(L.a), -Math.cos(L.a)], c = (dx * f[0] + dz * f[1]) / d; if (c > .72) { const S = dx * f[1] - dz * f[0] > 0 ? 1 : -1, w = 2.4 * dt * (1.1 - d), nx = q.x + f[1] * S * w, nz = q.z - f[0] * S * w; if (M.free(nx, nz, .16)) { q.x = nx; q.z = nz; } } }
      for (const f of people) P.apart(M, q, f, .46, dt); for (const f of roy) P.apart(M, q, f, .5, dt); for (const [o] of Q) if (o && o !== q && o.g.visible) P.apart(M, q, o, .42, dt); }
  };
})();
