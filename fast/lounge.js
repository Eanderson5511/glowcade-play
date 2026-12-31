// Home first? Then help or tease whoever is still racing. Guns sends the next prank to the racer in front, Boost gives a push to the one at the back. It works with the same buttons as the race.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { say, pay, ground } = H, { max, min, abs, ceil } = Math, REST = 6; G.EXTRA.push('lg9');
  // Who gets it: people first, and nobody who can't be reached right now.
  const free = (s, p) => s.p.filter(q => q !== p && !q.fin && !(q.war > 0) && !(q.cut > 0) && !(q.run > 0) && !(q.du > 0) && !(q.sky > 0)), aim = G.loungeAim = (s, p) => { const A = free(s, p), P = A.filter(q => !q.bot), L = (P.length ? P : A).sort((a, b) => b.s - a.s); return { tease: L[0] || null, push: L[L.length - 1] || null }; };
  // A place on plain road a little ahead of somebody, or 0 when the finish is too close.
  const ahead = (s, q, t = 1.7) => { const T = s.T, end = T.line(s.laps) - 30; let x = q.s + max(30, q.v * t) + 14; for (let k = 0; k < 24; k++, x += 5) { const i = T.ix(x); if (!T.gap[i] && !T.stick[i] && !T.gap[T.ix(x + 6)]) return x < end ? x : 0; } return 0; }, on = (T, x) => T.run ? x : T.mod(x);
  const PRANK = [
    ['bananas', (s, p, q) => { const x = ahead(s, q); if (!x) return 0; const T = s.T, w = T.width(x) / 2 - 1.5; for (const e of [-3.2, 0, 3.2]) { const d = max(-w, min(w, q.d + e)); s.shots.push({ id: s.id++, k: 'banana', o: p.id, s: on(T, x + abs(e)), d, h: ground(s, x, d), vs: 0, vd: 0, vh: 0, t: 0 }); } return 1; }],
    ['a disco ball', (s, p, q) => { const x = ahead(s, q, 1.9); if (!x) return 0; s.acts.push({ id: s.id++, k: 'disco', o: p.id, s: on(s.T, x), d: q.d * .7, h: 7, v: 0, vd: 0, vh: 0, r: 13, t: .9, hot: 1, end: 6, n: 0 }); s.ev.push({ k: 'disco9', s: x, d: q.d * .7 }); return 1; }],
    ['chickens', (s, p, q) => { s.acts.push({ id: s.id++, t: 0, k: 'flock', o: p.id, tg: q.id, s: q.s - 45, d: q.d, h: q.h + 9, v: q.v + 25, vd: 0, vh: 0 }); return 1; }],
    ['a whoopee cushion', (s, p, q) => { const x = ahead(s, q); if (!x) return 0; s.acts.push({ id: s.id++, k: 'whoop', o: p.id, s: on(s.T, x), d: q.d, h: ground(s, x, q.d), v: 0, vd: 0, vh: 0, t: 2, hot: 1, end: 14 }); return 1; }]];
  M.each.push((s, dt) => {
    if (s.over || s.nofun) return; const A = s.lounge = s.lounge || {};
    for (const p of s.p) {
      if (p.bot || !p.fin) continue; const m = A[p.id] = A[p.id] || { n: (p.i || 0) % PRANK.length, was: 6 }; if (p.lg9 > 0) p.lg9 = max(0, p.lg9 - dt); const now = p.mb & 6, hit = now & ~m.was; m.was = now; if (p.auto || !hit || p.lg9 > 0 || s.t - p.ft < 1.2) continue; const { tease, push } = aim(s, p);
      if (hit & 4 && tease) { if (tease.safe > 0 || tease.dead > 0 || (A.t9 || {})[tease.id] > s.t) { p.lg9 = .8; continue; } let k = m.n; if (!PRANK[k][1](s, p, tease)) { k = 2; PRANK[2][1](s, p, tease); } m.n = (m.n + 1) % PRANK.length; (A.t9 = A.t9 || {})[tease.id] = s.t + 2.6; p.lg9 = REST; say(s, tease, `${p.n} sends ${PRANK[k][0]}!`, '#ffb27a'); say(s, p, `Sent ${PRANK[k][0]}!`, '#ffd34d'); s.ev.push({ k: 'lounge9', p: p.id, q: tease.id }); pay(s, p, 20); }
      else if (hit & 2 && push) { push.bo = min(1, push.bo + .6); push.sh = max(push.sh, 2.5); if (!(push.dead > 0)) { push.kick = max(push.kick, 1); push.hp = min(push.mx, push.hp + 25); } p.lg9 = REST; say(s, push, `A push from ${p.n}!`, '#8dff9a'); say(s, p, `You helped ${push.n}!`, '#8dff9a'); s.ev.push({ k: 'nice9', p: push.id, q: p.id }); pay(s, p, 20); }
    }
  });

  // Two signs in the middle: what each button does now, and how long until it is ready again.
  G.OVER = G.OVER || []; G.OVER.push((HU, c, s, v, p, cam, now, u) => {
    if (p.bot || !p.fin || s.over) return; const { tease, push } = aim(s, p); if (!tease) return; const { x, y, w, h } = v; if (w < h) u *= 1.4; const k = p.lg9 > 0 ? 1 - min(1, p.lg9 / REST) : 1, tight = w < h && HU.o.thumbs, low = !HU.o.thumbs && w - u * 97 >= u * 58, W = tight ? w * .55 : min(low ? w - u * 97 : w * .8, u * 74), Q = u * 10, X = tight ? x + w * .025 : low ? x + (w + u * 23) / 2 - W / 2 : x + w / 2 - W / 2; /* with room for it they stand low, between health and speed, and off the car */ /* upright on a phone they stay left of the buttons */
    [['Guns', 'Prank ' + tease.n, '#ff9a5a'], ['Boost', 'Help ' + push.n, '#8dff9a']].forEach(([b, t, col], i) => { const Y = (low ? y + h - u * 26 : y + h * .47) + i * (Q + u * 2.4); c.fillStyle = 'rgba(8,9,12,.72)'; c.beginPath(); c.roundRect(X, Y, W, Q, u * 2.4); c.fill(); if (k < 1) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.roundRect(X, Y, max(u * 4.8, W * k), Q, u * 2.4); c.fill(); } c.globalAlpha = k < 1 ? .55 : 1; HU.text(c, b, X + u * 3.4, Y + u * 6.9, u * 4.6, col, 'left', 1, 0); c.font = `700 ${u * 4.6}px Figtree, system-ui, sans-serif`; const f = min(1, (W - u * 32) / c.measureText(t).width); HU.text(c, k < 1 && p.lg9 > 1 ? ceil(p.lg9) + ' s' : t, X + W - u * 3.4, Y + u * 6.9, u * 4.6 * (k < 1 ? 1 : f), '#fff', 'right', 0, 0); c.globalAlpha = 1; });
  });
})();
