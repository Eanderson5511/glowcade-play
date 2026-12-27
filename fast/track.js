// Gotta Go Fast: a track is a ribbon in the air. Everything that races is placed by three numbers:
// s metres along it, d metres to the right of its middle, h metres above it. So loops and rolls need no special driving code.
'use strict';
(() => {
  const G = window.GGF = window.GGF || {}, DS = 2; G.NAME = 'Gotta Go Fast'; G.tracks = G.tracks || [];
  const cl = G.clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = G.lerp = (a, b, t) => a + (b - a) * t, sm = G.smooth = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  G.seed = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), nor = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  G.v3 = { add, sub, dot, len, nor, cross };
  // Every road is this much wider than its level's file says, and everything placed across it moves along.
  const WIDE = G.WIDE = 1.72, ROOM = 30, broad = w => Math.max(ROOM, w * WIDE); // one setting for every level: six of the widest rides fit side by side, everywhere
 
  // Smooth closed curve through the points (x, y, z, width, bank). open: from the first point to the last, for a one-way race.
  // halves: after these points the road climbs a half loop to the next point, straight above, and goes on there upside down the other way.
  function curve(P, open, halves) {
    const n = P.length, out = [], K = [0], G9 = open ? [-1, n].map(i => { const a = P[i < 0 ? 0 : n - 1], b = P[i < 0 ? 1 : n - 2]; return a.map((v, c) => c < 3 ? 2 * v - b[c] : v); }) : 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; K.push(K[i] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ** .5); }
    const k = i => open && (i < 0 || i > n - 1) ? i < 0 ? -K[1] : 2 * K[n - 1] - K[n - 2] : i < 0 ? K[n + i] - K[n] : i > n ? K[i - n] + K[n] : K[i];
    for (let i = 0; i < (open ? n - 1 : n); i++) {
      const p = [-1, 0, 1, 2].map(j => open && (i + j < 0 || i + j > n - 1) ? G9[i + j < 0 ? 0 : 1] : P[(i + j + n) % n]), t = [-1, 0, 1, 2].map(j => k(i + j)); if (halves) { if (halves.includes(i)) { out.push({ p: p[1].slice(0, 3), w: p[1][3], b: 0, i, half: p[2] }); continue; } const gh = (a, b) => a.map((v, c) => c < 3 ? 2 * v - b[c] : v); if (halves.includes((i + n - 1) % n)) { p[0] = gh(p[1], p[2]); t[0] = 2 * t[1] - t[2]; } if (halves.includes((i + 1) % n)) { p[3] = gh(p[2], p[1]); t[3] = 2 * t[2] - t[1]; } } const m = Math.max(4, Math.ceil(Math.hypot(p[2][0] - p[1][0], p[2][2] - p[1][2]) / 1.5));
      for (let q = 0; q < m; q++) { const u = lerp(t[1], t[2], q / m), L = (a, b, x, y) => a.map((v, c) => v * (y - u) / (y - x) + b[c] * (u - x) / (y - x)); const A = L(p[0], p[1], t[0], t[1]), B = L(p[1], p[2], t[1], t[2]), C = L(p[2], p[3], t[2], t[3]), D = L(A, B, t[0], t[2]), E = L(B, C, t[1], t[3]), r = L(D, E, t[1], t[2]); out.push({ p: r.slice(0, 3), w: lerp(p[1][3], p[2][3], sm(q / m)), b: lerp(p[1][4], p[2][4], sm(q / m)), i: i + q / m }); }
    }
    if (open) { const a = P[n - 1]; out.push({ p: a.slice(0, 3), w: a[3], b: a[4], i: n - 1 }); } return out;
  }
  class Track {
    constructor(def) {
      this.def = def; const run = this.run = def.run ? 1 : 0, pts = def.pts.map(a => [a[0], a[1], a[2], broad(a[3] || def.width || 22), a[4] || 0]); let raw = curve(pts, run, def.halves).map(o => ({ ...o, up: [0, 1, 0], st: 0 }));
      // Where the road is upside down, up is down: from a half loop or a half twist to the next one. There the road holds you by itself (hold).
      const turns = [...(def.halves || []).map(at => ({ at })), ...(def.twists || [])].sort((a, b) => a.at - b.at); if (turns.length) { for (const o of raw) if (turns.filter(q => q.at + (q.len ? 0 : .001) < o.i).length & 1) { o.up = [0, -1, 0]; o.ho = 1; }
        for (let a = 0; a < raw.length; a++) if (raw[a].half) { const o = raw[a], q = raw[a - 1], D = nor([o.p[0] - q.p[0], 0, o.p[2] - q.p[2]]), r = (o.half[1] - o.p[1]) / 2, N = Math.ceil(Math.abs(r) * 2), ins = [], sg = o.up[1]; for (let k = 0; k < N; k++) { const f = k / N * Math.PI; ins.push({ p: add(add(o.p, D, Math.abs(r) * Math.sin(f)), [0, 1, 0], r * (1 - Math.cos(f))), w: ROOM, b: 0, i: o.i + k / N, up: add([0, Math.cos(f) * sg, 0], D, -Math.sin(f)), st: 1, ho: 1 }); } raw.splice(a, 1, ...ins); a += N - 1; } }
      // Loops are spliced in: the road slides to one side, goes round, and comes out on the other side.
      for (const lp of def.loops || []) {
        const a = raw.findIndex(o => o.i >= lp.at), T0 = nor(sub(raw[a + 1].p, raw[a - 1].p)), T = nor([T0[0], 0, T0[2]]), S = cross(T, [0, 1, 0]), c = Math.sign(lp.shift || 1) * Math.max(Math.abs(lp.shift || 0), ROOM + 3) / 2; let b = a, L = 0; while (L < lp.adv) { L += len(sub(raw[b + 1].p, raw[b].p)); b++; }
        let q = 0; for (let i = a; i > 0 && q < 90; i--) { const o = raw[i], e = len(sub(o.p, raw[i - 1].p)); o.p = add(o.p, S, -c * sm(1 - q / 90)); q += e; } q = 0; for (let i = b; i < raw.length - 1 && q < 90; i++) { const o = raw[i]; q += 1.5; o.p = add(o.p, S, c * sm(1 - q / 90)); }
        const A = raw[a].p, B = raw[b].p, AB = sub(B, A), al = dot(AB, T), of = add(AB, T, -al), N = 90, ins = []; for (let k = 1; k < N; k++) { const f = k / N * Math.PI * 2, t = k / N, m = add(add(A, T, al * t), of, sm(t)); ins.push({ p: add(add(m, T, lp.r * Math.sin(f)), [0, 1, 0], lp.r * (1 - Math.cos(f))), w: ROOM, b: 0, i: lerp(raw[a].i, raw[b].i, t), up: add([0, Math.cos(f), 0], T, -Math.sin(f)), st: 1 }); } raw.splice(a + 1, b - a - 1, ...ins);
      }
      // arches: [{ at, x: half its width at the foot of the curve, h: how tall that curve is, r: how the road bends up into it }]. The road goes up one leg, over the top and down the other, on the outside.
      for (const q of def.arches || []) {
        const a = raw.findIndex(o => o.i >= q.at), T0 = sub(raw[a + 1].p, raw[a - 1].p), T = nor([T0[0], 0, T0[2]]), A = raw[a].p, c = 2.2, ch = Math.cosh(c) - 1, th = Math.atan(q.h * c * Math.sinh(c) / (q.x * ch)), r = q.r || 26, e = r * Math.sin(th), f0 = r * (1 - Math.cos(th)), all = 2 * (q.x + e), L = []; for (let k = 0, m = Math.ceil(r * th / 1.6); k < m; k++) L.push([r * Math.sin(th * k / m), r * (1 - Math.cos(th * k / m))]); const m = Math.ceil(q.h * 1.5); for (let k = 0; k <= m; k++) { const x = -Math.cos(k / m * Math.PI); L.push([e + q.x + x * q.x, f0 + q.h * (1 - (Math.cosh(c * x) - 1) / ch)]); } for (let k = Math.ceil(r * th / 1.6) - 1; k > 0; k--) { const g = th * k / Math.ceil(r * th / 1.6); L.push([all - r * Math.sin(g), r * (1 - Math.cos(g))]); }
        let b = a; while (dot(sub(raw[b].p, A), T) < all) b++; const B = raw[b].p, of = sub(B, add(A, T, all)); const ins = L.slice(1).map(([u, y], k) => { const n = L[Math.min(k + 2, L.length - 1)], p = L[k], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy); return { p: add(add(add(A, T, u), [0, 1, 0], y), of, sm(u / all)), w: ROOM, b: 0, i: lerp(raw[a].i, raw[b].i, u / all), up: add([0, dx / l, 0], T, -dy / l), st: 1 }; }); raw.splice(a + 1, b - a - 1, ...ins);
      }
      const acc = [0]; for (let i = 0; i < raw.length - run; i++) acc.push(acc[i] + len(sub(raw[(i + 1) % raw.length].p, raw[i].p))); const Ln = acc[raw.length - run], n = this.n = Math.round(Ln / DS) + run; this.len = (n - run) * DS; const st = Ln / (n - run), wrap = run ? i => i < 0 ? 0 : i >= n ? n - 1 : i : i => (i + n) % n;
      this.P = []; this.T = []; this.U = []; this.R = []; this.W = new Float32Array(n); this.kr = new Float32Array(n); this.kv = new Float32Array(n); this.stick = new Uint8Array(n); this.I = new Float32Array(n); const bank = [], hint = []; this.hold = new Uint8Array(n); let j = 0;
      for (let i = 0; i < n; i++) { const s = i * st; while (acc[j + 1] < s && j < raw.length - 1 - run) j++; const f = (s - acc[j]) / (acc[j + 1] - acc[j] || 1), a = raw[j], b = raw[(j + 1) % raw.length]; this.P.push([0, 1, 2].map(c => lerp(a.p[c], b.p[c], f))); hint.push(nor([0, 1, 2].map(c => lerp(a.up[c], b.up[c], f)))); this.W[i] = lerp(a.w, b.w, f); bank.push(lerp(a.b, b.b, f)); this.stick[i] = a.st || b.st; this.hold[i] = a.ho || b.ho ? 1 : 0; this.I[i] = b.i < a.i ? a.i : lerp(a.i, b.i, f); }
      const soft = (A, r) => A.map((_, i) => { let v = 0, w = 0; for (let k = -r; k <= r; k++) { const q = r + 1 - Math.abs(k); v += A[wrap(i + k)] * q; w += q; } return v / w; }); // even out the hills and the widths
      const ys = soft(this.P.map(p => p[1]), 5); this.P.forEach((p, i) => { if (!this.stick[i]) p[1] = ys[i]; }); this.W = Float32Array.from(soft([...this.W], 8));
      const roll = new Float32Array(n); for (const r of def.rolls || []) { const a = this.at(r.a) / DS | 0, m = r.len / DS | 0; for (let k = 0; k <= m; k++) { roll[wrap(a + k)] += sm(k / m) * Math.PI * 2 * (r.dir || 1); this.stick[wrap(a + k)] = 1; } }
      // a half twist: the road turns over in q.len metres, ending at its place, and stays that way round
      for (const q of def.twists || []) { const b = this.at(q.at) / DS | 0, m = q.len / DS | 0, was = hint[wrap(b - 2)][1] > 0 ? 1 : -1; for (let k = 0; k <= m + 3; k++) { const i = wrap(b - m + k); hint[i] = [0, was, 0]; roll[i] = sm(k / m) * Math.PI * (q.dir || 1); this.stick[i] = 1; this.hold[i] = 1; } }
      for (let i = 0; i < n; i++) this.T.push(nor(sub(this.P[wrap(i + 1)], this.P[wrap(i - 1)])));
      const kk = []; for (let i = 0; i < n; i++) { const d = sub(this.T[wrap(i + 1)], this.T[wrap(i - 1)]), r = nor(cross(this.T[i], hint[i])); kk.push(dot(d, r) / (2 * DS)); } const ks = soft(kk, 9); let near = new Float32Array(n).fill(99); for (let p = 0; p < 2; p++) { for (let i = 0; i < n; i++) near[i] = this.stick[i] ? 0 : Math.min(near[i], near[wrap(i - 1)] + 1); for (let i = n - 1; i >= 0; i--) near[i] = Math.min(near[i], near[wrap(i + 1)] + 1); } const lean = soft(kk.map((_, i) => (cl(ks[i] * (def.bank ?? 26), -.42, .42) + bank[i]) * sm((near[i] - 4) / 14)), 6);
      for (let i = 0; i < n; i++) { const t = this.T[i]; let u = nor(sub(hint[i], t.map(v => v * dot(hint[i], t)))), r = cross(t, u); const a = roll[i] + lean[i], c = Math.cos(a), s = Math.sin(a); this.U.push(nor(add(u.map(v => v * c), r, s))); this.R.push(nor(add(r.map(v => v * c), u, -s))); }
      const ka = [], kb = []; for (let i = 0; i < n; i++) { const d = sub(this.T[wrap(i + 1)], this.T[wrap(i - 1)]); ka.push(dot(d, this.R[i]) / (2 * DS)); kb.push(dot(d, this.U[i]) / (2 * DS)); } this.kr = Float32Array.from(soft(ka, 3)); this.kv = Float32Array.from(soft(kb, 3)); // the bank lets a car lean into the turn, so only the flat part of the bend is steered
      this.zones = (def.zones || []).map(z => ({ ...z, a: this.at(z.a), b: this.at(z.b) })); this.gap = new Uint8Array(n); this.kind = new Array(n).fill(''); for (const z of this.zones) for (let s = z.a; s < z.b; s += DS) { const i = s / DS | 0; if (z.k === 'gap') this.gap[i] = 1; else this.kind[i] = z.k; }
      this.pads = (def.pads || []).map(([a, d]) => ({ s: this.at(a), d: d * WIDE })); this.ramps = [...(def.ramps || []), ...(def.skies || []).map(q => ({ w: 13, len: 30, h: 7, ...q, kind: 'sky' }))].map((r, id) => ({ id, s: this.at(r.at), d: (r.d || 0) * WIDE, w: (r.w || 9) * WIDE, len: r.len || 16, h: r.h || 2.6, off: r.off ? 1 : 0, kind: r.kind || '' })); this.spots = (def.spots || []).map((q, id) => { const s = this.at(q.at), w = this.width(s) / 2, r = this.ramps[q.ramp]; let d = (q.d || 0) * WIDE, h = q.h || 1, side = Math.sign(d) || 1, x = s; if (q.k === 'drop') { x = r.s + r.len * .45; d = r.d; h = 7; } if (q.k === 'rocks') { const L = G.lands && G.lands[def.theme], i = this.ix(s), P = this.P[i], R = this.R[i], y = e => L ? L.h(P[0] + R[0] * e * (w + 16), P[2] + R[2] * e * (w + 16)) : e; side = y(1) > y(-1) ? 1 : -1; d = side * (w + 5); h = 2.6; } if (q.k === 'lavafall') h = 7; return { ...q, id, s: x, d, h, side }; });
      // Where solid things stand beside the road (walls.js, measured by tests/solid.mjs): nobody gets further left than lo or further right than hi.
      this.lo = new Float32Array(n).fill(-99); this.hi = new Float32Array(n).fill(99); const q9 = (G.WALLS || {})[def.id]; if (q9 && q9[0] === n) for (const [A, t, e] of [[this.lo, q9[1], -1], [this.hi, q9[2], 1]]) { let i = 0; t.replace(/(\d*)([^\d])/g, (_, c, k) => { const v = k === ' ' ? 99 * e : (k.codePointAt(0) - 400) / 4; for (let j = 0; j < (+c || 1) && i < n; j++) { A[i++] = v; if (i < n) A[i++] = v; } });
        for (let p = 0; p < 2; p++) { for (let i = n - 1; i >= 0; i--) { const v = A[wrap(i + 1)] + .8 * e; if ((A[i] - v) * e > 0) A[i] = v; } for (let i = 0; i < n; i++) { const v = A[wrap(i - 1)] + 1.6 * e; if ((A[i] - v) * e > 0) A[i] = v; } } } // a wall never starts with a corner: it leads you round
      const inside = (s, d, m) => { const i = this.ix(s), a = this.lo[i] + m, b = this.hi[i] - m; return a > b ? (a + b) / 2 : cl(d, a, b); }; this.inside = inside; for (const q of this.pads) q.d = inside(q.s, q.d, 4);
      this.crates = []; for (const [a, k0 = 4] of def.crates || []) { const s = this.at(a), w = this.width(s) * .74, k = k0 > 2 ? k0 + 1 : k0; for (let i = 0; i < k; i++) this.crates.push({ s, d: k > 1 ? (i / (k - 1) - .5) * w : 0 }); }
      this.stars = []; for (const [a, d0, d1 = d0, k = 6, h = 0] of def.stars || []) for (let i = 0; i < k; i++) this.stars.push({ s: this.mod(this.at(a) + i * 9), d: lerp(d0, d1, k > 1 ? i / (k - 1) : 0) * WIDE, h: h ? 1 + h * Math.sin(Math.PI * (i + .5) / k) : 1.1 });
      for (const q of [...this.crates, ...this.stars]) q.d = inside(q.s, q.d, 1.8);
      this.fixes = (def.fixes || []).map(([a, d]) => ({ s: this.at(a), d: inside(this.at(a), d * WIDE, 2) })); this.start = this.at(def.start || 0);
      // Coins: lines of seven along the way everybody drives anyway, now in the middle, now a little to one side.
      this.coins = []; { const L = this.len, clearOf = x => { const i = this.ix(x); return !this.gap[i] && !this.ramps.some(r => { const g = this.gapTo(r.s, x); return g > -8 && g < r.len + 40; }) && !this.pads.some(q => Math.abs(this.gapTo(q.s, x)) < 5); }, side = [0, .34, -.34, .12, -.5, .5, -.16]; for (let a = 60, n = 0; a < L - 60 - run * 430; a += 92, n++) for (let j = 0; j < 7; j++) { const x = a + j * 5.5; if (!clearOf(x)) continue; let k = 0; for (let q = 1; q <= 4; q++) k += this.kr[wrap(this.ix(x) + q * 8 * (run ? 1 : 1))] / 4; const h = this.W[this.ix(x)] / 2 - 3; this.coins.push({ s: x, d: inside(x, cl(k * 300, -.5, .5) * h + side[n % 7] * h * .8, 1.8), h: 1.15 }); } }
      // A one-way race (def.run: 1) goes from def.start to def.goal and is counted in def.laps equal parts, with a checkpoint between them. In a ring a part is a lap.
      this.laps = def.laps || 3; this.part = run ? (this.at(def.goal ?? pts.length - 1.5) - this.start) / this.laps : this.len;
    }
    // A place written as "control point number and a bit" turned into metres.
    at(x) { let lo = 0, hi = this.n - 1; if (typeof x === 'object') return this.mod(this.at(x[0]) + x[1] + (this.run ? 0 : this.len)); while (lo < hi) { const m = lo + hi >> 1; if (this.I[m] < x) lo = m + 1; else hi = m; } return lo * DS; }
    // Where the k-th lap ends (or checkpoint k stands), counted from the start line. A place in def.events: lap only matters in a ring.
    line(k) { return this.start + k * this.part; }
    when(at, lap) { const x = this.at(at); return this.run ? x : x + (lap - 1) * this.len + (x < this.start ? this.len : 0); }
    ix(s) { const n = this.n; if (this.run) return s <= 0 ? 0 : Math.min(n - 1, s / DS | 0); let i = Math.floor(s / DS) % n; return i < 0 ? i + n : i; }
    mod(s) { if (this.run) return s < 0 ? 0 : s > this.len ? this.len : s; s %= this.len; return s < 0 ? s + this.len : s; }
    // Calls f(thing, number) for the crates or stars that may be near s. A long one-way road looks only in its own 60 metres.
    about(name, s, f) { const L = this[name]; if (!this.run) return L.forEach(f); const M = this.ab9 = this.ab9 || {}, B = M[name] = M[name] || (() => { const b = Array.from({ length: Math.ceil(this.len / 60) + 1 }, () => []); L.forEach((q, k) => { for (let i = Math.max(0, (q.s - 30) / 60 | 0); i <= (q.s + 30) / 60; i++) b[i] && b[i].push(k); }); return b; })(), l = B[Math.max(0, s / 60 | 0)] || []; for (const k of l) f(L[k], k); }
    width(s) { return this.W[this.ix(s)]; }
    bend(s) { return this.kr[this.ix(s)]; }
    // The signed way from a to b along the lap.
    gapTo(a, b) { if (this.run) return b - a; let g = (b - a) % this.len; if (g > this.len / 2) g -= this.len; if (g < -this.len / 2) g += this.len; return g; }
    // World place and axes for (s, d, h). o gets p, t, u, r.
    put(s, d, h, o) {
      const f0 = (this.mod(s) || 0) / DS, i = this.run ? Math.min(this.n - 2, Math.floor(f0)) : Math.floor(f0) % this.n, j = (i + 1) % this.n, f = f0 - i, mix = (A, k) => A[i][k] + (A[j][k] - A[i][k]) * f, { p, t, u, r } = o;
      for (let k = 0; k < 3; k++) { t[k] = mix(this.T, k); u[k] = mix(this.U, k); r[k] = mix(this.R, k); } let l = Math.hypot(u[0], u[1], u[2]); u[0] /= l; u[1] /= l; u[2] /= l; l = Math.hypot(r[0], r[1], r[2]); r[0] /= l; r[1] /= l; r[2] /= l; l = Math.hypot(t[0], t[1], t[2]); t[0] /= l; t[1] /= l; t[2] /= l;
      for (let k = 0; k < 3; k++) p[k] = mix(this.P, k) + r[k] * d + u[k] * h; return o;
    }
  }
  G.Track = Track; G.spot = () => ({ p: [0, 0, 0], t: [1, 0, 0], u: [0, 1, 0], r: [0, 0, 1] });
  const made = {}; G.track = id => made[id] = made[id] || new Track(G.tracks.find(t => t.id === id) || G.tracks[0]);
})();
