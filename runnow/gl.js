// Run Now: how everything is drawn. One kind of paint for the whole world: small pictures, lamps, one flashlight with a shadow,
// one big lamp with a shadow, fog. Drawn small, then shown like an old tape.
'use strict';
(() => {
  const R = globalThis.RN = globalThis.RN || {}, T = THREE;
  const LAMPS = R.LAMPS = 8;
  // one small picture of noise that repeats without an edge: r big clouds, g others, b fine grain
  R.noise = () => { if (R.nz9) return R.nz9; const N = 128, D = new Uint8Array(N * N * 4), rnd = (() => { let a = 77; return () => { a = a * 16807 % 2147483647; return a / 2147483647; }; })(), lay = (oct, k0) => { const o = new Float32Array(N * N); let am = 1; for (let q = 0; q < oct; q++) { const n = k0 << q, G = Float32Array.from({ length: n * n }, rnd); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x * n / N, v = y * n / N, i = u | 0, j = v | 0, f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), i1 = (i + 1) % n, j1 = (j + 1) % n; o[y * N + x] += am * ((G[j * n + i] * (1 - a) + G[j * n + i1] * a) * (1 - b) + (G[j1 * n + i] * (1 - a) + G[j1 * n + i1] * a) * b); } am *= .52; } let lo = 9, hi = -9, s = 0; for (const v of o) s += v; s /= o.length; let e = 0; for (const v of o) e += (v - s) ** 2; e = Math.sqrt(e / o.length); for (let i = 0; i < o.length; i++) o[i] = Math.min(1, Math.max(0, .5 + (o[i] - s) / e * .2)); return o; }, r = lay(5, 4), g = lay(5, 5), b = lay(3, 24); for (let i = 0; i < N * N; i++) { D[i * 4] = r[i] * 255; D[i * 4 + 1] = g[i] * 255; D[i * 4 + 2] = b[i] * 255; D[i * 4 + 3] = 255; } const t = new T.DataTexture(D, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return R.nz9 = t; };
  // shared by everything in one scene
  R.Light = class {
    constructor() {
      this.u = {
        amb: { value: new T.Color(.05, .055, .07) }, gnd: { value: new T.Color(.03, .028, .025) }, fogc: { value: new T.Color(.01, .012, .017) }, fogd: { value: .03 }, t: { value: 0 },
        lp: { value: Array.from({ length: LAMPS }, () => new T.Vector4()) }, lc: { value: Array.from({ length: LAMPS }, () => new T.Vector4()) },
        kp: { value: new T.Vector3(0, 5, 0) }, kd: { value: new T.Vector3(0, -1, 0) }, kc: { value: new T.Color(0, 0, 0) }, kq: { value: new T.Vector4(.7, .8, 30, 0) }, km: { value: new T.Matrix4() }, ks: { value: null },
        fp: { value: new T.Vector3() }, fd: { value: new T.Vector3(0, 0, -1) }, fc: { value: new T.Color(0, 0, 0) }, fq: { value: new T.Vector4(.86, .97, 26, 0) }, fm: { value: new T.Matrix4() }, fs: { value: null },
        sh: { value: 1 }, wet: { value: 0 }, fine: { value: 1 },
        // the air: which way the sun or the moon glows through the fog, mist near the ground, dirt, moss and rain, what a puddle shows, and one cloud of noise for all of it
        sund: { value: new T.Vector3(0, .3, -1) }, sunc: { value: new T.Color(0, 0, 0) }, mist: { value: new T.Vector2(0, 0) }, wx: { value: new T.Vector3(1, 0, 0) }, zen: { value: new T.Color(0, 0, 0) }, nz: { value: R.noise() }
      }; this.lamps = [];
    }
    // lamps: { x, y, z, r (reach), c (colour), k (strength), f (flicker) }; the nearest ones are used
    pick(eye, t) { const L = this.lamps.filter(l => l.k > 0 && !l.off).map(l => [Math.hypot(l.x - eye.x, l.y - eye.y, l.z - eye.z) - l.r * 1.4, l]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < LAMPS; i++) { const l = L[i] && L[i][1], p = this.u.lp.value[i], c = this.u.lc.value[i]; if (!l) { p.set(0, -99, 0, 1); c.set(0, 0, 0, 0); continue; } let k = l.k; if (l.f) k *= 1 - l.f * (.5 + .5 * Math.sin(t * 13 + l.x * 7) * Math.sin(t * 7.3 + l.z * 3)); if (l.bad) k *= Math.sin(t * 31 + l.x) * Math.sin(t * 11.7) > .25 ? .12 : 1; p.set(l.x, l.y, l.z, l.r); c.set(l.c[0] * k, l.c[1] * k, l.c[2] * k, 0); } }
  };
  const VS = `
precision highp float;
#ifdef BONES
uniform vec4 bones[96], hw, hc4;
attribute vec4 bi, bw; attribute float mt; varying float vm, vh; varying vec4 vq;
#endif
#ifdef MORPH
uniform vec3 mo; attribute vec3 m0, m1, m2; 
#endif
attribute vec4 col;
varying vec2 vu; varying vec3 vp, vn; varying vec4 vc; varying vec4 vk, vf; varying float vd;
#ifdef SURF
varying vec3 vl;
#endif
uniform mat4 km, fm; uniform vec2 us, uo; uniform float t, sway;
void main(){
  vec3 p = position, n = normal;
  #ifdef MORPH
  p += m0 * mo.x + m1 * mo.y + m2 * mo.z;
  #endif
  #ifdef BONES
  vec3 q = vec3(0.), m = vec3(0.), tw = vec3(0.);
  for (int i = 0; i < 4; i++) { float w = i == 0 ? bw.x : i == 1 ? bw.y : i == 2 ? bw.z : bw.w; if (w > 0.) { int b = int((i == 0 ? bi.x : i == 1 ? bi.y : i == 2 ? bi.z : bi.w) + .5) * 3; vec4 a = bones[b], c = bones[b + 1], d = bones[b + 2]; vec4 P = vec4(p, 1.); q += w * vec3(dot(a, P), dot(c, P), dot(d, P)); m += w * vec3(dot(a.xyz, n), dot(c.xyz, n), dot(d.xyz, n)); tw += w * vec3(a.x + a.y * .8 + a.z * .6, c.x + c.y * .8 + c.z * .6, d.x + d.y * .8 + d.z * .6); } }
  vq = vec4(position, mt > .2 && mt < .4 ? clamp((1. - length(tw) * .70711) * 9., 0., 1.) : 0.); p = q; n = m; vm = mt; // cloth creases where two bones bend away from each other
  #endif
  mat4 M = modelMatrix;
  #ifdef USE_INSTANCING
  M = M * instanceMatrix;
  #endif
  #ifdef SURF
  vl = position;
  #ifdef USE_INSTANCING
  vl += vec3(instanceMatrix[3].x, 0., instanceMatrix[3].z) * .37;
  #endif
  #endif
  vec4 w = M * vec4(p, 1.);
  #ifdef BONES
  vh = 0.; if (mt > 1.4 && mt < 2.2) { vh = clamp((hw.w - position.y) / .26, 0., 1.); if (mt > 1.9) { float h = vh * vh * (1.6 - .6 * vh), a = hc4.w * h; vec2 r = w.xz - hc4.xy; w.xz += vec2(r.x * (cos(a) - 1.) + r.y * sin(a), r.y * (cos(a) - 1.) - r.x * sin(a)); w.xyz += hw.xyz * h; w.y += dot(hw.xyz, hw.xyz) * 6. * h; } } // hair comes a little later than the head
  #endif
  if (sway > 0.) { float s = sway * max(0., position.y) ; w.x += sin(t * 1.1 + w.x * .3 + w.z * .2) * s; w.z += cos(t * .9 + w.x * .25) * s * .6; }
  vp = w.xyz; vn = normalize(mat3(M) * n); vu = uv * us + uo; vc = col; vk = km * w; vf = fm * w; vec4 v = viewMatrix * w; vd = -v.z; gl_Position = projectionMatrix * v;
}`;
  const FS = `
precision highp float; precision highp int;
varying vec2 vu; varying vec3 vp, vn; varying vec4 vc, vk, vf; varying float vd;
uniform sampler2D map, ks, fs; uniform vec3 amb, gnd, fogc, kp, kd, kc, fp, fd, fc, tint, glow; uniform vec4 kq, fq, lp[${LAMPS}], lc[${LAMPS}]; uniform float fogd, t, sh, cut, shine, wet, rim, alpha, twist;
float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p + 19.19); return fract(p.x * p.y); }
float dep(sampler2D s, vec2 u){ vec4 c = texture2D(s, u); return c.r + c.g / 255.; }
float shade(sampler2D s, vec4 c, float b){ vec3 q = c.xyz / c.w * .5 + .5; if (c.w < 0. || q.x < .001 || q.x > .999 || q.y < .001 || q.y > .999) return 1.; float z = c.w / 60. - b, k = 0., a = hash(gl_FragCoord.xy + fract(t) * 17.) * 6.28; for (int i = 0; i < 6; i++) { float r = sqrt((float(i) + .5) / 6.) / 620.; k += step(z, dep(s, q.xy + vec2(cos(a), sin(a)) * r)); a += 2.4; } return k / 6.; }
uniform float fine, bump; uniform vec3 sund, sunc; uniform vec2 mist;
#ifdef SURF
varying vec3 vl; uniform sampler2D nz; uniform vec4 surf; uniform vec3 wx, zen;
#endif
#ifdef BONES
varying float vm, vh; varying vec4 vq;
#endif
vec3 L, S, N, E, wr, hc, hb; float sp, ga, hs;
// one light: soft and a little red at its edge on skin, a band of light along hair, a small hard glint on eyes
void lite(vec3 d, vec3 c){ float w = dot(N, d); L += c * clamp((w + wr) / (1. + wr), 0., 1.); if (sp > 0.) { vec3 h = normalize(d + E + vec3(.0004, .0007, .0003)); float nh = max(0., dot(N, h));
  #ifdef BONES
  if (vm > 1.4 && vm < 2.5) { vec3 T = normalize(vec3(.0006, 1., .0004) - N * N.y + N * hs); float th = dot(T, h), t2 = dot(normalize(T + N * .22), h), sd = clamp(w + .4, 0., 1.); S += c * (hc * pow(max(0., 1. - th * th), 60.) * .85 + hb * pow(max(0., 1. - t2 * t2), 16.) * 1.1) * sd; S += c * hb * pow(max(0., -dot(E, d)), 5.) * 1.4; return; }
  if (vm > .5 && vm < 1.4) { float fr = .35 + .65 * pow(1. - max(0., dot(E, h)), 4.); S += c * fr * (pow(nh, 9.) * .30 + pow(nh, 38.) * .55) * max(0., w); return; }
  #endif
  S += c * pow(nh, ga) * step(0., w); } }
void main(){
  vec4 a = texture2D(map, vu); float al = a.a * vc.a * alpha;
  #ifdef SOFT
  gl_FragColor = vec4(glow, al); return;
  #endif
  #ifndef BLEND
  float cu = cut > 0. ? cut : .02 + .96 * hash(gl_FragCoord.xy + 3.1);
  #ifdef BONES
  if (vm > 1.4 && vm < 2.2 && cut <= 0.) cu = .16 + .62 * hash(gl_FragCoord.xy + 3.1); // the ends of hair thin out
  if (vm > 2.2 && vm < 2.5) cu = mix(.40, cu, clamp(vd * .45 - .35, .12, 1.)); // brows stay clean lines up close
  #endif
  if (al < cu) discard;
  #endif

  vec3 b = a.rgb; b *= b; b *= vc.rgb * tint; vec3 n = normalize(vn); if (!gl_FrontFacing) n = -n; vec3 e = normalize(cameraPosition - vp); float dp = bump, fo = 0.;
  hc = vec3(.05) + sqrt(b) * .9; wr = vec3(.12); sp = shine; ga = 24.; hs = 0.;
  #ifdef BONES
  if (vm > 2.5) { dp = 0.; sp = 2.6; ga = 220.; b *= .82; } else if (vm > 1.4) { float sk = hash(floor(vu * vec2(900., 14.))), s2 = hash(floor(vu * vec2(260., 5.)) + 7.); dp *= 1.2; sp = .55; hs = (sk - .5) * .42 + (s2 - .5) * .28; wr = vec3(.3); if (vm < 2.2) b *= (.66 + .34 * sk + .30 * s2) * mix(.80, 1.12, vh); hb = sqrt(b) * .55; } else if (vm > .5) { dp *= .16; sp = 1.; b *= vec3(.74, .75, .77); wr = vec3(.34, .22, .16); } else { sp = .10; ga = 10.; wr = vec3(.2); if (vm > .2) { // cloth: threads up close, folds at the elbows, knees, waist and over the shoes
    float ar = smoothstep(.31, .34, vm), ax = abs(vq.x), al9 = mix(vq.y, vq.y * .8 - ax * .6, ar), ro = mix(vq.x, vq.y * .6 + ax * .8, ar), nb = sin(al9 * 23. + ro * 19. + vq.z * 11.) * .5 + .5, k = vq.w * mix(1. - smoothstep(1.05, 1.25, vq.y) * .8, smoothstep(.19, .33, ax) * .9 + .1, ar) + (1. - ar) * smoothstep(.27, .10, vq.y) * .5 + .07, w1 = 1.6 * sin(ro * 17. + vq.z * 13.) + .8 * sin(vq.z * 29. - ro * 11. + al9 * 7.); fo = k * (1. - 4. * ar * (1. - ar)) * (.35 + nb) * (sin(al9 * 97. + w1 * 1.3) * .65 + sin(al9 * 171. - w1 * 1.7 + 1.) * .35) * .0045; float nr = clamp(1.5 - vd * .75, 0., 1.); if (nr > 0.) { vec2 tq = vu * vec2(1024., 1280.); float th = sin((tq.x + tq.y) * 3.1416) * .5 + .5; b *= 1. + nr * ((hash(floor(tq * 1.5)) - .5) * .16 + (th - .5) * .10); } b *= 1. + fo * 48.; } }
  #endif
  #ifdef SURF
  // dirt and stains, moss on what looks up, rain and puddles. They sit on the thing itself, so they move with it
  float pu = 0.; if (fine > 0.) { vec3 fa = abs(cross(dFdx(vl), dFdy(vl))); vec2 sq = (fa.y > fa.x && fa.y > fa.z ? vl.xz : fa.x > fa.z ? vl.zy : vl.xy) * surf.w; vec4 z1 = texture2D(nz, sq), z2 = texture2D(nz, sq * 5.3 + .3);
    b *= max(.25, 1. + surf.x * wx.x * ((z1.r - .5) * 1.5 + (z2.b - .5) * .8)); float mo = surf.y * wx.y * smoothstep(.50, .72, z1.g * .72 + z2.r * .36 + n.y * .16 - .06); b = mix(b, vec3(.030, .050, .012) * (.4 + z2.b * 1.5), mo);
    float we = surf.z * wx.z; pu = min(1., we * 1.4) * smoothstep(.54, .66, z1.g) * smoothstep(.85, .97, n.y); b *= 1. - .30 * we - .45 * pu; sp += we * .5 + pu * 1.6; ga = mix(ga, 90., pu); dp *= 1. - pu; }
  #endif
  if (dp > 0. && fine > 0.) { vec2 ux = dFdx(vu), uy = dFdy(vu); const vec3 y = vec3(.3, .59, .11); float h0 = dot(a.rgb, y), hx = dot(texture2D(map, vu + ux).rgb, y) - h0, hy = dot(texture2D(map, vu + uy).rgb, y) - h0; vec3 sx = dFdx(vp), sy = dFdy(vp), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); vec3 g = sign(det) * ((hx * dp + dFdx(fo)) * r1 + (hy * dp + dFdy(fo)) * r2); n = normalize(abs(det) * n - g + n * 1e-9); }
  N = n; E = e; L = mix(gnd, amb, n.y * .5 + .5) * (.78 + .22 * smoothstep(-.6, .9, n.y)); S = vec3(0.);
  for (int i = 0; i < ${LAMPS}; i++) { vec3 d = lp[i].xyz - vp; float r = length(d); d /= max(r, .001); float f = max(0., 1. - r / lp[i].w); if (f > 0.) { f *= f / (1. + r * r * .18); lite(d, lc[i].rgb * f); } }
  { vec3 d = kp - vp; float r = length(d); d /= max(r, .001); float c = dot(-d, kd), f = smoothstep(kq.x, kq.y, c); if (f > 0. && dot(kc, kc) > 0.) { f *= max(0., 1. - r / kq.z); f *= sh > 0. ? shade(ks, vk, .0035 + .010 * (1. - clamp(dot(n, d) * 1.6, 0., 1.))) : 1.; lite(d, kc * f); } }
  { vec3 d = fp - vp; float r = length(d); d /= max(r, .001); float c = dot(-d, fd), f = smoothstep(fq.x, fq.y, c) * (.55 + .45 * smoothstep(fq.y, 1., c)) + .05 * smoothstep(.2, .9, c); if (f > 0. && dot(fc, fc) > 0.) { f *= max(0., 1. - r / fq.z) / (1. + r * r * .015); f *= sh > 0. ? shade(fs, vf, .0025 + .006 * (1. - clamp(dot(n, d) * 1.6, 0., 1.))) : 1.; lite(d, fc * f); } }
  if (rim > 0.) L += rim * pow(1. - max(0., dot(n, e)), 3.) * (amb * 3. + .02);
  #ifdef BONES
  // a lamp right in somebody's face lights it up, but never wipes it out
  float mx = max(L.r, max(L.g, L.b)), ov = max(0., mx - 1.1); if (ov > 0.) L *= (1.1 + ov / (1. + ov * 1.5)) / mx; mx = max(S.r, max(S.g, S.b)); ov = max(0., mx - .7); if (ov > 0.) S *= (.7 + ov / (1. + ov * 2.)) / mx;
  #endif
  vec3 c = b * L + S * (sp + wet * .6) * .35 + b * glow;
  { vec3 vd9 = vp - fp; float vr = length(vd9); float ca = dot(vd9 / max(vr, .001), fd);
    float cone = smoothstep(.80, .985, ca) * exp(-vr * .16) * smoothstep(0., 1.2, vr);
    float dust = step(.965, hash(floor(vp.xz * 7.) + floor(t * 2.))) * cone;
    c += fc * (cone * .055 + dust * .10); }
  #ifdef BONES
  if (vm > 2.5) c += (amb + gnd) * pow(max(0., dot(n, normalize(e + vec3(.25, .55, .1)))), 160.) * 2.2;
  #endif
  #ifdef BONES
  mx = max(c.r, max(c.g, c.b)); ov = max(0., mx - .3); if (ov > 0.) c *= (.3 + ov / (1. + ov * 2.4)) / mx;
  #endif
  #ifdef SURF
  if (pu > 0.) { float fr = .05 + .95 * pow(1. - max(0., dot(n, e)), 4.); vec3 rd = reflect(-e, n); c = mix(c, mix(fogc, zen, clamp(rd.y * 1.4, 0., 1.)) * 1.45 + sunc * pow(max(0., dot(rd, sund)), 24.) * 2.6 + fc * pow(max(0., dot(rd, -fd)), 18.) * .8, pu * clamp(fr * 1.15, 0., 1.)); }
  #endif
  if (!(c.r + c.g + c.b < 900.)) c = vec3(0.); float f = 1. - exp(-pow(max(0., vd * fogd * (1. + mist.x * exp(-max(0., vp.y - mist.y) * 1.1))), 1.6)); c = mix(c, fogc + sunc * pow(max(0., dot(-e, sund)), 8.), clamp(f, 0., 1.));

  #ifdef BLEND
  float fr = pow(1. - abs(dot(n, e)), 3.); gl_FragColor = vec4(c * .22 + amb * fr * 1.5, clamp(al + fr * .2 + dot(S, vec3(.12)), 0., .22));
  #else
  gl_FragColor = vec4(c, 1.);
  #endif
}`;
  const white = (() => { const t = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; })(); R.white = white;
  // o: map, tint, glow, cut (0: see-through parts are speckled), shine, side, sway, bones, morph, rep
  R.paint = (li, o = {}) => { const u = { ...li.u, map: { value: o.map || white }, tint: { value: new T.Color(...(o.tint || [1, 1, 1])) }, glow: { value: new T.Color(...(o.glow || [0, 0, 0])) }, cut: { value: o.cut ?? .5 }, shine: { value: o.shine || 0 }, us: { value: new T.Vector2(...(o.rep || [1, 1])) }, uo: { value: new T.Vector2(0, 0) }, sway: { value: o.sway || 0 }, rim: { value: o.rim || 0 }, bump: { value: o.bump ?? .012 }, alpha: { value: o.alpha ?? 1 } }; if (o.bones) { u.hw = { value: new T.Vector4(0, 0, 0, -9) }; u.hc4 = { value: new T.Vector4() }; } if (o.bones) u.bones = { value: Array.from({ length: 96 }, () => new T.Vector4()) }; if (o.morph) u.mo = { value: new T.Vector3() }; const d = {}; if (o.bones) d.BONES = 1; if (o.morph) d.MORPH = 1; if (o.blend) d.BLEND = 1; if (o.soft) d.SOFT = 1; if (o.surf && !o.bones && !o.blend && !o.soft && !o.glow) { d.SURF = 1; u.surf = { value: new T.Vector4(...o.surf) }; } const m = new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, defines: d, side: o.side === 2 ? T.DoubleSide : T.FrontSide, transparent: !!o.blend, depthWrite: !o.blend }); m.o = o; return m; };
  // the same corners, but writing how far away they are
  const shadowOf = m => { if (m.sh9) return m.sh9; const s = new T.ShaderMaterial({ uniforms: m.uniforms, vertexShader: VS.replace('gl_Position =', 'vd = v.z; gl_Position ='), fragmentShader: 'precision highp float; varying vec2 vu; varying vec4 vc; varying float vd; uniform sampler2D map; uniform float cut; void main(){ if (texture2D(map, vu).a * vc.a < max(cut, .4)) discard; float z = clamp(-vd / 60., 0., .9999); float h = floor(z * 255.) / 255.; gl_FragColor = vec4(h, (z - h) * 255., 0., 1.); }', defines: m.defines, side: T.DoubleSide }); return m.sh9 = s; };
  R.shadowOf = shadowOf;

  // ---------- the picture ----------
  const quad = (fs, u) => { const s = new T.Scene(), m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs }), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return { s, u }; };
  // moods: exposure, contrast, colour, black lift, shadow tint, highlight tint
  R.MOODS = { joy: [1.03, 1.06, 1.22, .00, [.010, .000, .020], [.050, .025, -.070]], wonder: [1.02, 1.04, 1.18, .02, [.020, -.015, .080], [.030, -.005, .060]], cozy: [.97, 1.04, 1.00, .02, [.040, .010, -.020], [.070, .015, -.100]], triumph: [1.00, 1.16, 1.18, .00, [-.030, .005, .050], [.070, .025, -.100]], sadness: [.93, .94, .55, .02, [-.010, .010, .060], [-.050, -.010, .050]], lonely: [.90, 1.03, .65, .01, [-.030, .010, .060], [-.050, .015, .020]], unease: [.94, 1.05, .72, .01, [-.005, .035, .005], [.010, .030, -.080]], dread: [.92, 1.14, .50, .01, [-.030, .030, .015], [-.060, .030, -.030]], panic: [.97, 1.22, .90, .00, [.050, -.020, -.010], [.070, -.050, -.060]], night: [.92, 1.08, .75, .01, [-.025, .005, .070], [-.050, .005, .060]], memory: [1.02, .88, .65, .06, [.040, .020, -.005], [.050, .015, -.080]] };
  // older names for the look of a chapter
  R.GRADES = { drive: ['night', .5], cop: ['night', .6], station: ['unease', .6], prison: ['dread', .6], woods: ['night', .6], mine: ['cozy', .5], mansion: ['cozy', .6], rescue: ['night', .6], funeral: ['sadness', .8], pick: ['night', .4] };
  R.Look = class {
    constructor(box, o = {}) {
      this.o = o; const tst = globalThis.RN_TEST || {}, c = this.c = document.createElement('canvas'); c.className = 'rn-pic'; box.prepend(c); this.ios9 = !!globalThis.__GC_IOS_LIGHT; this.lines = o.lines || (this.ios9 ? 210 : 300); this.q = this.ios9 ? .8 : 1; try { const q = +localStorage.getItem('gc.runnow.q26'); if (q > .5 && q < 1) this.q = Math.min(1, q * 1.08); } catch (e) { } this.ms = 16; this.slow = this.fast = 0; this.cam = new T.PerspectiveCamera(66, 1, .05, 260); this.pc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.kcam = new T.PerspectiveCamera(80, 1, .2, 60); this.fcam = new T.PerspectiveCamera(50, 1, .12, 60); this.shadows = tst.shadows ?? (this.ios9 ? 0 : 1); this.test = tst; this.make();
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = performance.now(); this.lostN = (this.lostN || 0) + 1; }); c.addEventListener('webglcontextrestored', () => { this.lost = 0; });
    }
    make() {
      const G = this.R = new T.WebGLRenderer({ canvas: this.c, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!this.test.keep, alpha: false }); G.debug.checkShaderErrors = !!this.test.keep; G.toneMapping = T.NoToneMapping; G.outputColorSpace = 'srgb-linear'; G.autoClear = false; const rt = (w, h, o) => new T.WebGLRenderTarget(w, h, { depthBuffer: true, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o }); this.buf = rt(4, 4, { type: T.HalfFloatType, samples: this.test.aa ?? (this.ios9 ? 0 : 2) }); this.old = rt(4, 4, { depthBuffer: false }); this.old2 = rt(4, 4, { depthBuffer: false }); this.g1 = rt(4, 4, { type: T.HalfFloatType, depthBuffer: false }); this.g2 = rt(4, 4, { type: T.HalfFloatType, depthBuffer: false }); const near = { minFilter: T.NearestFilter, magFilter: T.NearestFilter }; this.ks = rt(this.ios9 ? 512 : 1024, this.ios9 ? 512 : 1024, near); this.fs = rt(this.ios9 ? 256 : 512, this.ios9 ? 256 : 512, near);
      const V2 = (x, y) => new T.Vector2(x, y); this.pick = quad('varying vec2 u;uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.);c+=min(texture2D(a,u+o*d).rgb,vec3(5.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*max(0.,l-.45)/max(l,.001)*.4,1.);}', { a: { value: null }, d: { value: V2(0, 0) } }); this.soft = quad('varying vec2 u;uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,u).rgb*.16;for(int i=1;i<7;i++){float w=.15*exp(-float(i*i)*.085);c+=(texture2D(a,u+d*float(i)*1.35).rgb+texture2D(a,u-d*float(i)*1.35).rgb)*w;}gl_FragColor=vec4(c,1.);}', { a: { value: null }, d: { value: V2(0, 0) } });
      const u = this.u = { a: { value: null }, glow: { value: null }, old: { value: null }, r: { value: V2(1, 1) }, out: { value: V2(1, 1) }, t: { value: 0 }, ex: { value: 1.5 }, dark: { value: 0 }, white: { value: 0 }, dizzy: { value: 0 }, fear: { value: 0 }, tape: { value: 1 }, night: { value: 0 }, bar: { value: 0 }, wetl: { value: 0 }, red: { value: 0 }, blur: { value: 0 }, foc: { value: new T.Vector4(.5, .5, .2, 0) }, md: { value: new T.Vector4(1, 1, 1, 0) }, mst: { value: 0 }, msh: { value: new T.Vector3(0, 0, 0) }, mhi: { value: new T.Vector3(0, 0, 0) } };
      this.sky = R.skyQuad ? R.skyQuad(quad) : null;
      const H = 'float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p+19.19);return fract(p.x*p.y);}float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
      // colours, grain, dizziness, at the small size
      this.film = quad(`varying vec2 u;uniform sampler2D a,glow,old;uniform vec2 r;uniform float t,ex,dark,white,dizzy,fear,tape,night,wetl,red,blur;uniform vec4 md;uniform float mst;uniform vec3 msh,mhi;uniform vec4 foc;${H}
// the feeling of the moment, like a film: exposure, contrast, colour, lifted blacks, and a tint for the shadows and for the bright parts. Skin takes half of the tint
vec3 mood(vec3 c){vec3 x=clamp(c*md.x,0.,1.);x+=(md.y-1.)*4.*x*(1.-x)*(x-.5);float y=dot(x,vec3(.2126,.7152,.0722));x=y+(x-y)*md.z;float d=c.r-c.b,skin=step(c.g,c.r)*step(c.b,c.g)*clamp(d*3.,0.,1.)*clamp(1.-abs((c.g-c.b)/(d+1e-4)-.45)*2.5,0.,1.);x+=(1.-.5*skin)*(msh*(1.-y)*(1.-y)+mhi*y*y*(3.-2.*y));x=md.w+x*(1.-md.w);return clamp(mix(c,x,mst),0.,1.);}
vec3 curve(vec3 x){x*=ex*.94;vec3 c=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
void main(){vec2 q=u-.5;float d2=dot(q,q);vec2 p=u;p+=q*d2*(.03+.1*fear);if(dizzy>0.){p+=dizzy*vec2(sin(u.y*5.+t*1.7)*.035+sin(t*.9)*.02,cos(u.x*4.+t*1.3)*.03);p=mix(p,.5+(p-.5)*(1.-.08*sin(t*1.1)),dizzy);}
if(wetl>0.){float w=n1(vec2(u.x*14.,u.y*3.+t*.35));p.y+=wetl*.03*smoothstep(.55,.9,w);p.x+=wetl*.02*(w-.5);}
float e=(.0011+.005*fear+.012*dizzy)*(.4+d2*4.);vec3 c=vec3(texture2D(a,p+q*e*2.).r,texture2D(a,p).g,texture2D(a,p-q*e*2.).b);if(dizzy>0.){vec2 o=vec2(sin(t*1.9),cos(t*1.4))*.03*dizzy;c=mix(c,.5*(texture2D(a,p+o).rgb+texture2D(a,p-o).rgb),.6*min(1.,dizzy));}
if(foc.w>.01){vec2 fd=(p-foc.xy)*vec2(r.x/r.y,1.);fd.y*=fd.y<0.?.55:1.;float k=smoothstep(foc.z,foc.z*2.6,length(fd))*foc.w;if(k>.02){vec3 s=c;vec2 o=vec2(r.y/r.x,1.)*.0105*k;for(int i=0;i<8;i++){float a9=float(i)*.785+.4;s+=min(texture2D(a,p+vec2(cos(a9),sin(a9))*o*(mod(float(i),2.)<.5?1.:.55)).rgb,vec3(3.));}c=s/9.;}}c+=texture2D(glow,p).rgb*(1.+dizzy);c=curve(c);float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l),.3*fear);c=mix(c,vec3(.12,1.,.3)*pow(l,.75)*1.25,night);c=clamp(c,0.,1.);float m=l;{float hi9=max(c.r,max(c.g,c.b)),sa=(hi9-min(c.r,min(c.g,c.b)))/(hi9+.08);sa=smoothstep(.30,.95,sa)*(1.-smoothstep(.38,.62,c.r-max(c.g,c.b)));c=mix(vec3(m),c,.94-.26*sa);}c=mix(c,c*c*(3.-2.*c),.28);c=mood(c);l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l*1.2,l*.1,l*.06),red);
c*=1.-smoothstep(.16,.72,d2)*(.7+.5*fear);float g=(h(u*r+fract(t*7.13)*91.)-.5);c+=g*(.052+.05*fear+.1*night)*tape*(1.1-l*.7);c+=(h(vec2(floor(u.y*r.y*.5),floor(t*24.)))-.5)*.009*tape;
c=mix(c,texture2D(old,u).rgb,clamp(.12*tape+.75*dizzy*.6+blur,0.,.9));c=mix(c,vec3(1.),white);c*=1.-dark;gl_FragColor=vec4(c,1.);}`, u);
      // shown big: soft pixels and the lines of an old screen
      this.show = quad(`varying vec2 u;uniform sampler2D a;uniform vec2 r,out9;uniform float tape,bar,t;${H}
void main(){vec2 p=u;float y=p.y*r.y;float tear=step(.9985,h(vec2(floor(t*2.),floor(p.y*14.))))*tape;p.x+=tear*.004;vec2 s=p*r-.5,i=floor(s),f=fract(s);f=clamp((f-.5)*1.7+.5,0.,1.);vec3 c=texture2D(a,(i+f+.5)/r).rgb;vec2 px=vec2(1./r.x,0.);vec3 b=texture2D(a,p+px*1.5).rgb;c=mix(c,vec3(b.r,c.g,texture2D(a,p-px*1.5).b),.20*tape);float ln=.5+.5*cos(y*6.28318);c*=1.-.045*tape*ln;c*=step(abs(u.y-.5)*2.,1.-bar);gl_FragColor=vec4(c,1.);}`, { a: { value: null }, r: u.r, out9: u.out, tape: u.tape, bar: u.bar, t: u.t });
    }
    // the colours of each chapter: shadows, bright parts, how colourful, how strong
    grade(n, s = 2) { const m = R.GRADES[n] || R.GRADES.drive; this.mood(m[0], m[1], s); }
    mood(k, st = 1, s = 3) { const m = this.md; if (m && m.k === k && m.st === st) return; this.md = { k, st, s }; }
    size() { const b = this.c.getBoundingClientRect(), w = Math.max(2, b.width), h = Math.max(2, b.height), d = Math.min(window.devicePixelRatio || 1, this.ios9 ? .75 : 2, (this.ios9 ? 900 : 1400) / Math.max(w, h)), W = Math.round(w * d), H = Math.round(h * d), tall = h > w, L = this.lines * this.q * (tall ? 1.35 : 1), rh = Math.round(Math.min(H, L)), rw = Math.round(rh * w / h); if (W !== this.W || H !== this.H || rh !== this.h9) { this.W = W; this.H = H; this.h9 = rh; this.w9 = rw; this.R.setSize(W, H, false); this.buf.setSize(rw, rh); this.old.setSize(rw, rh); this.old2.setSize(rw, rh); this.g1.setSize(rw >> 1, rh >> 1); this.g2.setSize(rw >> 1, rh >> 1); this.u.r.value.set(rw, rh); this.u.out.value.set(W, H); } this.cam.aspect = w / h; return w / h; }
    shadow(S, li, which) { const u = li.u, k = which === 'k', cam = k ? this.kcam : this.fcam, p = u[which + 'p'].value, d = u[which + 'd'].value, on = u[which + 'c'].value; u[which + 's'].value = (k ? this.ks : this.fs).texture; if (!(on.r + on.g + on.b) || !this.shadows) return; cam.fov = k ? Math.min(150, Math.acos(Math.max(-.2, u.kq.value.x)) * 114.6 + 4) : 62; cam.position.copy(p); cam.up.set(0, 1, Math.abs(d.y) > .95 ? 1 : 0); cam.lookAt(p.x + d.x, p.y + d.y, p.z + d.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); u[which + 'm'].value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      const keep = u[which + 's'].value; u[which + 's'].value = white; const G = this.R, L = []; S.traverseVisible(o => { if (o.isMesh && o.material && o.material.uniforms && o.material.vertexShader === VS) { L.push([o, o.material]); if (o.noshadow || o.material.uniforms.glow.value.r > 1.5) { o.visible = false; L[L.length - 1][2] = 1; } else { o.material = shadowOf(o.material); if (o.low) { o.full9 = o.geometry; o.geometry = o.shd || o.low; } } } }); G.setRenderTarget(k ? this.ks : this.fs); G.setClearColor(0xffffff, 1); G.clear(); G.render(S, cam); for (const [o, m, v] of L) { if (v) o.visible = true; else { o.material = m; if (o.full9) { o.geometry = o.full9; o.full9 = null; } } } u[which + 's'].value = keep; G.setClearColor(0, 1); }
    // friends far away need fewer triangles, and the ones behind you none at all
    far(li) { const c = this.cam.position, z = Math.tan(this.cam.fov * Math.PI / 360) / .6, lim = this.q > .75 ? 6 : 3.6; for (const m of li.folk || []) { if (!m.visible || !m.mid) continue; const e = m.matrixWorld.elements, d = Math.hypot(e[12] - c.x, e[13] + 1 - c.y, e[14] - c.z) * z, f = d > (m.far9 ? lim - .5 : lim); m.far9 = f; m.geometry = f ? m.low : m.mid; } }
    // whoever is behind the camera is left out of this one picture, but still throws a shadow
    behind(li) { const e = this.cam.matrixWorld.elements, c = this.cam.position, H = this.hid9 = []; for (const m of li.folk || []) { if (!m.visible || !m.mid) continue; const w = m.matrixWorld.elements, x = w[12] + w[4] * .8 - c.x, y = w[13] + w[5] * .8 - c.y, z = w[14] + w[6] * .8 - c.z; if (x * e[8] + y * e[9] + z * e[10] > .62) { m.visible = false; H.push(m); } } return H; }
    draw(S, li, dt) {
      if (this.lost) return; if (globalThis.GlowGFX) GlowGFX.frame(dt * 1000); this.size(); const G = this.R, U = this.u; this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(); U.t.value = (U.t.value + dt) % 600; { const w = this.md || (this.md = { k: 'night', st: .5, s: 0 }), g = R.MOODS[w.k], k = w.s && this.gn ? 1 - Math.exp(-dt * 2.6 / w.s) : 1, m = U.md.value, go = (v, a, q) => { v[a] += (q - v[a]) * k; }; this.gn = 1; go(m, 'x', g[0]); go(m, 'y', g[1]); go(m, 'z', g[2]); go(m, 'w', g[3]); ['x', 'y', 'z'].forEach((a, i) => { go(U.msh.value, a, g[4][i]); go(U.mhi.value, a, g[5][i]); }); go(U.mst, 'value', w.st * (this.soft9 ?? 1)); } li.u.fine.value = this.q > .75 ? 1 : 0; li.u.t.value = U.t.value; if (this.test.nodraw) return; li.u.sh.value = this.shadows; this.far(li); li.pick(this.cam.position, U.t.value); this.n9 = (this.n9 || 0) + 1; if (this.shadows) { if (li.live || this.n9 % 3 === 1 || !li.done9) { this.shadow(S, li, 'k'); li.done9 = 1; } else li.u.ks.value = this.ks.texture; if (this.ms < 20 || this.n9 % 2 || !li.done8) { this.shadow(S, li, 'f'); li.done8 = 1; } else li.u.fs.value = this.fs.texture; } else { li.u.ks.value = li.u.fs.value = white; }
      G.setRenderTarget(this.buf); G.setClearColor(li.u.fogc.value, 1); G.clear(); if (this.sky && R.skyOn(li, this.cam, this.sky)) G.render(this.sky.s, this.pc); const H9 = this.behind(li); G.render(S, this.cam); for (const m of H9) m.visible = true; const go = (p, a, x, y, to) => { p.u.a.value = a.texture; p.u.d.value.set(x, y); G.setRenderTarget(to); G.render(p.s, this.pc); }, w = this.w9, h = this.h9; go(this.pick, this.buf, 1 / w, 1 / h, this.g1); go(this.soft, this.g1, 2 / w, 0, this.g2); go(this.soft, this.g2, 0, 2 / h, this.g1); U.a.value = this.buf.texture; U.glow.value = this.g1.texture; U.old.value = this.old.texture; G.setRenderTarget(this.old2); G.render(this.film.s, this.pc); [this.old, this.old2] = [this.old2, this.old]; this.show.u.a.value = this.old.texture; G.setRenderTarget(null); G.render(this.show.s, this.pc);
      if (this.test.q) return; if (this.slow26) return this.slow26(dt); this.ms += (Math.min(120, dt * 1000) - this.ms) * .04; if (this.ms > 24) { this.fast = 0; if (++this.slow > 26) { this.slow = 0; if (this.q > .58) { this.q *= .86; try { localStorage.setItem('gc.runnow.q', this.q.toFixed(2)); } catch (e) { } } else if (this.shadows) this.shadows = 0; } } else { this.slow = 0; if (this.ms < 18.5 && this.q < 1 && ++this.fast > 500) { this.fast = 0; this.q = Math.min(1, this.q * 1.08); try { localStorage.setItem('gc.runnow.q', this.q.toFixed(2)); } catch (e) { } } }
    }
    end() { try { for (const b of ['buf', 'old', 'old2', 'g1', 'g2', 'ks', 'fs']) this[b].dispose(); this.R.dispose(); this.R.forceContextLoss(); } catch (e) { } this.c.remove(); }
  };
})();
