// Mile 307: something jumps on the car. You hear it on the roof, then you see it in the mirror. Swerve and bang on the glass until it lets go.
'use strict';
(() => {
  const R = globalThis.RN, { EV, say, next, goal, human, people, driver, r2, later } = R.H9, HOLD = 13.5;
  const S = (st, t, f) => { f.mo = 1; later(st, t, f); }, off = (st, how) => { const m = st.mo; m.st = how; m.t9 = m.t; if (st.g[0] && st.g[0].id === 'thing') goal(st); EV(st, how === 'off' ? 'mooff' : 'moface', {}); S(st, how === 'off' ? 1.6 : 2.2, () => say(st, next(st), how === 'off' ? 'mo3' : 'mo2')); };
  const hit = (st, p, n) => { const m = st.mo; if (!m || m.st !== 'back') return; m.hp += n; EV(st, 'mohit', { i: st.p.indexOf(p), b: n > 1 ? 1 : 0 }); if (m.hp >= m.need) off(st, 'off'); };
  const step0 = R.step; R.step = (st, dt) => {
    const r = step0(st, dt); if (st.ph !== 'pop' || st.cn || st.over) { if (st.ph !== 'pop') st.mo = null; return r; }
    if (!st.mo && !st.mo8 && st.T > 6 && st.T < 14 && !st.pb) { if (st.mr8 === undefined) st.mr8 = 7 + Math.random() * 1.6; if (st.T > st.mr8) { st.mo8 = 1; const H = people(st).length; st.mo = { t: 0, hp: 0, need: 6 + H * 1.6, st: 'roof', w: 0 }; EV(st, 'moroof'); S(st, 1.1, () => say(st, next(st, [driver(st)]), 'mo1')); } return r; }
    const m = st.mo; if (!m) return r; m.t += dt; if (!st.pb) { if (m.T9 === undefined) m.T9 = st.T; const k = Math.max(0, st.T - m.T9); st.T = Math.min(st.T, m.T9); if (k) for (const q of st.q) if ((q[2] === 'pop' || q[2] === undefined) && !q[1].mo) q[0] += k; } if (m.st === 'roof' && m.t > 2.7) { m.st = 'back'; EV(st, 'moback'); goal(st, 'thing', 'Knock it off!', 'driver swerves, everybody else hits the glass'); }
    if (m.st === 'back') { const s = st.dr.st; if (Math.abs(s) > .45 && Math.sign(s) !== m.w) { m.w = Math.sign(s); const D = driver(st); if (human(D)) hit(st, D, 1.5); } st.p.forEach(p => { if (!human(p) && Math.random() < dt * .16) hit(st, p, 1); }); if (st.mo === m && m.st === 'back' && m.t > HOLD) off(st, 'face'); }
    if ((m.st === 'off' || m.st === 'face') && m.t - m.t9 > 4.5) st.mo = null; return r;
  };
  const msg0 = R.msg; R.msg = (st, id, m, cap) => { if (m && st.mo && st.mo.st === 'back' && !st.cn && (m.k === 'bang' || m.k === 'toss')) { const p = st.p.find(q => q.id === id); if (p && p !== driver(st) && st.t - (p.bg8 || -9) > .28) { p.bg8 = st.t; hit(st, p, 1); } if (m.k === 'bang') return; } if (m && m.k === 'bang') return; return msg0(st, id, m, cap); };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap), m = st.mo; if (m) v.mo = [m.st, r2(m.t), Math.min(1, r2(m.hp / m.need)), r2(m.t - (m.t9 || 0))]; return v; };
})();
