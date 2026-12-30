// What everybody brings along: a main gun, a second weapon and mines of their own choice, a jump with rockets, one special move for each ride, and coins on the road.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { hurt, blast, say, pay, up, ground } = H, { clamp: cl, lerp } = G, abs = Math.abs, sin = Math.sin, sign = Math.sign, R = Math.random, rnd = (a, b) => a + R() * (b - a), RI = G.RIDES;
  G.EXTRA.push('mf', 'jmp', 'zip', 'ram', 'wrp', 'stm', 'rbw', 'cn', 'yrn');

  // ---------- the main guns ----------
  // The machine gun lives in sim.js. The laser is a thin line that has to be held on somebody; the flamethrower is short and wide and burns two at once.
  const MAIN = [0, { heat: .3, far: 105, w: 1.5, k: .02, n: 4.1, max: 1, why: 'laser' }, { heat: .33, far: 23, w: 2.5, k: .17, n: 4.6, max: 2, why: 'flame' }];
  M.main = (s, p, dt, kind) => {
    const W = MAIN[kind], K = p.kit[2]; p.gun = 0; p.mf = 0; if (!p.in.f || p.dead || p.spin > 0 || p.hot || p.fin) { p.heat = Math.max(0, p.heat - dt * .55); if (p.hot && p.heat < .25) p.hot = 0; return; }
    p.mf = kind; p.heat += dt * W.heat * (p.bot ? 1 : .35); if (p.heat >= 1) { p.heat = 1; p.hot = 1; } p.gt = (p.gt || 0) - dt; if (p.gt > 0) return; p.gt = .12; s.why = [W.why]; const far = W.far * (K === 2 ? 1.3 : 1), w = K === 1 ? 1.35 : 1, n = W.n * up(p, 3), L = [];
    for (const q of [...s.p, ...s.acts.filter(a => a.k === 'rex' || a.k === 'heli' && !a.down || M.foe[a.k] && M.foe[a.k](a))]) { if (q === p || q.dead || q.fin || q.gho > 0) continue; const g = s.T.gapTo(p.s, q.s); if (g < 1 || g > far) continue; if (abs(q.d - p.d - g * Math.tan(p.yaw)) < (W.w + g * W.k) * w + (RI[q.ride] ? RI[q.ride].r * .5 : 1.2) && abs((q.h || 0) - p.h) < 5 + g * .12) L.push([g, q]); }
    L.sort((a, b) => a[0] - b[0]); p.aim = { g: L[0] ? Math.round(L[0][0]) : far, d: 0, h: 0 }; for (const [, q] of L.slice(0, W.max)) { if (M.foe[q.k]) M.hit[q.k](s, q, n, p); else if (q.k === 'rex') H.shoo(s, q, n); else if (q.k === 'heli') H.sting(s, q, n, p); else if (p.bot && R() < .55) continue; else if (hurt(s, q, n, p)) { if (K === 3) q.slw = .5; p.bo = Math.min(1, p.bo + .007); } }
    const k = L.length ? -1 : H.aimSpot(s, p, kind === 1 ? 75 : 20); if (k >= 0) { p.hs = p.hs && p.hs[0] === k ? [k, p.hs[1] + 1] : [k, 1]; if (p.hs[1] > 2) { p.hs = null; H.setOff(s, k, p); } }
  };

  // ---------- the second weapon and the mines ----------
  // [how many it holds, seconds until the next one]
  const FEW = { rocket: [1, 9], grenade: [2, 6.5], ice: [1, 10], coconut: [3, 4.2], mine: [2, 8], glue: [1, 9], banana: [2, 5.5], whoopee: [1, 9], fball: [1, 15], strike: [1, 18], spikes: [1, 10], disco: [1, 16] }, HOLD = G.HOLD = { rocket: [4, 5], grenade: [20, 2.2], ice: [3, 8], coconut: [20, 1.5], mine: [20, 2.2], glue: [20, 2.6], banana: [20, 1.8], whoopee: [20, 2.6], fball: [3, 6.5], strike: [2, 10], spikes: [20, 2.6], disco: [3, 7] }; // robots have few, people have many
  G.hold = (p, k) => (p.bot ? FEW : HOLD)[k];
  const secK = p => G.GEAR[1][p.ld[1]], minK = p => G.GEAR[2][p.ld[2]], out = p => p.dead > 0 || p.spin > 0 || p.fin || p.emp > 0 || p.ice > 0;
  // What lies on the road waiting for somebody.
  const lies = G.lies = s => [...s.shots.filter(b => b.k === 'mine' || b.k === 'banana'), ...s.acts.filter(a => a.k === 'goo' || a.k === 'whoop' || a.k === 'spk')];
  // How each kind is marked, on the road and on the map: its color, how many corners its sign has, how wide its ring is.
  G.SIGNS = { mine: ['#ff2d1f', 3, 2.3], banana: ['#ffd400', 4, 1.6], goo: ['#3df04a', 6, 4.1], whoop: ['#ff5fd2', 14, 2.1], spk: ['#36c5ff', 5, 3.7] };
  // Robots leave four at most. People leave twenty each, or a little less when four or more are playing. And there is always a way through: not more than four in the same bit of road. The oldest goes.
  const tidy = (s, p) => {
    const all = lies(s).filter(a => !a.x).sort((a, b) => a.id - b.id), L = all.filter(a => a.o === p.id), n = s.p.filter(q => !q.bot).length, max = p.bot ? 4 : Math.min(20, Math.floor(72 / Math.max(1, n))); while (L.length > max) L.shift().x = 1;
    const side = all.filter(a => !a.x && abs(s.T.gapTo(p.s, a.s)) < 9); while (side.length > 4) side.shift().x = 1;
  };

  // ---------- the jump ----------
  // Runs on a phone too, between news from the race, so that it answers at once.
  const JUMP = 4; M.own.push((s, p, dt) => {
    p.jr = Math.max(0, (p.jr || 0) - dt); if (p.zip > 0) p.zip = Math.max(0, p.zip - dt); const tap = p.in.j && !p.ij; p.ij = p.in.j ? 1 : 0; const T = s.T, x = T.ix(p.s), r = RI[p.ride]; if (!tap || p.jr > 0 || out(p) || p.tw > 0 || p.glu > 0 || T.stick[x]) return;
    const low = T.kind[x] === 'tunnel', k = Math.sqrt((T.def.grav || H.GRAV) / H.GRAV); if (r.fly) { p.fh = Math.min(low ? 5 : r.fly[1] + 2, p.fh + 7); p.vh = Math.max(p.vh, 13); } else { if (p.air && p.at > .25) return; p.vh = (low ? 10 : r.beast ? 15.5 : 13.8) * k; p.h += .06; p.air = 1; p.at = 0; p.dr = 0; } p.jr = JUMP; p.jmp = 1; s.ev.push({ k: 'jump', p: p.id, s: p.s, d: p.d });
  });
  // Coming down on top of somebody.
  const squash = (s, p) => { if (!p.jmp || p.vh > -1 && !RI[p.ride].fly || p.dead || p.fin) return; const A = RI[p.ride]; if (A.fly && p.vh > -2) return; for (const q of s.p) { if (q === p || q.dead || q.fin || q.safe > 0 || q.gho > 0 || q.tw > 0) continue; const B = RI[q.ride], up9 = p.h - q.h; if (up9 < .5 || up9 > 2.7 || abs(s.T.gapTo(p.s, q.s)) > (A.l + B.l) * .8 || abs(q.d - p.d) > A.r + B.r) continue; s.why = ['squash']; p.vh = 10.5; p.air = 1; p.at = .3; p.bo = Math.min(1, p.bo + .15); s.ev.push({ k: 'squash', p: p.id, q: q.id, s: q.s, d: q.d }); if (q.sh > 0) { s.ev.push({ k: 'block', p: q.id }); return; } if (q.bot) hurt(s, q, 400, p); else if (hurt(s, q, 30, p, { slow: .7 }) && !q.dead) { q.flat = 1.1; say(s, q, 'Squashed!', '#ff9ae0'); } return; } };

  // ---------- one special move for each ride ----------
  // cd: seconds until it is back. go: what it does. want: when a robot or auto drive uses it.
  const gap = (s, p, q) => s.T.gapTo(p.s, q.s), rivals = (s, p, a, b, w, k = 0, h = 6) => s.p.filter(q => { if (q === p || q.dead || q.fin || q.gho > 0) return 0; const g = gap(s, p, q); return g > a && g < b && abs(q.d - p.d) < w + abs(g) * k && abs(q.h - p.h) < h; }).sort((x, y) => abs(gap(s, p, x)) - abs(gap(s, p, y))), away = (p, q, n) => sign(q.d - p.d || R() - .5) * n, clearRoad = (s, p, far) => { for (let g = 0; g < far; g += 8) { const i = s.T.ix(p.s + g); if (s.T.gap[i] || abs(s.T.kr[i]) > .012) return 0; } return 1; };
  const S = G.SPECIAL = {
    comet: { n: 'Slipstream', what: 'Dashes ahead like a ghost', cd: 13, go: (s, p) => { p.wrp = .42; p.gho = Math.max(p.gho || 0, .8); }, want: (s, p) => p.pl > 1 && clearRoad(s, p, 90) },
    brute: { n: 'Monster stomp', what: 'Hops up and shakes the ground', cd: 14, go: (s, p) => { if (!s.T.stick[s.T.ix(p.s)]) { p.vh = 12; p.h += .06; p.air = 1; p.at = 0; p.dr = 0; } p.stm = 1; }, want: (s, p) => rivals(s, p, -6, 16, 9).length > 0 },
    hornet: { n: 'Stinger', what: 'Stings the three rivals ahead', cd: 12, go: (s, p) => { for (const q of rivals(s, p, 2, 95, 9, .12).slice(0, 3)) { s.ev.push({ k: 'sting', p: p.id, q: q.id }); if (hurt(s, q, 15, p)) q.slw = 2; } }, want: (s, p) => rivals(s, p, 3, 80, 8, .1).length > 0 },
    board: { n: 'Spin kick', what: 'Kicks everybody near away', cd: 11, go: (s, p) => { p.tau9 = 1; for (const q of rivals(s, p, -9, 11, 9)) hurt(s, q, 13, p, { spin: .7, push: away(p, q, 20) }); p.bo = Math.min(1, p.bo + .45); }, want: (s, p) => rivals(s, p, -6, 8, 7).length > 0 },
    swift: { n: 'Sonic boom', what: 'A bang that slows everybody ahead', cd: 15, go: (s, p) => { p.kick = Math.max(p.kick, 1.2); for (const q of rivals(s, p, 1, 58, 5, .3, 12)) if (hurt(s, q, 9, p, { push: away(p, q, 14) })) { q.v *= .66; q.slw = 1.4; } }, want: (s, p) => rivals(s, p, 3, 50, 5, .2).length > 0 },
    whirl: { n: 'Rotor wash', what: 'Blows rivals up into the air', cd: 15, go: (s, p) => { for (const q of rivals(s, p, -10, 34, 10, 0, 14)) hurt(s, q, 11, p, { up: 13, spin: .8, slow: .75 }); }, want: (s, p) => rivals(s, p, -6, 28, 8, 0, 14).length > 0 },
    tank: { n: 'Mega cannon', what: 'One giant shell', cd: 15, go: (s, p) => { const q = rivals(s, p, 8, 130, 4, .07)[0], g = q ? gap(s, p, q) : 70, vs = p.v + 80, t = g / Math.max(30, vs - (q ? q.v : 0)); s.shots.push({ id: s.id++, k: 'shell', pw: 2.2, o: p.id, s: p.s + 3.6, d: p.d, h: p.h + 1.6, vs, vd: q ? cl((q.d - p.d) / t, -40, 40) : vs * Math.tan(p.yaw), vh: q ? cl((q.h + .6 - p.h - 1.6) / t, -20, 40) : -1.4, t: 0 }); p.v *= .93; s.ev.push({ k: 'cannon', p: p.id, s: p.s, d: p.d }); }, want: (s, p) => rivals(s, p, 12, 100, 3, .06).length > 0 },
    shiba: { n: 'Super bark', what: 'Rivals ahead spin from the shock', cd: 13, go: (s, p) => { s.ev.push({ k: 'bark', p: p.id, s: p.s, d: p.d, h: p.h }); for (const q of rivals(s, p, 0, 46, 5, .2)) hurt(s, q, 8, p, { spin: .9, slow: .7, push: away(p, q, 10) }); }, want: (s, p) => rivals(s, p, 2, 40, 5, .15).length > 0 },
    maine: { n: 'Royal pounce', what: 'Leaps onto the next rival', cd: 13, go: (s, p) => { const q = rivals(s, p, 8, 80, 12, .1)[0]; if (s.T.stick[s.T.ix(p.s)]) return; const t = .95; p.vh = 15; p.h += .06; p.air = 1; p.at = 0; p.dr = 0; p.jmp = 1; if (q) { p.v = cl(q.v + gap(s, p, q) / t, p.v, 135); p.pnc = q.id; p.pnt = t + .25; } else p.kick = Math.max(p.kick, .8); }, want: (s, p) => { const q = rivals(s, p, 12, 70, 10)[0]; return q && clearRoad(s, p, 100); } },
    tabby: { n: 'Yarn ball', what: 'Rolls ahead and wraps who it hits', cd: 11, go: (s, p) => s.acts.push({ id: s.id++, k: 'yarn', o: p.id, s: p.s + 4, d: p.d, h: 0, v: p.v + 34, vd: (p.v + 34) * sin(p.yaw), t: 0, end: 3.2 }), want: (s, p) => rivals(s, p, 5, 70, 4, .05).length > 0 },
    razor: { n: 'Perfect line', what: 'Faster and sharper for a while', cd: 14, go: (s, p) => { p.zip = 4.5; p.bo = Math.min(1, p.bo + .5); }, want: (s, p) => p.pl > 1 || p.bo < .3 },
    duke: { n: 'Road boss', what: 'The horn clears the road ahead', cd: 14, go: (s, p) => { p.sh = Math.max(p.sh, 2.6); for (const q of rivals(s, p, 0, 66, 7, .03)) { q.m += away(p, q, 24); q.slw = 1.2; q.last = { id: p.id, t: s.t, why: [0, 'special'] }; } }, want: (s, p) => rivals(s, p, 3, 55, 5).length > 0 },
    nova: { n: 'Rainbow trail', what: 'Speeds up and leaves a slippery rainbow', cd: 14, go: (s, p) => { p.rbw = 2.8; p.kick = Math.max(p.kick, 2.2); }, want: (s, p) => rivals(s, p, -30, 0, 6).length > 0 || p.pl > 3 && clearRoad(s, p, 80) },
    buggy: { n: 'Mud bath', what: 'Mud in the face of everybody near', cd: 12, go: (s, p) => { for (const q of rivals(s, p, -36, 14, 10, .1)) { q.wob = q.kid ? .8 : 1.7; q.slw = 2.2; hurt(s, q, 6, p); } }, want: (s, p) => rivals(s, p, -30, 10, 8).length > 0 },
    buck: { n: 'Antler charge', what: 'Tosses everybody in the way', cd: 13, go: (s, p) => { p.ram = 2.2; p.kick = Math.max(p.kick, 2.2); }, want: (s, p) => rivals(s, p, 3, 45, 4).length > 0 }
  };
  M.gear = (s, p, dt, off) => {
    const a = G.hold(p, secK(p)), b = G.hold(p, minK(p)); p.c2 = Math.min(a[0], p.c2 + dt / a[1]); p.c3 = Math.min(b[0], p.c3 + dt / b[1]); p.sr = Math.max(0, p.sr - dt); const i = p.in, q = i.q && (!p.iq || !p.bot && s.t >= (p.rq9 || 0)), m = i.m && (!p.im || !p.bot && s.t >= (p.rm9 || 0)), z = i.z && !p.iz9; p.iq = i.q ? 1 : 0; p.im = i.m ? 1 : 0; p.iz9 = i.z ? 1 : 0;
    if (p.ram > 0) { p.ram = Math.max(0, p.ram - dt); s.why = ['special']; for (const o of rivals(s, p, -1, RI[p.ride].l + 4.5, 3)) if (!((o.tos || 0) > s.t)) { o.tos = s.t + 1.4; if (hurt(s, o, 15, p, { up: 12, spin: .9, slow: .6, push: away(p, o, 9) })) s.ev.push({ k: 'toss', p: p.id, q: o.id, s: o.s, d: o.d }); } }
    if (p.wrp > 0) { p.wrp = Math.max(0, p.wrp - dt); p.v = Math.max(p.v, 158); if (!p.wrp) p.v = RI[p.ride].top * 1.1; } if (p.rbw > 0) { p.rbw = Math.max(0, p.rbw - dt); for (const o of rivals(s, p, -26, -2, 3.2, 0, 2)) if (!(o.rbt > s.t)) { o.rbt = s.t + 2.4; o.slk = .8; s.why = ['special']; hurt(s, o, 7, p, { spin: .7, slow: .75 }); } }
    if (p.stm && !p.air) { p.stm = 0; s.quake = Math.max(s.quake, .6); s.ev.push({ k: 'slam', p: p.id, s: p.s, d: p.d }); s.why = ['special']; for (const o of rivals(s, p, -13, 15, 13, 0, 3)) hurt(s, o, 22, p, { up: 10, spin: .7, push: away(p, o, 10) }); }
    if (p.pnt > 0) { p.pnt -= dt; const o = s.p.find(o => o.id === p.pnc); if (o && p.air) p.d += cl(o.d - p.d, -1, 1) * Math.min(abs(o.d - p.d), 16 * dt); }
    squash(s, p); if (off || p.dead || out(p)) return;
    if (q && p.c2 >= 1) { p.c2--; p.rq9 = s.t + G.REP[secK(p)]; H.fire(s, p, secK(p)); } if (m && p.c3 >= 1) { p.c3--; p.rm9 = s.t + G.REP[minK(p)]; p.bk9 = 1; H.fire(s, p, minK(p)); p.bk9 = 0; tidy(s, p); }
    if (z && !p.sr && S[p.ride]) { const L = S[p.ride]; p.sr = L.cd; s.why = ['special']; s.ev.push({ k: 'special', p: p.id, w: p.ride, s: p.s, d: p.d, h: p.h }); if (!p.bot) say(s, p, L.n + '!', '#7fe7ff'); L.go(s, p, dt); H.thump(s, p, 30); s.why = 0; }
  };
  M.guess.yarn = (s, a, dt) => { const w = s.T.width(a.s) / 2 - 1; a.s = s.T.mod(a.s + a.v * dt); a.d = cl(a.d + a.vd * dt, -w, w); a.vd *= 1 - dt; };
  M.act.yarn = (s, a, dt) => { M.guess.yarn(s, a, dt); if (a.t > a.end || s.T.gap[s.T.ix(a.s)]) { a.x = 1; return; } for (const q of s.p) if (q.id !== a.o && !q.dead && !q.fin && !(q.gho > 0) && abs(s.T.gapTo(a.s, q.s)) < 3.6 && abs(q.d - a.d) < 3 && q.h < 3) { a.x = 1; s.why = ['special']; const p = s.p.find(p => p.id === a.o); if (hurt(s, q, 10, p) && !q.dead && !(q.glui > s.t)) { q.glu = q.kid ? 1.2 : 2.2; q.glui = s.t + 6; say(s, q, q.bot ? 'Wrapped!' : 'Wrapped up! Shake free!', '#ff9ae0'); } s.ev.push({ k: 'splat', p: q.id, s: q.s, d: q.d, h: 0 }); return; } };

  // ---------- robots, and auto drive ----------
  M.think.push((s, p, o) => {
    if (p.fin || p.dead) return; const T = s.T, r = RI[p.ride], calm = p.bot ? 1 : .35;
    // over what is in the way; now and then a robot jumps just because it can
    if (!p.jr && !r.fly && !p.air && s.t > (p.nj || 0)) { p.nj = s.t + .12; let go = 0; const near = (x, d, w) => { const g = T.gapTo(p.s, x); return g > 5 && g < 7 + p.v * .2 && abs(d - p.d) < w; }; for (const b of s.shots) if ((b.k === 'mine' || b.k === 'banana') && b.o !== p.id && near(b.s, b.d, 2.4)) go = 1; for (const a of s.acts) if (a.o !== p.id && (a.k === 'goo' && near(a.s, a.d, 4) || a.k === 'whoop' && near(a.s, a.d, 2.4) || a.k === 'crack' && near(a.s, a.d, a.w / 2) || a.k === 'rock' && near(a.s, a.d, 3))) go = 1; if (go && (!p.bot || R() < .5)) o.j = 1; else if (p.bot && R() < .006 && !s.p.some(q => !q.bot && abs(gap(s, p, q)) < 40)) o.j = 1; }
    if (s.t < (p.nq ?? 7 + p.q)) return; p.nq = s.t + .3; const ahead = rivals(s, p, 6, 70, 5, .08), behind = rivals(s, p, -45, -4, 6), k = secK(p);
    if (p.c2 >= 1 && (k === 'rocket' ? p.lkt > .4 : k === 'grenade' ? ahead.some(q => gap(s, p, q) > 20 && gap(s, p, q) < 55) : ahead.length)) { o.q = 1; p.nq = s.t + rnd(6, 13) * calm; } else if (p.c3 >= 1 && behind.length) { o.m = 1; p.nq = s.t + rnd(6, 13) * calm; } else if (!p.sr && S[p.ride] && S[p.ride].want(s, p)) { o.z = 1; p.nq = s.t + rnd(5, 10) * calm; }
  });
  // What the controller shows: how full each thing is.
  const old = G.padInfo; G.padInfo = (s, p) => { const a = G.hold(p, secK(p)), b = G.hold(p, minK(p)), cd = (S[p.ride] || { cd: 1 }).cd, n = v => Math.floor(v * 20) / 20; return { ...old(s, p), ld: p.ld.join(''), c2: n(p.c2 / a[0]), c3: n(p.c3 / b[0]), sr: n(1 - p.sr / cd), jr: n(1 - p.jr / JUMP), ch: p.dr ? p.ch > 2.1 ? 3 : p.ch > 1.15 ? 2 : p.ch > .45 ? 1 : 0 : 0, ...(p.kn ? { kn: p.kn } : {}) }; };

  // On a gamepad or a shared keyboard there are fewer buttons than things to do. One throws: what was picked up, or else the second weapon, and with down held a mine. One shows off: the special move, or a taunt while that recharges.
  G.combo = (p, o, down) => { if (!o.two) p.cb1 = ''; else if (!p.cb1) p.cb1 = down ? 'm' : p.item ? 'w' : 'q'; if (!o.top) p.cb2 = ''; else if (!p.cb2) p.cb2 = p.sr > 0 ? 't' : 'z'; for (const k of [p.cb1, p.cb2]) if (k) o[k] = 1; return o; };

  // ---------- numbers for the cards ----------
  // Seconds from standing still to sixty miles an hour, worked out with the same sum the race uses.
  G.stats = (ride, u = [0, 0, 0, 0], eng = [1, 1]) => { const r = RI[ride], top = r.top * (1 + u[0] * .008) * eng[1]; let v = 0, t = 0; while (v < 60 / 2.6 && t < 9) { v += (r.acc * eng[0] * (1.05 - v / (top * 1.05)) + 3) / 240; t += 1 / 240; } return { mph: Math.round(top * 2.6), t60: Math.round(t * 100) / 100, turn: r.turn, grip: r.grip, eat: r.eat, hp: Math.round(r.hp * (1 + u[1] * .08)) }; };

  if (!window.THREE || !G.View) return;
  // ================= drawing =================
  const T = window.THREE, V = G.View.prototype, ON = G.ON, DRAW = G.DRAW, V3 = T.Vector3, SPARK = [[.4, 1.3, 2.8], [2.6, 1.1, .2], [2.4, .5, 2.6]];
  // Coins: one flat shape drawn many times, only the ones that are near somebody.
  const frame = V.frame; V.frame = function (s, dt, now, evs) {
    if (!this.coinM) { const g = new T.CylinderGeometry(.78, .78, .2, 9); g.rotateZ(Math.PI / 2); const m = this.coinM = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: '#ffc928', emissive: '#a86400' }), 150); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.sc.add(m); }
    { const m = this.coinM, O = this.O2 = this.O2 || Object.assign(new T.Object3D(), { matrixAutoUpdate: false }), far = this.q < 1 ? 110 : 170, L = this.tr.coins; let n = 0; for (let k = 0; k < L.length && n < 150; k++) { const c = L[k]; if (s.got['m' + k] > s.t) continue; let on = 0; for (const x of this.eyes) { const g = this.tr.gapTo(x, c.s); if (g > -8 && g < far) { on = 1; break; } } if (!on) continue; this.pose(O, c.s, c.d, c.h, now * 3 + k * .5); m.setMatrixAt(n++, O.matrix); } m.count = n; m.instanceMatrix.needsUpdate = true; }
    return frame.call(this, s, dt, now, evs);
  };
  const drive = V.drive, wp = (c, x, y, z) => new V3(x, y, z).applyMatrix4(c.g.matrixWorld);
  V.drive = function (s, p, c, dt) {
    const out = drive.call(this, s, p, c, dt); if (!c.show || !c.f || dt <= 0) return out; const { glow, smoke } = this, rig = c.rig, f = c.f, vx = f[0] * p.v, vy = f[1] * p.v, vz = f[2] * p.v, half = rig.size[0], wide = rig.size[1];
    // the thin laser, and the flame
    if (p.mf === 1) { const g = rig.guns[0] || [half, .8, 0], a = wp(c, g[0], g[1], 0), L = Math.min(110, (p.aim && p.aim.g) || 90), e = [f[0] * L, f[1] * L, f[2] * L]; for (const [w, col] of [[.2, [.2, 2.2, 1.1]], [.06, [2.2, 3, 2.6]]]) glow.put({ x: a.x + e[0] / 2, y: a.y + e[1] / 2, z: a.z + e[2] / 2, l: .03, s: w * (1 + R() * .3), c: col, ax: e, a: 1 }); }
    if (p.mf === 2) for (let i = 0; i < 4; i++) { const g = rig.guns[i % Math.max(1, rig.guns.length)] || [half, .8, 0], a = wp(c, g[0] + .3, g[1], g[2] * .6), v = rnd(26, 42), w = rnd(-6, 6); glow.put({ x: a.x, y: a.y, z: a.z, vx: vx + f[0] * v + c.rt[0] * w, vy: vy + f[1] * v + rnd(-1, 4), vz: vz + f[2] * v + c.rt[2] * w, l: rnd(.22, .42), s: .3, e: rnd(1.3, 2.3), c: [2.4, .95, .2], c2: [.8, .1, .02], a: .8 }); }
    // drift sparks for those without wheels, and a brighter glow for everybody the longer it is held
    if (p.dr && p.ch > .45) { const lv = p.ch > 2.1 ? 2 : p.ch > 1.15 ? 1 : 0, col = SPARK[lv]; if (!c.wheels.length || lv) for (const z of [-1, 1]) { const a = wp(c, -half * .8, RI[p.ride].fly ? .4 : .1, z * wide * .8); glow.put({ x: a.x, y: a.y, z: a.z, vx: vx * .75 + rnd(-5, 5), vy: rnd(1, 6 + lv * 2), vz: vz * .75 + rnd(-5, 5), l: .3, s: .05 + lv * .02, e: .02, c: col, ax: 'v', g: 12 }); if (R() < .3 + lv * .2) glow.put({ x: a.x, y: a.y, z: a.z, vx: vx * .95, vy: 0, vz: vz * .95, l: .1, s: .5 + lv * .25, e: .2, c: col.map(v => v * .5), a: .7 }); } }
    if (p.jmp && p.air && p.vh > 2 && !RI[p.ride].beast) for (const [x, z] of [[-half * .6, -wide * .6], [-half * .6, wide * .6], [half * .5, 0]]) { const a = wp(c, x, 0, z); glow.put({ x: a.x, y: a.y, z: a.z, vx: vx * .9, vy: vy - 14, vz: vz * .9, l: .16, s: .55, e: .15, c: [2.4, 1.3, .35], a: 1 }); if (R() < .4) smoke.put({ x: a.x, y: a.y, z: a.z, vx: vx * .5, vy: -3, vz: vz * .5, l: .6, s: .4, e: 1.8, c: [.8, .8, .84], a: .35, dr: 2 }); }
    if (p.rbw > 0) for (let i = 0; i < 6; i++) { const a = wp(c, -half, .25, (i / 5 - .5) * wide * 2.4), h = i / 6 * 6.28; glow.put({ x: a.x, y: a.y, z: a.z, l: .55, s: .42, e: .5, c: [.6 + .6 * Math.cos(h), .6 + .6 * Math.cos(h - 2.1), .6 + .6 * Math.cos(h + 2.1)].map(v => Math.max(.03, v) * .75), a: .85 }); }
    if (p.wrp > 0 || p.zip > 0) for (let i = 0; i < 2; i++) { const a = wp(c, rnd(-half, half), rnd(.2, 1.4), rnd(-1, 1) * wide); glow.put({ x: a.x, y: a.y, z: a.z, vx: vx * .4, vy: 0, vz: vz * .4, l: .2, s: .05, c: p.wrp > 0 ? [.7, 1.5, 3] : [2.6, 2, .6], ax: f.map(q => -q * 3), a: .9 }); }
    if (p.ram > 0) for (const z of [-1, 1]) { const a = wp(c, half + .4, 1, z * .6); glow.put({ x: a.x, y: a.y, z: a.z, vx, vy, vz, l: .08, s: .8, e: .3, c: [2.4, 1.6, .4], a: .8 }); }
    if (p.stm && p.air && R() < .5) { const a = wp(c, 0, 0, 0); smoke.put({ x: a.x, y: a.y, z: a.z, vx: vx * .4, vy: -2, vz: vz * .4, l: .5, s: .5, e: 1.6, c: [.7, .6, .5], a: .4 }); }
    return out;
  };
  DRAW.yarn = function (s, a) { if (!this.yarnM) { const m = this.yarnM = new T.InstancedMesh(new T.IcosahedronGeometry(1.7, 2), new T.MeshLambertMaterial({ color: '#ff5fa8', flatShading: true }), 4); m.frustumCulled = false; this.sc.add(m); } const m = this.yarnM; if (this.yf !== this.t) { this.yf = this.t; m.count = 0; } if (m.count > 3) return; const O = this.O2; this.pose(O, a.s, a.d, 1.6, 0, 0, -a.t * 14); m.setMatrixAt(m.count++, O.matrix); m.instanceMatrix.needsUpdate = true; };
  const tick = V.things; V.things = function (s, dt) { if (this.yarnM && this.yf !== this.t) this.yarnM.count = 0; return tick.call(this, s, dt); };
  // A ring that runs outward along the ground, in a color of its own.
  const ring = (v, q, n, sp, col, l = .5, y = .4, V = [0, 0, 0]) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; v.glow.put({ x: q[0], y: q[1] + y, z: q[2], vx: Math.cos(a) * sp + V[0], vy: 1 + V[1], vz: Math.sin(a) * sp + V[2], l, s: .5, e: 1.1, c: col.map(x => x * .5), dr: V[0] ? 0 : 1.5, a: .8 }); } }, HUE = { comet: [.6, 1.4, 3], brute: [2, 1.1, .3], hornet: [2.6, 2.1, .3], board: [.4, 2.2, 1.4], swift: [1.6, 2, 2.6], whirl: [1.2, 2, 2.2], tank: [2.6, 1, .2], shiba: [2.6, 1.7, .8], maine: [2, 1.2, 2.4], tabby: [2.6, .7, 1.5], razor: [2.6, 2, .5], duke: [2.4, .4, .2], nova: [1.8, .8, 2.6], buggy: [.9, .5, .2], buck: [2.4, 1.6, .4] };
  ON.special = function (s, e) { const q = this.spotOf(e.s, e.d, (e.h || 0) + .4), c = HUE[e.w] || [2, 2, 2], w = this.cars[e.p], p = s.p.find(p => p.id === e.p); ring(this, q, 26, e.w === 'swift' || e.w === 'duke' ? 44 : 24, c, e.w === 'swift' ? .8 : .5, .4, w && w.f && p ? w.f.map(x => x * p.v) : undefined); if (e.w === 'buggy') for (let i = 0; i < 22; i++) { const a = R() * 6.28, v = rnd(6, 18); this.smoke.put({ x: q[0], y: q[1] + .5, z: q[2], vx: Math.cos(a) * v, vy: rnd(5, 12), vz: Math.sin(a) * v, l: rnd(.6, 1.1), s: .3, e: rnd(.5, 1.1), c: [.24, .14, .07], a: 1, g: 22 }); } if (e.w === 'whirl' || e.w === 'swift') this.dust(q[0], q[1], q[2], 14, 3.4, [.95, .95, 1], .6, 12); };
  ON.slam = function (s, e) { const q = this.spotOf(e.s, e.d, .2); ring(this, q, 30, 34, [1.6, 1, .5], .6); this.dust(q[0], q[1], q[2], 18, 3.6, G.rgb ? G.rgb((this.W.L && this.W.L.dust) || '#9a8a78') : [.6, .55, .5], .8, 14); this.shake(q[0], q[1], q[2], .5, 90); };
  ON.squash = function (s, e) { const q = this.spotOf(e.s, e.d, .6); ring(this, q, 16, 16, [2.6, 1.8, .4], .35); this.dust(q[0], q[1], q[2], 8, 2, [1, .95, .85], .8, 8); };
  ON.sting = function (s, e) { const a = this.cars[e.p], b = this.cars[e.q]; if (!a || !b) return; const d = [b.c.x - a.c.x, b.c.y - a.c.y, b.c.z - a.c.z]; this.glow.put({ x: a.c.x + d[0] / 2, y: a.c.y + d[1] / 2 + .8, z: a.c.z + d[2] / 2, l: .22, s: .22, c: [2.8, 2.2, .3], ax: d, a: 1 }); ring(this, [b.c.x, b.c.y, b.c.z], 8, 8, [2.6, 2, .3], .3); };
  ON.jump = function (s, e) { const q = this.spotOf(e.s, e.d, .1); this.dust(q[0], q[1], q[2], 8, 2.2, [.9, .9, .94], .6, 7); };
  ON.coin = function (s, e) { const q = this.spotOf(e.s, e.d, 1.2); for (let i = 0; i < 4; i++) this.glow.put({ x: q[0], y: q[1], z: q[2], vx: rnd(-5, 5), vy: rnd(3, 8), vz: rnd(-5, 5), l: .3, s: .08, e: .02, c: [2.6, 1.9, .4], g: 12 }); };
})();
