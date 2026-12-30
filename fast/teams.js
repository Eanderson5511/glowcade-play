// Team race: twist 6. Red against blue, half and half. Everybody's place counts for the team, team mates can't hurt each other, and driving close to one fills both boosts.
// p.tm9: 0 no teams, 1 red, 2 blue. The numbers over the road come from the places, so nothing else has to be sent.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, { say, pay } = G.H, { abs, sin, max, min, PI } = Math, NAME = ['', 'Red', 'Blue'], COL = ['', '#ff5148', '#46a8ff'];
  G.EXTRA.push('tm9'); { const f = G.create; G.create = (L, o, ...a) => { const s = f(L, o, ...a), on = o && (o.twist | 0) === 6; let h = 0, r = [0, 0, 0]; for (const p of s.p) p.tm9 = 0; if (on) { for (const p of s.p) if (!p.bot) { p.tm9 = 1 + h++ % 2; r[p.tm9]++; } for (const p of s.p) if (p.bot) { p.tm9 = r[1] <= r[2] ? 1 : 2; r[p.tm9]++; } } return s; }; }
  // The first gets as many points as there are racers, the last gets one.
  const score = G.teams9 = s => { const L = s.p, r = [0, 0, 0]; for (const p of L) if (p.tm9) r[p.tm9] += max(1, L.length + 1 - (p.pl || L.length)); return r; };
  G.teamTxt = s => { if (!s.p.some(p => p.tm9)) return ''; const r = score(s); return r[1] === r[2] ? `A tie! ${r[1]} to ${r[2]}` : `${NAME[r[1] > r[2] ? 1 : 2]} team wins ${max(r[1], r[2])} to ${min(r[1], r[2])}!`; };
  // The line for the results: [headline, words]
  G.teamEnd = (s, id) => { const p = s.p.find(q => q.id === id) || {}, t = G.teamTxt(s); if (!t) return 0; const r = score(s), w = r[1] > r[2] ? 1 : r[2] > r[1] ? 2 : 0; return [w ? `${NAME[w]} team wins` : 'A tie', `${max(r[1], r[2])} to ${min(r[1], r[2])}.` + (!p.tm9 ? '' : !w ? ' Everybody gets $200.' : p.tm9 === w ? ' That is your team! $400 for you.' : ' So close! Next time.')]; };
  M.each.push((s, dt) => {
    if (!s.p.length || !s.p[0].tm9) return; if (!s.tn9 && s.t > .8) { s.tn9 = 1; s.ev.push({ k: 'news', txt: 'Team race! Red against blue.' }); for (const p of s.p) if (!p.bot) say(s, p, `You are on the ${NAME[p.tm9].toLowerCase()} team!`, COL[p.tm9]); }
    if (!s.tw9) { const r = score(s), w = r[1] > r[2] + 2 ? 1 : r[2] > r[1] + 2 ? 2 : s.tl9 || 0; if (w && w !== s.tl9) { if (s.tl9 && s.t > (s.tm9n || 12)) { s.ev.push({ k: 'news', txt: `${NAME[w]} team takes the lead!` }); s.tm9n = s.t + 14; } s.tl9 = w; } }
    for (const p of s.p) { if (p.dead > 0 || p.fin) continue; for (const q of s.p) if (q !== p && q.tm9 === p.tm9 && !q.dead && !q.fin && abs(p.d - q.d) < 7 && abs(s.T.gapTo(p.s, q.s)) < 11) { p.bo = min(1, p.bo + dt * .07); if (!p.bot && s.t > (p.td9 || 6)) { p.td9 = s.t + 22; say(s, p, q.bot ? 'Team boost!' : `Team boost with ${q.n}!`, COL[p.tm9]); } break; } }
    // When everybody who holds a phone is home, the team with the most points gets the prize.
    if (!s.tw9 && s.p.every(p => p.bot || p.fin)) { s.tw9 = 1; const r = score(s), w = r[1] > r[2] ? 1 : r[2] > r[1] ? 2 : 0; for (const p of s.p) if (!p.bot && (!w || p.tm9 === w)) pay(s, p, w ? 400 : 200); s.ev.push({ k: 'news', txt: G.teamTxt(s) }); }
  });

  // ---------- how it looks: a flag over every car, and the score ----------
  const V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const O = new T.Object3D(); O.matrixAutoUpdate = false; const TURN = new T.Matrix4();
  [['flag91', '#f0342c', '#ff8a80'], ['flag92', '#1f7fe8', '#8cc8ff']].forEach(([k, a, b]) => { G.MINE[k] = q => { q.cyl(.05, .05, 1.9, '#f4f0e6', {}, 6); q.ball(.12, '#ffd34d', { y: 1.95 }, 8); q.slab([[0, 0], [-1.5, .12], [-1.2, .5], [-1.5, .9], [0, 1]], .08, a, { y: .86 }); q.slab([[-.1, .4], [-1.16, .43], [-1.16, .58], [-.1, .6]], .1, b, { y: .86 }); }; G.ARMPOOL[k] = [7]; });
  const arms = V.arms2; V.arms2 = function (s, dt) { if (s.p.length && s.p[0].tm9) for (const p of s.p) { const c = this.cars[p.id]; if (!c || !c.show || p.dead > 0) continue; const hi = (c.rig && c.rig.high || 2.4) + .15; this.pose(O, p.s, p.d, p.h + hi, p.yaw || 0, 0, 0); this.arm('flag9' + p.tm9, O.matrix.multiply(TURN.makeRotationY(-1.15 + .22 * sin(this.t * 6 + p.s * .05))), 1.12); } arms.call(this, s, dt); };
  G.OVER = G.OVER || []; G.OVER.push((HU, c, s, v, p) => {
    if (!p.tm9 || s.wait > 0 || s.T.def.war != null) return; const r = score(s), { x, y, w, h } = v, z = max(12, min(w, h * 1.3) * .036), W = z * 7.4, H = z * 1.5, X = x + w / 2 - W / 2, Y = y + h * .175, f = r[1] / max(1, r[1] + r[2]), m = max(.24, min(.76, .5 + (f - .5) * 2)); c.save(); c.globalAlpha = .9;
    c.beginPath(); c.roundRect(X, Y, W, H, H / 2); c.fillStyle = COL[2]; c.fill(); c.save(); c.clip(); c.fillStyle = COL[1]; c.fillRect(X, Y, W * m, H); c.restore(); c.lineWidth = max(2, z * .14); c.strokeStyle = 'rgba(12,14,24,.75)'; c.stroke(); c.globalAlpha = 1; HU.text(c, String(r[1]), X + z * .75, Y + H * .74, z, '#fff', 'left', 1); HU.text(c, String(r[2]), X + W - z * .75, Y + H * .74, z, '#fff', 'right', 1); const me = p.tm9 === 1 ? X - z * .5 : X + W + z * .5; HU.text(c, 'You', me, Y + H * .74, z * .8, COL[p.tm9], p.tm9 === 1 ? 'right' : 'left', 1); c.restore();
  });
})();
