// Mile 307 in 3D: the woman on the stairs, and candles that go out behind you.
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.paint) return; const pr = R.World.prototype, set0 = pr.set;
  pr.set = function (v, s, dt, me) {
    set0.call(this, v, s, dt, me); if (s.ph !== 'manor' || !this.b2 || !this.b2.mn) return; const h = v.up, B = this.b2.mn;
    ['fl1', 'fl2', 'fl3'].forEach((k, i) => { const off = !!h && (h[5] || h[6] > i + 1); if (B.g[k]) B.g[k].visible = !off; for (const l of B.lamps) if (l.g === k) l.off = off || !s.done.open; });
    if (h && h[5]) for (const l of B.lamps) if (l.g === 'stairs') l.off = true;
    const p = this.lady && this.lady[0]; if (!p || this.sc3) return; if (!h || !h[4]) { this.up14 = 0; return; } const g = p.g, k = Math.min(1, dt * 7);
    if (!this.up14 || Math.hypot(g.position.x - h[0], g.position.z - h[1]) > 2.5) { this.up14 = 1; g.position.set(h[0], 0, h[1]); } g.position.x += (h[0] - g.position.x) * k; g.position.z += (h[1] - g.position.z) * k; g.position.y = R.stairY(g.position.x, g.position.z) + .02;
    const q = this.eyeAt || this.cam.position, dx = q.x - g.position.x, dz = q.z - g.position.z, d = Math.hypot(dx, dz); g.rotation.set(h[3] ? .10 : 0, Math.atan2(dx, dz), 0); p.pose = 'grey'; p.want9 = d < 2.6 ? 'reach' : ''; p.rch = d < 2.6 ? 1 : 0; g.visible = !h[5]; p.face.smile = d < 5 ? 1.3 : .4; p.face.jaw = d < 2 ? .35 : 0; p.look = q.clone ? q.clone() : q; p.quick = 20;
  };
})();
