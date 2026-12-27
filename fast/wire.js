// How a race travels from the big screen to a phone that shows its own picture, and how the phone keeps it moving in between.
'use strict';
(() => {
  const G = window.GGF, r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
  // [field, how finely it is sent]
  const F = [['s', 2], ['d', 2], ['h', 2], ['v', 1], ['yaw', 3], ['th', 3], ['vh', 1], ['st', 2], ['air', 0], ['hp', 0], ['bo', 2], ['on', 0], ['dr', 0], ['ch', 2], ['kick', 2], ['spin', 2], ['dead', 2], ['safe', 2], ['sh', 1], ['item', -1], ['cnt', 0], ['heat', 2], ['hot', 0], ['gun', 0], ['las', 2], ['tr', 0], ['tk', 2], ['tn', 0], ['pl', 0], ['fin', 0], ['ko', 0], ['hurt', 2], ['fh', 1], ['hid', 0], ['m', 1], ['emp', 2], ['ice', 2], ['slk', 1], ['hole', 0], ['inc', 1], ['lk', -1], ['lkt', 1], ['cash', 0], ['prey', -1], ['slw', 1], ['frm', 2]], P10 = [1, 10, 100, 1000];
  const A = ['id', 'k', 's', 'd', 'h', 'v', 't', 'r', 'w', 'by', 'end', 'ramp', 'hot', 'down', 'bite', 'bye', 'side', 'vd', 'vh', 'i', 'hp', 'md', 'mt', 'ld', 'tg', 'o', 'rd', 'cl'];
  // What a racer only has now and then (add names to G.EXTRA): sent only while it is there.
  const X = G.EXTRA = G.EXTRA || ['skip'], extra = p => { let o = 0; for (const k of X) if (p[k]) (o = o || {})[k] = typeof p[k] === 'number' ? r2(p[k]) : p[k]; return o; };
  // evs: what happened since the last one was sent. ack: for each racer, the number of the last button message heard.
  G.pack = (s, evs, ack = {}) => ({ t: r3(s.t), w: r2(s.wait || 0), l: s.laps, tr: s.tr, q: r2(s.quake), lv: r2(s.lava), o: s.over, e: evs.slice(-40), op: s.open.join(''), sp: s.sp.map(v => v > s.t ? r2(v - s.t) : 0), g: Object.fromEntries(Object.entries(s.got).filter(([, v]) => v > s.t).map(([k, v]) => [k, r2(v - s.t)])), n: s.p.map(p => [p.id, p.i, p.n, p.ride, p.bot, p.bad, p.up, p.kit, p.col, p.gas]), x: s.p.reduce((a, p, i) => { const o = extra(p); if (o) a[i] = o; return a; }, {}), p: s.p.map(p => [ack[p.id] || 0, ...F.map(([k, n]) => n < 0 ? p[k] : Math.round((+p[k] || 0) * P10[n]) / P10[n])]), b: s.shots.map(b => [b.id, b.k, b.o, r2(b.s), r2(b.d), r2(b.h), r2(b.vs), r2(b.vd), r2(b.vh), r2(b.t)]), a: s.acts.map(a => { const o = {}; for (const k of A) if (a[k] != null && a[k] !== 0) o[k] = typeof a[k] === 'number' ? r2(a[k]) : a[k]; return o; }) });
  // Turns it back into a race. Keeps the same objects from one to the next, so nothing jumps.
  G.unpack = (m, old) => {
    let s = old; if (!s || s.tr !== m.tr || s.p.length !== m.n.length || s.p.some((p, i) => p.id !== m.n[i][0])) { s = G.create(m.n.map(([id, i, n, ride, bot, bad, up, kit, col, gas]) => ({ id, i, n, ride, bot, bad, up, kit, col, gas })), { track: m.tr, laps: m.l }); } s.t = m.t; s.wait = m.w; s.quake = m.q; s.lava = m.lv; s.over = m.o; s.open = [...m.op].map(Number); s.sp = m.sp.map(v => v ? m.t + v : 0); s.got = Object.fromEntries(Object.entries(m.g).map(([k, v]) => [k, m.t + v]));
    s.ack = {}; s.p.forEach((p, i) => { const a = m.p[i]; s.ack[p.id] = a[0]; F.forEach(([k], j) => p[k] = a[j + 1]); const n = m.n[i], x = m.x && m.x[i]; p.i = n[1]; if (p.ride !== n[3] || p.col !== n[8]) { p.ride = n[3]; p.up = n[6]; p.kit = n[7]; p.col = n[8]; p.mx = Math.round(G.RIDES[p.ride].hp * (1 + .08 * p.up[1])); } for (const k of X) p[k] = x && x[k] || 0; }); s.shots = m.b.map(([id, k, o, x, d, h, vs, vd, vh, t]) => ({ id, k, o, s: x, d, h, vs, vd, vh, t })); const was = Object.fromEntries(s.acts.map(a => [a.id, a])); s.acts = m.a.map(a => Object.assign(was[a.id] || {}, { d: 0, h: 0, v: 0, t: 0, bite: 0, vd: 0, vh: 0 }, a)); return s;
  };
  // The phone's own picture: shows its driver's steering at once, and eases onto the true positions as they arrive.
  G.Mirror = class {
    constructor(me) { this.me = me; this.s = null; this.hist = []; this.off = {}; this.evs = []; this.lag = .05; }
    press(n, i) { this.hist.push([performance.now(), n, i]); if (this.hist.length > 80) this.hist.shift(); this.now = i; }
    get(m) {
      const before = {}; if (this.s) for (const p of this.s.p) before[p.id] = [p.s, p.d, p.h, p.yaw]; const s = this.s = G.unpack(m, this.s), me = s.p.find(p => p.id === this.me); if (!Object.getOwnPropertyDescriptor(s, 'ev')) Object.defineProperty(s, 'ev', { value: [], writable: true }); this.evs.push(...m.e);
      let ago = this.lag; const a = this.hist.find(h => h[1] === s.ack[this.me]); if (a && s.ack[this.me] !== this.acked) { this.acked = s.ack[this.me]; const d = (performance.now() - a[0]) / 1000; if (d < .5) this.lag += (Math.min(.25, d) - this.lag) * .15; } ago = Math.min(.22, this.lag); for (let k = ago; k > .001; k -= 1 / 60) this.ahead(Math.min(k, 1 / 60));
      for (const p of s.p) { const b = before[p.id]; if (!b) continue; const o = this.off[p.id] = this.off[p.id] || [0, 0, 0, 0], q = [p.s, p.d, p.h, p.yaw]; for (let i = 0; i < 4; i++) o[i] = b[i] + (this.shown ? 0 : 0) - q[i]; if (Math.abs(o[0]) > 14 || Math.abs(o[1]) > 6 || Math.abs(o[2]) > 5) o.fill(0); }
    }
    ahead(dt) { const s = this.s, inp = {}; for (const p of s.p) inp[p.id] = p.id === this.me && this.now ? this.now : { x: p.st, y: 0, g: 1, b: p.on, d: p.dr ? 1 : 0, f: p.gun, w: 0, t: 0 }; G.guess(s, inp, dt); }
    // One picture later. Returns the race to draw, with the leftovers of the last correction fading out.
    step(dt) { const s = this.s; if (!s) return null; for (let k = Math.min(dt, .1); k > .0005; k -= 1 / 60) this.ahead(Math.min(k, 1 / 60)); const f = Math.exp(-dt * 11); for (const id in this.off) { const o = this.off[id]; for (let i = 0; i < 4; i++) o[i] *= f; } return s; }
    show(draw) { const s = this.s, K = ['s', 'd', 'h', 'yaw']; for (const p of s.p) { const o = this.off[p.id]; if (o) K.forEach((k, i) => p[k] += o[i]); } const e = this.evs; this.evs = []; try { draw(s, e); } finally { for (const p of s.p) { const o = this.off[p.id]; if (o) K.forEach((k, i) => p[k] -= o[i]); } } }
  };
})();
