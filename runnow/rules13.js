// Mile 307: the grey woman in the library. She only moves when nobody looks at her.
'use strict';
(() => {
  const R = globalThis.RN, { EV, say, next, human, people, r2, later: S } = R.H9;
  const sees = (p, h) => { const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz) || 1; return d < 15 && (-Math.sin(p.a) * dx - Math.cos(p.a) * dz) / d > (d < 2.4 ? .35 : .74); };
  const far = st => { const M = R.pl4, L = people(st); let best = null, b = -1; for (let i = 0; i < 24; i++) { const x = R.MANOR[0] + (Math.random() - .5) * 9, z = R.MANOR[1] - 1.5 - Math.random() * 7, q = M.push(x, z, .35); if (Math.hypot(q[0] - x, q[1] - z) > .05) continue; const h = { x, z }, n = Math.min(...L.map(p => Math.hypot(p.x - x, p.z - z))), v = (L.some(p => sees(p, h)) ? 0 : 6) + Math.min(n, 5); if (v > b) { b = v; best = h; } } return best; };
  const step0 = R.STEP9.manor; R.STEP9.manor = (st, dt) => {
    step0(st, dt); const g = st.g[0], on = g && g.id === 'book' && !st.done.right && !st.cn, L = people(st); if (!on || !L.length) { if (!st.cn) st.hg = null; return; }
    if (!st.hg) { if (!st.hg9) st.hg9 = st.t + 7 + Math.random() * 6; if (st.t < st.hg9) return; const q = far(st); if (!q) return; st.hg = { x: q.x, z: q.z, a: 0, go: 0, t: 0 }; EV(st, 'grey1', {}); if (!st.hs9) { st.hs9 = 1; S(st, 2.2, () => say(st, next(st), 'hg1')); } return; }
    const h = st.hg; h.t += dt; let p = null, d = 99; for (const q of L) { const e = Math.hypot(q.x - h.x, q.z - h.z); if (e < d) { d = e; p = q; } } h.go = L.some(q => sees(q, h)) ? 0 : 1; if (!h.go) return;
    h.a = Math.atan2(p.x - h.x, p.z - h.z); const v = Math.min(1.75, .8 + h.t * .03) * dt, n = R.pl4.push(h.x + (p.x - h.x) / d * v, h.z + (p.z - h.z) / d * v, .28); if (Math.hypot(n[0] - h.x, n[1] - h.z) < v * .3) { const s = Math.sin(st.t * .7) > 0 ? 1 : -1, m = R.pl4.push(h.x - (p.z - h.z) / d * v * s, h.z + (p.x - h.x) / d * v * s, .28); h.x = m[0]; h.z = m[1]; } else { h.x = n[0]; h.z = n[1]; }
    if (d < .95) { EV(st, 'grey2', { i: st.p.indexOf(p) }); st.hg = null; st.hg9 = st.t + 16 + Math.random() * 10; }
  };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap), h = st.ph === 'manor' && st.hg; if (h) v.hg = [r2(h.x), r2(h.z), r2(h.a), h.go]; return v; };
})();
