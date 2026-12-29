// Mile 307: notes from playing, part one. Two officers, one on each side of the car.
'use strict';
(() => {
  const R = globalThis.RN, IN = R.IN9, { say, next, later: S, people, EV, r2 } = R.H9;
  // nothing asks for a long press any more
  for (const P of [R.st9, R.pl2, R.pl4, R.pl6]) for (const k in P.spots) if (!P.spots[k].job && P.spots[k].hold) P.spots[k].hold = Math.max(.3, P.spots[k].hold * .55);
  const cop0 = IN.cop; IN.cop = st => {
    cop0(st); const D = R.H9.driver ? R.H9.driver(st) : null, to = m => { st.cop2 = { m, at: st.t }; }; st.cop2 = null;
    S(st, 6.6, () => { to('come'); EV(st, 'door'); }); S(st, 12.7, () => EV(st, 'tap2')); S(st, 22.2, () => say(st, next(st, D ? [D] : []), 'two')); S(st, 31, () => say(st, 'cop2', 'o1')); S(st, 36.8, () => to('front')); S(st, 44.4, () => say(st, 'cop2', 'o2')); S(st, 56.5, () => to('lean')); S(st, 61.6, () => say(st, 'cop2', 'o3')); S(st, 68.4, () => to('go'));
  };
  const pop0 = IN.pop; IN.pop = st => { st.cop2 = null; return pop0(st); };
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap); if (st.ph === 'cop' && st.cop2) v.c2 = [st.cop2.m, r2(st.t - st.cop2.at)]; return v; };
})();
