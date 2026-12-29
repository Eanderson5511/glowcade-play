// Mile 307, on the phone: old stairs that creak under you, and what you hear on them.
'use strict';
(() => {
  const R = globalThis.RN, pr = R.Phone.prototype, tick0 = pr.tick8, ev0 = pr.ev5;
  pr.tick8 = function (dt, s, v, w, c, U) {
    tick0.call(this, dt, s, v, w, c, U); if (s.ph !== 'manor') return; const a = R.stairOf(this.x, this.z); if (a <= 0) { this.sr14 = 0; return; }
    if (Math.abs(a - (this.sr14 || 0)) > 1.15) { this.sr14 = a; this.snd.play('creak', [.26, (Math.random() - .5) * .6]); } const h = v.up; if (!h || !h[4]) return; const d = Math.hypot(this.x - h[0], this.z - h[1]);
    if (h[3] && (this.dr14 = (this.dr14 || 0) - dt) < 0) { this.dr14 = .8 + Math.random() * .4; this.snd.play('creak', this.at(h[0], h[1], 14)); } if (d < 4) this.fear = Math.max(this.fear, .8 - d * .1);
  };
  pr.ev5 = function (e, mine) {
    const S = this.snd; if (e.k === 'st1') { S.play('creak', [.5, 0]); return 1; }
    if (e.k === 'st2') { S.play('swell', [.7, 0]); this.fear = 1; return 1; }
    if (e.k === 'st3') { S.play('whisper', [.8, 0]); return 1; }
    if (e.k === 'st4') { S.play('slam', [.7, 0]); this.P.buzz([90]); this.hint('She is behind you now. She only climbs when nobody looks back.', 6); return 1; }
    return ev0.call(this, e, mine);
  };
})();
