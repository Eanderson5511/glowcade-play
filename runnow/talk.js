// Mile 307: one voice at a time, and three seconds of quiet after every line. In the scenes where people sit and talk the story waits for them;
// where you walk about nothing waits, and small talk that comes too late is left out. Only a scream cuts in.
'use strict';
(() => {
  const R = globalThis.RN, GAP = 3, SHORT = 1.1, CUT = new Set(['hit', 'pop', 'trip', 'air', 'edg', 'saw']), CHAT = new Set(['jba', 'jbb', 'jhl', 'jal', 'ct7', 'pho', 'none']), WAIT = { car: 1, cop: 1, pop: 1, take: 1, ask: 1, wake: 1, cave: 1, pie: 1 }, FILM = { open: 1, crash: 1, smash: 1, fall: 1, out: 1, leap: 1, home: 1 };
  const len = R.sayLen = l => { const q = R.LINES[l]; return q ? .85 + q[1].length * .068 : 2; }, kind = l => l.slice(l.indexOf('-') + 1), add = Array.prototype.push;
  const make0 = R.make; R.make = ps => { const st = make0(ps), k = st.tk = { q: [], till: -9, c: 0 }; st.ev.push = function (e) { if (e.k !== 'say') return add.call(this, e); const c = kind(e.l); if (CUT.has(c)) { k.q = k.q.filter(o => o.e.i < 0); k.till = k.c + len(e.l) + 1.5; return add.call(this, e); } if (CHAT.has(c) && (k.q.length || k.c < k.till - 1)) return this.length; if (k.q.some(o => o.e.l === e.l)) return this.length; k.q.push({ e, w: 0, ph: st.ph }); return this.length; }; return st; };
  const step0 = R.step; R.step = (st, dt) => {
    const r = step0(st, dt), k = st.tk; if (k) k.c += dt; if (!k || st.over) return r; const c = st.cn;
    if (!k.q.length && WAIT[st.ph] && k.c >= k.till - .2) {
      const L = st.q.filter(q => q[2] === st.ph || q[2] === undefined), n = L.length ? L.reduce((a, b) => b[0] < a[0] ? b : a) : null;
      // while everybody watches one person's moment, the next line of the story is already spoken
      if (c) { if (c.k === 'me' && !c.pl && c.id !== 'photo' && c.t > 3.8 && c.t < 6.4 && n) { const f = L.filter(q => q[1].s9 === 2 && q[0] - st.t < 60).sort((a, b) => a[0] - b[0])[0] || (n[1].s9 && n[0] - st.t < 16 ? n : null); if (f) { c.pl = 1; st.q.splice(st.q.indexOf(f), 1); f[1](st); } } }
      // nobody talks and nobody has anything to do: the clock runs quicker until the next thing happens
      else if (n && !st.vote && (!st.jb || st.jb.all) && !st.man && !st.mo && (!st.g[0] || st.g[0].id === 'snack' || st.g[0].id === 'cop') && !(st.ph === 'cop' && st.T < 15.5) && !(st.ph === 'ask' && st.T > 56)) { const x = Math.min(dt * 1.8, n[0] - st.t - .1); if (x > 0) { for (const q of L) q[0] -= x; st.T += x; } }
    }
    if (!k.q.length) return r; const film = FILM[st.ph];
    // left over from another place, or small talk that waited too long
    k.q = k.q.filter(o => { o.w += dt; const mate = o.e.i >= 0; return o.ph === st.ph ? !(mate && o.w > (film ? 1.6 : WAIT[st.ph] ? 40 : 9)) : !mate && o.w < 6; }); if (!k.q.length) return r;
    if (k.c >= k.till) { const o = k.q.shift(); o.e.n = ++st.en; add.call(st.ev, o.e); if (st.ev.length > 40) st.ev.shift(); k.till = k.c + len(o.e.l) + (film ? SHORT : GAP); return r; }
    // sitting and talking: the clock of the story stands still until this line had its turn
    if (WAIT[st.ph] && !st.cn) { for (const q of st.q) if (q[2] === st.ph || q[2] === undefined) q[0] += dt; st.T -= dt; } return r;
  };
  // nobody stands inside somebody else, and nobody walks through a wall, a shelf or the car. held(i): stays where they are (a real player's own feet)
  const PLAN = { walk: 'st9', gas: 'st9', maze: 'pl2', manor: 'pl4', bank: 'pl6', dorm: 'pl7', mess: 'pl8', lot: 'pl9' }, NEAR = .56;
  R.elbow = (L, ph, held, k = 1) => {
    const P = R[PLAN[ph]]; if (!P) return; for (let n = 0; n < 2; n++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; let x = b.x - a.x, z = b.z - a.z, d = Math.hypot(x, z); if (d >= NEAR) continue; if (d < .01) { x = Math.sin(i * 2.4 + j); z = Math.cos(i * 2.4 + j); d = 1; } const ha = held(i), hb = held(j); if (ha && hb) continue; const m = (NEAR - Math.min(d, NEAR)) * k / d, u = ha ? 0 : hb ? 1 : .5; a.x -= x * m * u; a.z -= z * m * u; b.x += x * m * (1 - u); b.z += z * m * (1 - u); a.el = b.el = 1; }
    for (let i = 0; i < L.length; i++) if (!held(i)) { const a = L[i], q = P.push(a.x, a.z, .22); a.x = q[0]; a.z = q[1]; }
  };
  const step1 = R.step; R.step = (st, dt) => { step1(st, dt); if (!st.cn && !st.over && PLAN[st.ph]) R.elbow(st.p, st.ph, i => R.H9.human(st.p[i]), Math.min(1, dt * 7)); };
})();
