// Glowcade graphics, shared by every game: the pretty parts, all made in code, nothing downloaded.
// Procedural noise, normal and roughness maps, soft shadows, a sky that lights the scene,
// fake light shafts and subsurface glow, pooled particles, and one colour grade per game.
// Phones first: three quality tiers, hard caps, and the frame watcher steps down before it stutters.
'use strict';
(() => {
  const T = globalThis.THREE;
  const MOODS = {
    princess: { exposure: 1.1, sky: [0x7fb8ec, 0xcfe9ff, 0xffe9c4], sun: 0xfff0d0, fog: 0xd8ecfa, env: .55 },
    racing: { exposure: 1.0, sky: [0x3f8fe0, 0xa8d4f5, 0xf2e8d8], sun: 0xfff4e0, fog: 0xc4dcee, env: .8 },
    mile: { exposure: .85, sky: [0x060a14, 0x101a2c, 0x2a3448], sun: 0xb9c8e8, fog: 0x0a101c, env: .18 },
    arcade: { exposure: 1.05, sky: [0x6a58c8, 0xc78fe6, 0xffc4dc], sun: 0xfff0d0, fog: 0xe8d4f5, env: .5 },
  };
  const TIERS = {
    potato: { px: .6, shadow: 0, tex: 32, parts: 24, shafts: 0, aniso: 1, env: 0 },
    low: { px: 1, shadow: 512, tex: 128, parts: 300, shafts: 2, aniso: 1, env: 0 },
    medium: { px: 1.5, shadow: 1024, tex: 256, parts: 1200, shafts: 6, aniso: 4, env: 128 },
    high: { px: 1.75, shadow: 2048, tex: 256, parts: 3500, shafts: 12, aniso: 8, env: 256 },
  };
  const ua = (globalThis.navigator && navigator.userAgent) || '';
  const phone = /iPhone|iPad|Android/i.test(ua);
  const reduced = !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const guess = () => {
    try {
      const q = new URLSearchParams(location.search).get('gfx');
      if (TIERS[q]) return q;
      const saved = localStorage.getItem('gc.gfx');
      if ((/Android|iPhone|iPad|iPod/i.test(ua) || globalThis.__GC_PHONE_LIGHT) && localStorage.getItem('gc.safe') !== '0') return 'potato'; // v153 safe/potato default Android + iPhone (Safari memory crash)
      if (TIERS[saved]) return saved;
    } catch (e) { }
    if (!phone) return 'high';
    if (/iPhone|iPad/i.test(ua)) return 'potato';
    const mem = navigator.deviceMemory || 0, cores = navigator.hardwareConcurrency || 4;
    return 'potato';
  };
  const G = { moods: MOODS, tiers: TIERS, tier: guess(), reduced, phone };
  G.caps = () => TIERS[G.tier];
  G.pxCap = () => globalThis.__GC_PHONE_LIGHT ? Math.min(.75, TIERS[G.tier].px) : (G.tier === 'high' && !phone ? 2 : TIERS[G.tier].px);
  G.setTier = t => { if (!TIERS[t]) return; G.tier = t; try { localStorage.setItem('gc.gfx', t); } catch (e) { } };
  // The watcher: a smoothed frame time. Slow for three seconds steps down one tier, never up mid-game.
  let ema = 16, slowFor = 0, warm = 0;
  let badFrames = 0;
  G.smooth = () => { if (G.tier !== 'potato') { G.setTier('potato'); try { const e = document.createElement('div'); e.textContent = 'Smooth mode on'; e.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:999;background:#14202c;color:#fff6e3;padding:10px 16px;border-radius:99px;font:700 14px system-ui'; document.body.append(e); setTimeout(() => e.remove(), 3500); } catch (err) { } } return G.tier; };
  G.frame = dtMs => {
    if (dtMs > 500) { if (++badFrames >= 3) { badFrames = 0; return G.smooth(); } return G.tier; }
    if (!(dtMs > 0) || dtMs > 250) return G.tier;
    warm += dtMs; if (warm < 2000) return G.tier;
    ema = ema * .92 + dtMs * .08;
    if (ema > 20) { slowFor += dtMs; } else slowFor = 0;
    if (slowFor > 3000) {
      slowFor = 0; ema = 16;
      if (G.tier === 'high') G.setTier('medium'); else if (G.tier === 'medium') G.setTier('low'); else if (G.tier === 'low') G.smooth();
    }
    return G.tier;
  };

  // ---------- procedural noise: one seeded, tileable height field per surface family ----------
  const FAMILIES = {
    stone: { scale: 5, oct: 4, rough: .82, amp: .16 }, grass: { scale: 9, oct: 5, rough: .95, amp: .2 },
    dirt: { scale: 7, oct: 5, rough: .97, amp: .22 }, road: { scale: 11, oct: 4, rough: .78, amp: .13 },
    wood: { scale: 4, oct: 4, rough: .8, amp: .15 }, fabric: { scale: 14, oct: 3, rough: .92, amp: .1 },
    metal: { scale: 6, oct: 3, rough: .38, amp: .08 }, sand: { scale: 12, oct: 4, rough: .94, amp: .12 },
  };
  const seedRnd = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const heightField = (fam, N) => {
    const f = FAMILIES[fam] || FAMILIES.stone, rnd = seedRnd(1234 + fam.length * 777 + fam.charCodeAt(0) * 31);
    const out = new Float32Array(N * N); let amp = 1, total = 0;
    for (let o = 0; o < f.oct; o++) {
      const n = Math.max(2, Math.round(f.scale * (1 << o))), grid = Float32Array.from({ length: n * n }, rnd);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = x * n / N, v = y * n / N, i = u | 0, j = v | 0, fu = u - i, fv = v - j;
        const a = fu * fu * (3 - 2 * fu), b = fv * fv * (3 - 2 * fv), i1 = (i + 1) % n, j1 = (j + 1) % n;
        out[y * N + x] += amp * ((grid[j * n + i] * (1 - a) + grid[j * n + i1] * a) * (1 - b) + (grid[j1 * n + i] * (1 - a) + grid[j1 * n + i1] * a) * b);
      }
      total += amp; amp *= .52;
    }
    for (let i = 0; i < out.length; i++) out[i] /= total;
    return out;
  };
  const texCache = {};
  // Colour, normal and one packed ORM map (red ambient occlusion, green roughness, blue metalness)
  // all come from the same height field, so the bumps, the shine and the shade always agree.
  G.textures = fam => {
    if (!T) return null;
    const key = fam + G.caps().tex;
    if (texCache[key]) return texCache[key];
    const f = FAMILIES[fam] || FAMILIES.stone, N = G.caps().tex, h = heightField(fam, N);
    const mk = (fill, srgb) => {
      const c = document.createElement('canvas'); c.width = c.height = N;
      const g = c.getContext('2d'), img = g.createImageData(N, N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) fill(img.data, (y * N + x) * 4, x, y, h[y * N + x]);
      g.putImageData(img, 0, 0);
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = G.caps().aniso;
      if (srgb && T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
      return t;
    };
    const at = (x, y) => h[((y + N) % N) * N + ((x + N) % N)];
    const set = {
      map: mk((d, i, x, y, v) => { const k = 255 * (1 - f.amp + (v - .5) * 2 * f.amp); d[i] = d[i + 1] = d[i + 2] = k; d[i + 3] = 255; }, true),
      normal: mk((d, i, x, y) => {
        const dx = (at(x + 1, y) - at(x - 1, y)) * 2.2, dy = (at(x, y + 1) - at(x, y - 1)) * 2.2, l = Math.hypot(dx, dy, 1);
        d[i] = 255 * (.5 - dx / l * .5); d[i + 1] = 255 * (.5 - dy / l * .5); d[i + 2] = 255 * (1 / l); d[i + 3] = 255;
      }),
      orm: mk((d, i, x, y, v) => {
        d[i] = 255 * Math.min(1, .62 + v * .55);                    // cavity ambient occlusion
        d[i + 1] = 255 * Math.min(1, Math.max(.08, f.rough + (v - .5) * .35)); // roughness
        d[i + 2] = fam === 'metal' ? 200 : 0; d[i + 3] = 255;
      }),
    };
    return texCache[key] = set;
  };
  // Give a standard material the full surface treatment. The caller picks things with UVs.
  G.surface = (mat, fam = 'stone', o = {}) => {
    if (!mat || !T || !(mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial)) return mat;
    const tx = G.textures(fam); if (!tx) return mat;
    const rep = o.repeat || 1;
    const clone = t => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rep, rep); return c; };
    if (!mat.map && o.map !== false) mat.map = clone(tx.map);
    mat.normalMap = clone(tx.normal);
    if (mat.normalScale) mat.normalScale.setScalar(o.normal == null ? .45 : o.normal);
    mat.roughnessMap = clone(tx.orm); mat.aoMap = clone(tx.orm);
    if (mat.aoMap) mat.aoMap.channel = 0;
    mat.aoMapIntensity = o.ao == null ? .8 : o.ao;
    mat.roughness = 1;
    if (o.env != null) mat.envMapIntensity = o.env;
    mat.needsUpdate = true;
    return mat;
  };

  // ---------- renderer grade and soft shadows ----------
  G.renderer = (r, mood = 'princess', o = {}) => {
    if (!r || !T) return r;
    const m = MOODS[mood] || MOODS.princess;
    if (o.tone !== false && T.ACESFilmicToneMapping != null) {
      r.toneMapping = T.ACESFilmicToneMapping;
      r.toneMappingExposure = o.exposure == null ? m.exposure : o.exposure;
    }
    if (T.SRGBColorSpace && o.srgb !== false) r.outputColorSpace = T.SRGBColorSpace;
    if (o.shadows !== false && r.shadowMap) {
      r.shadowMap.type = G.tier === 'low' ? T.PCFShadowMap : T.PCFSoftShadowMap;
    }
    return r;
  };
  G.softShadow = (light, o = {}) => {
    if (!light || !light.shadow) return light;
    const s = Math.min(o.size || G.caps().shadow, G.caps().shadow);
    light.shadow.mapSize.set(s, s);
    light.shadow.bias = o.bias == null ? -.0004 : o.bias;
    light.shadow.normalBias = o.normalBias == null ? .03 : o.normalBias;
    if (light.shadow.map) { light.shadow.map.dispose(); light.shadow.map = null; }
    return light;
  };

  // ---------- sky, and the same sky as image light (code-made HDRI) ----------
  const hex = c => { const col = new T.Color(c); return `vec3(${col.r.toFixed(3)},${col.g.toFixed(3)},${col.b.toFixed(3)})`; };
  G.sky = (mood = 'princess', radius = 400) => {
    if (!T) return null;
    const m = MOODS[mood] || MOODS.princess;
    const mat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { uT: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 vD; uniform float uT;
        float h21(vec2 p){ p = fract(p*vec2(443.897,441.423)); p += dot(p,p+19.19); return fract(p.x*p.y); }
        float noi(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
        void main(){
          float y = clamp(vD.y, -1., 1.);
          vec3 c = mix(${hex(m.sky[2])}, ${hex(m.sky[1])}, smoothstep(-.08,.28,y));
          c = mix(c, ${hex(m.sky[0])}, smoothstep(.22,.85,y));
          vec3 sunD = normalize(vec3(-.45,.55,-.7));
          float sd = max(0., dot(vD, sunD));
          c += ${hex(m.sun)} * (pow(sd, 350.) * 3. + pow(sd, 18.) * .35);
          if (y > .02) {
            vec2 cp = vD.xz / (y + .18) * 1.4 + vec2(uT * .004, 0.);
            float cl = noi(cp) * .55 + noi(cp * 2.7) * .3 + noi(cp * 6.1) * .15;
            c = mix(c, vec3(1.02), smoothstep(.58,.85,cl) * .38 * smoothstep(.02,.3,y));
          }
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new T.Mesh(new T.SphereGeometry(radius, 24, 14), mat);
    mesh.renderOrder = -10; mesh.frustumCulled = false; mesh.name = 'gfx-sky';
    return mesh;
  };
  const envCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  G.env = (renderer, mood = 'princess') => {
    if (!T || !renderer || !T.PMREMGenerator || G.caps().env === 0) return null;
    let byMood = envCache && envCache.get(renderer);
    if (byMood && byMood[mood]) return byMood[mood];
    try {
      const scene = new T.Scene();
      scene.add(G.sky(mood, 50));
      const pm = new T.PMREMGenerator(renderer);
      const tex = pm.fromScene(scene, .04).texture;
      pm.dispose();
      if (envCache) { byMood = byMood || {}; byMood[mood] = tex; envCache.set(renderer, byMood); }
      return tex;
    } catch (e) { return null; }
  };
  G.moodScene = (renderer, scene, mood = 'princess', o = {}) => {
    if (!scene || !T) return scene;
    const m = MOODS[mood] || MOODS.princess;
    if (o.fog !== false && scene.fog && scene.fog.color) scene.fog.color.setHex(m.fog);
    if (o.env !== false) {
      const env = G.env(renderer, mood);
      if (env) { scene.environment = env; scene.environmentIntensity = m.env; }
    }
    return scene;
  };

  // ---------- contact blob shadows, light shafts, fake reflection sheen ----------
  let blobTex = null;
  G.blob = (radius = .6, opacity = .34) => {
    if (!T) return null;
    if (!blobTex) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      q.addColorStop(0, 'rgba(12,10,24,.85)'); q.addColorStop(.62, 'rgba(12,10,24,.42)'); q.addColorStop(1, 'rgba(12,10,24,0)');
      g.fillStyle = q; g.fillRect(0, 0, 128, 128);
      blobTex = new T.CanvasTexture(c);
    }
    const m = new T.Mesh(new T.CircleGeometry(radius, 24),
      new T.MeshBasicMaterial({ map: blobTex, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 2; m.name = 'gfx-blob';
    return m;
  };
  // A cone of light you can almost see through: volumetric light, faked with one cheap shape.
  G.shaft = (o = {}) => {
    if (!T) return null;
    const len = o.length || 9, rad = o.radius || 2.2;
    const mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false,
      uniforms: { uC: { value: new T.Color(o.color == null ? 0xfff2cc : o.color) }, uA: { value: o.opacity == null ? .16 : o.opacity }, uL: { value: len } },
      vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `varying vec2 vU; varying vec3 vN; varying vec3 vV; uniform vec3 uC; uniform float uA;
        void main(){
          float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
          float along = smoothstep(0., .35, vU.y) * smoothstep(1., .55, vU.y);
          gl_FragColor = vec4(uC, uA * edge * along);
        }`,
    });
    const m = new T.Mesh(new T.ConeGeometry(rad, len, 20, 1, true), mat);
    m.renderOrder = 6; m.frustumCulled = false; m.name = 'gfx-shaft';
    return m;
  };
  // Fake planar reflection: a glossy sheen disc that reads as wet ground or a still puddle.
  // The real thing renders the scene twice and halves a phone frame rate, so it stays off.
  G.sheen = (o = {}) => {
    if (!T) return null;
    const mat = new T.MeshStandardMaterial({
      color: o.color == null ? 0x9fc8e8 : o.color, roughness: .12, metalness: .1,
      transparent: true, opacity: o.opacity == null ? .5 : o.opacity, envMapIntensity: 1.4, depthWrite: false,
    });
    G.surface(mat, 'road', { repeat: 3, normal: .25, ao: .4 });
    mat.roughness = .16;
    const m = new T.Mesh(new T.CircleGeometry(o.radius || 3, 28), mat);
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.receiveShadow = true; m.name = 'gfx-sheen';
    return m;
  };

  // ---------- world-space detail for the shared Princess paint ----------
  // Her shapes carry no UVs, so the noise, cavity shade and warm subsurface rim are worked
  // out from where a point sits in the world. One shared program, no new textures to load.
  const NOISE_GLSL = `
    float gfxHash(vec2 p){ p = fract(p*vec2(443.897,441.423)); p += dot(p,p+19.19); return fract(p.x*p.y); }
    float gfxNoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(gfxHash(i),gfxHash(i+vec2(1,0)),f.x), mix(gfxHash(i+vec2(0,1)),gfxHash(i+vec2(1,1)),f.x), f.y); }
    float gfxFbm(vec2 p){ return gfxNoise(p)*.55 + gfxNoise(p*2.3)*.3 + gfxNoise(p*5.1)*.15; }`;
  G.patchPaint = (mat, o = {}) => {
    if (!mat || mat.userData.gfxPaint) return mat;
    mat.userData.gfxPaint = 1;
    const oldCompile = mat.onBeforeCompile, oldKey = mat.customProgramCacheKey;
    const amp = o.amp == null ? .13 : o.amp, rim = o.rim == null ? .16 : o.rim;
    mat.onBeforeCompile = s => {
      if (oldCompile) oldCompile(s);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vGfxW;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          { vec4 gfxW = vec4(transformed, 1.);
            #ifdef USE_INSTANCING
              gfxW = instanceMatrix * gfxW;
            #endif
            vGfxW = (modelMatrix * gfxW).xyz; }`);
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vGfxW;\n' + NOISE_GLSL)
        .replace('#include <color_fragment>', `#include <color_fragment>
          { float gfxN = gfxFbm(vGfxW.xz * .55 + vGfxW.y * .35);
            float gfxF = gfxNoise(vGfxW.xz * 3.1 - vGfxW.y * 1.7);
            diffuseColor.rgb *= ${(1 - amp).toFixed(3)} + gfxN * ${(amp * 2).toFixed(3)};
            diffuseColor.rgb *= .965 + gfxF * .07;
            diffuseColor.rgb *= .90 + .10 * smoothstep(0., .85, vGfxW.y); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { float gfxFr = pow(1. - max(0., dot(normalize(normal), normalize(vViewPosition))), 3.);
            totalEmissiveRadiance += diffuseColor.rgb * gfxFr * ${rim.toFixed(3)} * vec3(1., .72, .62); }`);
    };
    mat.customProgramCacheKey = () => ((oldKey && oldKey.call(mat)) || '') + 'gfxPaint1';
    mat.needsUpdate = true;
    return mat;
  };

  // ---------- pooled particles: motion in the shader, nothing allocated per frame ----------
  G.particles = (o = {}) => {
    if (!T) return null;
    const cap = Math.min(o.count || 240, G.caps().parts);
    const area = o.area || [30, 6, 22], pos = new Float32Array(cap * 3), seed = new Float32Array(cap * 4);
    const rnd = seedRnd(o.seed || 99);
    for (let i = 0; i < cap; i++) {
      pos[i * 3] = (rnd() - .5) * area[0]; pos[i * 3 + 1] = rnd() * area[1]; pos[i * 3 + 2] = (rnd() - .5) * area[2];
      seed[i * 4] = rnd(); seed[i * 4 + 1] = .25 + rnd() * .75; seed[i * 4 + 2] = rnd() * 6.28; seed[i * 4 + 3] = .6 + rnd() * .9;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new T.BufferAttribute(seed, 4));
    const mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: o.additive === false ? T.NormalBlending : T.AdditiveBlending,
      uniforms: {
        uT: { value: 0 }, uH: { value: area[1] }, uSize: { value: o.size || 5 },
        uPx: { value: Math.min(globalThis.devicePixelRatio || 1, G.pxCap()) },
        uC: { value: new T.Color(o.color == null ? 0xffe9a8 : o.color) },
        uA: { value: o.opacity == null ? .8 : o.opacity },
        uRise: { value: reduced ? 0 : (o.rise == null ? .35 : o.rise) },
      },
      vertexShader: `attribute vec4 aSeed; uniform float uT, uH, uSize, uPx, uRise; varying float vA;
        void main(){
          vec3 p = position;
          p.y = mod(p.y + uT * uRise * aSeed.y, uH);
          p.x += sin(uT * .6 + aSeed.z) * .8; p.z += cos(uT * .5 + aSeed.z * 1.7) * .8;
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          gl_PointSize = clamp(uSize * aSeed.w * uPx * 14. / max(1., -mv.z), 1., 26. * uPx);
          vA = smoothstep(0., .12, p.y / uH) * smoothstep(1., .82, p.y / uH) * (.55 + .45 * sin(uT * 2.2 + aSeed.z * 7.));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform vec3 uC; uniform float uA; varying float vA;
        void main(){
          float d = length(gl_PointCoord - .5) * 2.;
          float a = smoothstep(1., .15, d) * uA * vA;
          if (a < .01) discard;
          gl_FragColor = vec4(uC, a);
        }`,
    });
    const pts = new T.Points(geo, mat);
    pts.frustumCulled = false; pts.renderOrder = 7; pts.name = 'gfx-particles';
    pts.userData.tick = t => { mat.uniforms.uT.value = t; };
    return pts;
  };

  // ---------- Canvas 2D arcade: the same grade, grain and soft shadows ----------
  let noiseTile = null;
  const tile = () => {
    if (noiseTile) return noiseTile;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), img = g.createImageData(128, 128), h = heightField('fabric', 128);
    for (let i = 0; i < 128 * 128; i++) {
      const v = 128 + (h[i] - .5) * 90;
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return noiseTile = c;
  };
  G.noise2d = (g, w, h, alpha = .05) => {
    try {
      g.save(); g.globalAlpha = alpha; g.globalCompositeOperation = 'overlay';
      g.fillStyle = g.createPattern(tile(), 'repeat'); g.fillRect(0, 0, w, h); g.restore();
    } catch (e) { }
  };
  const vigCache = {};
  G.grade2d = (g, w, h) => {
    const key = Math.round(w / 64) + 'x' + Math.round(h / 64);
    let v = vigCache[key];
    if (!v) {
      v = document.createElement('canvas'); v.width = Math.max(2, w >> 1); v.height = Math.max(2, h >> 1);
      const q = v.getContext('2d'), r = Math.hypot(v.width, v.height) * .62;
      const grad = q.createRadialGradient(v.width / 2, v.height * .46, r * .42, v.width / 2, v.height * .52, r);
      grad.addColorStop(0, 'rgba(24,14,52,0)'); grad.addColorStop(1, 'rgba(24,14,52,.30)');
      q.fillStyle = grad; q.fillRect(0, 0, v.width, v.height);
      const warm = q.createLinearGradient(0, 0, 0, v.height);
      warm.addColorStop(0, 'rgba(255,214,150,.10)'); warm.addColorStop(.55, 'rgba(255,214,150,0)');
      warm.addColorStop(1, 'rgba(70,40,130,.10)');
      q.fillStyle = warm; q.fillRect(0, 0, v.width, v.height);
      vigCache[key] = v;
    }
    g.drawImage(v, 0, 0, w, h);
    if (G.tier === 'medium' || G.tier === 'high') G.noise2d(g, w, h, .035);
  };
  G.softCard2d = (g, x, y, w, h, r = 22) => {
    g.fillStyle = 'rgba(30,24,80,.12)';
    g.beginPath(); g.roundRect(x, y + 11, w, h, r); g.fill();
    g.fillStyle = 'rgba(30,24,80,.20)';
    g.beginPath(); g.roundRect(x, y + 5, w, h, r); g.fill();
  };
  G.capBits = arr => {
    const cap = Math.min(300, G.caps().parts);
    if (arr && arr.length > cap) arr.splice(0, arr.length - cap);
    return arr;
  };

  globalThis.GlowGFX = G;
  if (globalThis.GC) GC.gfx = G;
})();
