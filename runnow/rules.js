// Run Now: what happens. Runs only on the device that hosts the game, and in plain tests without a browser.
// Nothing here waits for ever: every part has a clock, and computer friends finish what people leave.
'use strict';
(() => {
  const R = globalThis.RN, C = R.C, W = R.way, dist = (x, z, a, b) => Math.hypot(x - a, z - b), r2 = v => Math.round(v * 100) / 100, pick = a => a[Math.random() * a.length | 0], KEYS = Object.keys(R.BIO), SNACK = ['chips', 'candy', 'popcorn', 'jerky', 'trail'];
  const LEN = R.LEN = { open: 25, car: 118, crash: 26, cop: 96, pop: 34, walk: 520, gas: 420, take: 34, done: 600 };
  R.QS = [['Where are you all headed?', ['Camping', 'Just driving', 'None of your business']], ['Does anybody know you’re out here?', ['Lots of people', 'Nobody', 'Why do you ask?']]];
  const st9 = R.station(), chain = R.chain(st9), edge = R.edge(st9); st9.edge = edge; R.st9 = st9; R.chain9 = chain; const mark = m => st9.at[m];
  R.make = ps => { const st = { v: 1, p: [], ph: 'crew', T: 0, t: 0, over: 0, won: 0, set: { lv: 1, jump: 1, flash: 1 }, ev: [], en: 0, q: [], f: { power: 1, sign: 1, ring: 0, cop: 0 }, g: [], dr: { s: 60, o: 1.75, sp: 0, st: 0, at: 0 }, cop: null, cc: null, man: null, vote: null, ans: [], crashes: 0, rude: 0, use: {}, run: Date.now(), done: {}, dz: 0 }; ps.forEach(p => add(st, p)); return st; };
  const human = p => !p.bot && !p.gone, people = st => st.p.filter(human);
  const freeWho = (st, me) => KEYS.filter(k => !st.p.some(q => q !== me && q.who === k));
  const add = R.add = (st, p) => { const had = st.p.find(q => q.id === p.id); if (had) { had.gone = 0; return had; } const main = freeWho(st), who = main[0] || 'dez', q = { id: p.id, i: p.i, n: p.bot ? R.CAST ? R.CAST[who].n : who : p.n || 'Friend', bot: p.bot ? 1 : 0, who, spec: null, voice: who, drv: 0, ok: p.bot ? 1 : 0, seat: st.p.length, x: 0, z: 0, a: 0, pt: 0, f: 1, put: 0, pp: null, d: 0, sv: 0, gone: 0, eat: 0, snack: SNACK[st.p.length % 5], bw: 0 }; st.p.push(q); if (st.ph !== 'crew') { q.ok = 1; seatAll(st, 1); place(st, q, st.p.length - 1); if (R.LATE9) R.LATE9(st, q); } return q; };
  // somebody new takes over a friend that the game was playing, right where that friend is
  R.sit = (st, p) => { const q = st.p.find(q => q.bot) || st.p.find(q => q.gone); if (!q) return null; const x = q.x, z = q.z, a = q.a; Object.assign(q, { id: p.id, i: p.i, n: p.n || 'Friend', bot: 0, gone: 0, ok: st.ph === 'crew' ? 0 : 1, sv: 0, seen: st.t }); if (st.ph !== 'crew') { q.put = ++st.en; q.pp = [r2(x), r2(z), r2(a)]; } return q; };
  R.gone = (st, id) => { const p = st.p.find(q => q.id === id); if (p) { p.gone = 1; } };
  const EV = (st, k, o = {}) => { st.ev.push({ n: ++st.en, k, ...o }); if (st.ev.length > 40) st.ev.shift(); }; R.EV = EV;
  const later = (st, sec, fn) => st.q.push([st.t + sec, fn, st.ph]);
  // somebody says one of their lines; who: a player, or 'cop', 'radio', 'teller', 'phone'
  const say = (st, p, l) => { if (!p) return; if (typeof p === 'string') EV(st, 'say', { w: p, l: p + '-' + l, i: -1 }); else EV(st, 'say', { w: p.voice, l: p.voice + '-' + l, i: st.p.indexOf(p) }); };
  // the next one to talk: takes turns, computer friends a little more often
  const next = (st, not = []) => { const L = st.p.filter(p => !p.gone && !not.includes(p)); L.sort((a, b) => (a.said || 0) - (b.said || 0) || Math.random() - .5); const p = L[0]; if (p) p.said = (p.said || 0) + 1 + Math.random() * .3 - (p.bot ? .35 : 0); return p; };
  const driver = st => st.p.find(p => p.seat === 0) || st.p[0]; R.driver = driver;
  const seatAll = (st, late) => { if (late) { const u = new Set(st.p.slice(0, -1).map(p => p.seat)); let k = 0; while (u.has(k)) k++; st.p[st.p.length - 1].seat = k; return; } const H = st.p.filter(p => !p.bot), B = st.p.filter(p => p.bot), d = H.find(p => p.drv) || B.find(p => p.who === 'dez') || B.find(p => p.who === 'hank') || B[0] || H[0]; const L = [d, ...H.filter(p => p !== d), ...B.filter(p => p !== d)]; L.forEach((p, i) => p.seat = i); };
  const place = (st, p, k) => { if (['walk', 'gas', 'take'].includes(st.ph)) { const lead = st.p.find(q => q !== p && human(q)) || st.p[0], [x, z] = lead && lead !== p ? [lead.x + .8, lead.z + .8] : W.at(R.S0, 3); p.x = x; p.z = z; p.put = ++st.en; p.pp = [r2(x), r2(z), 0]; p.d = chain.of(x, z); } };
  const goal = (st, id, t, d, spot) => { st.g = id ? [{ id, t, d, spot: spot || '' }] : []; };
  const go = R.go = (st, ph) => { st.ph = ph; st.T = 0; st.q = []; st.vote = null; EV(st, 'ph', { ph }); IN[ph] && IN[ph](st); };
  const vote = (st, tx, op, sec, fn) => { st.vote = { n: ++st.en, tx, op, v: {}, till: st.t + sec, fn }; };

  const IN = {
    open(st) { seatAll(st); st.p.forEach(p => { p.f = 1; }); st.dr = { s: 60, o: 1.75, sp: 15, st: 0, at: 0 }; later(st, 2.5, () => say(st, 'teller', 't1')); },
    car(st) {
      const again = st.crashes > 0; st.T = again ? 14 : 0; st.dr = { s: 420 + st.crashes * 700, o: 1.75, sp: 15, st: 0, at: 0 }; st.f.cop = 0; st.cc = null; st.man = null; const L = (t, f) => { if (t >= st.T) st.q.push([st.t + t - st.T, f, 'car']); }, D = () => driver(st); const N = (l, not) => { const p = next(st, not || []); say(st, p, l); return p; }; let a;
      if (!again) L(4, () => say(st, 'radio', 'r1')); L(16, () => { a = N('hi', [D()]); goal(st, 'snack', 'Eat your snacks', 'and don’t bother the driver'); }); L(20.5, () => N('hi', [a, D()])); L(29, () => { a = N('road', [D()]); }); L(33.5, () => say(st, D(), 'road'));
      L(42, () => { const P = R.PAIRS.map((q, i) => [q, i]).filter(([q]) => st.p.some(p => p.voice === q[0]) && st.p.some(p => p.voice === q[1])); st.pairs = P.sort(() => Math.random() - .5); duo(st, 0); }); L(56, () => say(st, 'radio', 'r2')); L(68, () => { st.man = { on: 1, s: st.dr.s + 62, o: 4.3 }; EV(st, 'fig'); }); L(72.6, () => { a = N('fig', [D()]); st.man = null; }); L(76.5, () => N('fig', [a])); L(84, () => say(st, 'radio', 'r3')); L(97, () => { st.cc = { s: st.dr.s - 60, o: 1.75, on: 1 }; EV(st, 'siren'); }); L(99.5, () => say(st, D(), 'blue')); L(103, () => N('blue', [D()])); L(108, () => go(st, 'cop'));
    },
    crash(st) { st.crashes++; goal(st); st.cc = null; const D = driver(st); later(st, 2.7, () => say(st, D, 'hit')); later(st, 5.6, () => { const p = next(st, [D]); say(st, p, 'pop'); }); later(st, 19.2, () => say(st, 'teller', 't2')); later(st, 23.6, () => say(st, 'teller', 't3')); later(st, LEN.crash, () => go(st, 'car')); },
    cop(st) {
      goal(st, 'cop', 'Stay calm', 'look at him, answer together'); st.ans = []; st.rude = 0; st.cc = st.cc || { s: st.dr.s - 30, o: 1.75, on: 1 }; const D = driver(st), S = (t, f) => later(st, t, f); st.cop = null;
      S(5.2, () => { st.cop = { m: 'come', t: 0 }; EV(st, 'door'); }); S(9, () => say(st, next(st, [D]), 'mum')); S(15.2, () => say(st, 'cop', 'c1')); S(19, () => say(st, 'cop', 'c2')); S(24.6, () => say(st, 'cop', 'c3'));
      S(27.4, () => vote(st, R.QS[0][0], R.QS[0][1], 9, i => { st.ans[0] = i; if (i === 2) st.rude++; EV(st, 'ans', { q: 0, i }); })); S(38, () => say(st, 'cop', 'c4')); S(40.4, () => vote(st, R.QS[1][0], R.QS[1][1], 9, i => { st.ans[1] = i; if (i === 2) st.rude++; EV(st, 'ans', { q: 1, i }); })); S(51, () => { say(st, 'cop', st.rude ? 'c5' : 'c6'); }); S(56.5, () => { st.cop && (st.cop.m = 'lean'); EV(st, 'lean'); }); S(58.4, () => say(st, 'cop', 'c7')); S(64.4, () => say(st, 'cop', 'c8')); S(67.5, () => { st.cop && (st.cop.m = 'go', st.cop.t = 0); }); S(74, () => say(st, next(st, []), 'off')); S(78.6, () => go(st, 'pop'));
    },
    pop(st) { goal(st); st.cop = null; st.cc = st.cc && { ...st.cc, on: 0 }; st.pb = 0; const S = (t, f) => later(st, t, f), D = driver(st); S(4, () => { st.cc = null; say(st, next(st, []), 'off'); }); S(9, () => duo(st, 1)); S(17.5, () => { st.pb = 1; EV(st, 'pop'); goal(st, 'hold', 'Hold the wheel steady', driver(st).bot ? 'the driver has it' : 'keep it on the road'); }); S(18.4, () => say(st, next(st, [D]), 'pop')); S(25, () => { say(st, D, 'foot'); goal(st); }); S(29.5, () => { const p = next(st, [D]); say(st, p, 'foot'); }); S(LEN.pop, () => go(st, 'walk')); },
    walk(st) {
      st.f.ring = 0; st.man = null; st.done = {}; st.dr = { s: R.S0, o: 3.2, sp: 0, st: 0, at: 0 }; st.p.forEach((p, i) => { const [x, z] = W.at(R.S0 + 3.4 - (i >> 1) * 1.5, i % 2 ? 5.2 : 1.2); p.x = x; p.z = z; p.a = W.a(R.S0); p.f = 1; p.put = ++st.en; p.pp = [r2(x), r2(z), r2(p.a)]; p.d = chain.of(x, z); }); goal(st, 'walk', 'Walk to the gas station', 'stay together');
    },
    gas(st) { st.man = null; st.done = {}; goal(st, 'in', 'Go inside', 'the lights are on'); later(st, 1, () => say(st, next(st, []), 'gas')); st.idle = 0; },
    take(st) { goal(st); st.man = null; const S = (t, f) => later(st, t, f); st.p.forEach((p, i) => { const m = mark('apron'), k = i - (st.p.length - 1) / 2, m2 = mark('cop'); const dx = m[0] - m2[0], dz = m[1] - m2[1], dl = Math.hypot(dx, dz) || 1, far = dl * 1.9 - Math.abs(k) * .12; p.x = m2[0] + dx / dl * far - dz / dl * k * .85; p.z = m2[1] + dz / dl * far + dx / dl * k * .85; p.a = Math.atan2(-(m2[0] - p.x), -(m2[1] - p.z)); p.put = ++st.en; p.pp = [r2(p.x), r2(p.z), r2(p.a)]; }); S(1.2, () => say(st, 'cop', 'a1')); S(5.6, () => say(st, 'cop', 'a2')); S(11, () => say(st, next(st, []), 'back')); S(16, () => say(st, 'cop', 'a3')); S(23, () => EV(st, 'cuffs')); S(29, () => go(st, 'ask')); },
    done(st) { goal(st); }
  };
  const duo = (st, k) => { const q = st.pairs && st.pairs[k]; if (!q) return void say(st, next(st, []), 'mum'); const [P, i] = q, A = st.p.find(p => p.voice === P[0]), B = st.p.find(p => p.voice === P[1]); EV(st, 'say', { w: P[0], l: 'pair' + i + 'a', i: st.p.indexOf(A) }); later(st, 4.2, () => EV(st, 'say', { w: P[1], l: 'pair' + i + 'b', i: st.p.indexOf(B) })); };

  R.IN9 = IN; R.ACT9 = {}; R.STEP9 = {}; R.WALK9 = { walk: 1, gas: 1, take: 1 }; R.NEXT9 = { car: 'cop', cop: 'pop', pop: 'walk', walk: 'gas', gas: 'take', take: 'ask', crash: 'car' }; R.CH = { 1: 'open' };

  // ---------- what people send ----------
  const clean = c => { if (!c || typeof c !== 'object') return null; const s = JSON.stringify(c); return s.length < 2600 && !/[<>]/.test(s) ? JSON.parse(s) : null; };
  R.msg = (st, id, m, cap) => {
    const p = st.p.find(q => q.id === id); if (!p || !m) return; p.gone = 0; const num = (v, a, b) => typeof v === 'number' && v === v ? C(v, a, b) : a; switch (m.k) {
      case 'who': if (st.ph !== 'crew') return; if (m.w && KEYS.includes(m.w)) { const o = st.p.find(q => q !== p && q.who === m.w); if (o && !o.bot) return; if (o) { o.who = p.who; o.voice = p.who; o.n = R.CAST ? R.CAST[o.who].n : o.who; } p.who = m.w; if (!m.c) p.voice = m.w; } p.spec = clean(m.c); if (m.v && KEYS.includes(m.v)) p.voice = m.v; if (typeof m.n === 'string' && m.n.trim()) p.n = m.n.trim().replace(/[<>]/g, '').slice(0, 16); return;
      case 'drv': p.drv = m.on ? 1 : 0; if (p.drv) st.p.forEach(q => { if (q !== p) q.drv = 0; }); return; case 'ok': if (st.ph === 'crew') p.ok = m.on ? 1 : 0; return; case 'now': if (cap && st.ph === 'crew') st.p.forEach(q => q.ok = 1); return;
      case 'set': if (cap && st.ph === 'crew') for (const k of ['lv', 'jump', 'flash', 'ch']) if (k in m) st.set[k] = num(m[k], 0, 9) | 0; return;
      case 'mv': if (m.v !== undefined) p.sv = m.v; if ((m.w | 0) !== p.put && p.pp) return; if (R.WALK9[st.ph]) { p.x = num(m.x, -1200, 1200); p.z = num(m.z, -9000, 1200); } p.a = num(m.a, -99, 99); p.pt = num(m.p, -2, 2); p.f = m.f | 0; p.seen = st.t; return;
      case 'dr': if (p === driver(st) && ['car', 'pop'].includes(st.ph)) { st.dr.st = num(m.st, -1, 1); st.dr.at = st.t; st.dr.gas = num(m.g ?? 1, .3, 1.35); } return;
      case 'eat': if (st.ph === 'car' && p.seat) { p.eat++; EV(st, 'eat', { i: st.p.indexOf(p) }); } return;
      case 'toss': { if (st.ph !== 'car' || !p.seat || st.t - (p.ts || -9) < 1.2) return; p.ts = st.t; const h = m.h | 0, q = st.p[h]; if (q && q !== p && q.seat === 0 && st.T > 6) { st.by = st.p.indexOf(p); EV(st, 'toss', { i: st.by, h, s: p.snack }); go(st, 'crash'); return; } EV(st, 'toss', { i: st.p.indexOf(p), h: q ? h : -1, a: num(m.a, -9, 9), p: num(m.p, -2, 2), s: p.snack }); if (q && q !== p && st.t - (st.wt || -9) > 5) { st.wt = st.t; later(st, .9, () => say(st, q, 'who')); } return; }
      case 'vt': if (st.vote && m.n === st.vote.n) st.vote.v[id] = C(m.i | 0, 0, st.vote.op.length - 1); return;
      case 'hb': p.hb = m.on ? 1 : 0; return; case 'hurt': if (R.HURT9) R.HURT9(st, p, m); return; case 'do': (R.ACT9[st.ph] || act)(st, p, String(m.s)); return; case 'skip': if (cap && (st.ph === 'open' && st.T > 1 || st.ph === 'crash' && st.crashes > 1 && st.T > 1)) go(st, 'car'); return;
      case 'again': if (cap && /^done/.test(st.ph)) { st.over = 1; } return; case 'fin': case 'quit': if (cap) { st.over = 1; } return;
    }
  };
  // things you do in a place; o.auto: a computer friend did it
  const act = R.act = (st, p, s) => {
    const D = st.done; if (D[s]) return; if (st.ph === 'walk' && s === 'booth' && st.f.ring) { D.booth = 1; st.f.ring = 0; EV(st, 'did', { s, i: st.p.indexOf(p) }); say(st, 'phone', 'p1'); later(st, 6.6, () => { EV(st, 'scare', { i: st.p.indexOf(p), at: 'booth' }); goal(st, 'walk', 'Walk to the gas station', 'stay together'); }); later(st, 9.4, () => say(st, next(st, []), 'man')); return; }
    if (st.ph !== 'gas') return; const g = st.g[0] && st.g[0].id; if (s === 'coffee') { D.coffee = 1; EV(st, 'did', { s, i: st.p.indexOf(p) }); return; } if (s !== g) return; D[s] = 1; st.idle = 0; EV(st, 'did', { s, i: st.p.indexOf(p) });
    if (s === 'bell') { later(st, 1.4, () => say(st, next(st, []), 'none')); later(st, 4.4, () => goal(st, 'tire', 'Find a tire', 'try the back room', 'tire')); goal(st); }
    if (s === 'tire') { goal(st); later(st, 1.3, () => { st.f.power = 0; st.f.sign = 0; EV(st, 'dark'); }); later(st, 3.2, () => say(st, next(st, []), 'out')); later(st, 4.5, () => goal(st, 'power', 'Turn the power back on', 'the breaker is in the back room', 'power')); later(st, 7, () => { const m = mark('man1'); st.man = { on: 1, x: m[0], z: m[1], a: 1.57, still: 1 }; EV(st, 'glass'); }); later(st, 13, () => say(st, next(st, []), 'dark')); }
    if (s === 'power') { goal(st); st.man = null; later(st, 1.1, () => { st.f.power = 1; EV(st, 'power'); }); later(st, 2.3, () => { EV(st, 'scare', { i: st.p.indexOf(p), at: 'store' }); }); later(st, 6, () => { goal(st, 'wall', 'What is on that wall?', 'behind you', 'wall'); }); }
    if (s === 'wall') { goal(st); later(st, 1.5, () => say(st, next(st, []), 'wall')); later(st, 6.5, () => say(st, next(st, []), 'wall')); later(st, 12, () => { st.f.cop = 1; st.f.sign = 1; EV(st, 'siren2'); goal(st, 'out', 'Go outside', 'somebody is here'); }); later(st, 15, () => say(st, next(st, []), 'go')); }
  };

  R.H9 = { say, next, later, goal, go, vote, people, human, driver, EV, r2, pick, dist, place };

  // ---------- time ----------
  const look = (p, x, z) => { p.a = Math.atan2(-(x - p.x), -(z - p.z)); };
  const follow = (st, dt, slow) => { const H = people(st), lead = H.length ? Math.max(...H.map(p => p.d)) : (st.auto = (st.auto || chain.of(...W.at(R.S0))) + dt * 1.1), hm = H[0]; st.p.forEach((p, i) => { if (human(p)) { p.d = chain.of(p.x, p.z); return; } const k = st.p.filter((q, j) => j < i && !human(q)).length, back = 1.7 + k * 1.05, want = C(lead - back + (k === 0 && st.ph === 'walk' ? 3 : 0), 0, chain.len - .4 - k * .75); const gap = want - p.d, v = C(Math.abs(gap) * .9, 0, Math.abs(gap) > 9 ? 4.4 : Math.abs(gap) > 4 ? 2.6 : 1.5) * (Math.abs(gap) < .35 ? 0 : 1); p.d += Math.sign(gap) * Math.min(Math.abs(gap), v * dt); const [x, z, a] = chain.at(p.d), door = chain.len - 11 < p.d, off = (k % 2 ? 1 : -1) * (.55 + (k >> 1) * .7) * (door ? .35 : 1), tx = x + Math.cos(a) * off, tz = z - Math.sin(a) * off, m = 1 - Math.exp(-dt * 5); p.vx = tx - p.x; p.x += (tx - p.x) * m; p.z += (tz - p.z) * m; if (v > .3) { let d = a + (gap < 0 ? Math.PI : 0) - p.a; d = Math.atan2(Math.sin(d), Math.cos(d)); p.a += d * Math.min(1, dt * 5); } p.f = 1; p.mv = v; if (v < .1) { p.bw = (p.bw || 0) - dt; if (p.bw < 0) { p.bw = 2 + Math.random() * 4; p.lk = Math.random() < .5 && hm ? hm : null; p.la = p.a + (Math.random() - .5) * 2; } if (p.lk) p.la = Math.atan2(-(p.lk.x - p.x), -(p.lk.z - p.z)); let d = p.la - p.a; d = Math.atan2(Math.sin(d), Math.cos(d)); p.a += d * Math.min(1, dt * 2); } }); };
  R.step = (st, dt) => {
    if (st.over) return; dt = Math.min(dt, .25); st.t += dt; st.T += dt; if (st.ph === 'crew') { const H = people(st); if (st.p.length && st.p.every(p => p.ok || p.gone) && (H.length || st.auto9)) { const f = R.CH[st.set.ch] || 'open'; if (f !== 'open') seatAll(st); go(st, f); } return; }
    for (let i = 0; i < st.q.length; i++) { const q = st.q[i]; if (q[2] !== st.ph) { st.q.splice(i--, 1); continue; } if (st.t >= q[0]) { st.q.splice(i--, 1); const ph = st.ph; q[1](); if (st.ph !== ph) break; } }
    const V = st.vote; if (V) { const H = people(st), N = Object.keys(V.v).length; if (st.t > V.till || H.length && N >= H.length && st.t > V.till - 7.5) { const c = V.op.map((_, i) => Object.values(V.v).filter(x => x === i).length), best = Math.max(...c), i = best ? c.indexOf(best) : (Math.random() * 2 | 0); st.vote = null; V.fn(i); } }
    const d = st.dr, D = driver(st), ph = st.ph; if (ph === 'open' && st.T > LEN.open) return go(st, 'car');
    if (ph === 'car' || ph === 'pop' || ph === 'open') { const bot = !D || !human(D) || st.t - (D.seen ?? -9) > 6 && st.t - d.at > 6, burst = ph === 'pop' && st.pb; if (bot || ph === 'open') { d.st = C((1.75 + Math.sin(d.s / 70) * .25 - d.o) * .5 + (burst ? Math.sin(st.T * 9) * .4 : 0), -1, 1); d.gas = 1; } let want = 16.5 * (d.gas || 1); if (burst) want = 0; const acc = burst ? 3.1 : 3; d.sp += C(want - d.sp, -acc * dt * (burst ? 1 : 2), acc * dt); if (burst) d.o += Math.sin(st.T * 11) * dt * 1.6 * Math.min(1, d.sp / 8); d.s += d.sp * dt; d.o = C(d.o + d.st * dt * (2.4 + d.sp * .05) * Math.min(1, d.sp / 5), -4.7, 4.7); }
    if (ph === 'cop') { d.sp = Math.max(0, d.sp - 4.4 * dt); d.s += d.sp * dt; d.o += (3.4 - d.o) * Math.min(1, dt * .9) * Math.min(1, d.sp / 6); }
    if (st.cc && (ph === 'car' || ph === 'cop')) { const w = d.s - (ph === 'cop' ? 9.5 : 15); st.cc.s += C((w - st.cc.s) * .9, 0, 34) * dt + (ph === 'car' ? d.sp * dt : 0); st.cc.o += (d.o - .2 - st.cc.o) * Math.min(1, dt); if (ph === 'cop' && st.cop && st.cop.m === 'go' && st.T > 76) st.cc.on = 0; }
    if (st.cop) st.cop.t += dt;
    if (R.STEP9[ph]) R.STEP9[ph](st, dt); if (ph === 'walk') walk(st, dt); if (ph === 'gas') gas(st, dt); if (ph === 'take') st.p.forEach(p => { if (!human(p)) p.mv = 0; });
    if (st.T > (LEN[ph] || 999) + 20) { const N = R.NEXT9[ph]; if (N) go(st, N); else st.over = 1; }
  };
  const walk = (st, dt) => {
    follow(st, dt); const H = people(st), L = H.length ? H : st.p, D = st.done, s = Math.max(...L.map(p => W.of(p.x, p.z)[0])) - R.S0, on = (k, at, f) => { if (!D[k] && s > at) { D[k] = 1; f(); } }, N = () => next(st, []); on('d1', 7, () => say(st, N(), 'dark')); on('hush', 34, () => { EV(st, 'hush'); later(st, 3, () => say(st, N(), 'dark')); });
    on('man', 46, () => { const [x, z] = W.at(R.S0 + 78, -5.6); st.man = { on: 1, x, z, t: 0, w: 1 }; EV(st, 'see'); later(st, 2.6, () => say(st, N(), 'man')); }); on('ring', 84, () => { st.f.ring = 1; EV(st, 'ring'); goal(st, 'booth', 'Answer the phone', 'or keep walking', 'booth'); }); on('eyes', 128, () => { EV(st, 'eyes'); st.f.ring = 0; if (!D.booth) goal(st, 'walk', 'Walk to the gas station', 'stay together'); }); on('late', 140, () => later(st, 1.5, () => say(st, N(), 'go')));
    const m = st.man; if (m && m.w) { m.t += dt; for (const p of L) { const d = dist(p.x, p.z, m.x, m.z), off = Math.abs(Math.atan2(Math.sin(p.a - Math.atan2(-(m.x - p.x), -(m.z - p.z))), Math.cos(p.a - Math.atan2(-(m.x - p.x), -(m.z - p.z))))); if (off < .3 && p.f & 1 && d < 24) m.l = (m.l || 0) + dt; if (d < 8 || (m.l || 0) > 3.2) { st.man = null; EV(st, 'gone', { i: st.p.indexOf(p) }); break; } } }
    if (st.T > 100 && !D.n1) { D.n1 = 1; say(st, N(), 'go'); } if (s > R.SG - R.S0 - 3 && L.some(p => W.of(p.x, p.z)[1] > 7) || st.T > LEN.walk) { if (st.T > LEN.walk) L.forEach(p => { const m = mark('apron'); p.x = m[0]; p.z = m[1]; p.put = ++st.en; p.pp = [r2(p.x), r2(p.z), m[2]]; }); go(st, 'gas'); }
  };
  const gas = (st, dt) => {
    follow(st, dt); st.idle += dt; const H = people(st), L = H.length ? H : st.p, g = st.g[0]; if (!g) { return; } if (!H.length) st.idle += dt * 4;
    if (g.id === 'in' && (L.some(p => R.inShop(st9, p.x, p.z)) || st.idle > 60)) { st.idle = 0; goal(st, 'bell', 'Ring the bell', 'maybe somebody works here', 'bell'); }
    if (g.id === 'out' && (L.every(p => !R.inShop(st9, p.x, p.z)) || st.idle > 45)) return go(st, 'take');
    if (['bell', 'tire', 'power', 'wall'].includes(g.id) && st.idle > 75) { const b = st.p.find(p => !human(p)) || st.p[0]; act(st, b, g.id); }
  };

  // ---------- what everybody gets to see ----------
  const slow = st => JSON.stringify({ ph: st.ph, cast: st.p.map(p => ({ n: p.n, i: p.i, bot: p.bot || p.gone ? 1 : 0, who: p.who, spec: p.spec, voice: p.voice, seat: p.seat, ok: p.ok, drv: p.drv, id: p.id, snack: p.snack })), set: st.set, f: st.f, g: st.g, cr: st.crashes, by: st.by, ans: st.ans, dz: st.dz ? 1 : 0, roar: st.roar, bk: st.bk, live: st.live, wi: st.wi, tips: st.tips, wrong: st.wrong, hurt: /^done/.test(st.ph) ? st.p.map(p => p.hurt || 0) : undefined, vote: st.vote && { n: st.vote.n, tx: st.vote.tx, op: st.vote.op, v: Object.values(st.vote.v) }, done: st.done });
  R.view = (st, id, cap) => { const k = st.p.findIndex(p => p.id === id), p = st.p[k]; const s = slow(st); if (s !== st.sl9) { st.sl9 = s; st.v++; } const d = st.dr, v = { k: 'runnow', T: r2(st.T), me: k, cap: cap ? 1 : 0, run: st.run, dr: [r2(d.s), r2(d.o), r2(d.sp), r2(d.st)], ps: st.p.map(q => [r2(q.x), r2(q.z), r2(q.a), r2(q.pt), q.f, r2(q.mv || 0)]), cc: st.cc && [r2(st.cc.s), r2(st.cc.o), st.cc.on], cop: st.cop && [st.cop.m, r2(st.cop.t)], wo: st.wolf ? [r2(st.wolf.x), r2(st.wolf.z), r2(st.wolf.a || 0), st.wolf.m, r2(st.wolf.sp || 0)] : 0, wf: st.ph === 'woods' ? r2(st.wf) : undefined, dk: st.ph === 'ask' ? st.p.map(q => q.dk ? 1 : 0) : undefined, man: st.man && (st.man.s ? [...W.at(st.man.s, st.man.o).map(r2), 1] : [r2(st.man.x), r2(st.man.z), 0]), ev: st.ev.slice(-14), tl: st.vote ? Math.max(0, Math.ceil(st.vote.till - st.t)) : 0 }; if (p && p.pp) v.put = [p.put, ...p.pp]; if (p && p.sv !== st.v || !p) v.sl = { v: st.v, ...JSON.parse(s) }; return v; };
})();
