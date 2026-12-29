// Mile 307: anybody can change the radio. And the bag has more in it than snacks.
'use strict';
(() => {
  const R = globalThis.RN, { EV, say, human, later: S } = R.H9, CAR = { car: 1, pop: 1 };
  R.SONGS = ['Pine Road Slow Dance', 'Last Gas', 'Motel Moon', 'Six in a Wagon'];
  // what a hand can find in the bag, one after another
  R.BAG12 = [['a chip', 0], ['a gummy worm', 0], ['a folded note. It says: don’t eat the pie', 1], ['jerky. Very old jerky', 0], ['a cookie', 0], ['a tooth. It’s not yours', 1], ['a chip', 0], ['a photo of all of you, taken tonight', 1], ['a peanut', 0], ['the last chip', 0]];
  const msg0 = R.msg; R.msg = (st, id, m, cap) => {
    if (m && (m.k === 'rad' || m.k === 'dig')) {
      const p = st.p.find(q => q.id === id); if (!p || !CAR[st.ph] || st.cn || st.over) return;
      if (m.k === 'dig') { if (st.t - (p.dg12 || -9) < .5) return; p.dg12 = st.t; const n = p.n12 = p.n12 || 0; p.n12++; EV(st, 'dig', { i: st.p.indexOf(p), s: String(n % R.BAG12.length) }); return; }
      if (st.t - (st.rt12 || -9) < 1.1) return; st.rt12 = st.t; st.rd = ((st.rd || 0) + 1) % 4; st.rn12 = (st.rn12 || 0) + 1; EV(st, 'song', { i: st.p.indexOf(p), s: String(st.rd) });
      if (st.rn12 === 5 && st.ph === 'car' && st.T < 78) { st.rx12 = st.t + 9; S(st, 1.6, () => { EV(st, 'wrongsong', {}); say(st, 'radio', 'rd1'); }); } return;
    }
    return msg0(st, id, m, cap);
  };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap); if (CAR[st.ph] || st.ph === 'open') v.rd = [st.rd || 0, st.rx12 > st.t ? 1 : 0]; return v; };
})();
