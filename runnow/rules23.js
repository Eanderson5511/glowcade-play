// Mile 307: who carries the secret, and when it comes out.
'use strict';
(() => {
  const R = globalThis.RN, { EV, say, next, later: S } = R.H9;
  R.pl8.spots.gift23 = { id: 'gift23', x: R.MESS[0] + 9.75, z: R.MESS[1] - 5.95, y: 1.12, label: '', r: 0 };
  R.moment = (st, p, id, k) => {
    const i = st.p.indexOf(p); if (i < 0) return; if (id === 'm_tray' && st.gn === undefined) { st.gn = i; st.gt23 = st.t; S(st, 1.2, () => { if (st.ph === 'mess') EV(st, 'gift23', { i }); }); }
    if (id === 'g_horn' && k === 'gang' && st.gn === i) { st.gu23 = 1; EV(st, 'shot23', { i }); S(st, 1.6, () => { const f = next(st, [p]); if (st.tk) { st.tk.q = []; st.tk.till = st.tk.c; } say(st, f, 'gq'); say(st, p, 'ga'); }); }
  };
  // on the speedsters the one who carries it gets the job that needs it
  const step0 = R.step; R.step = (st, dt) => { step0(st, dt); const J = st.jb; if (st.gn === undefined || st.gu23 || !J || J.k !== 'gang' || J.g23) return; J.g23 = 1; const h = J.L.find(j => j.id === 'g_horn'), m = J.L.find(j => j.i === st.gn); if (h && m && h !== m && !h.n && !m.n) { m.i = h.i; h.i = st.gn; st.v++; } };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap); if (st.gn !== undefined && !st.gu23) v.gn = st.gn; return v; };
})();
