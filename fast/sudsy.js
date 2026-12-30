// Sudsy, the bathtub on wheels: won by finishing Rub-a-Dub Rally. Its move: the shower turns on, five soap bubbles race ahead, and whoever they catch floats along inside one for a moment while everybody drives by underneath.
// The model is made by tools/fast/rides11.py. How Sudsy is won is in js/games/fastmenu.js. What it is like inside a bubble is in bubble.js.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { hurt, say } = H, { clamp: cl } = G, { abs, sin, cos, min, max, sign, PI, floor } = Math, R = Math.random, RI = G.RIDES, rnd = (a, b) => a + R() * (b - a);
  RI.sudsy = { n: 'Sudsy', what: 'Bathtub on wheels', top: 64, acc: 35, turn: 1.52, grip: 8.6, eat: .95, hp: 132, m: 1.55, r: 1.25, l: 2.2, stunt: 1.25, col: '#2fa8d8' }; G.PACK_OF.sudsy = 'sudsy';
  const find = (s, id) => s.p.find(p => p.id === id), gone = q => q.dead || q.fin || G.gone(q), near = (s, p, a, b, w) => s.p.some(q => { if (q === p || gone(q)) return 0; const g = s.T.gapTo(p.s, q.s); return g > a && g < b && abs(q.d - p.d) < w + g * .1; });
  G.SPECIAL.sudsy = { n: 'Bubble trouble', what: 'Five soap bubbles race ahead and lift rivals out of your way', cd: 14, go: (s, p) => {
    const w = s.T.width(p.s) / 2 - 1.8; for (let i = 0; i < 5; i++) s.acts.push({ id: s.id++, t: 0, k: 'soap9', o: p.id, s: s.T.mod(p.s + 2 + i * 1.4), d: cl(p.d + (i - 2) * 1.1, -w, w), h: p.h + 1.6, v: p.v + 15 + (i * 7 % 5) * 4, vd: (i - 2) * 2.6, vh: 0, i, end: 4.6 });
    p.kick = max(p.kick, 1.1); p.bo = min(1, p.bo + .15); s.ev.push({ k: 'suds9', p: p.id, s: p.s, d: p.d, h: p.h });
  }, want: (s, p) => near(s, p, 6, 85, 9) };
  M.guess.soap9 = (s, a, dt) => {
    const T = s.T, w = T.width(a.s) / 2 - 1.6; let b = null, bd = 30; for (const q of s.p) if (q.id !== a.o && !gone(q) && !(q.bub > 0)) { const g = T.gapTo(a.s, q.s); if (g > -2 && g < bd) { b = q; bd = g; } } if (b) a.vd += cl((b.d - a.d) * 2.2 - a.vd, -26 * dt, 26 * dt);
    a.s += a.v * dt; if (!T.run) a.s = T.mod(a.s); a.d += a.vd * dt; if (abs(a.d) > w) { a.d = sign(a.d) * w; a.vd *= -.8; } a.h = max(1.6, a.h + ((b ? b.h + 1 : 1.9) + .5 * sin(a.t * 4 + a.i * 2) - a.h) * min(1, dt * 3));
  };
  const SAY = ['Bubble trouble!', 'Squeaky clean!', 'Up you go!', 'Scrub a dub!'];
  M.act.soap9 = (s, a, dt) => {
    M.guess.soap9(s, a, dt); const T = s.T, pop = () => { a.x = 1; s.ev.push({ k: 'bubpop', s: a.s, d: a.d, h: a.h }); }; if (a.t > a.end || T.run && a.s > T.len - 6) return pop();
    for (const q of s.p) if (q.id !== a.o && !gone(q) && !(q.bub > 0) && abs(T.gapTo(a.s, q.s)) < 1.3 + RI[q.ride].l * .7 && abs(q.d - a.d) < 1.5 + RI[q.ride].r * .7 && abs(q.h - a.h) < 3) {
      a.x = 1; const o = find(s, a.o); s.why = ['special']; if (hurt(s, q, 5, o, { slow: q.kid ? .8 : .6 }) && !q.dead) { if (!RI[q.ride].fly && !T.stick[T.ix(q.s)]) { q.bub = q.kid ? 1 : 1.9; q.vh = max(q.vh, 9); q.h += .06; q.air = 1; q.at = .3; } say(s, q, SAY[floor(R() * 4)], '#a8ecff'); s.ev.push({ k: 'bubin', p: q.id, i: -1, s: q.s, d: q.d, h: q.h }); } else pop(); return;
    }
  };
  // A wet road is home: puddles, rain and water never slow it, and it drifts a little sooner. Boost comes back slowly while it slides.
  M.ride.sudsy = (s, p, dt) => { if (p.dr && !p.air && !p.dead) p.bo = min(1, p.bo + dt * .05); };

  // ---------- how it looks ----------
  const V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const { ON, DRAW } = G, two = (x, y, z, ...o) => [[x, y, -z, ...o], [x, y, z, ...o]];
  { const at = [-.06, 1.36, .94]; G.RIG.sudsy = { seat: [at[0] + .06, at[1] + .42, 0, .42], high: at[1] + 1.72, wheels: [...two(1.24, .43, .98, 'sudsy_w', 1), ...two(-1.2, .43, .98, 'sudsy_w')], fire: two(-2.22, .98, .5, .16), guns: two(1.9, 1.66, .74), size: [2.35, 1.2], lean: 3, cam: 1.16, tall: 3 }; G.MAN.sudsy = { pose: 'sit', at: [at[0], at[1], 0, at[2]], hands: [.56, 1.8, .17], hold: 'wheel' }; }
  // Bubbles that fly are drawn with the others, in bubble.js
  DRAW.soap9 = function (s, a) { (this.soap9 = this.soap9 || []).push([a.s, a.d, a.h, 1.5 * min(1, a.t * 5) * (1 + .06 * sin(this.t * 8 + a.i))]); };
  ON.suds9 = function (s, e) { const c = this.cars[e.p]; if (!c || !c.c) return; for (let i = 0; i < 26; i++) { const a = R() * 6.28, u = rnd(2, 7); this.smoke.put({ x: c.c.x, y: c.c.y + 1.6, z: c.c.z, vx: cos(a) * u, vy: rnd(3, 9), vz: sin(a) * u, l: rnd(.5, 1.1), s: rnd(.12, .4), e: .3, c: i % 3 ? [1, 1, 1] : [.75, .93, 1], a: .85, g: 14 }); } };
  G.FAKE.push(s => { const p = s.p[0]; return [{ id: 'gs9', k: 'soap9', s: p.s + 10, d: 1, h: 1.8, v: 1, vd: 0, vh: 0, i: 0, t: .3, end: 5, o: p.id }]; });
})();
