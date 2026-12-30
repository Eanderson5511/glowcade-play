// Mile 307, on the phone: later places are put up while the first part plays.
'use strict';
(() => {
  const R = globalThis.RN, pr = R.Phone.prototype, load0 = pr.load, CALM = { crew: 450, open: 700, car: 1500, cop: 1500, walk: 2200, gas: 2200, take: 1500 };
  pr.load = async function (light) {
    const r = await load0.call(this, light), w = this.W; if (!w || light || this.tm15 === w) return r; this.tm15 = w;
    const go = () => { if (this.dead || this.W !== w) return; const s = this.s, ph = s && s.ph; let k = 2; const t0 = performance.now(); if (!document.hidden && !this.cst) k = w.ahead15(s); if (k === 1) return; /* a slow phone gets longer breaks */ setTimeout(go, Math.max(k === 2 ? 1500 : CALM[ph] || 1500, Math.min(6000, (performance.now() - t0) * 5))); }; setTimeout(go, 1500); return r;
  };
})();
