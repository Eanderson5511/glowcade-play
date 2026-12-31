// Mile 307: when all six jobs of a part are done, a short movie scene with everybody in it. The story holds its breath until it ends.
'use strict';
(() => {
  const R = globalThis.RN, C = R.C, H9 = R.H9, W = R.way, WD = R.wood, TR = R.trail, MZ = R.maze, { EV, r2 } = H9;
  const LEN = R.CINE = { car: 7, cop: 5, pop: 3.6, tire: 7.4, shop: 6.6, dark: 5.8, hide: 5, look: 5.4, up: 5, jail: 6.4, slow: 4.4, cover: 5.4, cart: 4.4, clue: 6, secret: 5.6, radio: 6, gang: 4.6 };
  // where they stand in places they can walk: the middle of the group, and what they look at
  const sp = (P, id) => [P.spots[id].x, P.spots[id].z], to = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) / l * d, a[1] + (b[1] - a[1]) / l * d]; };
  const STAND = R.STAND7 = {
    tire: () => [W.at(R.S0 - 2.2, -.9), W.at(R.S0 - 2.4, 1.9)], shop: () => [R.st9.at.mid, sp(R.st9, 'pane')], dark: () => [R.st9.at.mid, sp(R.st9, 'power')],
    jail: () => { const g = sp(R.pl2, 'gate'), n = MZ.next(...MZ.at(...MZ.G), ...MZ.S); return [to(g, n, 1.9), g]; }, clue: () => [to(R.pl4.at.mid, sp(R.pl4, 'desk'), .2), sp(R.pl4, 'stairs')], radio: () => { const c = sp(R.pl6, 'crate'); return [to(c, [R.POOL[0], R.POOL[1] - 34], 1.7), c]; }
  };
  const stand = (st, k) => { const [g, q] = STAND[k](), a = Math.atan2(-(q[0] - g[0]), -(q[1] - g[1])), c = Math.cos(a), s = Math.sin(a), P = { maze: R.pl2, manor: R.pl4, bank: R.pl6, dorm: R.pl7, mess: R.pl8, lot: R.pl9 }[st.ph] || R.st9, wide = k === 'jail' ? .62 : .82; st.p.forEach((p, i) => { const x = ((i % 3) - 1) * wide + (i > 2 ? .2 : 0), b = i > 2 ? .95 : 0, [X, Z] = P.push(g[0] + x * c + b * s, g[1] - x * s + b * c, .28); p.x = X; p.z = Z; p.a = a; p.gx = X; p.gz = Z; p.d = R.chain9.of(X, Z); }); };
  R.scene7 = (st, k, f) => { const fin = () => f && f(st); if (!LEN[k] || st.cn) return fin(); st.cn = { k, t: 0, len: LEN[k], fin, ph: st.ph }; st.vote = null; if (STAND[k]) stand(st, k); EV(st, 'cine', { c: k }); };
  const end = st => { const c = st.cn; st.cn = null; if (STAND[c.k] || c.k === 'slow' || c.k === 'gang') st.p.forEach(p => { p.put = ++st.en; p.pp = [r2(p.x), r2(p.z), r2(p.a)]; p.mv = 0; }); EV(st, 'cend', { c: c.k }); c.fin(); };
  const step0 = R.step; R.step = (st, dt) => {
    const c = st.cn; if (!c) return step0(st, dt); if (st.over || c.ph !== st.ph) { st.cn = null; return step0(st, dt); } dt = Math.min(dt, .25); c.t += dt; const d = st.dr;
    if (st.ph === 'car' || st.ph === 'pop') { const sl = c.k === 'snipe' && c.t > 6.1 && c.t < 8.5 ? .10 : 1; d.s += d.sp * dt * sl; if (st.cc) st.cc.s += d.sp * dt * sl; if (st.man && st.man.s) st.man.s += 0; } if (st.ph === 'cart') st.ct.s += st.ct.v * dt * .8;
    if (st.ph === 'woods' || st.ph === 'race') { const T9 = st.ph === 'woods' ? WD : TR, v = st.ph === 'woods' ? 4.6 : 15; st.wf += v * dt; st.p.forEach((p, i) => { p.s9 += v * dt; const w = (i % 2 ? 1 : -1) * (st.ph === 'woods' ? .55 + (i >> 1) * .35 : 1.5 + (i >> 1) * .6); p.o9 += (w - p.o9) * Math.min(1, dt * 1.5); [p.x, p.z] = T9.at(p.s9, p.o9); p.a = T9.a(p.s9); p.mv = v; }); }
    if (c.t >= c.len) end(st);
  };
  const msg0 = R.msg; R.msg = (st, id, m, cap) => { const c = st.cn; if (c && m) { if (m.k === 'skip') { if (cap && c.t > .8) c.t = c.len; return; } if (m.k === 'mv') { const p = st.p.find(q => q.id === id); if (p) { p.gone = 0; p.seen = st.t; if (m.v !== undefined) p.sv = m.v; } return; } if (['do', 'dr', 'toss', 'eat', 'hurt', 'hb', 'vt'].includes(m.k)) return; } return msg0(st, id, m, cap); };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap); if (st.cn) v.cn = [st.cn.k, r2(st.cn.t), st.cn.len]; return v; };
})();
