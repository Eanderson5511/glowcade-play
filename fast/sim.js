// Gotta Go Fast: the rules of the race. No drawing here, so it runs the same on the big screen, on a phone and in the tests.
'use strict';
(() => {
  const G = window.GGF, { clamp: cl, lerp, smooth: sm } = G, abs = Math.abs, sin = Math.sin, cos = Math.cos, R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];
  // top: metres a second. turn: how hard it steers. grip: how fast it goes where it points. hp: health.
  G.RIDES = {
    comet: { n: 'Comet', what: 'Speedster', top: 64, acc: 34, turn: 1.45, grip: 9, hp: 100, m: 1, r: 1.25, l: 2.3 },
    brute: { n: 'Brute', what: 'Monster truck', top: 61, acc: 32, turn: 1.32, grip: 8, hp: 145, m: 1.9, r: 1.6, l: 2.4, rough: 1 },
    hornet: { n: 'Hornet', what: 'Motorcycle', top: 65.5, acc: 42, turn: 1.72, grip: 12, hp: 75, m: .6, r: .8, l: 1.5 },
    board: { n: 'Rocket Board', what: 'Skateboard with boosters', top: 62.5, acc: 40, turn: 1.8, grip: 7, hp: 70, m: .5, r: .8, l: 1.4, stunt: 1.6 },
    swift: { n: 'Swift', what: 'Jet', top: 66.5, acc: 27, turn: 1.22, grip: 5.5, hp: 80, m: .9, r: 1.7, l: 2.6, fly: [1.4, 13, 11] },
    whirl: { n: 'Whirl', what: 'Helicopter', top: 61.5, acc: 36, turn: 1.55, grip: 6.5, hp: 95, m: 1, r: 1.5, l: 2, fly: [1.2, 11, 13] }
  };
  G.RIDE_LIST = Object.keys(G.RIDES);
  G.ITEMS = { rocket: { n: 'Rocket', c: 2 }, grenade: { n: 'Grenades', c: 2 }, mine: { n: 'Mines', c: 2 }, laser: { n: 'Laser', c: 1 }, shield: { n: 'Energy shield', c: 1 }, banana: { n: 'Bananas', c: 3 }, coconut: { n: 'Coconuts', c: 3 } };
  const GRAV = 30, OUT = 5, AHEAD = { banana: 4, mine: 3, shield: 3, coconut: 3, grenade: 2, rocket: 1, laser: 0 }, BEHIND = { rocket: 4, laser: 3, grenade: 3, coconut: 3, shield: 2, mine: 1, banana: 1 };

  G.create = (ps, o = {}) => {
    const T = G.track(o.track || G.tracks[0].id), s = { v: 1, tr: T.def.id, t: 0, laps: o.laps || T.def.laps || 3, p: [], shots: [], fx: [], acts: [], down: {}, open: T.ramps.map(r => r.off ? 0 : 1), sp: T.spots.map(() => 0), got: {}, evn: 0, id: 1, quake: 0, lava: 0, over: 0, endT: 0, wait: o.wait || 0 };
    ps.forEach((p, k) => { const row = k >> 1, ride = p.ride && G.RIDES[p.ride] ? p.ride : p.bot ? G.RIDE_LIST[(k * 5 + (o.shift || 0)) % (o.rides || 6)] : 'comet'; s.p.push(racer(p, ride, T.start - 8 - row * 9, (k % 2 ? 1 : -1) * 4.6, k)); });
    Object.defineProperty(s, 'T', { value: T, enumerable: false }); Object.defineProperty(s, 'ev', { value: [], enumerable: false, writable: true }); rank(s); return s;
  };
  const racer = (p, ride, x, d, k) => ({ id: p.id, i: p.i, n: p.n, kid: p.kid ? 1 : 0, bot: p.bot ? 1 : 0, ride, s: x, d, h: 0, v: 0, yaw: 0, th: 0, vh: 0, st: 0, air: 0, hp: G.RIDES[ride].hp, bo: .4, on: 0, dr: 0, ch: 0, kick: 0, spin: 0, dead: 0, safe: 0, sh: 0, item: '', cnt: 0, heat: 0, hot: 0, gun: 0, las: 0, tr: 0, tk: 0, tn: 0, pl: k + 1, fin: 0, ko: 0, wk: 0, mis: 0, best: 0, lt: 0, sk: rnd(.955, 1.0), off: rnd(-5, 5), nx: 0, hurt: 0, off2: 0, m: 0, mt: 0, fh: G.RIDES[ride].fly ? 3 : 0 });
  const say = (s, p, txt, c) => s.ev.push({ k: 'say', p: p.id, txt, c });
  const lapOf = (s, p) => Math.floor((p.s - s.T.start) / s.T.len) + 1; G.lapOf = lapOf;
  function rank(s) { [...s.p].sort((a, b) => (a.fin && b.fin ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.s - a.s)).forEach((p, k) => p.pl = k + 1); }
  // The height of the road surface at a place: flat, unless there is a ramp.
  const ground = G.ground = (s, x, d) => { const T = s.T, m = T.mod(x); for (const r of T.ramps) { if (!s.open[r.id]) continue; const q = T.gapTo(r.s, m); if (q >= 0 && q <= r.len && abs(d - r.d) < r.w / 2 + .6) return r.h * (q / r.len) ** 1.25; } return 0; };
  const slope = (s, x, d, v) => (ground(s, x + .5, d) - ground(s, x - .5, d)) * v;

  // ---------- being hit ----------
  function hurt(s, p, n, by, o = {}) {
    if (p.dead || p.safe > 0 || p.fin) return false; if (p.sh > 0) { s.ev.push({ k: 'block', p: p.id }); return false; } const near = s.p.filter(q => !q.bot).length; if (p.kid) n *= .55; if (!p.bot && by && by.bot) n *= .75;
    p.hp -= n; p.hurt = .35; p.off2 = 0; if (o.spin && p.spin <= 0) { p.spin = o.spin; p.v *= o.slow ?? .55; p.dr = 0; p.tr = 0; } if (o.up && p.h < 4) { p.vh = Math.max(p.vh, o.up); p.air = 1; } if (o.push) p.m += o.push;
    if (by && by !== p) { p.last = { id: by.id, t: s.t }; if (n >= 6) by.got = s.t; } s.ev.push({ k: 'hit', p: p.id, n: Math.round(n) });
    if (p.hp <= 0) { p.hp = 0; p.dead = 1.9; p.wk++; p.air = 0; p.spin = 0; p.on = 0; const w = p.last && s.t - p.last.t < 5 && s.p.find(q => q.id === p.last.id); s.ev.push({ k: 'wreck', p: p.id, s: p.s, d: p.d, h: p.h, by: w ? w.id : 0 }); if (w && w !== p) { w.ko++; w.bo = Math.min(1, w.bo + .4); say(s, w, 'Wrecked ' + p.n + '!', '#ffd34d'); } p.item = ''; p.cnt = 0; } return true;
  }
  function blast(s, x, d, h, r, n, by, k = 'boom') { s.ev.push({ k, s: x, d, h, r }); for (const p of s.p) { if (p === by && k !== 'lava') { if (Math.hypot(s.T.gapTo(x, p.s), p.d - d) > r * .45) continue; } const q = Math.hypot(s.T.gapTo(x, p.s), p.d - d, (p.h - h) * .8); if (q < r) hurt(s, p, n * (1 - .55 * q / r), by, { spin: 1, up: 9 * (1 - .4 * q / r), push: Math.sign(p.d - d) * 7 }); } for (const a of s.acts) if (a.k === 'rex' && Math.hypot(s.T.gapTo(x, a.s), a.d - d) < r + 2) shoo(s, a, n); if (by) s.T.spots.forEach((q, k) => { if (q.k !== 'vents' && ready(s, k) && Math.hypot(s.T.gapTo(x, q.s), q.d - d) < r + 4) setOff(s, k, by); }); }

  // ---------- things racers set off themselves ----------
  // s.sp[i] is 0 when a spot is ready, and otherwise the time it is ready again.
  const ready = (s, k) => !(s.sp[k] > s.t);
  function setOff(s, k, p) {
    if (!ready(s, k)) return; const T = s.T, q = T.spots[k], add = a => s.acts.push({ id: s.id++, t: 0, by: p ? p.id : 0, ...a }); s.sp[k] = s.t + (q.k === 'vents' ? 7 : 16); s.ev.push({ k: 'spot', n: k, p: p ? p.id : 0, s: q.s, d: q.d });
    if (q.k === 'barrels') { blast(s, q.s, q.d, .5, 9, 34, p); if (p) say(s, p, 'Boom!', '#ffb21f'); }
    if (q.k === 'drop') { s.open[q.ramp] = 1; add({ k: 'drop', ramp: q.ramp, end: 14 }); s.quake = Math.max(s.quake, .4); if (p) say(s, p, 'Ramp down!', '#7dffb0'); }
    if (q.k === 'rocks') { for (let i = 0; i < 6; i++) add({ k: 'rock', s: T.mod(q.s + 6 + i * 7 + rnd(-2, 2)), d: q.side * (T.width(q.s) / 2 + 9 + i % 3 * 3), h: 7 + i % 2 * 3, vh: 0, vd: -q.side * rnd(9, 13), r: rnd(1.3, 2.1), t: -i * .22 }); s.quake = Math.max(s.quake, .5); if (p) say(s, p, 'Rockslide!', '#ffb21f'); }
    if (q.k === 'lavafall') { add({ k: 'fall', s: T.mod(q.s + 9), d: q.d, w: q.w, end: 8 }); if (p) say(s, p, 'Lava falls!', '#ff8a5c'); }
    if (q.k === 'vents') { for (const e of [-1, 0, 1]) add({ k: 'vent', s: T.mod(q.s + 52), d: e * T.width(q.s) * .3, end: 3.4 }); if (p) say(s, p, 'Vents open!', '#9be7ff'); }
  }
  // Is there a target near the line this racer is shooting along?
  const aimSpot = (s, p, far) => { let b = -1, bd = far; s.T.spots.forEach((q, k) => { if (q.k === 'vents' || !ready(s, k)) return; const g = s.T.gapTo(p.s, q.s); if (g > 4 && g < bd && abs(q.d - p.d - g * Math.tan(p.yaw)) < 3.4 + g * .09) { b = k; bd = g; } }); return b; };
  function acting(s, a, dt) {
    const T = s.T, own = s.p.find(p => p.id === a.by), near = (p, r, w) => !p.dead && abs(T.gapTo(a.s, p.s)) < r && abs(p.d - a.d) < w;
    if (a.k === 'drop' && a.t > a.end) { a.x = 1; s.open[a.ramp] = 0; }
    if (a.k === 'rock' && a.t > 0) { a.vh -= GRAV * dt; a.h += a.vh * dt; a.d += a.vd * dt; if (a.h < a.r * .7) { a.h = a.r * .7; if (abs(a.vh) > 5) s.ev.push({ k: 'thud', s: a.s, d: a.d }); a.vh = abs(a.vh) * .42; } for (const p of s.p) if (near(p, a.r + 1.8, a.r + 1.2) && p.h < a.h + a.r + 1 && !(a.hit || {})[p.id]) { (a.hit = a.hit || {})[p.id] = 1; hurt(s, p, 22, own, { spin: .8, slow: .55, push: Math.sign(a.vd) * 9 }); s.ev.push({ k: 'knock', s: a.s, d: a.d, h: 1, big: 1 }); } if (a.t > 5 || abs(a.d) > T.width(a.s) / 2 + 26) a.x = 1; }
    if (a.k === 'fall') { if (a.t > .8) for (const p of s.p) if (near(p, 2.6 + p.v * dt, a.w / 2 + .6) && p.h < 11) { if (s.t - (p.lf || -9) > 1.2) { p.lf = s.t; hurt(s, p, 24, own, { spin: .5, slow: .7 }); } } if (a.t > a.end) a.x = 1; }
    if (a.k === 'vent') { if (a.t > .5) for (const p of s.p) if (near(p, 3 + p.v * dt * .5, 3) && p.h < 1.5 && !p.air && s.t - (p.vt || -9) > 1.5) { p.vt = s.t; p.h = .6; p.vh = 17; p.air = 1; p.at = 0; p.bo = Math.min(1, p.bo + .12); s.ev.push({ k: 'whoosh', p: p.id, s: a.s, d: a.d }); if (G.RIDES[p.ride].fly) { p.fh = Math.min(12, p.fh + 5); p.air = 0; } } if (a.t > a.end) a.x = 1; }
  }

  // ---------- weapons ----------
  function fire(s, p) {
    const k = p.item, r = G.RIDES[p.ride]; if (!k) return; p.cnt--; const base = { id: s.id++, k, o: p.id, s: p.s, d: p.d, h: p.h + .8, vs: p.v, vd: 0, vh: 0, t: 0 };
    if (k === 'rocket') s.shots.push({ ...base, s: p.s + 3, vs: Math.max(100, p.v + 42), vd: p.v * sin(p.yaw) }); if (k === 'grenade') s.shots.push({ ...base, s: p.s + 3, h: p.h + 1.4, vs: p.v + 34, vd: (p.v + 30) * sin(p.yaw), vh: 9.5 });
    if (k === 'coconut') s.shots.push({ ...base, s: p.s + 3, vs: p.v + 30, vd: (p.v + 30) * sin(p.yaw) + rnd(-3, 3), vh: 3 }); if (k === 'mine' || k === 'banana') s.shots.push({ ...base, s: p.s - r.l - 1.2, vs: p.v * .25, vd: rnd(-1, 1), vh: 4 });
    if (k === 'laser') p.las = .9; if (k === 'shield') p.sh = 6; s.ev.push({ k: 'use', p: p.id, w: k, s: p.s, d: p.d }); if (p.cnt <= 0) p.item = '';
  }
  function guns(s, p, dt) {
    p.gun = 0; if (!p.in.f || p.dead || p.spin > 0 || p.hot || p.fin) { p.heat = Math.max(0, p.heat - dt * .55); if (p.hot && p.heat < .25) p.hot = 0; return; } p.gun = 1; p.heat += dt * .27; if (p.heat >= 1) { p.heat = 1; p.hot = 1; } p.gt = (p.gt || 0) - dt; if (p.gt > 0) return; p.gt = .085;
    let best = null, bd = 85; for (const q of [...s.p, ...s.acts.filter(a => a.k === 'rex')]) { if (q === p || q.dead || q.fin) continue; const g = s.T.gapTo(p.s, q.s); if (g < 2 || g > bd) continue; const off = q.d - p.d - g * Math.tan(p.yaw); if (abs(off) < 2.4 + g * .035 && abs(q.h - p.h) < 4 + g * .12) { best = q; bd = g; } }
    const sway = rnd(-1, 1); p.aim = best ? { g: Math.round(bd), d: Math.round((best.d - p.d) * 10) / 10, h: Math.round(((best.h || 0) - p.h) * 10) / 10 } : { g: 80, d: Math.round((80 * Math.tan(p.yaw) + sway) * 10) / 10, h: 0 };
    const sp = best ? -1 : aimSpot(s, p, 75); if (sp >= 0) { const q = s.T.spots[sp]; p.aim = { g: Math.round(s.T.gapTo(p.s, q.s)), d: Math.round(q.d - p.d), h: q.h || 1 }; p.hs = p.hs && p.hs[0] === sp ? [sp, p.hs[1] + 1] : [sp, 1]; if (p.hs[1] > 3) { p.hs = null; setOff(s, sp, p); } }
    s.ev.push({ k: 'bullet', p: p.id, g: p.aim.g, d: p.aim.d, h: p.aim.h, z: best || sp >= 0 ? 1 : 0 }); if (best) { if (best.k === 'rex') shoo(s, best, 2); else if (hurt(s, best, 2.1, p)) p.bo = Math.min(1, p.bo + .006); }
  }
  function laser(s, p, dt) { if (p.las <= 0) return; p.las -= dt; { const k = aimSpot(s, p, 130); if (k >= 0) setOff(s, k, p); } for (const q of s.p) { if (q === p) continue; const g = s.T.gapTo(p.s, q.s); if (g > 1 && g < 140 && abs(q.d - p.d - g * Math.tan(p.yaw)) < 2.6 && abs(q.h - p.h) < 5) hurt(s, q, 52 * dt, p, { spin: q.spin > 0 ? 0 : .7, slow: .7 }); } for (const a of s.acts) if (a.k === 'rex') { const g = s.T.gapTo(p.s, a.s); if (g > 1 && g < 140 && abs(a.d - p.d) < 4) shoo(s, a, 60 * dt); } }
  function shots(s, dt) {
    const T = s.T; for (const b of s.shots) {
      b.t += dt; const own = s.p.find(p => p.id === b.o), ow = T.width(b.s) / 2 + OUT - .6; let stuck = b.k === 'mine' || b.k === 'banana';
      if (b.k === 'rocket') { let tg = null, bd = 300; for (const q of s.p) { if (q.id === b.o || q.dead || q.fin) continue; const g = T.gapTo(b.s, q.s); if (g > -3 && g < bd) { bd = g; tg = q; } } if (tg) { b.vd = lerp(b.vd, cl((tg.d - b.d) / Math.max(.18, bd / b.vs), -46, 46), Math.min(1, dt * 7)); b.h += (tg.h + .8 - b.h) * Math.min(1, dt * 4); } else { b.vd *= 1 - dt * 3; b.h += (.9 - b.h) * dt * 3; } b.s += b.vs * dt; b.d = cl(b.d + b.vd * dt, -ow, ow); if (b.t > 4.5) { b.x = 1; blast(s, b.s, b.d, b.h, 5, 10, own); } }
      else {
        b.s += b.vs * dt; b.d += b.vd * dt; b.vh -= GRAV * dt; b.h += b.vh * dt; const gap = T.gap[T.ix(b.s)], g = ground(s, b.s, b.d) + (b.k === 'coconut' ? .42 : b.k === 'grenade' ? .35 : .02);
        if (b.h <= g && !gap) { b.h = g; if (b.k === 'coconut') b.vh = abs(b.vh) > 3 ? -b.vh * .5 : 0; else if (b.k === 'grenade') { b.vh = -b.vh * .45; b.vs *= .82; } else { b.vh = 0; b.vs = b.vd = 0; } } if (b.h < -14) b.x = 1;
        if (abs(b.d) > ow) { b.d = Math.sign(b.d) * ow; b.vd = -b.vd * .9; if (b.k === 'coconut') s.ev.push({ k: 'knock', s: b.s, d: b.d, h: b.h }); } if (b.k === 'coconut') b.vs = Math.max(30, b.vs - dt * 9);
        if (b.k === 'grenade' && b.t > 1.25) { b.x = 1; blast(s, b.s, b.d, b.h, 9, 38, own); } if (b.t > (stuck ? 34 : 6)) b.x = 1;
      }
      if (!b.x && (b.k === 'rocket' || b.k === 'coconut')) T.spots.forEach((q, k) => { if (!b.x && q.k !== 'vents' && ready(s, k) && abs(T.gapTo(b.s, q.s)) < 4 && abs(b.d - q.d) < 4.5) { b.x = 1; if (b.k === 'rocket') blast(s, b.s, b.d, b.h, 4.5, 10, own); setOff(s, k, own); } });
      if (!b.x) for (const q of s.p) {
        if (q.dead || (q.id === b.o && b.t < (stuck ? 1.2 : .8))) continue; const r = G.RIDES[q.ride], g = T.gapTo(b.s, q.s), reach = b.k === 'mine' ? 2.2 : b.k === 'banana' ? .9 : .8; if (abs(g) > r.l + reach || abs(b.d - q.d) > r.r + reach || abs(b.h - q.h) > (stuck ? 2 : 2.8)) continue; if (stuck && b.t < .35) continue;
        b.x = 1; if (b.k === 'rocket') { blast(s, b.s, b.d, b.h, 4.5, 0, own); hurt(s, q, 36, own, { spin: 1.05, up: 10, slow: .4 }); } else if (b.k === 'grenade') blast(s, b.s, b.d, b.h, 9, 38, own); else if (b.k === 'mine') { blast(s, b.s, b.d, b.h, 6, 0, own); hurt(s, q, 40, own, { spin: 1.1, up: 12, slow: .35 }); }
        else if (b.k === 'banana') { s.ev.push({ k: 'slip', p: q.id, s: b.s, d: b.d }); hurt(s, q, 7, own, { spin: 1.2, slow: .55 }); } else { s.ev.push({ k: 'knock', s: b.s, d: b.d, h: b.h, big: 1 }); hurt(s, q, 17, own, { spin: .75, slow: .62, push: Math.sign(q.d - b.d || 1) * 16 }); } break;
      }
    }
    s.shots = s.shots.filter(b => !b.x);
  }

  // ---------- what the place does: every track lists its own events ----------
  const shoo = (s, a, n) => { a.hp -= n; if (a.hp <= 0 && !a.bye) { a.bye = .01; s.ev.push({ k: 'roar', s: a.s, d: a.d, sad: 1 }); } };
  const START = {
    rex(s, e) { for (let i = 0; i < (e.n || 1); i++) s.acts.push({ id: s.id++, k: 'rex', s: s.T.at(e.from) + i * 16, d: (i % 2 ? -1 : 1) * (s.T.width(s.T.at(e.from)) / 2 + 26), h: 0, v: 0, end: s.T.at(e.to), t: 0, hp: 150, bite: 0, i, side: i % 2 ? -1 : 1 }); s.ev.push({ k: 'roar', s: s.T.at(e.from), d: 14 }); s.ev.push({ k: 'news', txt: e.n > 1 ? 'Dinosaurs on the road!' : 'Dinosaur on the road!' }); },
    erupt(s, e) { s.lava = e.secs; s.quake = 2.2; s.ev.push({ k: 'news', txt: 'The volcano is erupting!' }); s.ev.push({ k: 'erupt' }); },
    pillar(s, e) { s.acts.push({ id: s.id++, k: 'pillar', t: 0, ramp: e.ramp, s: s.T.at(e.block.at), d: e.block.d, w: e.block.w }); s.quake = 1; s.ev.push({ k: 'news', txt: 'The tower is falling!' }); }
  };
  function world(s, dt) {
    const T = s.T, lead = s.p.reduce((a, b) => b.s > a.s ? b : a), evs = T.def.events || []; s.quake = Math.max(0, s.quake - dt);
    while (s.evn < evs.length) { const e = evs[s.evn], x = T.at(e.at) + (e.lap - 1) * T.len + (T.at(e.at) < T.start ? T.len : 0); if (lead.s < x) break; s.evn++; if (e.lap <= s.laps) START[e.k](s, e); }
    if (s.lava > 0) { s.lava -= dt; s.lb = (s.lb || 0) - dt; if (s.lb <= 0) { s.lb = rnd(.35, .8); const live = s.p.filter(p => !p.dead && !p.fin), p = live.length && pick(live); if (p) { const x = p.s + p.v * 1.75 + rnd(-6, 26), i = T.ix(x); if (T.kind[i] !== 'tunnel' && !T.stick[i] && !T.gap[i]) s.acts.push({ id: s.id++, k: 'lava', s: T.mod(x), d: rnd(-1, 1) * T.width(x) * .45, t: 0 }); } } }
    for (const a of s.acts) {
      a.t += dt; acting(s, a, dt);
      if (a.k === 'lava') { if (a.t >= 1.75 && !a.hot) { a.hot = 1; blast(s, a.s, a.d, 0, 5.2, 30, null, 'lava'); } if (a.hot && a.t < 6) { for (const p of s.p) if (!p.dead && p.h < 1.2 && abs(T.gapTo(a.s, p.s)) < 3.4 && abs(p.d - a.d) < 3.2) { p.burn = (p.burn || 0) - dt; if (p.burn <= 0) { p.burn = .25; hurt(s, p, 3.5, null); } } } if (a.t > 6.5) a.x = 1; }
      if (a.k === 'pillar') { if (a.t > 1.5 && !a.down) { a.down = 1; s.open[a.ramp] = 1; s.quake = .8; s.ev.push({ k: 'crash', s: a.s, d: a.d }); } if (a.down) for (const p of s.p) if (!p.dead && p.h < 2.4) { const g = T.gapTo(p.s, a.s); if (g > -1 && g < 2.5 + p.v * dt && abs(p.d - a.d) < a.w / 2) { p.d += Math.sign(p.d - a.d || 1) * dt * 40; if (p.v > 30) hurt(s, p, 18, null, { spin: .8, slow: .4 }); p.v = Math.min(p.v, 24); } } }
      if (a.k === 'rex') { // it runs with the pack, weaves at whoever is close, and stamps
        let tg = null, bd = 1e9; for (const p of s.p) { if (p.dead || p.fin) continue; const g = T.gapTo(a.s, p.s); if (g > -30 && g < 140 && abs(g) < bd) { bd = abs(g); tg = p; } } const g = tg ? T.gapTo(a.s, tg.s) : 0; if (a.t < .8 && !a.bye) { a.v = 20; a.d += -a.side * dt * 30; } else if (a.bye) { a.bye += dt; a.d += a.side * dt * 22; a.v = Math.max(30, a.v - 20 * dt); if (a.bye > 2.2) a.x = 1; } else { const want = tg ? cl(tg.v * 1.0 + (g > 6 ? 9 : g < -4 ? -16 : 0), 26, 74) : 40; a.v += (want - a.v) * Math.min(1, dt * 1.6); const wd = T.width(a.s) / 2 - 2; if (tg) a.d += cl(tg.d - a.d, -1, 1) * dt * 7.5; a.d = cl(a.d, -wd, wd); }
        a.s = T.mod(a.s + a.v * dt); a.bite = Math.max(0, a.bite - dt); if (!a.bye && (T.gapTo(a.end, a.s) > 0 && T.gapTo(a.end, a.s) < 200 || a.t > 24)) a.bye = .01; const st = Math.floor(a.t * 3.1); if (st !== a.st) { a.st = st; s.ev.push({ k: 'stomp', s: a.s, d: a.d }); }
        if (a.bite <= 0 && a.t > .7) for (const p of s.p) if (!p.dead && p.h < 6 && abs(T.gapTo(a.s + 2, p.s)) < 5 && abs(p.d - a.d) < 3.1) { a.bite = 1.3; if (p.sh > 0) { shoo(s, a, 60); } if (hurt(s, p, 26, null, { spin: .9, up: 8, push: Math.sign(p.d - a.d || 1) * 12, slow: .7 })) say(s, p, 'Chomp!', '#ff8a5c'); s.ev.push({ k: 'roar', s: a.s, d: a.d }); break; }
      }
    }
    s.acts = s.acts.filter(a => !a.x);
  }

  // ---------- driving ----------
  function drive(s, p, dt) {
    const T = s.T, r = G.RIDES[p.ride], i = p.in, x = T.ix(p.s), kr = T.kr[x], kv = T.kv[x], U = T.U[x], stick = T.stick[x], half = T.width(p.s) / 2, tun = T.kind[x] === 'tunnel'; p.safe = Math.max(0, p.safe - dt); p.sh = Math.max(0, p.sh - dt); p.hurt = Math.max(0, p.hurt - dt); p.kick = Math.max(0, p.kick - dt); p.off2 += dt; if (p.off2 > 5 && p.hp < r.hp * .6) p.hp += dt * 4;
    const steer = p.fin ? 0 : i.x, down = i.y > .55 && !r.fly; p.st += (steer - p.st) * Math.min(1, dt * (abs(steer) > abs(p.st) ? 10 : 14)); const spun = p.spin > 0; if (spun) { p.spin -= dt; if (p.spin <= 0) { p.spin = 0; p.yaw = p.th = cl(p.th, -.3, .3); } }
    // speed
    const wide = abs(p.d) - half, rough = wide > 0 && !p.air && !r.fly && !r.rough, human = s.p.filter(q => !q.bot && !q.dead), ref = human.length ? Math.max(...human.map(q => q.s)) : p.s; let top = r.top * (p.bot ? p.sk * (1 + cl((ref - p.s) / 900, -.1, .1)) : 1 + cl((s.p[0].s ? Math.max(...s.p.map(q => q.s)) - p.s : 0) / 2600, 0, .07));
    for (const q of s.p) if (q !== p && !q.dead) { const g = T.gapTo(p.s, q.s); if (g > 4 && g < 26 && abs(q.d - p.d) < 2.4) { top *= 1.055; p.slip = 1; break; } else p.slip = 0; }
    p.on = i.b && p.bo > (p.on ? 0 : .06) && !spun && !p.fin ? 1 : 0; if (p.on) { p.bo = Math.max(0, p.bo - dt * .3); top *= 1.36; } if (p.kick > 0) top = Math.max(top, r.top * 1.42); if (rough) top *= .62; if (p.fin) top = 34; const boosted = p.on || p.kick > 0;
    let a = p.v < top ? r.acc * (boosted ? 2.1 : 1) * (1.05 - p.v / (top * 1.05)) + 3 : -(p.v - top) * (rough ? 2.2 : 1.1); if (down && !p.air) a = -52; if (spun) a = -14; if (!p.air) a -= T.T[x][1] * GRAV * .32; p.v = Math.max(down ? 9 : 0, p.v + a * dt);
    // steering: the road's bend is partly followed for you, less so in a drift
    const ds = p.v * cos(p.th) / Math.max(.35, 1 - kr * p.d), help = p.bot ? .9 : (p.dr ? .42 : .62) + (p.kid ? .22 : 0), bend = kr * ds; const wantDrift = i.d && !p.air && !spun && p.v > 24 && !p.fin;
    if (!p.dr && wantDrift && abs(p.st) > .3) { p.dr = Math.sign(p.st); p.ch = 0; } if (p.dr && (!wantDrift || abs(p.yaw) < .02 && p.ch > .4 && p.st * p.dr < -.6)) { const lv = p.ch > 2.1 ? 3 : p.ch > 1.15 ? 2 : p.ch > .45 ? 1 : 0; if (lv && !wantDrift) { p.kick = Math.max(p.kick, .35 + lv * .38); p.bo = Math.min(1, p.bo + lv * .09); s.ev.push({ k: 'drift', p: p.id, lv }); } p.dr = 0; p.ch = 0; }
    const sp = cl(p.v / 30, .25, 1) * lerp(1, .8, cl((p.v - 40) / 50, 0, 1)); let w = p.st * r.turn * sp * (p.air && !r.fly ? .35 : 1); if (p.dr) { w = r.turn * sp * (p.dr * .62 + p.st * .78); p.ch += dt * (.55 + .6 * cl(p.st * p.dr + .3, 0, 1)); }
    if (spun) { p.th += -bend * dt * .9 - p.th * dt * 1.5; } else { p.yaw += (w - bend * (1 - help)) * dt; if (abs(p.st) < .2 || p.dr === 0) p.yaw -= p.yaw * Math.min(1, dt * (abs(p.st) < .15 ? 3.4 : 1.15)); p.yaw = cl(p.yaw, p.dr ? -.95 : -.62, p.dr ? .95 : .62); const slipA = p.yaw - p.th; p.th += slipA * Math.min(1, dt * r.grip * (p.dr ? .3 : p.air ? .25 : 1)); if (p.dr) p.v -= abs(slipA) * dt * 9; }
    p.s += ds * dt; p.d += (p.v * sin(p.th) + p.m) * dt; p.m *= Math.exp(-dt * 4.2);
    if (r.fly && !stick) p.d += p.st * dt * (p.ride === 'whirl' ? 7 : 2);
    // the edges
    const lim = half + (T.kind[x] === 'bridge' || tun || stick ? -.8 : OUT) - r.r * .5; if (abs(p.d) > lim) { const sd = Math.sign(p.d), into = sd * (p.v * sin(p.th) + p.m); p.d = sd * lim; if (into > 0) { p.th = -sd * abs(p.th) * .25; p.yaw = lerp(p.yaw, -sd * .08, .5); p.m = -sd * Math.min(6, into * .4); if (into > 9) { p.v *= 1 - cl(into / 90, 0, .35); s.ev.push({ k: 'scrape', p: p.id, z: 1 }); if (into > 17) hurt(s, p, 4, null); } else { p.v *= 1 - dt * .35; if (R() < dt * 14) s.ev.push({ k: 'scrape', p: p.id, z: 0 }); } } }
    // up and down
    const gr = ground(s, p.s, p.d), gap = T.gap[T.ix(p.s)];
    if (r.fly) { const [lo, hi, rate] = r.fly, top2 = tun ? 5 : stick ? 5 : hi; p.fh = cl(p.fh - (p.fin ? 0 : i.y) * dt * rate, lo, top2); if (abs(i.y) < .1) p.fh += (3 - p.fh) * dt * .25; const want = Math.max(p.fh, gr + 1.2); p.vh += ((want - p.h) * 26 - p.vh * 8) * dt; p.h += p.vh * dt; p.air = 0; trick(s, p, i, dt, r, 1); }
    else if (stick) { p.h += (gr - p.h) * Math.min(1, dt * 14); p.vh = 0; p.air = 0; }
    else if (p.air) { p.vh += (-GRAV * U[1] - kv * ds * ds * .8) * dt; p.h += p.vh * dt; p.at = (p.at || 0) + dt; trick(s, p, i, dt, r); if (p.h <= gr && !gap) land(s, p, gr, r); else if (p.h < -11) { s.ev.push({ k: 'splash', p: p.id, s: p.s, d: p.d }); fall(s, p); } }
    else { const lift = kv * ds * ds + GRAV * U[1] * 1.25, sl = slope(s, p.s, p.d, ds); if (gap && gr <= 0 || lift < 0 || p.h > gr + .35) { p.air = 1; p.at = 0; p.vh = Math.max(p.vh, 0) * 1; } else { p.vh = sl * .92; p.h = gr; if (p.vh < 0) p.vh = 0; } }
  }
  // A taunt straight after a good hit pays in boost.
  G.TAUNTS = ['Ha ha!', 'Too slow!', 'Bye bye!', 'Catch me!', 'Nice try!', 'Beep beep!', 'Eat my dust!', 'Wheee!'];
  function taunt(s, p) { if (s.t - (p.tt || -9) < 2.2 || p.dead || p.spin > 0) return; p.tt = s.t; const good = s.t - (p.got ?? -9) < 3; s.ev.push({ k: 'taunt', p: p.id, n: Math.floor(R() * G.TAUNTS.length), z: good ? 1 : 0 }); if (good) { p.got = -9; p.bo = Math.min(1, p.bo + .22); p.kick = Math.max(p.kick, .7); say(s, p, 'Taunt boost!', '#ffd34d'); } }
  function trick(s, p, i, dt, r, fly) {
    if (p.tr) { p.tk += dt / (fly ? .7 : .62 / (r.stunt || 1) ** .5); if (p.tk >= 1) { p.tk = 0; p.tn++; const big = (r.stunt || 1); p.bo = Math.min(1, p.bo + (fly ? .06 : .2 * big)); s.ev.push({ k: 'trick', p: p.id, n: p.tn }); say(s, p, ['', 'Barrel roll', 'Barrel roll', 'Front flip', 'Back flip', 'Full spin'][p.tr] + (p.tn > 1 && !fly ? ' x' + p.tn : '') + '!', '#7dffb0'); p.tr = 0; if (fly) { p.tn = 0; p.cool = 1.6; } } }
    p.cool = Math.max(0, (p.cool || 0) - dt); if (!p.tr && (i.d && !p.id0 || i.d && !fly && p.tn > 0) && (fly ? !p.cool : p.h > .5)) { p.tr = i.x < -.4 ? 1 : i.x > .4 ? 2 : i.y < -.4 ? 3 : i.y > .4 ? 4 : fly ? 2 : 5; p.tk = 0; if (fly) p.m += p.tr === 1 ? -16 : p.tr === 2 ? 16 : 0; }
  }
  function land(s, p, gr, r) { const hard = -p.vh; p.h = gr; p.vh = 0; p.air = 0; if (p.tr && p.tk > .12 && p.tk < .78) { p.v *= .72; p.spin = Math.max(p.spin, .45); say(s, p, 'Wobble!', '#ff8a5c'); } else if (p.tn) { p.kick = Math.max(p.kick, .5 + .4 * p.tn * (r.stunt || 1)); p.bo = Math.min(1, p.bo + .25 * p.tn); s.ev.push({ k: 'landed', p: p.id, n: p.tn }); say(s, p, 'Clean landing!', '#7dffb0'); } if (hard > 6) s.ev.push({ k: 'land', p: p.id, z: cl(hard / 20, 0, 1), s: p.s, d: p.d }); p.tr = 0; p.tk = 0; p.tn = 0; }
  function fall(s, p) { const T = s.T; let x = p.s; while (T.gap[T.ix(x)]) x += 2; p.s = x + 3; back(s, p); p.dead = .9; p.hid = 1; }
  function back(s, p) { const T = s.T, r = G.RIDES[p.ride]; let x = p.s; for (let k = 0; k < 80 && (T.gap[T.ix(x)] || T.gap[T.ix(x + 14)] || T.stick[T.ix(x)]); k++) x += 2; p.s = x; p.d = cl(p.d, -5, 5); p.h = r.fly ? 3 : 0; p.fh = 3; p.vh = 0; p.air = 0; p.yaw = p.th = p.m = p.st = 0; p.spin = p.dr = p.tr = p.tn = 0; p.v = r.top * .55; p.safe = 2.4; }
  function bump(s) {
    const T = s.T; for (let a = 0; a < s.p.length; a++) for (let b = a + 1; b < s.p.length; b++) {
      const p = s.p[a], q = s.p[b]; if (p.dead || q.dead) continue; const A = G.RIDES[p.ride], B = G.RIDES[q.ride], g = T.gapTo(p.s, q.s), L = (A.l + B.l) * .95, W = A.r + B.r, dd = q.d - p.d; if (abs(g) > L || abs(dd) > W || abs(p.h - q.h) > 2.4) continue; const side = Math.sign(dd || R() - .5), pen = W - abs(dd), mt = A.m + B.m, vr = p.v * sin(p.th) - q.v * sin(q.th), hit = Math.max(0, vr * side), nose = abs(g) > L * .72;
      if (nose) { const f = g > 0 ? p : q, l = g > 0 ? q : p, dv = f.v - l.v; if (dv > 0) { f.v -= dv * .55 * (l === q ? B.m : A.m) / mt * 1.2; l.v += dv * .5; if (dv > 14 || f.on) { if (hurt(s, l, 5 + dv * .3, f, { spin: f.on && dv > 16 ? .7 : 0 })) f.bo = Math.min(1, f.bo + .05); s.ev.push({ k: 'bash', s: l.s, d: (p.d + q.d) / 2, h: p.h, z: 1 }); } } }
      p.d -= side * pen * B.m / mt * .5; q.d += side * pen * A.m / mt * .5; if (hit > 1.5) { p.m -= side * (4 + hit * .7) * B.m / mt; q.m += side * (4 + hit * .7) * A.m / mt; if (hit > 5 && s.t - (p.bt || -1) > .4) { p.bt = q.bt = s.t; s.ev.push({ k: 'bash', s: p.s, d: (p.d + q.d) / 2, h: p.h, z: cl(hit / 20, .2, 1) }); const w = p.v * abs(sin(p.th)) > q.v * abs(sin(q.th)) ? p : q, l = w === p ? q : p; hurt(s, l, 3 + hit * .5 * G.RIDES[w.ride].m, w); if (w.sh > 0) hurt(s, l, 14, w, { spin: .8 }); } }
    }
  }
  function pickups(s, p) {
    const T = s.T, r = G.RIDES[p.ride], m = T.mod(p.s), near = (x, d, a, b) => abs(T.gapTo(x, m)) < a && abs(d - p.d) < b, low = p.h < (r.fly ? 9 : 2.6);
    if (low && p.h < 5) for (const [k, q] of T.pads.entries()) if (near(q.s, q.d, 4, 3.4 + r.r * .4) && s.t - (p['pad' + k] || -9) > 1) { p['pad' + k] = s.t; p.kick = Math.max(p.kick, 1.15); p.v = Math.max(p.v, r.top * 1.05); p.bo = Math.min(1, p.bo + .08); s.ev.push({ k: 'pad', p: p.id }); }
    if (low) T.spots.forEach((q, k) => { if (q.k === 'vents' && ready(s, k) && near(q.s, q.d, 3 + p.v * .02, 3.2 + r.r * .4)) setOff(s, k, p); });
    if (low) T.crates.forEach((q, k) => { if (!(s.got['c' + k] > s.t) && near(q.s, q.d, 2.6, 2 + r.r * .6)) { s.got['c' + k] = s.t + 3.5; s.ev.push({ k: 'crate', p: p.id, s: q.s, d: q.d }); if (!p.item) { const B = p.pl <= Math.max(1, s.p.length * .3) ? AHEAD : BEHIND, l = Object.keys(B).flatMap(x => Array(B[x]).fill(x)); p.item = pick(l); p.cnt = G.ITEMS[p.item].c; p.nx = s.t + rnd(.8, 3); } else p.bo = Math.min(1, p.bo + .15); } });
    T.stars.forEach((q, k) => { if (!(s.got['s' + k] > s.t) && near(q.s, q.d, 2.6, 1.7 + r.r * .5) && (abs(q.h - p.h - .8) < 3 || r.fly)) { s.got['s' + k] = s.t + 9; p.bo = Math.min(1, p.bo + .035); s.ev.push({ k: 'star', p: p.id, s: q.s, d: q.d }); } });
    if (low) T.fixes.forEach((q, k) => { if (!(s.got['f' + k] > s.t) && p.hp < r.hp && near(q.s, q.d, 3, 2.4 + r.r * .5)) { s.got['f' + k] = s.t + 12; p.hp = Math.min(r.hp, p.hp + r.hp * .4); s.ev.push({ k: 'fix', p: p.id }); say(s, p, 'Repaired!', '#8dff5a'); } });
  }

  // ---------- robots drive with the same controls people have ----------
  G.bot = (s, p) => {
    const T = s.T, r = G.RIDES[p.ride], o = { x: 0, y: 0, f: 0, w: 0, b: 0, d: 0, t: 0 }; if (p.dead || p.fin) return o; if (s.t - (p.got ?? -9) < 1.2 && sin(s.t * 3 + p.i) > .6) o.t = 1; const look = 14 + p.v * .55; let k = 0; for (let q = 1; q <= 6; q++) k += T.bend(p.s + look * q / 3) / 6; const half = T.width(p.s + look) / 2 - 2.6; let want = cl(k * 340, -half, half) * .75 + p.off * .55;
    let pull = 0; for (const c of T.pads) { const g = T.gapTo(p.s, c.s); if (g > 6 && g < 70 && abs(c.d - p.d) < 9) { want = c.d; pull = 1; } } if (!p.item) for (const [i, c] of T.crates.entries()) { const g = T.gapTo(p.s, c.s); if (g > 6 && g < 75 && !(s.got['c' + i] > s.t + 1) && abs(c.d - p.d) < 5) { want = c.d; pull = 1; } } if (p.hp < r.hp * .5) for (const c of T.fixes) { const g = T.gapTo(p.s, c.s); if (g > 6 && g < 90) { want = c.d; pull = 1; } }
    for (const q of T.ramps) if (s.open[q.id] && q.w < 15) { const g = T.gapTo(p.s, q.s); if (g > 10 && g < 80 && abs(q.d - p.d) < 8 && (p.i + q.id) % 2) want = q.d; }
    const dodge = (x, d, w) => { const g = T.gapTo(p.s, x); if (g > 2 && g < 12 + p.v * .8 && abs(p.d + (want - p.d) * .5 - d) < w) want = d + Math.sign(p.d - d || p.off) * (w + 1.6); }; if (p.h < 3) { for (const b of s.shots) if (b.k === 'mine' || b.k === 'banana') dodge(b.s, b.d, 3); for (const a of s.acts) { if (a.k === 'lava') dodge(a.s, a.d, 5); if (a.k === 'pillar' && a.down) dodge(a.s, a.d, a.w / 2 + 1); if (a.k === 'rex') dodge(a.s, a.d, 5); if (a.k === 'fall') dodge(a.s, a.d, a.w / 2 + 1); if (a.k === 'rock' && a.t > 0) dodge(a.s, a.d, 3); } }
    want = cl(want, -half, half); const e = want - p.d, aim = cl(e / Math.max(9, look * .75), -.4, .4); o.x = cl((aim - p.yaw) * 4.2 + (T.bend(p.s + 8) * p.v * .1) / r.turn, -1, 1); if (abs(k) > .0125 && p.v > 45 && !p.air && !r.fly && (p.i + Math.floor(p.s / 160)) % 3) { o.d = p.ch < 1.4 ? 1 : 0; }
    if (p.air && p.h > 1.6 && p.vh > 2 && (p.i + Math.floor(s.t)) % 2) { o.d = p.tn < 1 ? 1 : 0; o.y = p.i % 2 ? -1 : 1; } if (r.fly) { const c = 2.6 + sin(s.t * .7 + p.i * 2) * 1.6; o.y = cl((p.h - c) * .4, -1, 1); }
    o.b = abs(k) < .011 && p.bo > (p.on ? .05 : .35 + (p.i % 3) * .15) ? 1 : 0; const front = s.p.some(q => { const g = T.gapTo(p.s, q.s); return q !== p && !q.dead && g > 4 && g < 60 && abs(q.d - p.d) < 3; }) || s.acts.some(a => a.k === 'rex' && T.gapTo(p.s, a.s) > 4 && T.gapTo(p.s, a.s) < 60); o.f = (front || (p.i + Math.floor(p.s / 700)) % 3 === 0 && aimSpot(s, p, 60) >= 0) && p.heat < .8 && sin(s.t * 1.7 + p.i * 3) > -.35 ? 1 : 0;
    if (p.item && s.t > p.nx) { const back = s.p.some(q => { const g = T.gapTo(q.s, p.s); return q !== p && g > 3 && g < 40; }), far = s.p.some(q => { const g = T.gapTo(p.s, q.s); return q !== p && !q.dead && g > 8 && g < 150; }); const use = p.item === 'mine' || p.item === 'banana' ? back : p.item === 'shield' ? p.hurt > 0 || p.hp < r.hp * .6 : p.item === 'laser' ? front : p.item === 'grenade' ? s.p.some(q => { const g = T.gapTo(p.s, q.s); return q !== p && g > 22 && g < 55; }) : far; if (use || s.t > p.nx + 9) { o.w = 1; p.nx = s.t + rnd(1.2, 3.2); } }
    return o;
  };

  // ---------- one tick ----------
  const NONE = { x: 0, y: 0, f: 0, w: 0, b: 0, d: 0, t: 0 };
  // inp[id] = { x, y: stick, f: guns, w: weapon, b: boost, d: drift or stunt, t: taunt }
  G.step = (s, inp, dt) => {
    if (s.wait > 0) { const a = Math.ceil(s.wait), b = Math.ceil(s.wait -= dt); if (a !== b) { if (s.wait <= 0) { s.wait = 0; s.ev.push({ k: 'go' }); for (const p of s.p) { const i = inp[p.id]; if (p.bot ? R() < .5 : i && i.b && (p.rev || 9) < .55) { p.kick = 1; p.v = 26; say(s, p, 'Perfect start!', '#7dffb0'); } } } else if (b <= 3) s.ev.push({ k: 'count', n: b }); } for (const p of s.p) { const i = inp[p.id]; p.rev = i && i.b ? (p.rev || 0) + dt : 0; } if (s.wait > 0) return; }
    s.t += dt; world(s, dt);
    for (const p of s.p) {
      Object.defineProperty(p, 'in', { value: p.bot || p.auto ? G.bot(s, p) : inp[p.id] || NONE, enumerable: false, configurable: true, writable: true }); const w = p.in.w && !p.iw; p.iw = p.in.w ? 1 : 0;
      if (p.dead > 0) { p.dead -= dt; if (p.dead <= 0) { p.dead = 0; if (!p.hid) { p.hp = G.RIDES[p.ride].hp; back(s, p); } p.hid = 0; s.ev.push({ k: 'back', p: p.id }); } continue; }
      const L0 = lapOf(s, p); drive(s, p, dt); if (p.dead) continue; p.id0 = p.in.d ? 1 : 0; pickups(s, p); if (w && !p.spin && !p.fin) fire(s, p); if (p.in.t && !p.it) taunt(s, p); p.it = p.in.t ? 1 : 0; guns(s, p, dt); laser(s, p, dt); const L1 = lapOf(s, p);
      if (L1 > L0 && L1 > 1 && !p.fin) { const lt = s.t - p.lt; p.lt = s.t; if (L1 > p.best0) { } if (L1 > s.laps) { const n = s.p.filter(q => q.fin).length; p.fin = n + 1; p.ft = s.t; p.sh = 0; s.ev.push({ k: 'finish', p: p.id, n: n + 1 }); } else { s.ev.push({ k: 'lap', p: p.id, n: L1, last: L1 === s.laps ? 1 : 0, lt: Math.round(lt * 100) / 100 }); } }
    }
    bump(s); shots(s, dt); rank(s);
    const people = s.p.filter(p => !p.bot), done = people.length ? people.every(p => p.fin) : s.p.every(p => p.fin); if (s.p.some(p => p.fin)) { s.endT += dt; if ((done && s.endT > 2.6 && (s.dn = (s.dn || 0) + dt) > 2.6) || s.endT > 40) { let n = s.p.filter(p => p.fin).length; [...s.p].sort((a, b) => a.pl - b.pl).forEach(p => { if (!p.fin) p.fin = ++n; }); rank(s); s.over = 1; } }
    if (s.t > 600) s.over = 1;
  };
  // A guess at the next moment, for a phone waiting for news: machines drive on, shots fly on, nobody gets hurt.
  G.guess = (s, inp, dt) => {
    if (s.wait > 0) { s.wait = Math.max(.001, s.wait - dt); return; } s.t += dt; s.quake = Math.max(0, s.quake - dt); if (s.lava > 0) s.lava -= dt; const T = s.T, keep = s.ev; s.ev = [];
    for (const p of s.p) { if (p.dead > 0) { p.dead = Math.max(.01, p.dead - dt); continue; } Object.defineProperty(p, 'in', { value: inp[p.id] || NONE, enumerable: false, configurable: true, writable: true }); const was = p.hp; drive(s, p, dt); p.hp = was; if (p.dead) { p.dead = 0; p.hid = 0; } p.id0 = p.in.d ? 1 : 0; if (p.las > 0) p.las -= dt; }
    for (const b of s.shots) { b.t += dt; b.s += b.vs * dt; b.d += b.vd * dt; if (b.k !== 'rocket') { b.vh -= GRAV * dt; b.h += b.vh * dt; const g = ground(s, b.s, b.d) + (b.k === 'coconut' ? .42 : b.k === 'grenade' ? .35 : .02); if (b.h < g) { b.h = g; b.vh = 0; } } }
    for (const a of s.acts) { a.t += dt; if (a.k === 'rex') a.s = T.mod(a.s + a.v * dt); if (a.k === 'rock' && a.t > 0) { a.vh -= GRAV * dt; a.h = Math.max(a.r * .7, a.h + a.vh * dt); a.d += a.vd * dt; } } s.ev = keep;
  };
  G.result = s => Object.fromEntries(s.p.map(p => [p.id, ([100, 80, 65, 50, 40, 30, 20, 10][p.pl - 1] || 5) + Math.min(9, p.ko)]));
})();
