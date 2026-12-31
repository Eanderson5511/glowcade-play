// Dares: a small job for every person in the race, one after another. Do it and there is race money, a silly compliment and a new dare a little later.
// The big screen decides. Each phone only hears which dare it is and how far along (dk, dp), and for how long it still shows the tick (dz).
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { say, pay } = H, { min, max, floor, abs } = Math, R = Math.random; G.EXTRA.push('dk', 'dp', 'dz');
  const fly = p => G.RIDES[p.ride].fly, busy = p => p.dead > 0 || p.hid || p.war > 0 || p.cut > 0 || p.du > 0 || p.run > 0 || p.sky > 0;
  // [what it says, how much of it is needed, the prize, who can get it, what counts in every step, what happens that counts]
  // Is a crowd coming up, soon enough to be reached before the dare runs out?
  const fans = (s, p) => !!G.crowdZones && G.crowdZones(s.T).some(z => { const g = s.T.mod(z.a + z.len - p.s); return g > 90 && g < 900; });
  const D = G.DARES = {
    drift: ['Drift for 4 seconds', 4, 180, p => !fly(p), (p, dt) => p.dr && p.v > 12 ? dt : 0],
    hop: ['Jump 4 times', 4, 140, p => !fly(p), (p, dt, m) => { const a = p.air ? 1 : 0, up = a && !m.air; m.air = a; return up ? 1 : 0; }],
    coin: ['Grab 6 coins', 6, 160, (p, s) => (s.T.coins || []).length > 11, 0, e => e.k === 'coin' ? 1 : 0],
    crate: ['Open 2 crates', 2, 160, (p, s) => (s.T.crates || []).length > 3, 0, e => e.k === 'crate' ? 1 : 0],
    pass: ['Pass 2 racers', 2, 240, p => p.pl > 3, (p, dt, m) => { const up = m.pl && p.pl < m.pl ? m.pl - p.pl : 0; m.pl = p.pl; return up; }],
    boom: ['Wreck a racer', 1, 260, 0, 0, (e, p) => e.k === 'ko' && e.q !== p.id ? 1 : 0],
    boost: ['Boost for 5 seconds', 5, 160, 0, (p, dt) => p.on ? dt : 0],
    tail: ['Stay close behind somebody', 1, 180, p => p.pl > 1, (p, dt, m) => { m.n = min(.95, p.dft || 0); return 0; }, e => e.k === 'sling' ? 1 : 0],
    first: ['Lead for 6 seconds', 6, 280, p => p.pl < 5, (p, dt) => p.pl === 1 ? dt : 0],
    clean: ['Touch no wall for 12 seconds', 12, 180, p => !fly(p), (p, dt) => p.v > 15 ? dt : 0, e => e.k === 'scrape' ? -99 : 0],
    five: ['High five the crowd twice', 2, 200, (p, s) => fans(s, p), 0, e => e.k === 'hi9' ? 1 : 0],
    dance: ['Make 2 racers dance', 2, 260, (p, s) => p.item === 'disco' || G.GEAR[1][p.ld[1]] === 'disco', 0, 0],
    air: ['Stay in the air for 3 seconds', 3, 160, p => !fly(p), (p, dt) => p.air ? dt : 0],
    bub: ['Ride in 2 bubbles', 2, 220, (p, s) => !fly(p) && (s.T.def.bubbles || []).length > 1, 0, e => e.k === 'bubin' ? 1 : 0],
    hot: ['Hop on 3 hot plates', 3, 200, (p, s) => !fly(p) && (s.T.def.plates || []).length > 2, 0, e => e.k === 'hot9' ? 1 : 0],
    yell: ['Taunt 2 times', 2, 120, 0, 0, e => e.k === 'taunt' ? 1 : 0]
  }, KEYS = Object.keys(D), NICE = ['Dare done!', 'Show-off!', 'Too easy for you!', 'Your mom would be proud!', 'Somebody call the news!', 'Did anybody film that?'], LATE = 45;
  const give = (s, p, m) => { m.bag = m.bag && m.bag.length ? m.bag : KEYS.slice().sort(() => R() - .5); if (m.was !== 'five' && !m.fv && fans(s, p)) { m.fv = 1; m.bag = ['five', ...m.bag.filter(k => k !== 'five')]; } for (let i = 0; i < m.bag.length; i++) { const k = m.bag[i], ok = D[k][3]; if (k === m.was || ok && !ok(p, s)) continue; m.bag.splice(i, 1); m.k = m.was = k; m.n = 0; m.t = s.t; m.air = p.air ? 1 : 0; m.pl = p.pl; p.dk = k; p.dp = .001; p.dz = 0; s.ev.push({ k: 'dare9', p: p.id }); return; } m.bag = null; m.at = s.t + 4; };
  M.each.push((s, dt) => {
    if (s.wait > 0 || s.over || s.nofun) return; const A = s.dare9 = s.dare9 || {};
    for (const p of s.p) {
      if (p.bot) continue; const m = A[p.id] = A[p.id] || { at: s.t + 7 + R() * 3, done: 0 }; if (p.dz > 0) { p.dz = max(0, p.dz - dt); if (!p.dz) { p.dk = 0; p.dp = 0; } } if (p.fin) { if (m.k) { m.k = 0; p.dk = 0; p.dp = 0; } m.at = 1e9; continue; }
      if (busy(p)) { m.pl = 0; m.air = 1; if (m.k) m.t += dt; continue; } if (!m.k) { if (s.t > m.at && !(p.dz > 0) && s.T.line(s.laps) - p.s > 320) give(s, p, m); continue; }
      const d = D[m.k]; if (d[4]) m.n += d[4](p, dt, m); const need = d[1]; m.n = max(0, m.n); const q = max(.001, floor(min(1, m.n / need) * 40) / 40); if (p.dp !== q) p.dp = q;
      if (m.n >= need) { m.done++; p.dp = 1; p.dz = 2.6; m.k = 0; m.at = s.t + 9 + R() * 4; pay(s, p, d[2]); s.ev.push({ k: 'dared9', p: p.id, n: d[2] }); const T = s.aw9 = s.aw9 || {}; (T[p.id] = T[p.id] || {}).dare = m.done; if (m.done === 3) { pay(s, p, 500); say(s, p, 'Daredevil! +$500', '#ffd34d'); } else say(s, p, NICE[floor(R() * NICE.length)], '#8dff9a'); }
      else if (s.t - m.t > LATE) { m.k = 0; p.dk = 0; p.dp = 0; m.at = s.t + 3; }
    }
  });
  { const step = G.step; G.step = function (s, I, dt) { const n = s.ev.length, r = step.call(this, s, I, dt), A = s.dare9; if (!A || s.wait > 0) return r; const L = s.ev; for (let i = L.length >= n ? n : 0; i < L.length; i++) { const e = L[i], m = e.p && A[e.p]; if (e.k === 'dance9') { const w = A[e.o]; if (w && w.k === 'dance') w.n++; } if (!m || !m.k || !D[m.k][5]) continue; const p = s.p.find(p => p.id === e.p); m.n = max(0, m.n + D[m.k][5](e, p)); } return r; }; }

  // ---------- how it looks: a small card on the left of each window, under the money ----------
  G.OVER = G.OVER || []; const seen = {}; G.OVER.push((HU, c, s, v, p, cam, now, u, n) => {
    const d = p.dk && D[p.dk]; if (!d || p.fin || s.wait > 0) { if (seen[p.id]) seen[p.id] = 0; return; } const S = seen[p.id] && seen[p.id].k === p.dk && seen[p.id].t <= now ? seen[p.id] : seen[p.id] = { k: p.dk, t: now, q: 0 }, a = now - S.t, done = p.dz > 0, k = min(1, p.dp || 0); if (done && !S.d) S.d = now; S.q += (k - S.q) * .2;
    const u0 = u; { const up = v.w < v.h; if (up) u *= 1.3; } const { x, y, w, h } = v, up = w < h, m = u0 * 3.4, thumbs = HU.o.thumbs, W = u * (up ? 47 : 50), Q = u * 11.4, slide = 1 - (1 - min(1, a * 3)) ** 3, X = x + m - (1 - slide) * (W + m * 2), Y = y + m + u0 * (thumbs && up ? 73 : G.GAUGE && G.GAUGE[s.tr] ? 43 : 36), hot = a < 1.6 && !done, pop = done ? 1 + .1 * max(0, 1 - (now - S.d) * 4) : 1; c.save(); c.translate(X, Y + Q / 2); c.scale(pop, pop); c.translate(0, -Q / 2);
    c.fillStyle = done ? 'rgba(22,92,48,.92)' : 'rgba(8,9,12,.72)'; c.beginPath(); c.roundRect(0, 0, W, Q, u * 2); c.fill(); if (HU.keep) HU.keep(c, 0, 0, W, Q); if (hot || done) { c.strokeStyle = done ? '#8dff9a' : `rgba(255,211,77,${.5 + .5 * Math.sin(now * 12)})`; c.lineWidth = u * .7; c.stroke(); }
    const F = u * 3.7, pay9 = '$' + d[2]; HU.text(c, done ? 'Done!' : 'Dare', u * 2, u * 4.6, u * 3.3, done ? '#8dff9a' : '#ffd34d', 'left', 1, 0); HU.text(c, (done ? '+' : '') + pay9, W - u * 2, u * 4.6, u * 3.3, done ? '#fff' : '#8dff9a', 'right', 1, 0); c.font = `700 ${F}px Figtree, system-ui, sans-serif`; const z = min(1, (W - u * 4) / c.measureText(d[0]).width); HU.text(c, d[0], u * 2, u * 8.6, F * z, '#fff', 'left', 0, 0);
    c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.roundRect(u * 2, u * 9.6, W - u * 4, u * .9, u * .45); c.fill(); const g = (W - u * 4) * max(0, S.q); if (g > u * .5) { c.fillStyle = done ? '#8dff9a' : '#ffd34d'; c.beginPath(); c.roundRect(u * 2, u * 9.6, g, u * .9, u * .45); c.fill(); } c.restore();
  });
})();
