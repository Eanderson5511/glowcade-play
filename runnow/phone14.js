// Mile 307, on the phone: old stairs that creak under you, and what you hear on them.
'use strict';
(() => {
  const R = globalThis.RN, pr = R.Phone.prototype, tick0 = pr.tick8, ev0 = pr.ev5;
  pr.tick8 = function (dt, s, v, w, c, U) {
    tick0.call(this, dt, s, v, w, c, U); if (s.ph !== 'manor') return; const a = R.stairOf(this.x, this.z); if (a <= 0) return;
    const h = v.up; if (!h || !h[4]) return; const d = Math.hypot(this.x - h[0], this.z - h[1]);
    if (d < 4) this.fear = Math.max(this.fear, .8 - d * .1);
  };
  pr.ev5 = function (e, mine) {
    const S = this.snd; if (e.k === 'st1') { S.play('creak', [.5, 0]); return 1; }
    if (e.k === 'st2') { S.play('swell', [.7, 0]); this.fear = 1; return 1; }
    if (e.k === 'st3') { S.play('whisper', [.8, 0]); return 1; }
    if (e.k === 'st4') { S.play('slam', [.7, 0]); this.P.buzz([90]); this.hint('She is behind you now. She only climbs when nobody looks back.', 6); return 1; }
    return ev0.call(this, e, mine);
  };
})();
