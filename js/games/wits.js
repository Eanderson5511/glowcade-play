// Quick Wits: fast picture and number puzzles the console makes up on the spot, so the answers are always right.
'use strict';
(() => {
  const A = GC.art, N = 8, PICS = ['🐙', '🦊', '🐸', '🐧', '🦋', '🍕', '🍩', '🍓', '🚀', '⚽', '🎈', '🌵', '🐢', '🍄', '🎸', '🐝', '🦖', '🌻'];
  const opts = (right, wrong) => { const o = GC.shuffle([right, ...[...new Set(wrong.filter(w => w !== right))].slice(0, 3)]); return { opts: o.map(String), ok: o.indexOf(right) }; };
  const near = n => GC.shuffle([n - 1, n + 1, n + 2, n - 2, n + 3, n + 10].filter(v => v >= 0));
  const KINDS = {
    count(l) { const a = GC.shuffle(PICS), n = 4 + Math.floor(GC.rnd(0, 5 + l)), it = []; const add = (e, k) => { for (let i = 0; i < k; i++) it.push({ e }); }; add(a[0], n); add(a[1], 4 + l); add(a[2], 3 + Math.floor(l / 2)); return { q: 'How many of these?', key: a[0], items: spread(it, 10), move: l > 3 ? 1 : 0, ...opts(n, near(n)) }; },
    odd() { const a = GC.shuffle(PICS), it = [], k = GC.shuffle([1, 2, 3, 4]); const once = a[4]; for (let i = 0; i < 4; i++) for (let j = 0; j < k[i] + 1; j++) it.push({ e: a[i] }); it.push({ e: once }); return { q: 'Which one is there only once?', items: spread(it, 10), pics: 1, ...opts(once, a.slice(0, 3)) }; },
    gone() { const a = GC.shuffle(PICS).slice(0, 9), miss = a[0]; const w = a.slice(1, 4); return { q: 'Look closely...', q2: 'What went missing?', items: spread(a.map(e => ({ e })), 5), gone: miss, pics: 1, hold: 4, ...opts(miss, w.concat()) , fix: 1 }; },
    math(l) { const t = GC.pick(['+', '+', '-', 'x']), a = Math.floor(GC.rnd(3, 9 + l * 2)), b = Math.floor(GC.rnd(2, 8 + l)), [x, y] = t === 'x' ? [Math.min(a, 9), Math.min(b, 6)] : t === '-' ? [a + b, b] : [a, b], v = t === '+' ? x + y : t === '-' ? x - y : x * y; return { q: 'Quick math', big: `${x} ${t === 'x' ? '×' : t === '-' ? '−' : '+'} ${y}`, ...opts(v, near(v)) }; },
    ink() { const c = GC.shuffle(GC.COLORS.slice(0, 7)), w = { Ember: 'RED', Honey: 'YELLOW', Lime: 'GREEN', Lagoon: 'TEAL', Sky: 'BLUE', Berry: 'PURPLE', Candy: 'PINK' }; return { q: 'What COLOR is the ink?', big: w[c[1].n], ink: c[0].c, ...opts(w[c[0].n], [w[c[1].n], w[c[2].n], w[c[3].n]]) }; },
    next() { const s = Math.floor(GC.rnd(1, 9)), k = Math.floor(GC.rnd(2, 7)), dbl = Math.random() < .3; const a = dbl ? [s, s * 2, s * 4, s * 8] : [s, s + k, s + 2 * k, s + 3 * k], v = dbl ? s * 16 : s + 4 * k; return { q: 'What comes next?', big: a.join('   ') + '   ?', ...opts(v, near(v)) }; },
    most() { const a = GC.shuffle(PICS).slice(0, 4), k = GC.shuffle([4, 6, 7, 9]), it = []; a.forEach((e, i) => { for (let j = 0; j < k[i]; j++) it.push({ e }); }); return { q: 'Which one is there the most of?', items: spread(it, 14), pics: 1, ...opts(a[k.indexOf(9)], a) }; }
  };
  const spread = (it, cols) => { const n = it.length, rows = Math.max(1, Math.ceil(n * 1.25 / cols)), cells = GC.shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, n); return GC.shuffle(it).map((o, i) => ({ ...o, x: Math.round(800 + ((cells[i] % cols + .5) / cols - .5) * 1240 + GC.rnd(-16, 16)), y: Math.round(500 + ((Math.floor(cells[i] / cols) + .5) / rows - .5) * Math.min(440, rows * 124) + GC.rnd(-10, 10)), z: rows > 3 ? 62 : 80 })); };
  const ask = s => { const l = s.n, ks = Object.keys(KINDS); if (!s.order || !s.order.length) s.order = GC.shuffle(ks); const k = s.order.pop(); s.q = KINDS[k](l); s.q.id = s.n; s.t = (s.q.hold || 0); s.st = s.q.hold ? 'look' : 'ask'; s.lim = 12; s.p.forEach(p => { p.a = -1; p.at = 0; p.got = 0; }); };
  GC.games.push({
    id: 'wits', name: 'Quick Wits', tag: 'Fast eyes, fast thumbs', how: 'Look at the big screen and tap the right answer on your phone. Faster answers score more.', min: 1, max: 8, mood: 'think', c1: '#ffb52e', c2: '#0d5a63', solo: 1, fill: 3,
    pad: { k: 'wait', msg: 'Eyes on the screen' },
    init(ps) { const s = { n: 0, p: ps.map(p => ({ ...p, pts: 0 })) }; ask(s); return s; },
    view(s, id) { const p = s.p.find(p => p.id === id); if (!p) return null; if (s.st === 'look') return { k: 'wait', msg: 'Remember what you see' }; if (s.st === 'show') return { k: 'wait', msg: p.a === s.q.ok ? 'Right! +' + p.got : p.a < 0 ? 'Too slow this time' : 'Not that one', good: p.a === s.q.ok ? 1 : 0 }; if (p.a >= 0) return { k: 'wait', msg: 'Locked in: ' + s.q.opts[p.a] }; let hide = []; if (p.kid) hide = s.q.opts.map((_, i) => i).filter(i => i !== s.q.ok).slice(0, 2); return { k: 'choice', q: s.q.q2 || s.q.q, opts: s.q.opts, hide, big: s.q.pics ? 1 : 0, flat: s.q.ink ? 1 : 0, n: s.n }; },
    msg(s, id, m, ev) { const p = s.p.find(p => p.id === id); if (!p || s.st !== 'ask' || p.a >= 0 || m.k !== 'choice' || m.n !== s.n || !(m.v >= 0 && m.v < 4)) return; p.a = m.v; p.at = s.t; ev.push({ snd: 'tap' }); },
    step(s, inp, dt, ev) {
      if (s.st === 'look') { s.t -= dt; if (s.t <= 0) { s.st = 'ask'; s.t = 0; } return; }
      s.t += dt;
      if (s.st === 'ask') { if (s.t > s.lim || s.p.every(p => p.a >= 0)) { s.st = 'show'; s.t = 0; let any = 0; s.p.forEach(p => { if (p.a === s.q.ok) { p.got = 50 + Math.round(50 * (1 - p.at / s.lim)); p.pts += p.got; any = 1; } }); ev.push({ snd: any ? 'good' : 'bad' }); } else if (Math.floor(s.t) !== Math.floor(s.t - dt) && s.t > s.lim - 4) ev.push({ snd: 'tick' }); }
      else if (s.t > 3.2) { s.n++; if (s.n >= N) s.over = 1; else ask(s); }
    },
    result: s => Object.fromEntries(s.p.map(p => [p.id, p.pts])),
    bot(s, id) { const p = s.p.find(p => p.id === id); if (s.st === 'ask' && p.a < 0 && s.t > 2 + p.i * .5 && Math.random() < .012) return { m: { k: 'choice', n: s.n, v: Math.random() < .62 ? s.q.ok : Math.floor(Math.random() * 4) } }; return {}; },
    draw(g, s, fx) {
      const q = g.createLinearGradient(0, 0, 1600, 900); q.addColorStop(0, '#0f6a72'); q.addColorStop(1, '#0a3b4a'); g.fillStyle = q; g.fillRect(-600, -400, 2800, 1700);
      g.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(1500, 60, 140 + i * 170 + Math.sin(fx.t * .5 + i) * 14, 0, GC.TAU); g.lineWidth = 44; g.strokeStyle = 'rgba(255,255,255,.025)'; g.stroke(); }
      const Q = s.q, show = s.st === 'show'; A.text(g, s.st === 'look' ? Q.q : Q.q2 || Q.q, 800, 168, 56, { max: 1300 });
      if (Q.key) { A.emoji(g, Q.key, 800, 258, 88); }
      if (Q.items) Q.items.forEach((o, i) => { if (Q.gone === o.e && s.st === 'ask') return; const hit = show && (Q.key ? o.e === Q.key : o.e === Q.opts[Q.ok]); const y = o.y + (Q.key ? 60 : 0) + (Q.move ? Math.sin(fx.t * 2 + i) * 22 : 0), x = o.x + (Q.move ? Math.cos(fx.t * 1.6 + i * 2) * 22 : 0); if (hit) A.glow(g, x, y, 90, '#ffe08a', 1); A.emoji(g, o.e, x, y, o.z * (hit ? 1.15 : 1), Math.sin(fx.t * 2 + i) * .06, show && !hit ? .35 : 1); });
      if (Q.big) { g.fillStyle = '#fff6e3'; A.rr(g, 230, 330, 1140, 290, 46); g.fill(); A.text(g, Q.big, 800, 478, 130, { c: Q.ink || '#0b2b36', max: 1040 }); }
      if (show) { g.fillStyle = '#ffb52e'; const t = Q.opts[Q.ok]; if (Q.pics) { g.beginPath(); g.arc(800, 786, 66, 0, GC.TAU); g.fill(); A.emoji(g, t, 800, 786, 74); } else { g.font = '800 56px ' + GC.FONT; const w = g.measureText(t).width + 100; A.rr(g, 800 - w / 2, 740, w, 96, 48); g.fill(); A.text(g, t, 800, 790, 56, { c: '#22160a' }); } }
      else if (s.st === 'ask') { const w = 900 * (1 - s.t / s.lim); g.fillStyle = 'rgba(0,0,0,.3)'; A.rr(g, 350, 836, 900, 18, 9); g.fill(); g.fillStyle = w < 250 ? '#ff5a4e' : '#ffb52e'; if (w > 1) { A.rr(g, 350, 836, w, 18, 9); g.fill(); } }
      GC.hud.scores(g, s.p, p => p.pts, p => show ? (p.a === Q.ok ? '+' + p.got : p.a < 0 ? 'no answer' : 'nope') : p.a >= 0 ? 'ready' : ''); GC.hud.chip(g, `${Math.min(N, s.n + 1)} of ${N}`);
    }
  });
  KINDS.gone = (old => () => { const q = old(); q.opts = GC.shuffle([q.gone, ...GC.shuffle(PICS.filter(e => !q.items.some(o => o.e === e))).slice(0, 3)]); q.ok = q.opts.indexOf(q.gone); return q; })(KINDS.gone); // wrong answers were never on the screen
})();
