// Mile 307: the radio in the store turns out to be somebody you meet later.
'use strict';
(() => {
  const R = globalThis.RN, make0 = R.make; R.make = ps => { const st = make0(ps), p0 = st.ev.push; st.ev.push = function (e) { if (e.k === 'say' && e.l === 'radio-j2') e = { ...e, w: 'clerk', l: 'clerk-x1' }; return p0.call(this, e); }; return st; };
})();
