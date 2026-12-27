// Bumper Moon: shove everyone off a shrinking moon. Last one standing takes the round.
'use strict';
(() => {
  const A = GC.art, CX = 800, CY = 470, ROUNDS = 3;
  const place = s => {
    const n = s.p.length; s.r = 385; s.rt = 0; s.pu = []; s.nextPu = 5; s.end = 0; s.fell = 0;
    s.p.forEach((p, k) => { const a = k / n * GC.TAU - Math.PI / 2 + s.round; Object.assign(p, { x: CX + Math.cos(a) * 250, y: CY + Math.sin(a) * 250, vx: 0, vy: 0, out: 0, dash: 0, cd: 0, big: 0, hit: null, hitT: 0, lx: -Math.cos(a), ly: -Math.sin(a), sq: 0 }); });
  };
  GC.games.push({
    id: 'moon', name: 'Bumper Moon', tag: 'Shove everyone off the moon', how: 'Move with the stick. Press Dash to ram people off the edge. The moon keeps shrinking!', min: 2, max: 8, mood: 'action', c1: '#ffcf6b', c2: '#1b3358', solo: 1, fill: 4,
    pad: { k: 'stick', a: 'Dash' },
    init(ps) { const s = { round: 0, p: ps.map(p => ({ ...p, pts: 0 })), msg: '' }; place(s); return s; },
    step(s, inp, dt, ev) {
      s.rt += dt; if (s.end) { s.end -= dt; if (s.end <= 0) { s.round++; if (s.round >= ROUNDS) { s.over = 1; return; } s.msg = ''; place(s); } }
      const live = s.p.filter(p => !p.out); if (!s.end) s.r = Math.max(120, 385 - Math.max(0, s.rt - 4) * 7.5);
      for (const p of s.p) {
        if (p.out) { p.out += dt; p.x += p.vx * dt; p.y += (p.vy + p.out * 500) * dt; continue; }
        const i = inp[p.id] || {}, m = Math.hypot(i.x || 0, i.y || 0), k = m > 1 ? 1 / m : 1, ac = p.dash > 0 ? 500 : 1500; p.vx += (i.x || 0) * k * ac * dt; p.vy += (i.y || 0) * k * ac * dt;
        if (m > .2) { p.lx = i.x / m; p.ly = i.y / m; } p.cd = Math.max(0, p.cd - dt); p.dash = Math.max(0, p.dash - dt); p.big = Math.max(0, p.big - dt); p.hitT = Math.max(0, p.hitT - dt);
        if (i.ap && !p.cd) { p.dash = .26; p.cd = 1.15; p.vx += p.lx * 760; p.vy += p.ly * 760; ev.push({ k: 'puff', x: p.x, y: p.y, c: GC.COLORS[p.i].c, snd: 'dash' }); }
        const f = Math.exp(-(p.dash > 0 ? 1.2 : 3) * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.sq += ((p.dash > 0 ? .9 : 0) - p.sq) * Math.min(1, dt * 12);
        const d = Math.hypot(p.x - CX, p.y - CY);
        if (d > s.r + 8 && !s.end) {
          p.out = .001; s.fell++; ev.push({ k: 'boom', x: p.x, y: p.y, c: GC.COLORS[p.i].c, snd: 'hurt', buzz: p.id });
          if (p.hitT > 0) { const q = s.p.find(q => q.id === p.hit); if (q && q !== p) { q.pts += 1; ev.push({ k: 'puff', x: q.x, y: q.y, txt: '+1', c: '#ffe08a' }); } }
          s.p.forEach(q => { if (!q.out) q.pts += 1; });
        }
        for (const u of s.pu) if (!u.got && GC.dist(p, u) < 62) { u.got = 1; p.big = 6; ev.push({ k: 'ring', x: p.x, y: p.y, c: '#ffe08a', txt: 'BIG!', snd: 'power', buzz: p.id }); }
      }
      s.pu = s.pu.filter(u => !u.got); s.nextPu -= dt; if (s.nextPu < 0) { s.nextPu = 8; const a = GC.rnd(0, GC.TAU), d = GC.rnd(0, s.r * .7); s.pu.push({ x: CX + Math.cos(a) * d, y: CY + Math.sin(a) * d }); }
      for (let a = 0; a < s.p.length; a++) for (let b = a + 1; b < s.p.length; b++) {
        const p = s.p[a], q = s.p[b]; if (p.out || q.out) continue; const R = rad(p) + rad(q), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1; if (d >= R) continue;
        const nx = dx / d, ny = dy / d, mp = mass(p), mq = mass(q), ov = R - d, T = mp + mq; p.x -= nx * ov * mq / T; p.y -= ny * ov * mq / T; q.x += nx * ov * mp / T; q.y += ny * ov * mp / T;
        const v = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (v > 0) { const j = v * 1.75 + 60; p.vx -= nx * j * mq / T; p.vy -= ny * j * mq / T; q.vx += nx * j * mp / T; q.vy += ny * j * mp / T; if (p.dash > 0) { q.vx += nx * 360 * mp / mq; q.vy += ny * 360 * mp / mq; } if (q.dash > 0) { p.vx -= nx * 360 * mq / mp; p.vy -= ny * 360 * mq / mp; }
          p.hit = q.id; q.hit = p.id; p.hitT = q.hitT = 2.5; if (v > 220) ev.push({ k: 'puff', x: p.x + nx * 40, y: p.y + ny * 40, c: '#fff1cf', n: 10, snd: 'bump', shake: 1 }); }
      }
      const left = s.p.filter(p => !p.out);
      if (!s.end && left.length <= 1) { const w = left[0]; if (w) { w.pts += 2; s.msg = w.n + ' holds the moon'; ev.push({ k: 'confetti', x: w.x, y: w.y, n: 60, snd: 'win' }); } else s.msg = 'Everybody fell'; s.end = 2.6; }
    },
    result: s => Object.fromEntries(s.p.map(p => [p.id, p.pts])),
    bot(s, id) {
      const p = s.p.find(p => p.id === id); if (!p || p.out) return {}; const d = Math.hypot(p.x - CX, p.y - CY), t = s.p.filter(q => q !== p && !q.out).sort((a, b) => GC.dist(p, a) - GC.dist(p, b))[0]; let x = 0, y = 0;
      if (d > s.r * .62) { x = (CX - p.x) / d; y = (CY - p.y) / d; } else if (t) { const q = GC.dist(p, t) || 1; x = (t.x - p.x) / q + Math.sin(s.rt * 2 + p.i * 2) * .5; y = (t.y - p.y) / q + Math.cos(s.rt * 1.7 + p.i) * .5; }
      return { x: x * .85, y: y * .85, a: !!t && d < s.r * .6 && GC.dist(p, t) < 190 && Math.random() < .035 };
    },
    draw(g, s, fx) {
      A.bg(g, 'moon', g => {
        const sky = g.createLinearGradient(0, 0, 0, 900); sky.addColorStop(0, '#0b1730'); sky.addColorStop(.6, '#1d3a63'); sky.addColorStop(1, '#3d6283'); g.fillStyle = sky; g.fillRect(-600, -400, 2800, 1700);
        const r = GC.seed(5); for (let i = 0; i < 190; i++) { const x = r() * 2800 - 600, y = r() * 1500 - 350, a = r(); g.globalAlpha = .3 + .6 * r(); g.fillStyle = a > .8 ? '#ffe3a8' : '#dff0ff'; g.beginPath(); g.arc(x, y, .9 + a * 2.2, 0, GC.TAU); g.fill(); } g.globalAlpha = 1;
        A.glow(g, 1400, 130, 340, '#ff8a5c', .55); g.fillStyle = '#e8734f'; g.beginPath(); g.arc(1400, 130, 92, 0, GC.TAU); g.fill(); g.save(); g.beginPath(); g.arc(1400, 130, 92, 0, GC.TAU); g.clip(); g.fillStyle = 'rgba(70,20,40,.3)'; g.beginPath(); g.arc(1444, 160, 96, 0, GC.TAU); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,214,170,.75)'; g.lineWidth = 9; g.beginPath(); g.ellipse(1400, 134, 158, 30, -.3, -.35, Math.PI + .35); g.stroke(); A.glow(g, CX, CY, 700, '#ffcf6b', .5);
      });
      for (let i = 0; i < 14; i++) { const a = Math.max(0, Math.sin(fx.t * (.7 + i * .13) + i * 5)); g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.arc((i * 397) % 1700 - 50, (i * 211) % 880, 2.6, 0, GC.TAU); g.fill(); } g.globalAlpha = 1;
      for (const p of s.p) if (p.out && p.out < 1.6 && p.y > CY) falling(g, p, fx);
      const disc = A.sprite('disc', 860, 880, (g) => { const R = 420, X = 430, Y = 428;
        g.fillStyle = '#8c5a36'; g.beginPath(); g.arc(X, Y + 28, R - 3, 0, GC.TAU); g.fill(); const q = g.createRadialGradient(X - R * .35, Y - R * .45, R * .1, X, Y, R * 1.05); q.addColorStop(0, '#fff3cd'); q.addColorStop(.55, '#ffd98a'); q.addColorStop(1, '#e8a552'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, R, 0, GC.TAU); g.fill(); g.clip();
        const c = GC.seed(11); for (let i = 0; i < 17; i++) { const x = X + (c() - .5) * 800, y = Y + (c() - .5) * 800, k = 14 + c() * 50; g.fillStyle = 'rgba(176,112,52,.3)'; g.beginPath(); g.arc(x, y, k, 0, GC.TAU); g.fill(); g.fillStyle = 'rgba(255,240,196,.5)'; g.beginPath(); g.arc(x + k * .16, y + k * .18, k * .86, 0, GC.TAU); g.fill(); g.fillStyle = 'rgba(222,160,84,.55)'; g.beginPath(); g.arc(x + k * .1, y + k * .1, k * .8, 0, GC.TAU); g.fill(); } });
      const dz = s.r / 420; g.drawImage(disc, CX - 430 * dz, CY - 428 * dz, 860 * dz, 880 * dz);
      const warn = s.r < 385 && !s.end; g.strokeStyle = warn ? A.rgba('#ff5a4e', .55 + .35 * Math.sin(fx.t * 7)) : 'rgba(255,248,220,.8)'; g.lineWidth = 8; g.beginPath(); g.arc(CX, CY, s.r - 4, 0, GC.TAU); g.stroke();
      for (const u of s.pu) { A.glow(g, u.x, u.y, 70, '#fff1a8', .9); star(g, u.x, u.y + Math.sin(fx.t * 4) * 5, 26, fx.t); }
      for (const p of [...s.p].sort((a, b) => a.y - b.y)) { if (p.out) { if (p.y <= CY && p.out < 1.6) falling(g, p, fx); continue; } const R = rad(p); A.shadow(g, p.x, p.y + R * .85, R * 1.05, R * .4); if (p.cd > 0) { g.strokeStyle = 'rgba(60,34,20,.4)'; g.lineWidth = 6; g.beginPath(); g.arc(p.x, p.y + R * .3, R + 12, -Math.PI / 2, -Math.PI / 2 + GC.TAU * (1 - p.cd / 1.15)); g.stroke(); } A.glim(g, p.x, p.y, R, p.i, { t: fx.t, lx: p.lx, ly: p.ly, sq: p.sq, mood: p.dash > 0 ? 'wow' : '', name: p.n, glow: 1.7 }); }
      GC.hud.scores(g, s.p, p => p.pts); GC.hud.chip(g, 'Round ' + Math.min(ROUNDS, s.round + 1) + ' of ' + ROUNDS); if (s.msg) GC.hud.banner(g, s.msg, s.end > 2.2 ? (2.6 - s.end) / .4 : 1);
    }
  });
  const rad = p => (p.big > 0 ? 66 : 44) * (p.kid ? 1.12 : 1), mass = p => (p.big > 0 ? 3.2 : 1) * (p.kid ? 1.5 : 1);
  const falling = (g, p, fx) => A.glim(g, p.x, p.y, rad(p) * Math.max(.12, 1 - p.out * .55), p.i, { t: fx.t, mood: 'out', rot: p.out * 4, a: Math.max(0, 1 - p.out * .5) });
  const star = GC.star = (g, x, y, r, t) => { g.save(); g.translate(x, y); g.rotate(Math.sin(t * 2) * .25); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .5 : r; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#c26a00'; g.stroke(); g.fillStyle = '#ffd34d'; g.fill(); g.restore(); };
})();
