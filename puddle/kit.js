// Puddle Lane: small tools for making things out of soft round shapes. Everything in the game is drawn here, nothing is loaded.
'use strict';
(() => {
  const P = globalThis.PL = globalThis.PL || {}, T = THREE, col = new T.Color(), v3 = new T.Vector3(), n3 = new T.Matrix3();
  // Every screen, from a small phone to a 100 inch television: on a big one the whole game is drawn as if the screen were smaller and then made larger, so words and buttons stay big enough from the sofa.
  // Everything in the game counts in these smaller steps: P.rc9 is where a thing is, P.cx9 and P.cy9 where a finger is, P.dp9 how fine the picture can be. On phones it is all one to one.
  P.Z9 = 1; P.zoom9 = (w, h) => { const z = w >= h ? Math.min(w / 760, h / 540) : Math.min(w / 580, h / 820); const q = w >= h ? h / 310 : Math.min(w / 360, h / 575); return z > 1.08 ? Math.round(z * 100) / 100 : q < 1 ? Math.max(.7, Math.floor(q * 1000) / 1000) : 1; };
  P.rc9 = e => { const r = e.getBoundingClientRect(), z = P.Z9; return z === 1 ? r : { left: r.left / z, right: r.right / z, top: r.top / z, bottom: r.bottom / z, x: r.x / z, y: r.y / z, width: r.width / z, height: r.height / z }; };
  // Picks in a column on the right of a wide screen, below the pause button and the purse: the middle of number i of n, and how high each can be.
  P.col9 = (h, i, n) => [58 + (i + .5) * (h - 66) / n, (h - 66) / n - 7];
  P.cx9 = e => e.clientX / P.Z9; P.cy9 = e => e.clientY / P.Z9; P.dp9 = () => (globalThis.devicePixelRatio || 1) * P.Z9;
  // The sizes asked for in the stylesheet's screen rules are meant in the game's own pixels too, so they move along with the zoom.
  P.med9 = z => { if (z === (P.mz9 || 1)) return; P.mz9 = z; if (!P.mr9) { P.mr9 = []; for (const S of document.styleSheets) { if (!/puddle\.css/.test(S.href || '')) continue; let R = []; try { R = S.cssRules; } catch (e) { } for (const r of R) if (r.media && /px/.test(r.media.mediaText || '')) P.mr9.push([r.media, r.media.mediaText]); } } for (const [m, o] of P.mr9) m.mediaText = o.replace(/([\d.]+)px/g, (_, v) => Math.round(v * z * 100) / 100 + 'px'); };
  P.fit9 = box => { const w = globalThis.innerWidth || 0, h = globalThis.innerHeight || 0, on = document.activeElement; if (box.w9 === w && on && /^(INPUT|TEXTAREA)$/.test(on.tagName)) return; /* a keyboard that slides up is no new screen */ box.w9 = w; const z = P.Z9 = w && h ? P.zoom9(w, h) : 1, s = box.style; P.med9(z); if (z === 1) { if (box.z9) { for (const k of ['width', 'height', 'right', 'bottom', 'transform', 'transformOrigin']) s[k] = ''; for (const k of ['--vw', '--vh', '--vmin']) s.removeProperty(k); box.z9 = 0; } return; } box.z9 = z; s.right = s.bottom = 'auto'; s.width = 100 / z + '%'; s.height = 100 / z + '%'; s.transformOrigin = '0 0'; s.transform = `scale(${z})`; s.setProperty('--vw', 1 / z + 'vw'); s.setProperty('--vh', 1 / z + 'vh'); s.setProperty('--vmin', 1 / z + 'vmin'); };
  P.seed = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  // A lump of shapes that becomes one mesh. at: { x, y, z, rx, ry, rz, s or sx, sy, sz }
  const M4 = (o = {}) => new T.Matrix4().compose(new T.Vector3(o.x || 0, o.y || 0, o.z || 0), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, o.or || 'XYZ')), new T.Vector3(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1));
  P.m4 = M4;
  // Once the graphics chip has a shape, the phone's own copy is let go: that saves a lot of memory. If the chip ever loses everything, the whole view is built again.
  const gone = function () { this.array = new this.array.constructor(0); };
  P.Lump = class {
    constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.w = []; this.base = null; }
    // c: a colour, or (x, y, z in the shape's own space) => colour. bone: [bone, other bone, share of the other]
    add(g, c, o, bone) {
      const m = o instanceof T.Matrix4 ? o.clone() : M4(o); if (this.base) m.premultiply(this.base); n3.getNormalMatrix(m); if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = g.attributes.normal, f = typeof c === 'function', b = bone || [0, 0, 0], flip = m.determinant() < 0;
      if (!f) col.set(c); for (let j = 0; j < p.count; j++) { const k = flip ? j - j % 3 + [0, 2, 1][j % 3] : j; v3.fromBufferAttribute(p, k); if (f) col.set(c(v3.x, v3.y, v3.z)); v3.applyMatrix4(m); this.p.push(v3.x, v3.y, v3.z); this.c.push(col.r, col.g, col.b); v3.fromBufferAttribute(n, k).applyMatrix3(n3).normalize(); this.n.push(v3.x, v3.y, v3.z); this.i.push(b[0], b[1] ?? b[0], 0, 0); this.w.push(1 - (b[2] || 0), b[2] || 0, 0, 0); } return this;
    }
    at(o, fn) { const was = this.base; this.base = was ? was.clone().multiply(M4(o)) : M4(o); fn(this); this.base = was; return this; }
    geo(skin) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.BufferAttribute(Int8Array.from(this.n, x => Math.round(Math.max(-1, Math.min(1, x)) * 127)), 3, true)); g.setAttribute('color', new T.BufferAttribute(Uint16Array.from(this.c, x => Math.round(Math.max(0, Math.min(1, x)) * 65535)), 3, true)); if (skin) { g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(this.i), 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.w, 4)); } for (const k of "pnciw") this[k] = []; g.computeBoundingSphere(); g.computeBoundingBox(); for (const k in g.attributes) g.attributes[k].onUpload(gone); return g; }
    mesh(o = {}) { const m = new T.Mesh(this.geo(), o.mat || P.mat()); m.castShadow = o.cast !== false; m.receiveShadow = o.get !== false; return m; }
  };
  let mat = null; P.mat = () => mat = mat || new T.MeshLambertMaterial({ vertexColors: true });
  // The same paint with a soft window in it, for the few spots where a house or a tree stands in front of her: view.js opens it.
  P.HOLE = { value: new T.Vector4() }; let mat9 = null; P.mat9 = () => { if (mat9) return mat9; mat9 = P.mat().clone(); mat9.onBeforeCompile = s => { s.uniforms.uH = P.HOLE; s.fragmentShader = 'uniform vec4 uH;\n' + s.fragmentShader.replace('void main() {', `void main() {
    if (vViewPosition.z < uH.z - 1.) { vec2 h9 = (vViewPosition.xy * -1. / vViewPosition.z * uH.z - uH.xy) / vec2(.8, 1.15); float k9 = 1. - (1. - smoothstep(.55, 1., length(h9))) * uH.w * .86; vec2 g9 = floor(mod(gl_FragCoord.xy, 4.)); vec2 a9 = floor(mod(g9, 2.)), b9 = floor(g9 / 2.); if (k9 < 1. && k9 <= (4. * mod(2. * a9.x + 3. * a9.y, 4.) + mod(2. * b9.x + 3. * b9.y, 4.) + .5) / 16.) discard; }`); }; mat9.customProgramCacheKey = () => 'hole9'; return mat9; };
  const kept = {}, keep = (k, f) => kept[k] = kept[k] || f();
  P.ball = (a = 20, b = 14) => keep('b' + a + '.' + b, () => new T.SphereGeometry(1, a, b));
  P.cyl = (t = 1, b = 1, n = 18, open) => keep(['c', t, b, n, open ? 1 : 0].join(), () => new T.CylinderGeometry(t, b, 1, n, 1, !!open));
  P.ring = (tube = .2, a = 10, b = 26, arc = Math.PI * 2) => keep(['r', tube, a, b, arc].join(), () => new T.TorusGeometry(1, tube, a, b, arc));
  P.disc = (n = 28) => keep('d' + n, () => { const g = new T.CircleGeometry(1, n); g.rotateX(-Math.PI / 2); return g; });
  // A box with round edges, w by h by d, r is how round.
  P.box = (w, h, d, r = .08, n = r > .11 ? 2 : 1) => keep(['x', w, h, d, r, n].join(), () => {
    r = Math.min(r, w / 2, h / 2, d / 2); const k = n * 2 + 1, g = new T.BoxGeometry(1, 1, 1, k, k, k).toNonIndexed(), p = g.attributes.position, q = g.attributes.normal, e = [w / 2 - r, h / 2 - r, d / 2 - r];
    const grid = v => { const i = Math.round((v + .5) * k); return i <= n ? [-1, i / n - 1] : [1, (i - n - 1) / n]; }; // the middle cell stretches, the outer ones make the round edge
    for (let j = 0; j < p.count; j++) { const s = [p.getX(j), p.getY(j), p.getZ(j)].map(grid), a = s.map(x => x[1] * Math.PI / 4).map(Math.tan), l = Math.hypot(...a) || 1, u = a.map(x => x / l); p.setXYZ(j, ...s.map((x, i) => x[0] * e[i] + u[i] * r)); q.setXYZ(j, ...u); } return g;
  });
  // A shape turned around its middle: [[radius, height], ...]
  P.turn = (L, n = 24) => { if (!L[0][0] && L[0][1] > L[L.length - 1][1]) L = [...L].reverse(); /* from the bottom up, or a dome shows its inside */ const g = new T.LatheGeometry(L.map(q => new T.Vector2(q[0], q[1])), n); g.computeVertexNormals(); return g; };
  // A tube along a curve. pts: [[x, y, z], ...], r: number or t => number
  P.pipe = (pts, r = .05, n = 24, k = 8) => {
    const C = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), F = C.computeFrenetFrames(n, false), pos = [], nor = [], R = typeof r === 'function' ? r : () => r, at = (i, j) => { const c = C.getPointAt(i / n), a = j / k * Math.PI * 2, d = new T.Vector3().addScaledVector(F.normals[i], Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a)); pos.push(...c.addScaledVector(d, R(i / n)).toArray()); nor.push(d.x, d.y, d.z); };
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, 0]]) at(i + a, j + b); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
  };
  // Kept in main memory, not on the graphics chip: that is much lighter there, and the pictures stay when a phone takes the chip away.
  P.pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
  // Middle and small Android phones start light: their graphics chips have the least room. Newer big ones, iPhones and computers start full.
  let weak9 = null; P.weak = () => { const Q = globalThis.PL_TEST; if (Q && 'weak' in Q) return Q.weak; if (weak9 !== null) return weak9; weak9 = 0; try { const ua = navigator.userAgent; if (/Android/.test(ua)) { const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'), r = g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : ''; weak9 = /Adreno[^0-9]*(73|74|75|8\d)\d|Immortalis|Mali-G7[1-9]\d|Xclipse|SwiftShader/i.test(r) ? 0 : 1; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) { } return weak9; };
  // How light to draw: 0 full, 1 no smooth edges and fewer dots, 2 no shadows either. Goes up when a phone could not hold the drawing, and is remembered for a week.
  P.lite = up => { const S = typeof GC !== 'undefined' && GC.store, q = (S && S.get('puddlelite', null)) || 0, n = q && Date.now() - q.t < 6048e5 ? q.n : 0, low = P.weak(); if (!up) return Math.max(n, low); const m = Math.min(2, Math.max(n, low) + 1); if (S) S.set('puddlelite', { n: m, t: Date.now() }); return m; };
  P.tex = (w, h, f, o = {}) => { const t = new T.CanvasTexture(P.pic(w, h, f)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (w * h > 3e5) t.onUpdate = () => { t.onUpdate = null; const c = t.image; setTimeout(() => { c.width = c.height = 1; }, 0); }; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rep); } return t; };
  P.mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k).getHex();
  // A tree near the camera turns see-through while somebody stands behind it, so that she is never hidden.
  // It asks the camera: only what really stands between the camera and her turns soft. Its paint is swapped for a see-through copy only while it has to be, so nothing that moves or shines loses its own paint.
  P.fader = (g, x, z, r) => {
    let k = 1, L = null, B = null; const x0 = x - g.position.x, z0 = z - g.position.z; const bx = () => { g.updateMatrixWorld(true); const b = new T.Box3(), v = new T.Box3(); g.traverse(o => { const q = o.geometry; if (!q || o.isInstancedMesh || o.isPoints) return; if (!q.boundingBox) q.computeBoundingBox(); v.copy(q.boundingBox).applyMatrix4(o.matrixWorld); if (isFinite(v.min.x + v.max.x + v.max.y + v.max.z)) b.union(v); }); B = { t: b.isEmpty() ? 0 : b.max.y, x: (b.min.x + b.max.x) / 2 - g.position.x - x0, z: b.isEmpty() ? 0 : b.max.z - g.position.z - z0, r: Math.min(1.9, r || (b.max.x - b.min.x) / 2 * .86) }; };
    const soft = o => { const c = o.clone(); c.onBeforeCompile = o.onBeforeCompile; c.customProgramCacheKey = o.customProgramCacheKey; if (o.uniforms) c.uniforms = o.uniforms; c.transparent = true; return c; };
    return { g, x, z, step(f, dt) {
      const C = P.fader.c, X = g.position.x + x0, Z = g.position.z + z0; let hid = f.jy < 1.6 && g.visible;
      if (hid && C && !P.fader.b) { if (!B) { if (Math.abs(f.x - X) > 5 || Z < f.z - 1 || Z > C.z + 2) hid = false; else bx(); } if (B && hid) hid = Z > f.z + .1 && [0, .7].some(e => { const zf = Math.min(Z + B.z * e, C.z - .4), u = (zf - f.z) / (C.z - f.z || 1); return u > 0 && u < .97 && Math.abs(f.x + (C.x - f.x) * u - X - B.x) < B.r + .4 * (1 - u) && .3 + (C.y - .3) * u < B.t + .1 + g.position.y; }); }
      else if (hid) { hid = f.z < z - .1 && z - f.z < 6.5 && Math.abs(f.x - x) < (r || 1) + .35; if (!hid && C && P.map && /^(lane|wood)$/.test(P.map.k) && r > 1.2 && Z < C.z && C.z - Z < 7.5 && Math.abs(C.x - X) < 4.2) hid = true; /* in a film a tree right in front of the camera steps aside */ }
      const to = hid ? P.fader.k ?? .3 : 1; if (k === to) return; k += (to - k) * Math.min(1, dt * 6); if (Math.abs(k - to) < .01) k = to;
      if (k === 1) { if (L) for (const q of L) { if (q.o.material === q.c) q.o.material = q.m; q.c.dispose(); } L = null; return; }
      if (!L) { L = []; g.traverse(o => { if (o.material && !Array.isArray(o.material)) { const m = o.material, c = soft(m); L.push({ o, m, c }); o.material = c; } }); }
      for (const { m, c } of L) { if (c.color && m.color) c.color.copy(m.color); if (c.map !== undefined) c.map = m.map; c.opacity = m.opacity * k; c.depthWrite = m.depthWrite && k > .95; c.visible = m.visible && k > .02; }
    } };
  };
  // A long place is cut into slices, so that a phone draws only the part she can see. The slices share the same points; only their lists of triangles differ.
  P.slice9 = G => {
    const C9 = n => Math.max(1, Math.min(7, Math.round(n)));
    const L = []; G.traverse(o => { const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !g || !o.frustumCulled || !o.material || Array.isArray(o.material) || g.drawRange.start || g.morphAttributes && g.morphAttributes.position) return; const p = g.attributes.position, n = g.index ? g.index.count : p ? p.count : 0; if (n < 15000 || !p.array || p.array.length < p.count * 3) return; if (!g.boundingBox) g.computeBoundingBox(); if (Math.max(g.boundingBox.max.x - g.boundingBox.min.x, g.boundingBox.max.z - g.boundingBox.min.z) > 14) L.push(o); });
    for (const o of L) {
      const g = o.geometry, P0 = g.attributes.position, A = P0.array, ix = g.index && g.index.array, n = (ix ? ix.length : P0.count) / 3 | 0, b = g.boundingBox, nx = C9((b.max.x - b.min.x) / 7), nz = C9((b.max.z - b.min.z) / 7), N = nx * nz, w = (b.max.x - b.min.x) / nx || 1, d = (b.max.z - b.min.z) / nz || 1, at = (t, j) => ix ? ix[t * 3 + j] : t * 3 + j, cell = new Uint8Array(n), C = new Uint32Array(N);
      for (let t = 0; t < n; t++) { let x = 0, z = 0; for (let j = 0; j < 3; j++) { const q = at(t, j) * 3; x += A[q] / 3; z += A[q + 2] / 3; } const c = Math.max(0, Math.min(nx - 1, (x - b.min.x) / w | 0)) * nz + Math.max(0, Math.min(nz - 1, (z - b.min.z) / d | 0)); cell[t] = c; C[c]++; }
      const Q = Array.from(C, c => c ? { i: P0.count > 65535 ? new Uint32Array(c * 3) : new Uint16Array(c * 3), k: 0, b: new T.Box3() } : null), v = new T.Vector3();
      for (let t = 0; t < n; t++) { const q = Q[cell[t]]; for (let j = 0; j < 3; j++) { const a = at(t, j); q.i[q.k++] = a; q.b.expandByPoint(v.set(A[a * 3], A[a * 3 + 1], A[a * 3 + 2])); } }
      let first = 1; for (const q of Q) if (q) { const h = new T.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new T.BufferAttribute(q.i, 1)); h.boundingBox = q.b; h.boundingSphere = q.b.getBoundingSphere(new T.Sphere()); h.boundingSphere.radius += .4; if (first) { first = 0; o.geometry = h; } else { const m = new T.Mesh(h, o.material); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.customDepthMaterial = o.customDepthMaterial; m.onBeforeRender = o.onBeforeRender; o.add(m); } }
    }
  };
  // Everything in a place that can stand in front of her, not only the trees.
  P.front9 = D => { const F = D.front = D.front || [], on = new Set(F.map(q => q.g)); for (const n in D.th || {}) { const q = D.th[n]; if (q.g && !on.has(q.g)) F.push(P.fader(q.g, q.x, q.z)); } return D; };
})();
