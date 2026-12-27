// The movie look, for strong machines with one picture on the screen: light that glows, sun rays, soft shade in corners, and colors graded for each level. Weak screens never get here.
'use strict';
(() => {
  const G = window.GGF, T = window.THREE; if (!T || !G.View) return; const V3 = T.Vector3, C = c => new T.Color(c);
  // How each level is lit when the movie look is on. sun: where it stands. sky: colors from the ground up, and on the sunny side. grade: shadows, light, strength of colors.
  G.FILMS = {
    ember: { sun: [.93, .235, .3], sunColor: '#ffa35c', power: 5.2, above: '#8a93d6', below: '#7a4a36', soft: 1.3, fog: '#b98478', haze: .00115, env: 1.15, expo: 1.12, bloom: .42, rays: .34, ao: .85, sky: { top: '#1d3a78', mid: '#6f6fa8', low: '#e58f78', warm: '#ffb05a', shade: '#5a4468' }, dark: [.93, .98, 1.12], light: [1.07, 1., .9], sat: 1.14, edge: .3 }
  };
  G.CINEMA = 0;

  const QUAD = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', tri = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); return g; };
  const pass = (f, u) => new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader: 'varying vec2 u;\n' + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  const flat = () => { const s = new T.Scene(), m = new T.Mesh(tri()); m.frustumCulled = false; s.add(m); return { s, m, cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) }; };
  const draw = (r, q, mat, to) => { q.m.material = mat; r.setRenderTarget(to); r.render(q.s, q.cam); };
  const target = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o });

  // The photo of the sky, lit again by a low sun: its clouds stay, its colors are new, and the sun is far brighter than white.
  G.filmSky = (r, sky, F) => {
    const q = flat(), S = F.sky, y = new V3(...F.sun).normalize().y, t = target(2048, 1024, { minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, wrapS: T.RepeatWrapping }), m = pass(`uniform sampler2D t; uniform vec3 top, mid, low, warm, shade; uniform float el;
      void main() { float a = (u.x - .5) * 6.2831853, b = (u.y - .5) * 3.14159265; vec3 n = vec3(cos(b) * cos(a), sin(b), cos(b) * sin(a)), s = vec3(sqrt(1. - el * el), el, 0.); float mu = clamp(dot(n, s), -1., 1.), h = max(n.y, 0.), side = pow(clamp(cos(a) * .5 + .5, 0., 1.), 2.2);
        vec3 p = texture2D(t, vec2(u.x, max(u.y, .503))).rgb; float hi = max(p.r, max(p.g, p.b)), sat = (hi - min(p.r, min(p.g, p.b))) / max(hi, .01), lum = dot(p, vec3(.3, .6, .1)), cloud = smoothstep(.5, .16, sat) * smoothstep(.0, .06, h) * (1. - .85 * smoothstep(.9, .985, mu)) * smoothstep(1., .75, h);
        vec3 c = mix(mix(low * .78, warm * 1.25, side), mid, smoothstep(.0, .26, h)); c = mix(c, top, smoothstep(.18, .85, h)); c += warm * (.42 * pow(max(mu, 0.), 6.) + 1.1 * pow(max(mu, 0.), 48.) + 3. * pow(max(mu, 0.), 900.));
        vec3 lit = mix(shade, warm * 1.5, pow(clamp(mu * .5 + .5, 0., 1.), 2.4)) * (.35 + .95 * lum); c = mix(c, lit, cloud * .86); c += vec3(1., .86, .62) * 18. * smoothstep(.9994, .9997, mu); if (n.y < 0.) c = mix(mix(low * .7, warm * .8, side), low * .22, smoothstep(0., -.12, n.y)); gl_FragColor = vec4(c, 1.); }`, { t: { value: sky }, top: { value: C(S.top) }, mid: { value: C(S.mid) }, low: { value: C(S.low) }, warm: { value: C(S.warm) }, shade: { value: C(S.shade) }, el: { value: y } });
    const old = r.getRenderTarget(); draw(r, q, m, t); r.setRenderTarget(old); m.dispose(); t.texture.mapping = T.EquirectangularReflectionMapping; return t;
  };
  // Haze that glows toward the sun and lies thicker in low places. It is written into the shared part of all materials, before a level's own are made.
  const FP = T.ShaderChunk.fog_pars_fragment, FF = T.ShaderChunk.fog_fragment, FV = T.ShaderChunk.fog_pars_vertex, FX = T.ShaderChunk.fog_vertex, vec = v => `vec3(${v.map(x => x.toFixed(4)).join()})`;
  G.filmFog = F => { const K = T.ShaderChunk; if (!F) { K.fog_pars_fragment = FP; K.fog_fragment = FF; K.fog_pars_vertex = FV; K.fog_vertex = FX; return; } const s = new V3(...F.sun).normalize().toArray(), w = C(F.sky.warm);
    K.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth; varying vec3 vFogP;\n#endif'; K.fog_vertex = '#ifdef USE_FOG\nvFogDepth = - mvPosition.z; vFogP = mvPosition.xyz;\n#endif'; K.fog_pars_fragment = FP.replace('varying float vFogDepth;', 'varying float vFogDepth; varying vec3 vFogP;');
    K.fog_fragment = `#ifdef USE_FOG
      { vec3 fd = normalize(vFogP), sv = (viewMatrix * vec4(${vec(s)}, 0.)).xyz; float up = dot(viewMatrix[1].xyz, vFogP) + cameraPosition.y, fz = length(vFogP), den = fogDensity * mix(1.5, .8, smoothstep(0., 45., up)), ff = 1. - exp(-den * den * fz * fz), g = pow(max(dot(fd, sv), 0.), 5.); vec3 fc = mix(fogColor, ${vec([w.r * 1.35, w.g * 1.35, w.b * 1.35])}, g * .8); gl_FragColor.rgb = mix(gl_FragColor.rgb, fc, ff); }
    #endif`; };

  class Cine {
    constructor(view, F) {
      this.V = view; this.F = F; this.q = flat(); const e = v => ({ value: v }), D = 'uniform sampler2D t; uniform vec2 px; ';
      this.soft = pass(D + 'uniform float cut; void main() { vec3 c = texture2D(t, u).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., i % 2 == 0 ? -1. : 1.); c += texture2D(t, u + o * px).rgb; } c /= 8.; if (cut > 0.) { float l = max(c.r, max(c.g, c.b)); c = min(c, vec3(24.)) * smoothstep(cut * .75, cut * 1.7, l); } gl_FragColor = vec4(c, 1.); }', { t: e(null), px: e(new T.Vector2()), cut: e(0) });
      this.rise = pass(D + 'uniform sampler2D b; uniform float k; void main() { vec3 c = vec3(0.); for (int i = 0; i < 8; i++) { float a = float(i) * .7854; c += texture2D(t, u + vec2(cos(a), sin(a)) * px * (i % 2 == 0 ? 2. : 1.4)).rgb * (i % 2 == 0 ? 1. : 2.); } gl_FragColor = vec4(texture2D(b, u).rgb + c / 12. * k, 1.); }', { t: e(null), b: e(null), px: e(new T.Vector2()), k: e(1) });
      this.shade = pass(`uniform sampler2D d; uniform vec2 px; uniform vec4 pr; uniform vec2 nf; float z(vec2 q) { float v = texture2D(d, q).r * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - v * (nf.y - nf.x)); } vec3 at(vec2 q) { float w = z(q); return vec3((q * 2. - 1.) * pr.xy * w, -w); }
        void main() { vec3 p = at(u); if (-p.z > 160.) { gl_FragColor = vec4(1.); return; } vec3 l = p - at(u - vec2(px.x, 0.)), r = at(u + vec2(px.x, 0.)) - p, b = p - at(u - vec2(0., px.y)), t = at(u + vec2(0., px.y)) - p; vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t)); float R = clamp(1.25 / (pr.y * -p.z), 0., .11), o = 0., a0 = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283;
          for (int i = 0; i < 9; i++) { float k = (float(i) + .5) / 9., a = a0 + float(i) * 2.4; vec3 v = at(u + vec2(cos(a) * pr.y / pr.x, sin(a)) * R * k) - p; float m = dot(v, v); o += max(dot(v, n) - .03 - .0015 * -p.z, 0.) / (m + .05) * smoothstep(6., 1.5, m); } gl_FragColor = vec4(clamp(1. - o * .3, 0., 1.)); }`, { d: e(null), px: e(new T.Vector2()), pr: e(new T.Vector4()), nf: e(new T.Vector2()) });
      this.ray = pass('uniform sampler2D t, d; uniform vec2 s; uniform float on; void main() { vec2 q = u, st = (s - u) / 26.; vec3 c = vec3(0.); float w = 1.; for (int i = 0; i < 26; i++) { float k = step(.99995, texture2D(d, q).r); c += min(texture2D(t, q).rgb, vec3(6.)) * k * w; w *= .945; q += st; } gl_FragColor = vec4(c / 26. * on, 1.); }', { t: e(null), d: e(null), s: e(new T.Vector2()), on: e(0) });
      this.even = pass('uniform sampler2D t; uniform vec2 s; void main() { vec2 st = (s - u) / 26. / 7.; vec3 c = vec3(0.); for (int i = 0; i < 8; i++) c += texture2D(t, u + st * (float(i) - 1.)).rgb; gl_FragColor = vec4(c / 8., 1.); }', { t: e(null), s: e(new T.Vector2()) }); // fills the gaps between the steps of the rays
      this.last = pass(`uniform sampler2D t, glow, rays, ao; uniform vec2 px; uniform vec3 dk, lt, sunC; uniform float expo, kb, kr, ka, sat, edge, sd;
        vec3 film(vec3 c) { c = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * c; vec3 a = c * (c + .0245786) - .000090537, b = c * (.983729 * c + .432951) + .238081; c = a / b; return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.); }
        void main() { vec3 c = texture2D(t, u).rgb; float a = 0.; for (int i = 0; i < 4; i++) a += texture2D(ao, u + (vec2(i < 2 ? -1. : 1., i % 2 == 0 ? -1. : 1.)) * px * 2.).r * .25; float l0 = dot(c, vec3(.3, .6, .1)); c *= mix(1., a, ka * smoothstep(3., .4, l0)); c += texture2D(glow, u).rgb * kb + texture2D(rays, u).rgb * sunC * kr; vec2 e = u - .5; c *= 1. - edge * smoothstep(.25, .85, length(e * vec2(1.15, 1.)));
          c = film(c * expo * 1.7); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, sat); c *= mix(dk, lt, smoothstep(.05, .7, l)); c = mix(c, c * c * (3. - 2. * c), .22); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c += (fract(sin(dot(gl_FragCoord.xy + sd, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 200.; gl_FragColor = vec4(c, 1.); }`, { t: e(null), glow: e(null), rays: e(null), ao: e(null), px: e(new T.Vector2()), dk: e(new V3(...F.dark)), lt: e(new V3(...F.light)), sunC: e(C(F.sunColor)), expo: e(F.expo), kb: e(F.bloom), kr: e(F.rays), ka: e(F.ao), sat: e(F.sat), edge: e(F.edge), sd: e(0) });
      this.sz = new T.Vector2(); this.sp = new V3();
    }
    fit() { const r = this.V.r, s = r.getDrawingBufferSize(this.sz); if (this.main && this.main.width === s.x && this.main.height === s.y) return; this.free(); const w = s.x, h = s.y, d = new T.DepthTexture(w, h); this.main = target(w, h, { depthBuffer: true, samples: 4, depthTexture: d }); this.lev = []; for (let k = 1; k < 7; k++) this.lev.push([target(w >> k, h >> k), target(w >> k, h >> k)]); this.aoT = target(w >> 1, h >> 1, { type: T.UnsignedByteType }); this.rayT = target(w >> 2, h >> 2); this.rayU = target(w >> 2, h >> 2); }
    free() { if (!this.main) return; this.main.depthTexture.dispose(); this.main.dispose(); for (const [a, b] of this.lev) { a.dispose(); b.dispose(); } this.aoT.dispose(); this.rayT.dispose(); this.rayU.dispose(); this.main = null; }
    draw(cam) {
      const r = this.V.r, q = this.q; this.fit(); const M = this.main, L = this.lev, auto = r.autoClear, set = (m, o) => { for (const k in o) { const u = m.uniforms[k]; if (u.value && u.value.set && Array.isArray(o[k])) u.value.set(...o[k]); else u.value = o[k]; } return m; }; r.setScissorTest(false); r.setRenderTarget(M); r.clear(); r.render(this.V.sc, cam); r.autoClear = false; const px = t => [1 / t.width, 1 / t.height];
      let src = M; L.forEach(([a], k) => { draw(r, q, set(this.soft, { t: src.texture, px: px(src), cut: k ? 0 : 1.5 }), a); src = a; }); for (let k = L.length - 2; k >= 0; k--) { const up = k === L.length - 2 ? L[k + 1][0] : L[k + 1][1]; draw(r, q, set(this.rise, { t: up.texture, b: L[k][0].texture, px: px(up), k: .82 }), L[k][1]); }
      const P = cam.projectionMatrix.elements; draw(r, q, set(this.shade, { d: M.depthTexture, px: px(this.aoT), pr: [1 / P[0], 1 / P[5], 0, 0], nf: [cam.near, cam.far] }), this.aoT);
      const s = this.sp.copy(this.V.W.sunDir).multiplyScalar(3000).add(cam.position), F = cam.getWorldDirection(new V3).dot(this.V.W.sunDir); s.project(cam); draw(r, q, set(this.ray, { t: L[1][1].texture, d: M.depthTexture, s: [s.x * .5 + .5, s.y * .5 + .5], on: Math.max(0, Math.min(1, (F - .25) * 2.2)) }), this.rayU); draw(r, q, set(this.even, { t: this.rayU.texture, s: [s.x * .5 + .5, s.y * .5 + .5] }), this.rayT);
      r.setRenderTarget(null); draw(r, q, set(this.last, { t: M.texture, glow: L[0][1].texture, rays: this.rayT.texture, ao: this.aoT.texture, px: px(this.aoT), sd: this.V.t % 7 }), null); r.autoClear = auto; r.setScissorTest(true);
    }
  }
  G.Cine = Cine;
})();
