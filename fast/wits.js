// The wits of the computer racers. Each one looks around about eight times a second, picks one thing to do, sticks with it for a moment and steers there smoothly, like a person.
// It only plans the lane (p.ln9, read by G.bot in sim.js) and calms the wheel at the very end. Everything the levels and weapons teach a robot (M.think) still counts.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { clamp: cl } = G, { abs, sin, min, max, sign } = Math, RI = G.RIDES;
  // Four kinds of drivers. pass: how soon it goes round somebody, tuck: how much it likes to sit in somebody's wind, wide: how wide it swings into a bend, calm: how gently it turns the wheel
  const KIND = [{ pass: 1.25, tuck: .4, wide: .9, calm: 6.4 }, { pass: .8, tuck: 1.2, wide: 1.15, calm: 4.6 }, { pass: 1, tuck: .8, wide: 1.3, calm: 5.4 }, { pass: 1.1, tuck: 1, wide: .6, calm: 7 }];
  const out = q => q.dead > 0 || q.fin || q.war > 0 || G.gone(q), W = new WeakMap(), mind = p => { let w = W.get(p); if (!w) W.set(p, w = { x: 0, x0: 0, sd: 0, av: 0, hd: 0, go: 'line', who: null, ln: null, next: 0, since: 0, t: 0 }); return w; };
  G.mindOf = p => W.get(p);
  // Is there room beside q, on side e? Returns how much free road there is, less than 0 if somebody is there already.
  const room = (s, p, q, e, lo, hi) => { const w = RI[p.ride].r + RI[q.ride].r + 1.5, d = q.d + e * w; if (d < lo || d > hi) return -1; const r = e > 0 ? hi - d : d - lo; for (const o of s.p) if (o !== p && o !== q && !out(o)) { const g = s.T.gapTo(p.s, o.s); if (g > -5 && g < s.T.gapTo(p.s, q.s) + 9 && abs(o.d - d) < w * .8) return -.5; } for (const b of s.shots) if (b.k === 'mine' || b.k === 'banana') { const g = s.T.gapTo(p.s, b.s); if (g > 0 && g < 40 && abs(b.d - d) < 2.6) return -.4; } return r; };
  // They tell people what they are up to, now and then.
  let talked = 0; const SAY = { pass: [['On your left!', 'Coming through, left!', 'Left lane, please!'], ['On your right!', 'Coming through, right!', 'Peekaboo, right side!']], tuck: ['Ooh, free wind!', 'Do not mind me!', 'Nice bumper!'], wait: ['Beep beep!', 'Any day now!', 'Hello? Traffic?'] };
  const tell = (s, p, [go, , , , e]) => { const L = go === 'pass' ? SAY.pass[e > 0 ? 1 : 0] : SAY[go]; mind(p).talk = s.t + 20; talked = s.t + 7; H.say(s, p, L[Math.floor(Math.random() * L.length)], '#ffffff'); };
  { const f = G.create; G.create = (...a) => { talked = 0; return f(...a); }; }
  const look = (s, p, w) => {
    const T = s.T, K = KIND[p.q % 4], half = T.width(p.s + 12) / 2 - 3.7, bend = (a, b) => { let k = 0; for (let i = 0; i < 4; i++) k += T.bend(p.s + a + (b - a) * i / 3) / 4; return k; }, near = bend(4, 16 + p.v * .4), far = bend(28 + p.v * .6, 60 + p.v * 1.2);
    // the line: wide before a bend, close to the inside in it. Everybody keeps a place of their own, so they don't drive in one row.
    const line = cl((near - far * .38 * K.wide) * 330, -half, half) * .74 + p.off * .5;
    // walls in the middle of the road count too
    let lo = -half, hi = half; for (let j = 0; j < 6; j++) { const i = T.ix(p.s + 4 + j * (4 + p.v * .22)); lo = max(lo, T.lo[i] + RI[p.ride].r + 1.4); hi = min(hi, T.hi[i] - RI[p.ride].r - 1.4); } if (lo > hi) lo = hi = (lo + hi) / 2;
    let q = null, bg = 60; for (const o of s.p) if (o !== p && !out(o)) { const g = T.gapTo(p.s, o.s); if (g > 1.5 && g < bg && abs(o.d - p.d) < 3.4 + g * .05 && abs((o.h || 0) - p.h) < 4) { q = o; bg = g; } }
    const shut = q ? p.v - q.v : 0, L = [['line', .34, line]];
    if (q) {
      const reach = 9 + max(0, shut) * 1.5 + p.v * .1, a = room(s, p, q, 1, lo, hi), b = room(s, p, q, -1, lo, hi), stay = w.go === 'pass' && w.who === q.id ? w.sd9 : 0, e = a < 0 && b < 0 ? 0 : a + (stay > 0 ? 5 : 0) + (p.d > q.d ? 2 : 0) >= b + (stay < 0 ? 5 : 0) + (p.d < q.d ? 2 : 0) && a >= 0 || b < 0 ? 1 : -1;
      if (e && bg < reach && shut > -4) L.push(['pass', (.5 + cl(shut * .03, 0, .4)) * K.pass, q.d + e * (RI[p.ride].r + RI[q.ride].r + 1.7), q, e]);
      if (bg > 7 && bg < 34 && shut < 9 && abs(near) < .012) L.push(['tuck', .36 * K.tuck, q.d, q, 0]);
      if (!e && bg < 9) L.push(['wait', .6, p.d, q, 0]);
    }
    let best = null; for (const c of L) { const v = c[1] + (c[0] === w.go && (!c[3] || c[3].id === w.who) ? .13 : 0); if (!best || v > best[0]) best = [v, c]; }
    const c = best[1]; if (c[0] !== w.go && s.t - w.since < .5 && w.go !== 'wait') { if (w.go === 'line') w.ln = line; return; } const fresh = c[0] !== w.go || c[3] && c[3].id !== w.who; if (c[0] !== w.go) w.since = s.t; if (fresh && c[3] && !c[3].bot && s.t > 8 && s.t > (w.talk || 0) && s.t > talked) tell(s, p, c); w.go = c[0]; w.who = c[3] ? c[3].id : null; p.ps9 = c[0] === 'pass' && bg < 9 + max(0, shut) * 1.3 ? 1 : 0; w.sd9 = c[4] || 0; w.ln = cl(c[0] === 'pass' ? p.d + (c[2] - p.d) * cl(2.2 / max(.4, bg / max(3, shut)), 1, 3) : c[2], lo, hi); /* the closer already, the harder it pulls out */
  };
  // First of all: the plan for the lane, and what the wheel would do without anything special going on.
  M.think.unshift((s, p, o) => { const w = mind(p); w.x0 = o.x; });
  M.plan = (s, p) => { if (!p.bot) return; const w = mind(p); if (p.air && p.h > 3 || p.sky > 0 || p.prey) { p.ln9 = null; p.ps9 = 0; return; } if (!(s.t < w.next && s.t > w.next - 1)) { w.next = s.t + .11 + (p.q % 5) * .008; look(s, p, w); } const u = (w.go === 'pass' ? 36 : 7) / 60; p.ln9 = p.ln9 == null ? p.d + cl(w.ln - p.d, -3, 3) : p.ln9 + cl((w.ln - p.ln9) * (w.go === 'pass' ? .2 : .06), -u, u); };
  // A new place on the road is taken over in one swing, not in a jump: 15 m a second sideways at most.
  M.ease = (s, p, want, line) => { const w = mind(p), t = s.t; if (line || w.wt == null || t - w.wt > .2 || p.air) w.w9 = want; else { const u = w.go === 'pass' ? .6 : .25; w.w9 += cl(want - w.w9, -u, u); } w.wt = t; return w.w9; };
  // Last of all: the wheel. What gets in the way decides one side and sticks with it for a moment, instead of left, right, left.
  M.last9 = (s, p, o) => {
    if (!p.bot) return; const w = mind(p), dt = cl(s.t - w.t, 0, .05); w.t = s.t; if (p.vtx > 0 || p.spin > 0) { w.x = o.x; return; } if (p.sky > 0 || p.h > 6) { w.x += cl(o.x - w.x, -dt * 6, dt * 6); o.x = w.x; return; }
    const d = o.x - w.x0, K = KIND[p.q % 4]; w.av = max(0, w.av - dt); w.hd = max(0, w.hd - dt);
    if (abs(d) > .3) { const e = sign(d); if (e === w.sd && w.av > 0 || !(w.hd > 0)) { if (e !== w.sd || !(w.av > 0)) w.hd = .42; w.sd = e; w.av = .2; } }
    const side = p.d * w.sd > 0 && abs(p.d) > s.T.width(p.s) / 2 - 3.4, go0 = w.av > 0 && !side ? cl(w.x0 * .3 + w.sd * .72, -1, 1) : w.x0, rim = abs(p.d) - s.T.width(p.s) / 2 + 3.2, go = rim > 0 && go0 * p.d > -abs(p.d) * .35 ? -sign(p.d) * min(.6, rim * .3) : go0; w.x += cl(go - w.x, -dt * K.calm * (w.av > 0 ? 1.7 : 1), dt * K.calm * (w.av > 0 ? 1.7 : 1)); o.x = w.x;
  };
})();
