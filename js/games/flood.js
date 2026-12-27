// Color Flood: paint the floor by running over it. Most color when the clock stops wins.
'use strict';
(() => {
  const A = GC.art, C = 40, GX = 38, GY = 19, OX = 40, OY = 104, LEN = 60;
  const set = (s, x, y, i, R) => { const cx = Math.floor((x - OX) / C), cy = Math.floor((y - OY) / C), k = Math.ceil(R / C); let n = 0; for (let b = cy - k; b <= cy + k; b++) for (let a = cx - k; a <= cx + k; a++) if (a >= 0 && b >= 0 && a < GX && b < GY && Math.hypot(OX + (a + .5) * C - x, OY + (b + .5) * C - y) <= R) { const q = b * GX + a; if (s.g[q] !== i) { s.g[q] = i; n++; } } return n; };
  const count = s => { const n = {}; for (const v of s.g) if (v !== '.') n[v] = (n[v] || 0) + 1; return n; };
  GC.games.push({
    id: 'flood', name: 'Color Flood', tag: 'Paint the most floor in one minute', how: 'Run to paint the floor your color. Splat covers a big circle and knocks people back. Most color wins.', min: 1, max: 8, mood: 'bright', c1: '#22dcb4', c2: '#ff74c4', solo: 1, fill: 4,
    pad: { k: 'stick', a: 'Splat' },
    init(ps) { const n = ps.length; return { left: LEN, g: Array(GX * GY).fill('.'), pu: [], np: 5, pc: {}, p: ps.map((p, k) => ({ ...p, x: 800 + Math.cos(k / n * GC.TAU) * 520, y: 480 + Math.sin(k / n * GC.TAU) * 270, vx: 0, vy: 0, lx: 0, ly: 1, cd: 1, fast: 0, roll: 0, st: 0, sq: 0 })) }; },
    step(s, inp, dt, ev) {
      if (s.end) { s.end -= dt; if (s.end <= 0) s.over = 1; return; }
      const b4 = Math.ceil(s.left); s.left -= dt; if (s.left <= 5 && Math.ceil(s.left) < b4 && s.left > 0) ev.push({ snd: 'count' });
      if (s.left <= 0) { s.left = 0; s.end = 2.4; s.pc = pct(s); ev.push({ k: 'confetti', snd: 'win' }); return; }
      for (const p of s.p) {
        const i = inp[p.id] || {}, m = Math.hypot(i.x || 0, i.y || 0), k = m > 1 ? 1 / m : 1; p.cd = Math.max(0, p.cd - dt); p.fast = Math.max(0, p.fast - dt); p.roll = Math.max(0, p.roll - dt); p.st = Math.max(0, p.st - dt);
        const sp = p.st > 0 ? 0 : p.fast > 0 ? 620 : p.kid ? 440 : 410; if (p.st > 0) { const f = Math.exp(-4 * dt); p.vx *= f; p.vy *= f; } else { const f = Math.min(1, dt * 11); p.vx += ((i.x || 0) * k * sp - p.vx) * f; p.vy += ((i.y || 0) * k * sp - p.vy) * f; } if (m > .2) { p.lx = i.x / m; p.ly = i.y / m; }
        p.x = GC.clamp(p.x + p.vx * dt, OX + 30, OX + GX * C - 30); p.y = GC.clamp(p.y + p.vy * dt, OY + 30, OY + GY * C - 30); p.sq += (Math.min(.5, Math.hypot(p.vx, p.vy) / 1200) - p.sq) * .2;
        if (m > .15 || p.st > 0) set(s, p.x, p.y + 12, String(p.i), p.roll > 0 ? 92 : p.kid ? 56 : 46);
        if (i.ap && !p.cd && p.st <= 0) { p.cd = 5; set(s, p.x, p.y, String(p.i), 150); ev.push({ k: 'boom', x: p.x, y: p.y, c: GC.COLORS[p.i].c, n: 34, r: 170, s: .25, snd: 'boom' }); for (const q of s.p) if (q !== p && GC.dist(p, q) < 180) { const d = GC.dist(p, q) || 1; q.vx = (q.x - p.x) / d * 700; q.vy = (q.y - p.y) / d * 700; q.st = .6; ev.push({ k: 'puff', x: q.x, y: q.y, c: '#fff', buzz: q.id }); } }
        for (const u of s.pu) if (!u.got && GC.dist(p, u) < 62) { u.got = 1; if (u.k === 0) { p.fast = 5; ev.push({ k: 'ring', x: p.x, y: p.y, txt: 'Zoom!', c: '#ffe08a', snd: 'power', buzz: p.id }); } else if (u.k === 1) { p.roll = 6; ev.push({ k: 'ring', x: p.x, y: p.y, txt: 'Big roller!', c: '#ffe08a', snd: 'power', buzz: p.id }); } else { set(s, u.x, u.y, String(p.i), 215); ev.push({ k: 'boom', x: u.x, y: u.y, c: GC.COLORS[p.i].c, n: 40, r: 240, txt: 'Paint bomb!', snd: 'boom', buzz: p.id }); } }
      }
      s.pu = s.pu.filter(u => !u.got); s.np -= dt; if (s.np < 0 && s.pu.length < 3) { s.np = 4.5; s.pu.push({ x: GC.rnd(200, 1400), y: GC.rnd(220, 760), k: Math.floor(GC.rnd(0, 3)) }); }
      s.tk = (s.tk || 0) + 1; if (s.tk % 15 === 0) s.pc = pct(s);
    },
    result: s => { const n = pct(s); return Object.fromEntries(s.p.map(p => [p.id, n[p.i] || 0])); }, unit: '%',
    bot(s, id) { const p = s.p.find(p => p.id === id); p.bt = p.bt || {}; const b = p.bt; if (!b.x || Math.hypot(b.x - p.x, b.y - p.y) < 50 || Math.random() < .006) { const u = s.pu[0]; let best = -1; for (let k = 0; k < 12; k++) { const a = Math.floor(GC.rnd(0, GX)), c = Math.floor(GC.rnd(0, GY)), v = (s.g[c * GX + a] !== String(p.i) ? 2 : 0) + Math.random() - Math.hypot(OX + a * C - p.x, OY + c * C - p.y) / 900; if (v > best || k === 0) { best = v; b.x = OX + (a + .5) * C; b.y = OY + (c + .5) * C; } } if (u && Math.random() < .3) { b.x = u.x; b.y = u.y; } } const d = Math.hypot(b.x - p.x, b.y - p.y) || 1; return { x: (b.x - p.x) / d * .85, y: (b.y - p.y) / d * .85, a: !p.cd && Math.random() < .01 }; },
    draw(g, s, fx) {
      g.fillStyle = '#12313a'; g.fillRect(-600, -400, 2800, 1700); g.fillStyle = '#0a2027'; A.rr(g, OX - 14, OY - 6, GX * C + 28, GY * C + 30, 34); g.fill(); g.fillStyle = '#f3ead7'; A.rr(g, OX - 8, OY - 8, GX * C + 16, GY * C + 16, 28); g.fill();
      g.save(); A.rr(g, OX - 2, OY - 2, GX * C + 4, GY * C + 4, 24); g.clip(); g.fillStyle = 'rgba(120,96,60,.13)'; for (let y = 0; y < GY; y++) for (let x = y % 2; x < GX; x += 2) g.fillRect(OX + x * C, OY + y * C, C, C);
      const by = {}; s.g.forEach((v, q) => { if (v !== '.') (by[v] = by[v] || []).push(q); });
      for (const pass of [0, 1, 2]) for (const v in by) { const K = GC.COLORS[v]; g.fillStyle = pass === 0 ? K.d : pass === 1 ? K.c : A.rgba(K.l, .34); g.beginPath(); for (const q of by[v]) { const x = OX + q % GX * C, y = OY + Math.floor(q / GX) * C; if (pass === 0) g.rect(x - 3, y + 2, C + 6, C + 6); else if (pass === 1) { const L = q % GX && s.g[q - 1] === v, R = q % GX < GX - 1 && s.g[q + 1] === v, U = s.g[q - GX] === v, D = s.g[q + GX] === v; round(g, x - 1, y - 1, C + 2, C + 2, !L && !U ? 17 : 0, !R && !U ? 17 : 0, !R && !D ? 17 : 0, !L && !D ? 17 : 0); } else if (s.g[q - GX] !== v) g.rect(x + 9, y + 6, C - 18, 6); } g.fill(); }
      g.restore();
      for (const u of s.pu) { const y = u.y + Math.sin(fx.t * 4 + u.x) * 6; A.shadow(g, u.x, u.y + 34, 34, 13); A.glow(g, u.x, y, 78, '#fff1a8', .9); g.fillStyle = '#fff8e6'; g.strokeStyle = '#1c1420'; g.lineWidth = 5; g.beginPath(); g.arc(u.x, y, 32, 0, GC.TAU); g.fill(); g.stroke(); A.emoji(g, ['⚡', '🖌️', '💥'][u.k], u.x, y, 34); }
      for (const p of [...s.p].sort((a, b) => a.y - b.y)) { const R = p.roll > 0 ? 50 : 36; A.shadow(g, p.x, p.y + R * .9, R, R * .38, .45); if (!p.cd) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.beginPath(); g.arc(p.x, p.y, R + 11 + Math.sin(fx.t * 6) * 2, 0, GC.TAU); g.stroke(); } A.glim(g, p.x, p.y, R, p.i, { t: fx.t, lx: p.lx, ly: p.ly, sq: p.sq, mood: p.st > 0 ? 'wow' : '', name: p.n, glow: 0 }); }
      const pc = s.pc || {}; GC.hud.scores(g, s.p, p => (pc[p.i] || 0) + '%'); GC.hud.chip(g, Math.ceil(s.left) + 's', s.left < 10); if (s.end) { const w = [...s.p].sort((a, b) => (pc[b.i] || 0) - (pc[a.i] || 0))[0]; GC.hud.banner(g, w.n + ' floods the floor', 1); }
    }
  });
  const pct = s => { const n = count(s), o = {}; for (const k in n) o[k] = Math.round(n[k] / (GX * GY) * 100); return o; };
  const round = (g, x, y, w, h, a, b, c, d) => { g.moveTo(x + a, y); g.lineTo(x + w - b, y); if (b) g.quadraticCurveTo(x + w, y, x + w, y + b); g.lineTo(x + w, y + h - c); if (c) g.quadraticCurveTo(x + w, y + h, x + w - c, y + h); g.lineTo(x + d, y + h); if (d) g.quadraticCurveTo(x, y + h, x, y + h - d); g.lineTo(x, y + a); if (a) g.quadraticCurveTo(x, y, x + a, y); g.closePath(); };
})();
