// Mile 307: the hidden stairs, climbed on foot. Somebody stands at the top. Then she stands behind you.
'use strict';
(() => {
  const R = globalThis.RN, { EV, say, next, human, people, r2, later: S } = R.H9, [MX, MZ] = R.MANOR, TURN = 5.2;
  // the way up as one line, in metres: the first flight, the landing, a turn to the left, the second flight
  const of = R.stairOf = (x, z) => z > MZ - 13.9 ? Math.max(0, MZ - 10 - z) : x > MX - 1.25 ? Math.min(TURN, MZ - 10 - z) + Math.max(0, MX - x) : TURN + MX - x;
  const at = R.stairAt = s => s < TURN ? [MX, MZ - 10 - s, 0] : [MX - (s - TURN), MZ - 15.2, Math.PI / 2];
  // can this player see her: on the same flight or one of the two on the landing, and looking her way
  const sees = (p, h) => { const a = of(p.x, p.z), b = h.s, [x, z] = at(b), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1; if (a > TURN + 1.3 && b < TURN - 1.2 || b > TURN + 1.3 && a < TURN - 1.2) return false; return (-Math.sin(p.a) * dx - Math.cos(p.a) * dz) / d > (d < 2 ? .3 : .62); };
  // friends played by the game walk up behind whoever leads
  R.climb14 = (st, lead, dt) => {
    const g = st.g[0]; if (!g || g.id !== 'up') return false; const top = of(lead.x, lead.z); let k = 0;
    for (const p of st.p) { if (p === lead || human(p) || p.gone) continue; k++; const s = of(p.x, p.z), want = Math.max(0, top - .9 - k * .62); if (s < want || !s && top > 1.5) R.walk5(st, p, 'stairs', dt * (top - s > 5 ? 1.25 : .85)); else p.mv = 0; } return true;
  };
  const step0 = R.STEP9.manor; R.STEP9.manor = (st, dt) => {
    step0(st, dt); const g = st.g[0]; if (!g || g.id !== 'up' || st.cn) { if (!st.cn) st.up = null; return; }
    const L = people(st); if (!L.length) return; const top = Math.max(...L.map(p => of(p.x, p.z))), h = st.up = st.up || { m: 'top', s: TURN + 5.6, go: 0, t: 0, d: 0, out: 0 }; h.t += dt; if (h.d > 0) h.d -= dt;
    if (h.m === 'top') { if (!h.on && top > 1.2) { h.on = 1; EV(st, 'st1', {}); } if (!h.see && top > TURN - 1.1) { h.see = 1; h.t = 0; EV(st, 'st2', {}); } if (h.see && h.t > 1.15) { h.m = 'dark'; h.d = 1.1; h.t = 0; h.out = 1; EV(st, 'st3', {}); } return; }
    if (h.m === 'dark') { if (h.t > 1.9) { h.m = 'up'; h.s = 0; h.t = 0; EV(st, 'st4', {}); S(st, 1.6, () => { if (st.g[0] && st.g[0].id === 'up') say(st, next(st), 'hg1'); }); } return; }
    if (h.m !== 'up') return; let p = null, b = 1e9; for (const q of L) { const s = of(q.x, q.z); if (s < b) { b = s; p = q; } }
    h.go = L.some(q => sees(q, h)) ? 0 : 1; if (h.go) h.s = Math.min(h.s + (.75 + Math.min(.8, h.t * .035)) * dt, Math.max(h.s, b - .5)); h.out = h.s > 9.4 ? 3 : h.s > 6.6 ? 2 : 1;
    if (h.go && b > .6 && b - h.s < .75) { h.m = 'end'; h.d = .6; EV(st, 'grey2', { i: st.p.indexOf(p) }); }
  };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap), h = st.ph === 'manor' && st.up; if (h) { const [x, z, a] = at(h.s); v.up = [r2(x), r2(z), h.m === 'top' ? -Math.PI / 2 - 0 : a, h.go, h.m === 'top' && h.on || h.m === 'up' ? 1 : 0, h.d > 0 ? 1 : 0, h.out]; } return v; };
})();
