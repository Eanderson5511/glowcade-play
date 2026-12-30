// Mile 307: the jobs. In every part of the story each player has one of their own; when all six are done, something happens.
// Computer friends do theirs, and after a while they also do what a person left, so nobody is ever stuck.
'use strict';
(() => {
  const R = globalThis.RN, jgoal = (st, t, d) => { goal(st, 'jobs', t, d); st.g[0].spots = []; }, C = R.C, W = R.way, H9 = R.H9, { say, next, later, goal, go, people, human, driver, EV, r2, dist } = H9, IN = R.IN9, STEP = R.STEP9, ACT = R.ACT9, MZ = R.maze, S = later;

  // ---------- where the jobs are ----------
  const at = R.at5 = {}, HOLD = {}, spot = (P, id, x, y, z, r = 1.7, px, py, pz) => { P.spot(id, x, y, z, '', { r, job: 1 }); const [X, Z] = P.turn(px ?? x, pz ?? z); at[id] = [X, P.oy + (py ?? y), Z, P.ry]; };
  for (const k in R.JOB) for (const q of R.JOB[k][1]) HOLD[q[0]] = q;
  { const P = R.st9, road = (s, o, f) => { const [x, z] = W.at(s, o); P.move(x, W.gy(s, o), z, f, W.a(s)); }, S0 = R.S0;
    road(S0, 3.2, () => P.wall(P.ox, P.oz, 1.9, 4.9, P.ry));
    road(S0 - 2.5, 1.7, () => spot(P, 'lantern', 0, .5, 0, 1.6)); road(S0 - 1.2, 2.0, () => spot(P, 'jack', 0, .5, 0, 1.6)); road(S0 - 2.6, 3.2, () => spot(P, 'spare', 0, .95, 0, 2.0)); road(S0 - 7.6, 2.2, () => spot(P, 'flares', 0, .3, 0, 1.8)); road(S0 + 2.3, 3.2, () => spot(P, 'hood', 0, 1.0, 0, 2.0)); road(S0 + 2, -4.9, () => spot(P, 'watch5', 0, 1.3, 0, 1.9));
    const [X, Z] = W.at(R.SG); P.move(X, 0, Z, () => { spot(P, 'till', 24.5, 1.3, 5.0, 1.7); spot(P, 'cold', 27.9, 1.3, -4.2, 1.7); spot(P, 'pane', 21.2, 1.55, 3.4, 1.7); spot(P, 'cb', 30.2, .95, 5.6, 1.8, 30.4, .8, 5.6); spot(P, 'fuse', 30.0, .7, 5.9, 1.8, 30.4, .5, 5.9); spot(P, 'shoo', 21.2, 1.55, -3.4, 1.7); spot(P, 'blinds', 21.2, 1.55, 3.4, 1.7); spot(P, 'count', 25.4, 1.4, .6, 1.5); spot(P, 'candle5', 24.5, 1.3, 5.7, 1.7, 24.55, 1.07, 5.75); }, W.a(R.SG)); }
  { const P = R.pl2, D4 = [[0, 1], [0, -1], [1, 0], [-1, 0]]; for (const [id, c, w] of [['jfuse', 5, 8], ['jkeys', 10, 11], ['jmap', 3, 6], ['jear', 9, 8]]) { const [x, z] = MZ.at(c, w), q = D4.find(([a, b]) => !MZ.open(c + a, w + b)); P.move(x, 0, z, () => spot(P, id, 0, 1.35, MZ.T / 2 - .25, 1.9, 0, 1.35, MZ.T / 2 - .02), Math.atan2(q[0], q[1])); at[id].tile = [c, w]; } }
  { const P = R.pl4, [X, Z] = R.MANOR; P.move(X, 0, Z, () => { spot(P, 'c_globe', 3.4, 1.1, -2.0, 1.6); spot(P, 'c_chair', -3.6, .6, -2.2, 1.7); spot(P, 'c_rug', -2.5, .15, -6.4, 1.5); spot(P, 'c_note', 5.7, 1.5, -4.9, 1.7, 5.94, 1.45, -4.9); spot(P, 'c_frame', -3.6, 1.7, .25, 1.8, -3.6, 1.7, .40); spot(P, 'c_clock', 3.9, 1.2, .1, 1.8, 3.9, 0, .25); }); P.wall(X + 3.9, Z + .25, .6, .45); }
  { const P = R.pl6, [X, Z, Y] = R.POOL, y = (x, z) => R.shoreY(X + x, Z + z); for (const [id, x0, z0] of [['drum5', -11.6, -35.5], ['boot5', -3.4, -33.4], ['net5', -9.6, -43.4]]) { let x = x0, z = z0; for (let i = 0; i < 40; i++) { const a = i * 2.4, l = i * .12; x = x0 + Math.sin(a) * l; z = z0 + Math.cos(a) * l; const [p, q] = P.push(X + x, Z + z, .75); if (Math.hypot(p - X - x, q - Z - z) < .02) break; } P.move(X, Y, Z, () => spot(P, id, x, y(x, z) + .5, z, 1.9, x, y(x, z), z)); if (id === 'drum5') P.rounds.push({ x: X + x, z: Z + z, r: .32 }); } }
  for (const P of [R.st9, R.pl2, R.pl4, R.pl6]) for (const id in P.spots) if (HOLD[id]) { P.spots[id].label = HOLD[id][3]; P.spots[id].hold = HOLD[id][4]; }

  // ---------- giving everybody a job ----------
  // o.done: what happens when all six are done. o.till: seconds until friends finish the rest (for parts that can't wait). o.help: seconds before a friend takes over somebody's job.
  const DO = {}, plan = st => st.ph === 'maze' ? R.pl2 : st.ph === 'manor' ? R.pl4 : st.ph === 'bank' ? R.pl6 : st.ph === 'dorm' ? R.pl7 : st.ph === 'mess' ? R.pl8 : st.ph === 'lot' ? R.pl9 : R.st9, walks = st => ['dorm', 'mess', 'lot', 'walk', 'gas', 'maze', 'manor', 'bank'].includes(st.ph);
  const jobs = R.jobs = (st, k, o = {}) => {
    const J = R.JOB[k][1], n = st.p.length; if (!n) return; let ord = st.p.map((_, i) => i); if (!o.same) ord.sort(() => Math.random() - .5); if (o.drv) { const d = st.p.indexOf(driver(st)); ord = [d, ...ord.filter(i => i !== d)]; }
    // people first when there are fewer than six, so each of them has something of their own
    const L = (o.only ? J.slice(0, o.only) : J).map((q, i) => ({ id: q[0], i: ord[i % n], n: 0, at: 0 })); for (const j of L) delete st.done[j.id]; const seat = !walks(st), [a, b] = o.bot || (seat ? [2.5, 2.2] : [9, 5]); let r = 0; for (const j of L.slice().sort(() => Math.random() - .5)) if (!human(st.p[j.i])) j.at = st.t + a + b * r++ + Math.random() * 1.5; for (const j of L) j.late = st.t + (o.till || (o.help || 60) + 5 * L.indexOf(j));
    st.jb = { k, L, t0: st.t, all: 0 }; st.jo = o; st.idle = 0; if (st.p.some(human)) for (const p of st.p) p.j5 = 0;
  };
  const finish = (st, p, id, help) => {
    const J = st.jb, j = J && !J.all && J.L.find(q => q.id === id && !q.n); if (!j) return false; j.n = 1; // at the last scene only somebody who is there can help
    if (help && p && st.ph === 'grave' && st.live && !st.live[st.p.indexOf(p)]) p = st.p.find((q, k) => st.live[k] && k !== j.i) || null;
    const i = st.p.indexOf(p); st.done[id] = 1; st.idle = 0; if (p) { p.jd = (p.jd || 0) + 1; } EV(st, 'job', { s: id, i, j: J.k, o: j.i }); const n = J.L.filter(q => q.n).length; if (DO[id]) DO[id](st, p, n); if (st.jo.each) st.jo.each(st, p, n, id); if (R.moment) R.moment(st, p, id, J.k);
    if (help && p) say(st, p, 'jhl'); else if (p && !p.bot ? n % 2 : n === 2 || n === 4) { if (st.t - (st.jsay || -9) > 6 && !st.jo.hush) { st.jsay = st.t; S(st, .7, () => say(st, p, Math.random() < .5 ? 'jba' : 'jbb')); } }
    if (n === J.L.length) { J.all = 1; J.t1 = st.t; if (!st.jo.hush && !st.jo.quiet) S(st, 1.3, () => say(st, next(st, [p]), 'jal')); const f = st.jo.done, k7 = J.k; S(st, .9, () => R.scene7 ? R.scene7(st, k7, f) : f && f(st)); st.p.forEach(q => { q.bz = 0; }); } return true;
  };
  R.job = finish; const left = st => st.jb ? st.jb.L.filter(j => !j.n) : [];
  // ends a stage early: what is left gets done at once
  const rush = R.rush = st => { const J = st.jb; if (!J || J.all) return; for (const j of left(st)) finish(st, st.p.find(q => !human(q)) || st.p[j.i], j.id); };

  // ---------- friends find their way ----------
  const grids = new Map(), CELL = .42, grid = (P, x, z) => { const key = P === R.st9 ? (Math.abs(W.of(x, z)[0] - R.SG) < 30 ? 'gas' : 'road') : P === R.pl4 ? 'manor' : P === R.pl7 ? 'dorm' : P === R.pl8 ? 'mess' : P === R.pl9 ? 'lot' : 'bank', had = grids.get(key); if (had) return had; const N = 104, c = key === 'gas' ? W.at(R.SG, 17) : key === 'road' ? W.at(R.S0, 0) : key === 'manor' ? [R.MANOR[0], R.MANOR[1] + 2] : key === 'dorm' ? R.DORM : key === 'mess' ? [R.MESS[0] - 3, R.MESS[1]] : key === 'lot' ? [R.LOT[0], R.LOT[1] + 6] : [R.POOL[0], R.POOL[1] - 40], G = { N, x: c[0] - N * CELL / 2, z: c[1] - N * CELL / 2, b: new Uint8Array(N * N), f: {} }; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const X = G.x + (i + .5) * CELL, Z = G.z + (j + .5) * CELL, [a, b] = P.push(X, Z, .27); if (Math.abs(a - X) + Math.abs(b - Z) > .04) G.b[j * N + i] = 1; } grids.set(key, G); return G; };
  const field = (P, id) => { const s = P.spots[id], G = grid(P, s.x, s.z); if (G.f[id]) return [G, G.f[id]]; const N = G.N, F = new Int16Array(N * N).fill(-1), Q = [], ci = (s.x - G.x) / CELL | 0, cj = (s.z - G.z) / CELL | 0; for (let r = 0; r < 5 && !Q.length; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = (cj + j) * N + ci + i; if (ci + i > 0 && cj + j > 0 && ci + i < N && cj + j < N && !G.b[q]) { F[q] = 0; Q.push(q); } } for (let h = 0; h < Q.length; h++) { const q = Q[h], i = q % N, j = q / N | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= N || z >= N) continue; const w = z * N + x; if (G.b[w] || F[w] >= 0 || a && b && (G.b[j * N + x] || G.b[z * N + i])) continue; F[w] = F[q] + 1; Q.push(w); } } G.f[id] = F; return [G, F]; };
  const turnTo = (p, a, k) => { p.a += Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a)) * k; };
  // one step towards a job; true once standing there
  const walkTo = (st, p, id, dt) => {
    const P = plan(st), s = P.spots[id]; if (!s) return true; const d = dist(p.x, p.z, s.x, s.z); let tx, tz; if (P === R.pl2) { const [c, w] = at[id] && at[id].tile || (id === 'levA' ? MZ.A : id === 'levB' ? MZ.B : MZ.G), [a, b] = MZ.tile(p.x, p.z); if (a === c && b === w || !MZ.open(a, b)) { const m = MZ.at(c, w); tx = m[0] + (s.x - m[0]) * .5; tz = m[1] + (s.z - m[1]) * .5; if (dist(p.x, p.z, tx, tz) < .25) { turnTo(p, Math.atan2(-(s.x - p.x), -(s.z - p.z)), Math.min(1, dt * 6)); p.mv = 0; return true; } } else [tx, tz] = MZ.next(p.x, p.z, c, w); }
    else { const [G, F] = field(P, id), N = G.N, i = C((p.x - G.x) / CELL | 0, 0, N - 1), j = C((p.z - G.z) / CELL | 0, 0, N - 1); let b = 1e9, q = null; const here = F[j * N + i]; if (here === 0 || d < .8) { turnTo(p, Math.atan2(-(s.x - p.x), -(s.z - p.z)), Math.min(1, dt * 6)); p.mv = 0; return true; } for (let r = 1; r < 4 && !q; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const X = i + x, Z = j + y; if (X < 0 || Z < 0 || X >= N || Z >= N) continue; const f = F[Z * N + X]; if (f >= 0 && (here < 0 || f < here) && f + Math.hypot(x, y) * .3 < b) { b = f + Math.hypot(x, y) * .3; q = [X, Z]; } } if (!q) { tx = s.x; tz = s.z; } else { tx = G.x + (q[0] + .5) * CELL; tz = G.z + (q[1] + .5) * CELL; } }
    const l = Math.hypot(tx - p.x, tz - p.z) || 1, v = 2.7, m = Math.min(l, v * dt); p.x += (tx - p.x) / l * m; p.z += (tz - p.z) / l * m; turnTo(p, Math.atan2(-(tx - p.x), -(tz - p.z)), Math.min(1, dt * 7)); p.mv = v; if (st.ph === 'walk' || st.ph === 'gas') p.d = R.chain9.of(p.x, p.z); return false;
  };
  R.grid5 = (P, x, z) => { const G = grid(P, x, z); G.c = CELL; return G; }; R.drop5 = id => { for (const G of grids.values()) delete G.f[id]; }; R.walk5 = walkTo; const step0 = R.step; R.step = (st, dt) => {
    const J = st.jb, on = J && !J.all, W9 = on && walks(st), busy = W9 ? st.p.filter(p => !human(p)).map(p => [p, p.x, p.z, p.a]) : [], free = !W9 && walks(st) ? st.p.filter(p => p.j5 && !human(p)).map(p => [p, p.x, p.z]) : []; step0(st, dt); if (st.over) return; dt = Math.min(dt, .25);
    if (st.jb !== J) return; if (J && J.all && st.t - J.t1 > 2.6) st.jb = null; for (const [p, x, z] of free) { if (st.ph === 'maze') { const H = people(st)[0] || st.p[0], [a, b] = MZ.tile(p.x = x, p.z = z), [c, w] = MZ.tile(H.x, H.z); if (p === H || !MZ.open(a, b) || !MZ.open(c, w) || MZ.far(x, z, c, w) < 2) { p.j5 = 0; continue; } const [tx, tz] = MZ.next(x, z, c, w), l = dist(tx, tz, x, z) || 1, m = Math.min(l, 2.9 * dt); p.x += (tx - x) / l * m; p.z += (tz - z) / l * m; turnTo(p, Math.atan2(-(tx - x), -(tz - z)), Math.min(1, dt * 7)); p.mv = 2.9; p.ti = undefined; continue; } const d = dist(p.x, p.z, x, z), m = 2.9 * dt; if (d < .12) { p.j5 = 0; continue; } if (d > m) { let a = x + (p.x - x) / d * m, b = z + (p.z - z) / d * m; if (st.ph !== 'maze') [a, b] = plan(st).push(a, b, .2); turnTo(p, Math.atan2(-(p.x - x), -(p.z - z)), Math.min(1, dt * 7)); p.x = a; p.z = b; p.mv = 2.6; if (dist(a, b, x, z) < m * .3 && (p.j5 += dt) > 2.5) p.j5 = 0; } }
    if (!on) return; if (J.k !== (st.jb && st.jb.k)) return; const L = left(st), H = people(st);
    for (const [p, x, z, a] of busy) { p.x = x; p.z = z; p.a = a; if (st.ph === 'walk' || st.ph === 'gas') p.d = R.chain9.of(x, z); p.j5 = 1; p.bz = 1; p.mv = 0; const j = L.find(q => st.p[q.i] === p); if (!j) { p.bw = (p.bw || 0) - dt; if (p.bw < 0) { p.bw = 2 + Math.random() * 4; p.la = a + (Math.random() - .5) * 2.6; } turnTo(p, p.la ?? a, Math.min(1, dt * 2)); continue; } if (walkTo(st, p, j.id, dt)) { p.wk = (p.wk || 0) + dt; if (st.t > j.at && p.wk > 1.4 + HOLD[j.id][4] * .7 || p.wk > 40) { p.wk = 0; finish(st, p, j.id, p.hp); p.hp = 0; } } else { p.wk = 0; p.lost = (p.lost || 0) + dt; if (p.lost > 45) { p.lost = 0; finish(st, p, j.id); } } }
    if (st.jb !== J || J.all) return; if (!W9) for (const j of L) { const p = st.p[j.i]; if (!human(p) && st.t > (j.at || (j.at = st.t + 3))) { finish(st, p, j.id); break; } }
    if (st.jb !== J || J.all) return;
    // somebody is slow, asleep or gone: a friend who has nothing left to do takes it
    for (const j of left(st)) { const p = st.p[j.i]; if (!p || !human(p) || st.t < j.late) continue; const b = st.p.find(q => !human(q) && !left(st).some(k => st.p[k.i] === q)); if (b && W9) { j.i = st.p.indexOf(b); j.at = 0; b.hp = 1; b.lost = 0; st.v++; } else finish(st, b || p, j.id, b ? 1 : 0); break; }
  };
  const msg0 = R.msg; R.msg = (st, id, m, cap) => { if (m && m.k === 'do' && st.jb && !st.jb.all) { const p = st.p.find(q => q.id === id), s = String(m.s); if (p && st.jb.L.some(j => j.id === s && !j.n)) { p.gone = 0; if (st.jo.watch && st.jo.watch(st) && s !== 'p_talk') { if (st.t - (p.ca || -9) > 2) { p.ca = st.t; EV(st, 'caught', { i: st.p.indexOf(p) }); } return; } finish(st, p, s); return; } if (p && HOLD[s] && st.done[s]) return; } return msg0(st, id, m, cap); };
  const go0 = st => { st.jb = null; st.p.forEach(p => { p.bz = 0; p.wk = 0; p.lost = 0; p.hp = 0; p.j5 = 0; }); };
  for (const ph of Object.keys(IN)) { const f = IN[ph]; IN[ph] = st => { go0(st); f(st); if (ADD[ph]) ADD[ph](st); }; }
  const ADD = {

    // ---------- chapter one ----------
    car(st) { S(st, Math.max(.8, 23 - (st.T ? st.T + 7 : 0)), () => jobs(st, 'car', { drv: 1, till: 50, bot: [4, 7], quiet: 1, done: s => { s.cg = 1; } })); },
    cop(st) { S(st, 1.4, () => jobs(st, 'cop', { drv: 1, till: 12.5, bot: [1.2, 1.7], hush: 1, done: s => { s.nice = 1; } })); S(st, 68.3, () => { if (st.nice && !st.rude) say(st, 'cop', 'j1'); }); },
    pop(st) { st.pj = 0; S(st, 17.7, () => jobs(st, 'pop', { drv: 1, till: 6.2, bot: [.5, .7], hush: 1, each: s => { s.pj++; } })); },
    walk(st) { jgoal(st, 'Change the tire', 'everybody has a job'); S(st, 2.2, () => say(st, next(st), 'fix')); jobs(st, 'tire', { quiet: 1, help: 55, done: s => { let a; S(s, .8, () => { a = next(s); say(s, a, 'fl2'); }); S(s, 5.2, () => say(s, next(s, [a]), 'foot')); S(s, 5.6, () => { s.done.tire5 = 1; goal(s, 'walk', 'Walk to the gas station', 'stay together'); }); } }); },
    take(st) { S(st, 4.4, () => jobs(st, 'hide', { till: 17, bot: [1.5, 2], hush: 1, each: (s, p) => { if (p) p.hid = 1; } })); },

    // ---------- chapter two ----------
    ask(st) { st.clue5 = 0; S(st, 9.5, () => jobs(st, 'look', { till: 40, bot: [3, 6], hush: 1, done: s => { s.clue5 = 1; } })); },
    wake(st) { S(st, 8.6, () => jobs(st, 'up', { same: 1, till: 6, bot: [.8, .7], hush: 1 })); },
    maze(st) { st.q = st.q.filter(q => q[0] - st.t < 20); jgoal(st, 'Open the way out', 'everybody has a job'); jobs(st, 'jail', { help: 75, bot: [12, 7], quiet: 1, each: (s, p, n, id) => { s.done.recipe5 = 1; if (n === 2 || n === 4) { S(s, 1.2, () => EV(s, 'howl', { far: n < 3 ? 1 : 0 })); S(s, 4, () => say(s, next(s), 'how')); } }, done: s => { goal(s); S(s, 1.2, () => { s.f.power = 0; s.f.alarm = 1; s.wt = s.done.jear ? 9 : 5; if (s.clue5) s.wt += 4; EV(s, 'alarm'); goal(s, 'gate', 'Get to the gate', 'something heard that', 'gate'); s.idle = 0; }); S(s, 3.6, () => EV(s, 'howl')); S(s, 6, () => say(s, next(s), 'run')); } }); },
    woods(st) { S(st, 6, () => jobs(st, 'slow', { help: 34, bot: [5, 7], quiet: 1, each: s => { s.wf -= 3.4; }, done: s => { s.wf -= 9; say(s, next(s), 'jal'); } })); },
    cave(st) { S(st, .9, () => jobs(st, 'cover', { till: 6.4, bot: [1, 1.1], hush: 1 })); },

    // ---------- chapter three ----------
    cart(st) { S(st, 9, () => jobs(st, 'cart', { help: 32, bot: [6, 6], quiet: 1, each: (s, p, n, id) => { if (id === 'k_brake') s.ct.v *= .72; } })); },
    pie(st) { st.head = 0; S(st, 9, () => jobs(st, 'secret', { till: 40, bot: [6, 6], hush: 1, watch: s => R.stare(s.T), each: (s, p, n, id) => { s.head = n; if (id === 'p_talk') say(s, 'cop', 'j2'); if (id === 'p_wall') EV(s, 'rumble'); } })); },

    // ---------- the last chapter ----------
    bank(st) { st.q = st.q.filter(q => q[0] - st.t < 6); S(st, 6.4, () => { jgoal(st, 'Build a radio', 'look through what washed up'); jobs(st, 'radio', { help: 60, bot: [8, 5], quiet: 1, done: s => { goal(s); s.done.walkie = 1; const p = next(s), i = s.wi = s.p.indexOf(p); EV(s, 'walkie', { i }); let b; S(s, 1.4, () => say(s, p, 'wal')); S(s, 6, () => say(s, 'pilot', 'p1')); S(s, 9.4, () => say(s, 'pilot', 'p2')); S(s, 13.4, () => { b = next(s, [p]); say(s, b, 'mil'); }); S(s, 16.6, () => say(s, 'pilot', 'p3')); S(s, 20.4, () => say(s, 'pilot', 'p4')); S(s, 24.6, () => { EV(s, 'howl'); s.done.eyes = 1; }); S(s, 26, () => { goal(s, 'tarp', 'What is under that tarp?', 'they found us, hurry', 'tarp'); s.idle = 0; }); } }); }); },
    race(st) { st.skip5 = 0; st.wf -= 3 * (st.head || 0); S(st, 6.5, () => jobs(st, 'gang', { help: 26, bot: [4, 5], quiet: 1, each: (s, p, n, id) => { s.wf -= 4; if (id === 'g_flare') S(s, 1.4, () => say(s, 'pilot', 'j1')); if (id === 'g_net' || id === 'g_cut' || id === 'g_horn') s.skip5 = (s.skip5 || 0) + 1; } })); },
    grave(st) { S(st, 3.4, () => jobs(st, 'bye', { same: 1, till: 14, bot: [2, 1.4], hush: 1 })); }
  };
  // they look at everybody for three seconds out of every nine: that is when a secret job goes wrong
  R.stare = T => T % 9 > 6.1;
  // the shop: six things to find out, then the lights go. Then six things to do in the dark.
  const gas0 = IN.gas; IN.gas = st => { gas0(st); }; const inside = st => { jgoal(st, 'Look around the shop', 'everybody has a job'); jobs(st, 'shop', { quiet: 1, help: 60, bot: [10, 6], each: (s, p, n, id) => { if (id === 'bell') S(s, 1.4, () => say(s, next(s), 'none')); if (id === 'cb') S(s, 1.2, () => say(s, 'radio', 'j2')); }, done: s => {
    goal(s); S(s, 1.6, () => { s.f.power = 0; s.f.sign = 0; EV(s, 'dark'); }); S(s, 3.4, () => say(s, next(s), 'out')); S(s, 5, () => { jgoal(s, 'Get the lights back', 'everybody has a job'); jobs(s, 'dark', { quiet: 1, help: 55, bot: [9, 6], done: q => { goal(q); q.man = null; S(q, .8, () => { q.f.power = 1; EV(q, 'power'); }); S(q, 2.2, () => EV(q, 'scare', { i: q.p.indexOf(q.pw5 || q.p[0]), at: 'store' })); S(q, 6, () => { goal(q, 'wall', 'What is on that wall?', 'behind you', 'wall'); q.idle = 0; }); } }); }); S(s, 8, () => { const m = R.st9.at.man1; s.man = { on: 1, x: m[0], z: m[1], a: 1.57, still: 1 }; EV(s, 'glass'); }); S(s, 14, () => { if (s.jb && !s.done.shoo) say(s, next(s), 'dark'); }); } }); };
  R.shop5 = inside;
  DO.shoo = st => { st.man = null; EV(st, 'gone', { i: -1 }); }; DO.power = (st, p) => { st.pw5 = p; };
  DO.count = (st, p) => { S(st, .9, () => { st.seven = { x: R.st9.at.mid[0], z: R.st9.at.mid[1] }; EV(st, 'seven', { i: st.p.indexOf(p) }); say(st, p && !p.gone ? p : next(st), 'ct7'); }); };
  DO.photo = (st, p) => { say(st, p, 'pho'); }; DO.dial = st => { S(st, 1.4, () => say(st, 'radio', 'j1')); };
  // a hidden thing makes the next job quicker, and a friend you wake wakes up
  const clue = (st, p, n) => { const w = [0, 1, 2, 3, 4, 5].filter(i => i !== st.bk && !(st.bo || []).includes(i)); st.bo = st.bo || []; if (w.length) { const b = w[Math.random() * w.length | 0]; st.bo.push(b); EV(st, 'clue', { b, i: st.p.indexOf(p) }); } else EV(st, 'clue', { b: st.bk, yes: 1, i: st.p.indexOf(p) }); if (st.g[0] && st.g[0].id === 'book') st.g[0].spots = st.g[0].spots.filter(q => !st.bo.includes(+q[2])); };
  for (const q of R.JOB.clue[1]) DO[q[0]] = clue;
  R.clue5 = st => { st.bo = []; jobs(st, 'clue', { quiet: 1, help: 60, bot: [14, 9], done: s => { const g = s.g[0]; if (g && g.id === 'book') { g.t = 'Pull the right book'; g.d = R.BOOKS ? R.BOOKS[s.bk][0] : ''; g.any = 0; s.idle = 20; } } }); };
})();
