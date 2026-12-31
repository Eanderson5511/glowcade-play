// The rearview mirror: what is right behind you, at the top of your own window. On a machine that can take it, a small moving picture of the road.
// Everywhere else a drawn road with a mark for every racer, mine and rocket, which costs next to nothing.
'use strict';
(() => {
  const G = window.GGF, T = window.THREE; if (!T || !G.View || !G.Show) return; const VP = G.View.prototype, { min, max, round, floor, sin } = Math, cl = G.clamp, TX = 'Figtree, system-ui, sans-serif', FAR = 230, W9 = 288, H9 = 80;
  // Where the mirror hangs in a window: between the place on the left and the map on the right. The same sums for the picture and for its frame.
  G.mirAt = (v, n) => { const u = min(v.h, v.w * .62) / 100 * (n > 4 ? 1.12 : 1), w = min(u * 47, v.w * .42), h = w / 3.6; return { x: v.x + (v.w - w) / 2, y: v.y + u * 2.2, w, h, u }; };
  // Who has one right now. Not in films, on another's roof, as a wreck, or in the battle in space.
  G.mirOn = (V, s, p) => !!(V.mirW && V.mirW[p.id] !== 0) && (V.mirAll ||  !p.fin && !(p.dead > 0) && !(p.war > 0) && !(p.cut > 0) && !(p.whl > 0) && !(p.du > 0) && s.wait <= G.COUNT);
  const kit = V => {
    const mk = (frag, tone) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: tone, uniforms: { t: { value: null } }, vertexShader: 'varying vec2 u; void main() { u = vec2(1. - uv.x, uv.y); gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D t; varying vec2 u; void main() { vec3 c = texture2D(t, u).rgb; vec2 q = abs(u - .5); c *= 1.08 - q.x * q.x * .9 - q.y * q.y * .5; gl_FragColor = vec4(c, 1.);${tone ? '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n' : ''} }` });
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), mk('', false)); m.frustumCulled = false; const sc = new T.Scene(); sc.add(m); return { sc, m, plain: m.material, tone: mk('', true), cam: new T.PerspectiveCamera(17, W9 / H9, .4, FAR), flat: new T.PerspectiveCamera(), by: {}, tk: 0, P: new T.Vector3, F: new T.Vector3, was: new T.Color };
  };
  // A machine that has its hands full draws the road instead of filming it.
  VP.mirReal = function () { return !this.mirS && this.q > 0 && this.lk > 0; };
  // Before the windows are drawn: a new picture for one of the mirrors. It is made in the corner of the screen, with the very programs the windows use, and copied from there before the first window covers it.
  VP.mirShoot = function (s, views) {
    const all = views.filter(v => !v.cam).map(v => s.p.find(p => p.id === v.id)).filter(p => p && G.mirOn(this, s, p)); if (!all.length || !this.mirReal()) return;
    const K = this.mir = this.mir || kit(this), n = views.length, every = n > 2 ? 1 : n > 1 ? 2 : this.q > 1 ? 2 : 3; if (K.tk++ % every && all.every(p => K.by[p.id])) return; const p = all.find(p => !K.by[p.id]) || all[floor(K.tk / every) % all.length], c = this.cars[p.id]; if (!c) return;
    const r = this.r, wide = this.cine && n < 2 && this.lk > 1 && this.q > 1, sp = this.sp, tr = this.tr, M = K.by[p.id] = K.by[p.id] || {}, cam = K.cam, L = G.RIDES[p.ride].l, up = (c.rig.high || 1.72) + 1.1, s0 = max(1, p.s - L * .5), a = tr.put(s0, p.d, p.h + up, sp), ax = a.p[0], ay = a.p[1], az = a.p[2]; K.F.set(-a.t[0], -a.t[1], -a.t[2]); cam.up.set(a.u[0], a.u[1], a.u[2]); const b = tr.put(max(.5, p.s - L * .5 - 30), p.d * .75, p.h * .6 + up * .42, sp); cam.position.set(ax, ay, az); cam.lookAt(b.p[0], b.p[1], b.p[2]); cam.updateMatrixWorld(); K.P.set(ax, ay, az);
    const vis = c.vis, sh = c.sh.visible, rc = this.reach, fog = this.sc.fog, fd = fog.density, sm = this.smoke.m.visible, gl = this.glow.m.visible, auto = r.shadowMap.autoUpdate, pr = r.getPixelRatio(), wa = r.getClearAlpha(); r.getClearColor(K.was); c.vis = false; c.sh.visible = false; this.smoke.m.visible = this.glow.m.visible = false; this.reach = FAR; fog.density = max(fd, 1.5 / FAR); for (const [q] of this.fogs) q.value = max(q.value, fog.density); r.shadowMap.autoUpdate = false; r.setClearColor(fog.color, 1); this.mirr = 1;
    try {
      if (wide) { if (!M.rt) M.rt = new T.WebGLRenderTarget(W9, H9, { type: T.HalfFloatType, samples: 2 }); r.setRenderTarget(M.rt); r.setScissorTest(false); this.render(cam, K.P, K.F, { x: 0, y: this.h - H9 / pr, w: W9 / pr, h: H9 / pr }, 6); r.setRenderTarget(null); r.setScissorTest(true); M.hdr = 1; }
      else { const w = min(W9, this.w * pr | 0), h = min(H9, this.h * pr | 0); if (!M.tx || M.tx.image.width !== w || M.tx.image.height !== h) { if (M.tx) M.tx.dispose(); M.tx = new T.DataTexture(new Uint8Array(w * h * 4), w, h); M.tx.minFilter = M.tx.magFilter = T.LinearFilter; M.tx.needsUpdate = true; } this.render(cam, K.P, K.F, { x: 0, y: this.h - h / pr, w: w / pr, h: h / pr }, 6); r.copyFramebufferToTexture(M.tx); M.hdr = 0; }
    } finally { this.mirr = 0; c.vis = vis; c.sh.visible = sh; this.smoke.m.visible = sm; this.glow.m.visible = gl; this.reach = rc; this.cut9 = 1; fog.density = fd; for (const [q, v] of this.fogs) q.value = max(v, fd); r.shadowMap.autoUpdate = auto; r.setClearColor(K.was, wa); }
  };
  // After the windows: each mirror's last picture, the other way round like in any mirror.
  VP.mirHang = function (s, views) {
    const K = this.mir; if (!K || !this.mirReal()) return; const r = this.r, auto = r.autoClear; r.autoClear = false; for (const v of views) { const p = !v.cam && s.p.find(p => p.id === v.id), M = p && K.by[p.id]; if (!M || !G.mirOn(this, s, p)) continue; const q = G.mirAt(v, views.length), y = this.h - q.y - q.h; K.m.material = M.hdr ? K.tone : K.plain; K.m.material.uniforms.t.value = M.hdr ? M.rt.texture : M.tx; r.setViewport(q.x, y, q.w, q.h); r.setScissor(q.x, y, q.w, q.h); r.render(K.sc, K.flat); } r.autoClear = auto;
  };
  const end = VP.end; if (end) VP.end = function () { const K = this.mir; if (K) for (const k in K.by) { const M = K.by[k]; if (M.tx) M.tx.dispose(); if (M.rt) M.rt.dispose(); } return end.call(this); };
  // Once before the start, so that nothing has to be prepared when the first mirror comes up.
  VP.mirTry = function (s, ids) { if (!this.mirW || !this.insts) return; const v = ids.map(id => ({ x: 0, y: 0, w: this.w, h: this.h, id })), r = this.r; this.mirAll = 1; r.setScissorTest(true); try { this.mirShoot(s, v); this.mirHang(s, v); } finally { this.mirAll = 0; r.setScissorTest(false); } };
  // The frame, and the drawn road where there is no picture.
  const round9 = (c, x, y, w, h, r) => c.roundRect(x, y, w, h, r);
  G.mirDraw = (H, c, s, v, p, V, now, n) => {
    const q = G.mirAt(v, n), { x, y, w, h, u } = q, real = V.mirReal() && V.mir && V.mir.by[p.id], tr = H.tr, hot = p.inc > 0, g9 = o => tr.gapTo(o.s, p.s); c.save();
    let near = null, nd = 60; for (const o of s.p) if (o !== p && !(o.dead > 0) && !o.fin) { const g = g9(o); if (g > 0 && g < nd) { nd = g; near = o; } }
    if (!real) {
      const hy = y + h * .26, X = d => x + w / 2 + d, dk = '#2a2e3a'; c.beginPath(); round9(c, x, y, w, h, h * .16); c.clip(); c.fillStyle = V.mirSky || (V.mirSky = '#' + V.sc.fog.color.getHexString(T.SRGBColorSpace)); c.fillRect(x, y, w, h * .27); c.fillStyle = 'rgba(10,12,18,.88)'; c.fillRect(x, hy, w, h); const at = g => 9 / (g + 9), R = tr.width(p.s) / 2, sc = w / 2 / 8.5, px = (d, k) => X((d - p.d * .8) * sc * k), py = k => hy + (y + h * .98 - hy) * k;
      c.fillStyle = dk; c.beginPath(); c.moveTo(px(-R, .04), py(.04)); c.lineTo(px(R, .04), py(.04)); c.lineTo(px(R, 1.1), py(1.1)); c.lineTo(px(-R, 1.1), py(1.1)); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = u * .35; c.beginPath(); for (const e of [-1, 1]) { c.moveTo(px(e * R, .04), py(.04)); c.lineTo(px(e * R, 1.1), py(1.1)); } c.stroke();
      c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 6; i++) { const a = i * 14 - (p.s % 14 + 14) % 14 + 14, k = at(a), k2 = at(a + 5), z = u * .5; c.beginPath(); c.moveTo(px(0, k) - z * k, py(k)); c.lineTo(px(0, k) + z * k, py(k)); c.lineTo(px(0, k2) + z * k2, py(k2)); c.lineTo(px(0, k2) - z * k2, py(k2)); c.fill(); }
      const L = []; for (const o of s.p) if (o !== p && !(o.dead > 0)) { const g = g9(o); if (g > .5 && g < 90) L.push([g, 0, o]); } for (const o of G.lies ? G.lies(s) : []) { const g = g9(o); if (g > 1 && g < 80) L.push([g, 1, o]); } for (const o of s.shots) if (o.k === 'rocket' || o.k === 'ice' || o.k === 'shell') { const g = g9(o); if (g > 1 && g < 90) L.push([g, 2, o]); } L.sort((a, b) => b[0] - a[0]);
      for (const [g, k9, o] of L) { const k = at(g), X9 = px(o.d, k), Y = py(k) - (o.h || 0) * sc * k * .6;
        if (!k9) { const W = max(u * 2.8, 2.7 * sc * k), Z = W * .62; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(X9 - W * .55, Y - W * .08, W * 1.1, W * .16); c.fillStyle = G.INK[o.i % 9]; c.beginPath(); round9(c, X9 - W / 2, Y - Z, W, Z, W * .16); c.fill(); c.fillStyle = 'rgba(10,14,24,.85)'; c.beginPath(); round9(c, X9 - W * .33, Y - Z * .92, W * .66, Z * .36, W * .08); c.fill(); c.fillStyle = '#fff6c8'; for (const e of [-1, 1]) c.fillRect(X9 + e * W * .34 - W * .09, Y - Z * .4, W * .18, Z * .2); }
        else if (k9 === 1) { const S = G.SIGNS[o.k] || G.SIGNS.mine, z = max(u * 1.1, 1.1 * sc * k), m = min(S[1], 8); c.fillStyle = S[0]; c.strokeStyle = '#0b0b10'; c.lineWidth = z * .35; c.beginPath(); for (let i = 0; i < m; i++) { const a = -Math.PI / 2 + i / m * 6.2832; c.lineTo(X9 + Math.cos(a) * z, Y - z * .7 + sin(a) * z); } c.closePath(); c.stroke(); c.fill(); }
        else { const z = max(u * 1.3, 1.2 * sc * k), f = .6 + .4 * sin(now * 24); c.fillStyle = `rgba(255,120,30,${f * .5})`; c.beginPath(); c.arc(X9, Y - z, z * 1.9, 0, 7); c.fill(); c.fillStyle = '#fff2d0'; c.beginPath(); c.arc(X9, Y - z, z * .8, 0, 7); c.fill(); } }
      c.restore(); c.save();
    }
    // the frame: chrome over black, red while a rocket is on its way
    const b = u * 1.05; c.beginPath(); round9(c, x - b, y - b, w + b * 2, h + b * 2, h * .16 + b); round9(c, x, y, w, h, h * .16); c.fillStyle = hot ? `rgba(255,59,46,${.65 + .35 * sin(now * 20)})` : '#12141b'; c.fill('evenodd'); c.strokeStyle = hot ? '#ffd9d2' : 'rgba(255,255,255,.34)'; c.lineWidth = max(1, u * .28); c.beginPath(); round9(c, x - b, y - b, w + b * 2, h + b * 2, h * .16 + b); c.stroke();
    if (near) { const t = near.boss ? 'Boss' : near.n || 'Racer', F = max(u * 3.1, (H.min9 || 0) * .85); c.font = `800 ${F}px ${TX}`; let k = min(1, w * .6 / c.measureText(t).width); H.text(c, t, x + u * 1.4, y + h - u * 1.1, F * k, near.boss ? '#e2a8ff' : G.INK[near.i % 9], 'left', 0, .28, 1); H.text(c, max(1, round(nd)) + ' m', x + w - u * 1.4, y + h - u * 1.1, F, nd < 14 ? '#ffd34d' : '#fff', 'right', 0, .28, 1); } c.restore();
  };
})();
