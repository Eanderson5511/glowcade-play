// Mile 307 in 3D: the back door of the car, and what goes in there
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.paint) return; const pr = R.World.prototype;
  const set0 = pr.set2; pr.set2 = function (v, s, dt, me) {
    set0.call(this, v, s, dt, me); const c = this.car, ph = s.ph; if (!c || !c.lid) return; const busy = this.P.some(p => p.act21 && p.act21.id === 'spare');
    const want = ph === 'walk' ? (s.done.spare || busy ? 1 : 0) : ph === 'lot' ? (v.sh28 ? this.shk28 !== undefined ? 1 - this.shk28 : (this.wl28 = (this.wl28 || 0) + dt) < 1.6 ? 1 : 0 : (this.wl28 = 0, 1)) : 0; if (this.ph27 !== ph) { this.ph27 = ph; this.lid27 = want; } if (this.shk28 !== undefined && ph === 'lot') this.lid27 = Math.min(this.lid27, want); else this.lid27 += (want - this.lid27) * Math.min(1, dt * 5); c.lid(this.lid27);
  };
})();
