// Mile 307 in 3D: she stands still while you look. Look away, and she is closer.
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.paint) return; const pr = R.World.prototype, set0 = pr.set;
  pr.set = function (v, s, dt, me) {
    set0.call(this, v, s, dt, me); const h = s.ph === 'manor' ? v.hg : null, p = this.lady && this.lady[0]; if (!p || this.sc3) return; if (!h) { this.hn13 = 0; return; }
    const g = p.g; if (!this.hn13) { this.hn13 = 1; g.position.set(h[0], 0, h[1]); } const k = Math.min(1, dt * 7); g.position.x += (h[0] - g.position.x) * k; g.position.z += (h[1] - g.position.z) * k; g.position.y = .02; g.rotation.set(h[3] ? .10 : 0, h[2], 0); p.pose = 'grey'; p.want9 = ''; p.g.visible = true; const q = this.eyeAt || this.cam.position, d = Math.hypot(q.x - g.position.x, q.z - g.position.z); p.want9 = d < 3.2 ? 'reach' : ''; p.rch = d < 3.2 ? 1 : 0; p.face.smile = d < 4 ? 1.3 : .3; p.face.jaw = d < 2 ? .35 : 0; p.look = q.clone ? q.clone() : q; p.quick = 20; this.hd13 = d;
  };
})();
