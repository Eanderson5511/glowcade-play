// Mile 307: nobody stops for a job any more. Everybody sees it being done instead.
'use strict';
(() => {
  const R = globalThis.RN, { EV, human } = R.H9;
  R.moment = null;
  // friends show it from the moment they stand there
  const step0 = R.step; R.step = (st, dt) => { step0(st, dt); const J = st.jb; if (!J || J.all || st.cn || st.over) return; for (const j of J.L) { const p = st.p[j.i]; if (!p || human(p) || j.n) continue; if (p.wk > .25) { if (p.ac21 !== j.id) { p.ac21 = j.id; EV(st, 'act', { i: j.i, s: j.id }); } } else p.ac21 = ''; } };
  const msg0 = R.msg; R.msg = (st, id, m, cap) => { if (m && m.k === 'act') { const i = st.p.findIndex(q => q.id === id), s = String(m.s || '').slice(0, 12), p = st.p[i]; if (!p || st.cn || st.t - (p.at21 || -9) < .3) return; p.at21 = st.t; EV(st, 'act', { i, s }); return; } return msg0(st, id, m, cap); };
})();
