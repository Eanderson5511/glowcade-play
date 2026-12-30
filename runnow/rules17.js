// Mile 307: who found which photo, where the next one lies, and the scene after the last one.
'use strict';
(() => {
  const R = globalThis.RN, { EV, say, later, go, r2, dist } = R.H9, MZ = R.maze, P9 = R.SNAPS, IN = R.IN9, pick = L => L[Math.random() * L.length | 0];
  // a new place every game, next to something people walk to anyway
  const NEAR = { gas: ['till', 'cold', 'wall', 'shoo', 'count', 'cb'], manor: ['c_globe', 'c_chair', 'c_note', 'c_clock', 'c_frame', 'bk1', 'bk3'], bank: ['crate', 'pack', 'coat', 'drum5', 'net5'] };
  const lay = ph => {
    if (ph === 'walk') { const c = R.chain9, [x, z, a] = c.at(c.of(...R.st9.at.apron) * (.24 + Math.random() * .5)), o = Math.random() < .5 ? -1.5 : 1.5; return [x + Math.cos(a) * o, z - Math.sin(a) * o]; }
    if (ph === 'maze') { const O = []; for (let b = 0; b < MZ.NR; b++) for (let a = 0; a < MZ.NC; a++) if (MZ.open(a, b)) { const d = MZ.far(...MZ.at(a, b), ...MZ.S); if (d > 8 && d < 90) O.push([a, b]); } const [x, z] = MZ.at(...pick(O)); return R.pl2.push(x - .35, z + .35, .3); }
    const P = R.planOf8(ph), s = P.spots[pick(NEAR[ph].filter(k => P.spots[k]))]; let best = null; for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, x = s.x + Math.sin(a) * 1.15, z = s.z + Math.cos(a) * 1.15, q = P.push(x, z, .34), d = Math.hypot(q[0] - x, q[1] - z); if (!best || d < best[2]) best = [q[0], q[1], d]; if (d < .02) break; } return best;
  };
  const got = (st, p, i) => { const L = st.sn17 = st.sn17 || []; if (L.includes(i)) return; L.push(i); st.sp17 = null; EV(st, 'snap', { i: st.p.indexOf(p), s: String(i) }); if (i < 5) later(st, 1.2, () => { if (!st.cn) say(st, p, 'sn1'); }); };
  R.snap17 = got;
  const go0 = R.go, set = (st, ph) => { const i = P9.findIndex(q => q.ph === ph); st.sp17 = null; if (i >= 0 && i < 5 && !(st.sn17 || []).includes(i)) { const q = lay(ph); if (q) st.sp17 = [r2(q[0]), r2(q[1]), i]; } };
  for (const ph of ['walk', 'gas', 'maze', 'manor', 'bank']) { const f = IN[ph]; IN[ph] = st => { f && f(st); set(st, ph); }; }
  for (const ph of ['take', 'wake', 'woods', 'pie', 'race']) { const f = IN[ph]; IN[ph] = st => { st.sp17 = null; f && f(st); }; }
  const msg0 = R.msg; R.msg = (st, id, m, cap) => {
    if (m && m.k === 'snap') { const p = st.p.find(q => q.id === id), s = st.sp17; if (!p || !s || st.cn || st.over || dist(p.x, p.z, s[0], s[1]) > 2.4) return; got(st, p, s[2]); return; }
    const p = m && m.k === 'dig' && st.p.find(q => q.id === id), n = p && p.n12 || 0, r = msg0(st, id, m, cap); if (p && (p.n12 || 0) > n && n % R.BAG12.length === 7) got(st, p, 5); return r;
  };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap); if (st.ph !== 'crew') v.sn = [st.sn17 || [], st.cn ? null : st.sp17 || null]; return v; };
  // all six found: somebody comes to the graves when everybody else has gone
  R.LEN.grave = 62; R.MARA = s => 6.5 + R.stones(s).length * 3.4 + 14.4;
  const grave0 = IN.grave; IN.grave = st => { grave0(st); if ((st.sn17 || []).length < 6) return; const end = st.q.reduce((a, b) => b[0] > a[0] ? b : a); st.q.splice(st.q.indexOf(end), 1); const E = R.MARA(st); later(st, E + 2.8, () => say(st, 'mara', 'z1')); later(st, E + 8.4, () => say(st, 'mara', 'z2')); later(st, E + 15.4, () => say(st, 'mara', 'z3')); later(st, E + 22.5, () => { st.won = 1; go(st, 'done4'); }); };
})();
