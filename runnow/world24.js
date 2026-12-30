// Mile 307 in 3D: what later parts need is handed to the picture chip early, one piece at a time, so the first picture of a new part comes at once.
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.paint) return; const pr = R.World.prototype, ahead0 = pr.ahead15;
  const look = w => { const seen = w.sn24 = w.sn24 || new WeakSet(), Q = w.q24 = w.q24 || []; w.S.traverse(o => { if (!o.isMesh || seen.has(o) || !o.geometry || !o.material || !o.material.uniforms) return; seen.add(o); Q.push([o, 0]); }); };
  pr.ahead15 = function (s) { const n = this.ah15 || 0, r = ahead0.call(this, s); if ((this.ah15 || 0) !== n || !this.q24) look(this); return r; };
  // draws up to n waiting pieces onto a picture of four by four dots that nobody sees; says how many are left
  pr.warm24 = function (n = 1) {
    const Q = this.q24, G = this.L && this.L.R; if (!Q || !Q.length || !G) return 0; const W = this.w24 = this.w24 || { S: new T.Scene(), c: new T.PerspectiveCamera(60, 1, .1, 10), t: new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: true }), m: new T.Mesh() };
    const L = []; for (let k = Q.length; k > 0 && L.length < n; k--) { const q = Q.shift(), [o] = q, map = o.material.uniforms.map && o.material.uniforms.map.value, im = map && map.image; if (map && map.isTexture && !im && q[1]++ < 200) { Q.push(q); continue; } L.push(o); }
    if (!L.length) return Q.length; W.S.children.length = 0; let k = 0;
    for (const o of L) for (const g of [o.geometry, o.low, o.shd]) { if (!g || !g.attributes) continue; let m; if (o.isInstancedMesh) { m = new T.InstancedMesh(g, o.material, 0); m.instanceMatrix = o.instanceMatrix; if (o.instanceColor) m.instanceColor = o.instanceColor; m.count = Math.min(1, o.count || 1); } else { m = new T.Mesh(g, o.material); } m.frustumCulled = false; W.S.add(m); k++; }
    try { G.setRenderTarget(W.t); G.render(W.S, W.c); } catch (e) { console.error(e); Q.length = 0; } G.setRenderTarget(null); W.S.children.length = 0; return Q.length;
  };
})();
