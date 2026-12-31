// Mile 307: smooth pictures. The news about the car, the friends and the monsters comes about sixteen times a second, the picture sixty times.
// Every picture is drawn a blink behind the news, exactly between two of them, so nothing speeds up and slows down any more. And places, once built, are handed
// to the graphics chip little by little before anybody gets there.
'use strict';
(() => {
  const R = globalThis.RN, r3 = n => Math.round(n * 1000) / 1000, C = R.C;
  const view0 = R.view; R.view = (st, id, cap) => { const v = view0(st, id, cap); if (st.tk) v.ck = r3(st.tk.c); if (st.ph === 'take' && st.a26) v.a26 = r3(st.a26); if (st.cn && st.cn.k === 'snipe' && st.cn.t > 6.1 && st.cn.t < 8.5) v.dr = [v.dr[0], v.dr[1], v.dr[2] * .10, v.dr[3]]; return v; };
  if (!R.Phone) return; const pr = R.Phone.prototype, now = () => R.vt ?? performance.now(), mix = (a, b, k) => a + (b - a) * k, ang = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  // which numbers may be mixed, how far they may jump (more than that is a new place, not a movement), and which of them are directions
  const LIST = { dr: [12, []], cc: [25, [2]], wo: [6, [2]], man: [4, []], hg: [4, [2]], up: [4, [2]], ct: [20, []] }, KEEP = { cc: [2], wo: [3], man: [2], hg: [3], up: [3, 4, 5, 6], ct: [4] };
  const row = (a, b, k, far, dirs, keep) => { if (!a || !b || a.length !== b.length || Math.abs(a[0] - b[0]) > far || typeof a[1] === 'number' && Math.abs(a[1] - b[1]) > far && far < 12) return b; return b.map((x, i) => typeof x !== 'number' || typeof a[i] !== 'number' || keep && keep.includes(i) ? x : dirs.includes(i) ? ang(a[i], x, k) : mix(a[i], x, k)); };
  const between = (a, b, k) => {
    const v = { ...b }; if (b.T >= a.T && b.T - a.T < 1) v.T = mix(a.T, b.T, k); for (const n in LIST) if (b[n] && a[n]) v[n] = row(a[n], b[n], k, LIST[n][0], LIST[n][1], KEEP[n]);
    v.ps = b.ps.map((q, i) => { const p = a.ps[i]; if (!p || Math.hypot(p[0] - q[0], p[1] - q[1]) > 3) return q; const o = q.slice(); o[0] = mix(p[0], q[0], k); o[1] = mix(p[1], q[1], k); o[2] = ang(p[2], q[2], k); o[3] = mix(p[3], q[3], k); o[5] = mix(p[5], q[5], k); return o; });
    if (typeof b.wf === 'number' && typeof a.wf === 'number' && Math.abs(a.wf - b.wf) < 12) v.wf = mix(a.wf, b.wf, k); for (const n of ['sl9', 'ln']) if (a[n] && b[n] && a[n].length === b[n].length) v[n] = b[n].map((x, i) => Math.abs(a[n][i] - x) > 8 ? x : mix(a[n][i], x, k));
    if (b.cn && a.cn && a.cn[0] === b.cn[0] && b.cn[1] >= a.cn[1]) { v.cn = b.cn.slice(); v.cn[1] = mix(a.cn[1], b.cn[1], k); } for (const n of ['cop', 'c2']) if (b[n] && a[n] && b[n][0] === a[n][0]) v[n] = [b[n][0], mix(a[n][1], b[n][1], k)]; return v;
  };
  const up0 = pr.up; pr.up = function (u) {
    up0.call(this, u); if (u.ck === undefined || !this.s) return; const B = this.nb26 = this.nb26 || [], L = B[B.length - 1], n = now(); if (L && (L.ph !== this.s.ph || L.u.run !== u.run || u.ck < L.u.ck)) { B.length = 0; }
    if (L && u.ck > L.u.ck) { const g = (n - L.n) / 1000, d = u.ck - L.u.ck; this.gp26 = mix(this.gp26 ?? .06, Math.min(.3, Math.max(g, d)), .1); this.jt26 = mix(this.jt26 ?? .01, Math.min(.2, Math.abs(g - d)), .1); } B.push({ u, n, ph: this.s.ph }); if (B.length > 8) B.shift();
  };
  const frame0 = pr.frame; pr.frame = function () {
    const B = this.nb26, L = B && B[B.length - 1]; if (!L || !this.s || L.ph !== this.s.ph || this.s.ph === 'crew') { this.on26 = 0; return frame0.call(this); }
    const n = now(), dt = Math.min(.1, (n - (this.la26 || n)) / 1000); this.la26 = n; const late = C((this.gp26 ?? .06) * 1.15 + (this.jt26 ?? .01) * 2, .06, .28), aim = L.u.ck + Math.min(.3, (n - L.n) / 1000) - late;
    if (this.pk26 === undefined || Math.abs(aim - this.pk26) > .5) this.pk26 = aim; else { this.pk26 += dt; this.pk26 += (aim - this.pk26) * Math.min(1, dt * 1.5); } const t = Math.min(this.pk26, L.u.ck); let a = B[0], b = B[0]; for (let i = 1; i < B.length; i++) if (B[i - 1].u.ck <= t) { a = B[i - 1]; b = B[i]; }
    if (t < B[0].u.ck) a = b = B[0]; const k = b.u.ck > a.u.ck ? C((t - a.u.ck) / (b.u.ck - a.u.ck), 0, 1) : 1; this.v = a === b ? b.u : between(a.u, b.u, k); this.on26 = 1; if (this.s && this.s.ph === 'take' && this.v && this.v.me !== undefined && !this.v.cn) R.turn26(this, this.v, this.s); else if (this.s && this.s.ph !== 'take') this.tk26 = null; this.lp = this.v.T; this.lt = n; return frame0.call(this);
  };

  // the round picture in the officer's scope
  const cine0 = pr.cineFrame; pr.cineFrame = function (...a) { const r = cine0.apply(this, a); const on = !!(this.W && this.W.scope26 && this.v && this.v.cn && this.v.cn[0] === 'snipe'); if (on !== !!this.so26) { this.so26 = on; this.box.classList.toggle('scope26', on); } return r; }; const over0 = pr.cineOver; pr.cineOver = function (w) { if (this.so26) { this.so26 = 0; this.box.classList.remove('scope26'); } return over0.call(this, w); };
  // ---------- arrested: you stand where he told you to, and you turn to the counter when he says so. You can still look around ----------
  R.turn26 = (ph, v, s) => {
    const A = R.TAKE26, T = A.clock(v), n9 = s.cast.length, dir = f => Math.atan2(-Math.sin(f), -Math.cos(f)), wr = q => Math.atan2(Math.sin(q), Math.cos(q)), on = T >= A.turn, a = dir(on ? A.face(1) : A.look(v.me, n9)), k = ph.tk26 && ph.tk26.r === v.run ? ph.tk26 : (ph.tk26 = { n: 0, r: v.run }); if (on && !k.n) { k.n = 1; k.a0 = ph.a; k.p0 = ph.p; }
    if (k.n && T < A.turn + 1.5) { const u = C((T - A.turn) / 1.4, 0, 1), e = u * u * (3 - 2 * u); ph.a = wr(k.a0 + wr(a - k.a0) * e); ph.p = k.p0 + (-.50 - k.p0) * e; k.la = ph.a; k.lp = ph.p; } else {
      // your eyes follow him along the row, until you look somewhere yourself
      if (k.n) { const now9 = (R.vt ?? performance.now()) / 1000, d = Math.min(.1, now9 - (k.t9 ?? now9)); k.t9 = now9; if (Math.abs(wr(ph.a - k.la)) + Math.abs(ph.p - k.lp) > .004) k.hold = now9 + 2.5; if (!(k.hold > now9)) { const i = A.cop(T, n9)[2], own = i === v.me || T > A.cuff(v.me, n9) - .5 && T < A.cuff(v.me, n9) + 1.0; let to = a, tp = -.50; if (!own && T > A.turn + 1.6) { const c9 = A.cop(T, n9), [x, z] = A.at(c9[0] + .12, c9[1]), [p, q] = A.at(...A.spot(v.me, n9)), g = wr(dir(Math.atan2(x - p, z - q)) - a); to = wr(a + C(g, -1.7, 1.7)); tp = -.10; } const e = 1 - Math.exp(-d * 2.6); ph.a = wr(ph.a + wr(to - ph.a) * e); ph.p += (tp - ph.p) * e; } k.la = ph.a; k.lp = ph.p; } const lim = k.n ? 1.75 : 1.5, d = wr(ph.a - a); if (Math.abs(d) > lim) ph.a = wr(a + Math.sign(d) * lim); }
  };
  // ---------- voices: only the files with lines that can still come, a little before their part ----------
  const CHAP = [['dorm', 'mess', 'lot', 'open', 'car', 'crash', 'cop', 'pop', 'walk', 'gas', 'take'], ['ask', 'wake', 'maze', 'woods', 'cave', 'fall'], ['cart', 'manor', 'pie', 'smash'], ['out', 'bank', 'race', 'leap', 'home', 'grave']];
  const files = (ph, cast) => { const T = R.SCRIPT[ph] || {}, L = R.LINES, F = new Set(), add = l => { const q = L[l]; if (q) F.add(q[0] === 'clerk' && l === 'clerk-x1' ? 'clerk' + (q[2] || '') : l.slice(0, l.indexOf('-')) + (q[2] || '')); }; for (const k in T) { if (L[k]) add(k); for (const v of [].concat(T[k])) for (const w of cast) add(w + '-' + (v === 1 ? k : v)); } if (T.pair || ph === 'home') for (const w of cast) for (let i = 0; i < 9; i++) add(w + (T.pair ? '-dt' : '-du') + i); return [...F]; };
  R.voices26 = files; pr.warm = function (n = '') { if (!this.s) return; const c = [...new Set(this.s.cast.map(q => q.voice))]; this.snd.need([...new Set(CHAP[(n || 1) - 1].flatMap(p => files(p, c)))]); };
  const phase26 = pr.phase; pr.phase = function (ph, from) { const r = phase26.call(this, ph, from); if (this.s && R.SCRIPT[ph]) { const c = [...new Set(this.s.cast.map(q => q.voice))], nx = R.NEXT9[ph]; this.snd.need([...new Set([...files(ph, c), ...(R.SCRIPT[nx] ? files(nx, c) : [])])]); } return r; };
  // ---------- one box at a time: what somebody says goes first, a written hint waits for the quiet after it ----------
  const box0 = pr.subtitle; pr.subtitle = function (e, t, sec) {
    const boxes = () => [...this.capE.children, ...this.sub.children].filter(q => !q.classList.contains('go')), spoken = e.w !== 'hint', ph = this.s.ph;
    if (spoken) { for (const q of boxes()) { if (q.dataset.w === 'hint' && now() - (this.hs26 || 0) < 2600 && this.hq26) { const h = this.hq26; setTimeout(() => !this.dead && this.s.ph === ph && this.hint(h[0], h[1]), 1200); } q.remove(); } this.hq26 = null; return box0.call(this, e, t, sec); }
    const show = n => { if (this.dead || this.s.ph !== ph) return; if (boxes().some(q => q.dataset.w !== 'hint') || this.v && this.v.cn) { if (n < 30) setTimeout(() => show(n + 1), 300); return; } this.hs26 = now(); this.hq26 = [t, sec]; box0.call(this, e, t, sec); }; show(0);
  };
  // ---------- everything stands before the car leaves ----------
  // places used to be put up during the drive, and each one stopped the picture for a moment. Now that happens in the crew room, and whatever is left gets done when somebody presses the button
  const load0 = pr.load; pr.load = async function (light) {
    const r = await load0.call(this, light), P = this.P; if (light || !P || P.s26) return r; const send0 = P.send; P.s26 = 1; P.send = m => {
      const w = this.W; if (!m || m.k !== 'ok' || !m.on || !w || !w.left15 || !w.left15() || this.dead) return send0.call(P, m); if (this.pk9) return;
      const n0 = w.left15(), L = this.pk9 = GC.el('div', 'rn-load', GC.el('b', '', R.TITLE), GC.el('i', '', GC.el('s')), GC.el('span', '', 'Packing the car')), bar = L.querySelector('s'); this.box.append(L); const go = () => { if (this.dead || this.W !== w) return; const t = performance.now(); try { while (w.left15() && performance.now() - t < 40) w.ahead15(this.s); } catch (e) { console.error(e); w.ah15 = 99; } bar.style.width = Math.round((1 - w.left15() / n0) * 100) + '%'; if (w.left15()) return setTimeout(go, 16); L.remove(); this.pk9 = null; send0.call(P, m); }; setTimeout(go, 30);
    }; return r;
  };
  // ---------- and the graphics chip knows it already ----------
  if (!R.Look) return; const T = THREE, L0 = R.Look.prototype, draw0 = L0.draw;
  // one thing after another is shown to the chip in a picture nobody sees: its shape, its surface and the way it is painted
  const feed = (L, S, li) => {
    const G = L.R; if (!L.wm26) { L.wm26 = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }); L.up26 = new WeakSet(); L.no26 = 0; } if (!L.q26 || !L.q26.length) { if ((L.no26 = (L.no26 || 0) - 1) > 0) return; L.q26 = []; S.traverse(o => { if (o.isMesh && o.geometry && o.material && o.material.uniforms && !L.up26.has(o)) L.q26.push(o); }); if (!L.q26.length) { L.no26 = 90; return; } }
    let sum = 0, pic = 0; while (L.q26.length && sum < 30000 && pic < 2) {
      const o = L.q26.pop(); if (L.up26.has(o)) continue; L.up26.add(o); if (!o.parent) continue; const g = o.geometry, m = o.material, map = m.uniforms.map && m.uniforms.map.value; if (map && map.image && !G.properties.get(map).__webglTexture) pic++; sum += g.attributes.position ? g.attributes.position.count : 0; const v = o.visible, f = o.frustumCulled, c = o.count; o.visible = true; o.frustumCulled = false; if (o.isInstancedMesh) o.count = Math.min(1, c); G.setRenderTarget(L.wm26);
      try { G.render(o, L.cam); if (o.mid) { const h = o.geometry; for (const q of [o.mid, o.low, o.shd]) if (q && q !== h) { o.geometry = q; G.render(o, L.cam); } o.geometry = h; } if (m.vertexShader && !o.noshadow && L.shadows && R.shadowOf && !(m.uniforms.glow && m.uniforms.glow.value.r > 1.5)) { o.material = R.shadowOf(m); G.render(o, L.cam); o.material = m; } } catch (e) { o.material = m; } o.visible = v; o.frustumCulled = f; if (o.isInstancedMesh) o.count = c;
    } G.setRenderTarget(null);
  };
  L0.draw = function (S, li, dt) { const r = draw0.call(this, S, li, dt); if (!this.lost && !this.test.nodraw) { try { feed(this, S, li); } catch (e) { if (!this.er26) { this.er26 = 1; console.error(e); } } } return r; };
  // how sharp the picture may be. One slow picture says nothing, a phone that saves battery shows thirty a second whatever we do, and every change of size is a small stop of its own
  L0.slow26 = function (dt) {
    const ms = Math.min(120, dt * 1000), H = this.h26 = this.h26 || []; if (ms > 70) return; H.push(ms); if (H.length < 90) return; const m = H.slice().sort((a, b) => a - b)[45]; this.ms = m; H.length = 0; const save = () => { try { localStorage.setItem('gc.runnow.q26', this.q.toFixed(2)); } catch (e) { } };
    if (m > 23) {
      this.fast = 0; if (this.cap26) return; if (++this.slow < 2) return; this.slow = 0; const w = this.was26; if (w && w.ms - m < 1.5 && w.n >= 2) { this.q = w.q; this.shadows = w.sh; this.cap26 = 1; save(); return; } /* smaller did not help: it is not the size */
      this.was26 = { ms: w ? w.ms : m, q: w ? w.q : this.q, sh: w ? w.sh : this.shadows, n: (w ? w.n : 0) + 1 }; if (this.q > .86) this.q = .86; else if (this.q > .74) this.q = .74; else if (this.shadows && this.was26.n > 2) this.shadows = 0; else if (this.q > .62) this.q = .62; save();
    } else { this.slow = 0; if (m < 18.5 && this.q < 1 && ++this.fast > 12) { this.fast = 0; this.q = Math.min(1, this.q * 1.16); this.was26 = null; save(); } }
  };
})();
