// Mile 307, on the phone: boots behind your chair, and a breath next to your ear.
'use strict';
(() => {
  const R = globalThis.RN, pr = R.Phone.prototype, tick0 = pr.tick8;
  pr.tick8 = function (dt, s, v, w, c, U) {
    tick0.call(this, dt, s, v, w, c, U); if (s.ph !== 'pie' && s.ph !== 'ask' || !w || v.cn) return; const e = w.eyeAt || w.cam.position, a = w.cam.rotation; const pan = (x, z) => { const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz) || 1, m = w.cam.matrixWorld.elements; return [Math.max(0, 1 - d / 9), (dx * m[0] + dz * m[2]) / d]; };
    for (const p of [w.cop, w.cop2]) if (p && p.m16 && p.st9 > .74) { p.st9 = 0; const [k, x] = pan(p.lx, p.lz); if (k > .05) this.snd.step('in', [k * .9, x], .9); }
    if (s.ph !== 'pie' || !w.lady) return; let b = null, n = 1.25; for (const p of w.lady) { const d = Math.hypot(p.g.position.x - e.x, p.g.position.z - e.z); if (p.near16 > .8 && d < n) { n = d; b = p; } }
    if (b && !this.br16) { this.br16 = 1; const [, x] = pan(b.g.position.x, b.g.position.z); this.snd.play('whisper', [this.set.calm ? .2 : .42, x]); this.fear = Math.max(this.fear, .75); this.P.buzz([40]); } if (!b) this.br16 = 0;
  };
})();
