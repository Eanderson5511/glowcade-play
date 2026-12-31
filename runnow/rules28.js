// Mile 307: the suitcases. Everybody takes their own, pulls it, carries it down the stairs, and lifts it into the trunk
'use strict';
(() => {
  const R = globalThis.RN, { say, next, goal, human, EV, later: S } = R.H9, [X, Z] = R.DORM, [LX, LZ] = R.LOT;
  // by the door, in a row: whose is where, and where they stand to take it
  const ROW = i => [X + 3.55 + i * .62, Z + 3.72]; R.BAG28 = { row: ROW, ax: 1.005, az: -.08, w: .40, small: .85, slot: n => [((n % 3) - 1) * -.45, .30, n < 3 ? 2.17 : 2.375] };
  R.pl7.spots.d_bag = { id: 'd_bag', x: ROW(2.5)[0], y: 1.0, z: Z + 3.6, label: 'Grab your suitcase', r: 2.7, hold: .5 }; for (let i = 0; i < 6; i++) { const [x, z] = ROW(i); R.pl7.spots['bg' + i] = { id: 'bg' + i, x, y: 1.0, z: z - .08, label: '', r: 0, st: [x + .10, z - .50] }; }
  // where the hands go when it is your own thing
  R.own28 = (id, i, w) => { if (id === 'd_bag') { const [x, z] = ROW(i); return { at: [x, 1.005, z - .08], st: [x + .10, z - .50] }; } if (id === 'l_bag') { const bg = w && w.v && w.v.bg || [], k = bg.indexOf(i), [x, y, z] = R.BAG28.slot(k < 0 ? Math.min(5, bg.length) : k); return { at: [LX + x, y, LZ + z], st: [LX + x, LZ + 3.36] }; } if (id === 'l_shut') return { at: [LX, 1.35, LZ + 3.21], st: [LX, LZ + 3.50] }; return null; };
  // ---------- in the dorm: first the suitcase, then the RA ----------
  const take = (st, i) => { if (!st.bh || st.bh.includes(i) || st.ph !== 'dorm') return; st.bh.push(i); st.v++; EV(st, 'take28', { i }); if (st.bh.length >= st.p.length) S(st, 1.1, () => { if (st.ph !== 'dorm' || st.of) return; st.dc = st.t; goal(st, 'd_ra', 'Check in with the RA', 'down the hallway, on the right', 'd_ra'); }); };
  R.hall28 = st => { st.ra = 1; st.sg = []; st.bh = []; st.dc = st.t; EV(st, 'bags18'); goal(st, 'd_bag', 'Grab your suitcase', 'they are by the door', 'd_bag'); S(st, 1.6, () => say(st, next(st, []), 'dm2')); };
  const step0 = R.STEP9.dorm; R.STEP9.dorm = (st, dt) => {
    if (!st.sg || !st.bh || st.of || st.bh.length >= st.p.length && st.g[0] && st.g[0].id === 'd_ra') return step0(st, dt); const T = st.t - st.dc;
    st.p.forEach((p, i) => { if (human(p) && !p.gone) { if (T > 16 && !st.bh.includes(i)) take(st, i); return; } if (st.bh.includes(i)) { if ((p.wt28 = (p.wt28 || 0) + dt) > 1.5) p.mv = 0; return; } p.wt28 = 0; if (T > .3 + i * .45 && R.walk5(st, p, 'bg' + i, dt)) take(st, i); });
  };
  const act0 = R.ACT9.dorm; R.ACT9.dorm = (st, p, s) => { if (s === 'd_bag') return take(st, st.p.indexOf(p)); return act0(st, p, s); };
  const in0 = R.IN9.dorm; R.IN9.dorm = st => { st.bh = null; in0(st); };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap); if (st.ph === 'dorm') v.bh = st.bh || []; if (st.bg && st.bg.length && /^(lot|open|car|cop|pop|crash|walk)$/.test(st.ph)) v.bg = st.bg; if (st.ph === 'lot') v.sh28 = st.sh28 || 0; return v; };
  // ---------- at the car: one after the other, and the last one shuts it ----------
  const inl = R.IN9.lot; R.IN9.lot = st => { st.sh28 = 0; st.lt28 = -9; inl(st); };
  R.shut28 = (st, i) => S(st, 2.5, () => { if (st.ph !== 'lot' || st.sh28) return; st.sh28 = 1; st.v++; EV(st, 'shut28', { i }); });
})();
