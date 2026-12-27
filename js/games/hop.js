// Ridge Runners: everyone runs together, one button to jump. Hold to glide.
'use strict';
(() => {
  const A = GC.art, G = 2300, FLOOR = 700;
  const build = s => { // adds ground ahead; gaps always fit inside one jump at the current speed
    while (s.gx < s.cam + 2600) {
      const sp = speed(s.gx / 420), gap = s.gx < 1500 ? 0 : GC.rnd(.22, .46) * sp, y = GC.clamp(s.gy + GC.pick([-90, -50, 0, 0, 60, 90]), 520, 760), w = s.gx < 1500 ? 1600 : GC.rnd(.95, 2.1) * sp, x = s.gx + gap;
      s.g.push({ x, y, w }); if (gap > 60) for (let k = 0; k < 3; k++) s.c.push({ x: s.gx + gap * (k + .5) / 3, y: Math.min(s.gy, y) - 150 - (k === 1 ? 40 : 0) });
      if (s.gx > 1500 && w > sp * 1.3) { const bx = x + w * GC.rnd(.5, .68); s.b.push({ x: bx, y }); s.c.push({ x: bx, y: y - 190 }); } else if (Math.random() < .5) for (let k = 0; k < 4; k++) s.c.push({ x: x + w * .3 + k * 56, y: y - 46 });
      s.gx = x + w; s.gy = y;
    }
  };
  const speed = t => 400 + Math.min(330, t * 5.4);
  GC.games.push({
    id: 'hop', name: 'Ridge Runners', tag: 'One button. Do not fall.', how: 'Tap Jump to hop, tap again in the air for a second hop, and hold to float down. Grab lights for points.', min: 1, max: 8, mood: 'bright', c1: '#ff8a5c', c2: '#5b3a7a', solo: 1,
    pad: { k: 'one', a: 'Jump' },
    init(ps) { const s = { cam: 0, t: 0, gx: -300, gy: FLOOR, g: [], c: [], b: [], p: ps.map((p, k) => ({ ...p, x: 330 + k * 58, off: 330 + k * 58, y: FLOOR - 40, vy: 0, on: 1, j: 0, hp: p.kid ? 5 : 3, pts: 0, out: 0, safe: 0, sq: 0 })) }; build(s); return s; },
    step(s, inp, dt, ev) {
      if (s.end) { s.end -= dt; if (s.end <= 0) s.over = 1; return; }
      s.t += dt; const sp = speed(s.t); s.cam += sp * dt; build(s); s.g = s.g.filter(a => a.x + a.w > s.cam - 200); s.c = s.c.filter(a => a.x > s.cam - 80 && !a.got); s.b = s.b.filter(a => a.x > s.cam - 80);
      for (const p of s.p) {
        if (p.out) continue; const i = inp[p.id] || {}; p.x = s.cam + p.off; p.safe = Math.max(0, p.safe - dt);
        if (p.bub) { p.y += (300 + Math.sin(s.t * 3 + p.i) * 20 - p.y) * dt * 4; p.bub -= dt; if (p.bub <= 0 || (i.ap && p.bub < 1.8)) { p.bub = 0; p.vy = -200; p.safe = 1.6; p.j = 1; ev.push({ k: 'ring', x: p.off, y: p.y, c: '#c4ebff', r: 80 }); } continue; }
        if (i.ap && p.j < 2) { p.vy = p.j ? -790 : -900; p.j++; p.on = 0; p.sq = -.7; ev.push({ k: 'puff', x: p.off, y: p.y + 30, c: '#ffe3b0', n: 5, snd: 'jump' }); }
        const fall = p.vy > 0 && i.a; p.vy = Math.min(fall ? 210 : 1500, p.vy + G * dt * (p.vy < 0 && i.a ? .78 : 1)); p.fl = fall ? 1 : 0; const oy = p.y; p.y += p.vy * dt; p.on = 0;
        for (const a of s.g) if (p.x > a.x - 16 && p.x < a.x + a.w + 16 && p.vy >= 0 && oy <= a.y - 32 && p.y >= a.y - 36) { p.y = a.y - 36; if (p.vy > 500) p.sq = .7; p.vy = 0; p.on = 1; p.j = 0; }
        p.sq *= Math.exp(-9 * dt);
        for (const c of s.c) if (!c.got && Math.hypot(c.x - p.x, c.y - p.y) < 58) { c.got = 1; p.pts += 1; ev.push({ k: 'puff', x: p.off, y: p.y - 20, c: '#ffd34d', snd: 'coin' }); }
        let hurt = p.y > 1000; if (!p.safe) for (const b of s.b) if (Math.abs(b.x - p.x) < 40 && p.y > b.y - 74) hurt = true;
        if (hurt) { p.hp--; ev.push({ k: 'boom', x: p.off, y: Math.min(840, p.y), c: GC.COLORS[p.i].c, snd: 'hurt', buzz: p.id }); if (p.hp <= 0) { p.out = 1; p.pts += Math.round(s.t); ev.push({ x: p.off, y: 700, txt: p.n + ' is out', c: GC.COLORS[p.i].l, z: 34 }); } else { p.bub = 2.4; p.y = Math.min(p.y, 860); p.vy = 0; } }
      }
      const live = s.p.filter(p => !p.out); if (!live.length || (s.p.length > 1 && live.length === 1 && s.t > 8) || s.t > 100) { live.forEach(p => p.pts += Math.round(s.t) + 10); s.end = 2.4; s.msg = live.length === 1 && s.p.length > 1 ? live[0].n + ' outran everyone' : live.length ? 'You all made it' : 'What a run'; ev.push({ k: 'confetti', snd: 'win' }); }
    },
    result: s => Object.fromEntries(s.p.map(p => [p.id, p.pts])),
    bot(s, id) { const p = s.p.find(p => p.id === id); if (p.out) return {}; const sp = speed(s.t), a = s.g.find(a => p.x >= a.x - 16 && p.x <= a.x + a.w + 16), edge = a ? a.x + a.w - p.x : 0, b = s.b.find(b => b.x > p.x && b.x - p.x < sp * .27); const slip = (Math.floor(s.t * 1.3) + p.i * 3) % 11 === 0; const want = p.on && !slip && (edge < sp * .1 || b) || (!p.on && !a && p.vy > 250 && p.j < 2); const press = want && !p.bh; p.bh = want; return { a: press || (!p.on && p.vy > 0 && !a) }; },
    draw(g, s, fx) {
      A.bg(g, 'hop', g => { const sky = g.createLinearGradient(0, 0, 0, 900); sky.addColorStop(0, '#2b2a5a'); sky.addColorStop(.42, '#b4557a'); sky.addColorStop(.72, '#ff9a5f'); sky.addColorStop(1, '#ffd79a'); g.fillStyle = sky; g.fillRect(-600, -400, 2800, 1700); A.glow(g, 1120, 470, 560, '#ffd98a', .9); g.fillStyle = '#fff0c9'; g.beginPath(); g.arc(1120, 470, 104, 0, GC.TAU); g.fill(); });
      for (const [k, h, col, am] of [[.08, 520, '#c0607c', 90], [.18, 610, '#8f4a78', 80], [.34, 700, '#5b3a6e', 62]]) { g.fillStyle = col; g.beginPath(); g.moveTo(-620, 1300); for (let x = -620; x <= 2220; x += 20) { const u = (x + s.cam * k) / 210; g.lineTo(x, h + Math.sin(u) * am * .6 + Math.sin(u * 2.3 + k * 9) * am * .35 + Math.sin(u * 5.1) * 7); } g.lineTo(2220, 1300); g.fill(); }
      for (let q = Math.floor(s.cam * .6 / 420) - 1; q < s.cam * .6 / 420 + 5; q++) { const x = q * 420 - s.cam * .6; g.strokeStyle = '#3b274f'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 900); g.lineTo(x, 560); g.quadraticCurveTo(x, 520, x + 40, 520); g.stroke(); A.glow(g, x + 44, 556, 92, '#ffd98a', .9); g.fillStyle = '#ffe9b8'; A.rr(g, x + 28, 530, 32, 46, 13); g.fill(); }
      for (const a of s.g) { const x = a.x - s.cam; if (x > 2100) continue; g.fillStyle = '#2f2142'; A.rr(g, x, a.y, a.w, 700, 24); g.fill(); g.fillStyle = '#4a3160'; A.rr(g, x + 12, a.y + 34, a.w - 24, 700, 16); g.fill(); g.fillStyle = '#ff8f57'; A.rr(g, x - 6, a.y - 6, a.w + 12, 30, 15); g.fill(); g.fillStyle = '#ffd08a'; A.rr(g, x + 4, a.y - 4, a.w - 8, 9, 5); g.fill(); }
      for (const b of s.b) { const x = b.x - s.cam; g.fillStyle = '#22182f'; g.strokeStyle = '#ff5a4e'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 38, b.y); g.lineTo(x - 22, b.y - 48); g.lineTo(x - 10, b.y - 18); g.lineTo(x + 2, b.y - 70); g.lineTo(x + 14, b.y - 18); g.lineTo(x + 26, b.y - 44); g.lineTo(x + 38, b.y); g.closePath(); g.stroke(); g.fill(); }
      for (const c of s.c) { const x = c.x - s.cam, y = c.y + Math.sin(fx.t * 4 + c.x) * 6; A.glow(g, x, y, 44, '#ffd34d', 1); g.fillStyle = '#fff3bf'; g.beginPath(); g.arc(x, y, 12, 0, GC.TAU); g.fill(); }
      for (const p of s.p) { if (p.out) continue; if (p.safe && Math.floor(fx.t * 12) % 2) continue; A.glim(g, p.off, p.y, 36, p.i, { t: fx.t, lx: .8, ly: p.vy < -100 ? -.7 : p.vy > 200 ? .7 : 0, sq: p.sq + (p.on ? Math.sin(fx.t * 18 + p.i) * .12 : -.12), mood: p.vy > 300 ? 'wow' : '', name: p.n, ns: 21 }); if (p.fl) { g.strokeStyle = '#fff1cf'; g.lineWidth = 5; g.fillStyle = GC.COLORS[p.i].l; g.beginPath(); g.arc(p.off, p.y - 52, 38, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); } if (p.bub) { g.fillStyle = 'rgba(196,235,255,.28)'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.beginPath(); g.arc(p.off, p.y, 58, 0, GC.TAU); g.fill(); g.stroke(); } }
      GC.hud.scores(g, s.p, p => p.pts, p => p.out ? 'out' : '♥'.repeat(p.hp)); GC.hud.chip(g, Math.floor(s.cam / 60) + ' m'); if (s.end) GC.hud.banner(g, s.msg, 1);
    }
  });
})();
