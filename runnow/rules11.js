// Mile 307: when somebody does their job, everybody stops and watches it for ten seconds. The selfie waits until people have posed. And a shot from the woods takes the wheel.
'use strict';
(() => {
  const R = globalThis.RN, C = R.C, { EV, say, next, human, people, later: S, r2 } = R.H9, OK = { morning: 1, mess: 1, car: 1, cop: 1, tire: 1, shop: 1, dark: 1, look: 1, up: 1, jail: 1, cover: 1, clue: 1, secret: 1, radio: 1 };
  R.CINE.snipe = 9.4; for (const k of ['car', 'tire', 'shop', 'dark', 'jail', 'clue', 'radio', 'cover', 'look', 'up']) R.CINE[k] = Math.max(R.CINE[k], 9); for (const k of ['cop', 'hide', 'secret']) R.CINE[k] = Math.max(R.CINE[k], 7.5);
  R.moment = (st, p, id, k) => { if (st.cn || !OK[k] || !p || !human(p) && id !== 'photo' || st.over) return; const i = st.p.indexOf(p), len = id === 'photo' ? 13 : k === 'morning' || k === 'mess' ? 8 : 10; st.cn = { k: 'me', who: i, id, t: 0, len, fin: () => { }, ph: st.ph }; st.p.forEach(q => { q.po = human(q) ? -1 : Math.random() * 6 | 0; }); EV(st, 'cine', { c: 'me', i, s: id }); };
  // a line or two in the scene that everybody is in
  const sc0 = R.scene7; let last = ''; R.scene7 = (st, k, f) => { sc0(st, k, f); if (!st.cn || st.cn.k !== k || ['pop', 'cart', 'gang', 'slow', 'snipe', 'secret', 'hide', 'dormout', 'bye', 'leave'].includes(k)) return; const a = next(st), o = ['ca', 'cb', 'cc'].filter(q => q !== last), l = last = o[Math.random() * o.length | 0]; say(st, a, l); };
  const need = st => people(st).length || 1;
  const msg0 = R.msg; R.msg = (st, id, m, cap) => { const c = st.cn; if (c && m) { const p = st.p.find(q => q.id === id); if (m.k === 'pose') { if (p) p.po = C(m.i | 0, 0, 5); return; } if (m.k === 'skip') { if (!p || c.t < .8) return; (c.sk = c.sk || {})[id] = 1; if (people(st).filter(q => c.sk[q.id]).length >= need(st)) c.t = c.len; return; } } else if (m && (m.k === 'pose' || m.k === 'skip' && !R.LEN)) return; return msg0(st, id, m, cap); };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap), c = st.cn; if (c) { v.cn = [c.k, r2(c.t), c.len, c.who ?? -1, c.id || '', Object.keys(c.sk || {}).length, need(st)]; if (c.k === 'me') v.po = st.p.map(q => q.po ?? -1); } return v; };
  const pop0 = R.IN9.pop; R.IN9.pop = st => { const r = pop0(st); S(st, 17.2, () => R.scene7(st, 'snipe', null)); return r; };
})();
