// Princess Adventure: the rules of the arcade in her castle. The host keeps one game that all phones play in together; whoever comes later simply joins in, and whoever leaves is not missed.
// Nobody is ever out: bumping into somebody bigger is a bounce, or a small new start.
'use strict';
(() => {
  const P = globalThis.PL, PI = Math.PI, C = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = v => Math.round(v * 100) / 100, live = p => !p.gone && !p.bot, num = v => typeof v === 'number' && isFinite(v) ? v : 0, R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = L => L[Math.floor(R() * L.length)];
  // ---------- the glitter snakes ----------
  // How big the numbers are: up to twenty, up to a hundred, up to a thousand. eat: what a berry and a star are worth, king: how big King Loopy is.
  const N = P.SNK = { R: 23, FOOD: 46, BOTS: 9, LEN: 200, SOFT: 2.4, SPEED: 4.5, LV: [{ start: 2, eat: [1, 2], king: 19, small: [1, 3], big: [6, 13], few: 7 }, { start: 10, eat: [1, 10], king: 99, small: [2, 14], big: [22, 80] }, { start: 100, eat: [10, 100], king: 999, small: [20, 140], big: [220, 800] }] };
  // Where berry i lies the g-th time. Every phone works it out for itself, so only the small counters have to travel.
  P.snkFood = (n, i, g) => { let s = (n * 7919 + i * 104729 + g * 1299709 + 12345) >>> 0; const f = () => { s = Math.imul(s ^ (s >>> 15), 2246822519) >>> 0; s = Math.imul(s ^ (s >>> 13), 3266489917) >>> 0; return ((s ^= s >>> 16) >>> 0) / 4294967296; }, a = f() * PI * 2, d = Math.sqrt(f()) * (N.R - 1.6); return [Math.cos(a) * d, Math.sin(a) * d, i % 8 === 0 ? 1 : 0]; };
  // How long a snake with this number is, in balls.
  P.snkLen = (n, lv) => { const q = n / N.LV[lv].king; return Math.round(C(5 + 26 * Math.pow(Math.min(1.6, q), .62), 5, 38)); };
  P.snkFat = (n, lv) => .36 + .34 * Math.pow(Math.min(1.7, n / N.LV[lv].king), .55);
  const far = (a, d = 7) => { for (let k = 0; k < 30; k++) { const w = R() * PI * 2, q = Math.sqrt(R()) * (N.R - 3), x = Math.cos(w) * q, z = Math.sin(w) * q; if (Object.values(a.S).every(s => Math.hypot(s.x - x, s.z - z) > d) || k > 24) return [x, z]; } };
  const say = (a, ...e) => { a.E.push([++a.en, ...e]); if (a.E.length > 14) a.E.shift(); };
  // A new small or big friend, made to fit whoever plays: there is always somebody that each player is bigger than.
  const bot = (a, b) => { const L = N.LV[a.lv], S = Object.values(a.S), me = S.length ? pick(S).n : L.start, small = a.B.filter(q => q !== b && !q.k && S.some(s => s.n > q.n)).length < (L.few || 5) || me + 1 >= L.king; let n = small ? ri(Math.min(L.small[0], Math.max(1, me - 1)), Math.max(1, Math.min(L.small[1] + Math.floor(me * .15), me - 1))) : Math.min(L.king - 1, Math.max(me + 1, ri(...L.big))); const p = far(a); Object.assign(b, { n, x: p[0], z: p[1], a: R() * PI * 2, w: 0, g: (b.g || 0) + 1, sk: ri(0, 9), sf: a.t + .8 }); return b; };
  P.ARCS = { snake: {
    make(a) { a.F = Array(N.FOOD).fill(0); a.B = []; a.S = {}; a.lv = a.lv | 0; for (let i = 0; i < N.BOTS; i++) a.B.push(bot(a, { i })); a.B.push({ i: N.BOTS, k: 1, n: N.LV[a.lv].king, x: 0, z: 0, a: 0, w: 0, g: 1, sk: 9, sf: 3 }); },
    enter(a, p, st) { const q = far(a, 8), L = N.LV[a.lv]; let n = L.start; const o = Object.values(a.S).map(s => s.n).sort((x, y) => x - y); if (o.length && a.t > 25) n = Math.max(n, Math.floor(o[0] / 2)); a.S[p.id] = { n, x: q[0], z: q[1], a: Math.atan2(q[0], q[1]), r: 1, c: 0, sf: a.t + 2, sk: (st.p.indexOf(p) + (st.ar || [0])[0]) % 8 }; },
    step(a, dt, st) {
      const L = N.LV[a.lv], S = Object.entries(a.S), M9 = S.map(s => s[1]);
      for (const b of a.B) {
        if (b.gone) continue; b.w -= dt; let sp = b.k ? 1.5 : 2.1, near = null, d9 = 6.5; for (const [id, s] of S) { const d = Math.hypot(s.x - b.x, s.z - b.z); if (d < d9) { d9 = d; near = [id, s]; } }
        if (b.w <= 0) { b.w = 1.2 + R() * 2.6; const q = b.k ? [Math.cos(R() * 6.3) * 9, Math.sin(R() * 6.3) * 9] : P.snkFood(a.n, ri(0, N.FOOD - 1), 0); b.to = Math.atan2(-(q[0] - b.x), -(q[1] - b.z)); }
        // Small ones wriggle away a little, big ones come and have a look, but only at players who are not so small any more.
        if (near && a.lv && !b.k) { const away = Math.atan2(near[1].x - b.x, near[1].z - b.z); if (near[1].n > b.n) { b.to = away; sp = 2.7; } else if (!near[1].soft && d9 < 5) { b.to = away + PI; sp = 3.1; } }
        if (Math.hypot(b.x, b.z) > N.R - 2.2) b.to = Math.atan2(b.x, b.z); let w = b.to - b.a; w = Math.atan2(Math.sin(w), Math.cos(w)); b.a += C(w, -dt * 2.6, dt * 2.6); b.x -= Math.sin(b.a) * sp * dt; b.z -= Math.cos(b.a) * sp * dt; const q = Math.hypot(b.x, b.z); if (q > N.R - .6) { b.x *= (N.R - .6) / q; b.z *= (N.R - .6) / q; }
      }
      // Somebody small is always to be found, also when everybody has grown.
      if ((a.ck = (a.ck || 0) + dt) > 2.5 && M9.length) { a.ck = 0; const low = Math.min(...M9.map(s => s.n)), L9 = a.B.filter(b => !b.k); if (L9.filter(b => b.n < low).length < 2) { const b = L9.filter(b => b.n >= low && M9.every(s => Math.hypot(s.x - b.x, s.z - b.z) > 9)).sort((x, y) => y.n - x.n)[0]; if (b) bot(a, b); } }
      return a.t > N.LEN;
    },
    msg(a, p, m, st) {
      const s = a.S[p.id], L = N.LV[a.lv]; if (!s || (m.r | 0) !== s.r) return; s.x = C(num(m.x), -N.R, N.R); s.z = C(num(m.z), -N.R, N.R); s.a = num(m.a); if (a.ph !== 'play' || a.end) return;
      for (const q of Array.isArray(m.e) ? m.e.slice(0, 8) : []) { const i = q[0] | 0; if (i < 0 || i >= N.FOOD || a.F[i] !== (q[1] | 0)) continue; const f = P.snkFood(a.n, i, a.F[i]); if (Math.hypot(f[0] - s.x, f[1] - s.z) > 4.5) continue; a.F[i]++; s.n = Math.min(9999, s.n + L.eat[f[2]]); }
      const w = String(m.h || ''); if (!w || a.t < s.sf) return; const isB = w[0] === '#', o = isB ? a.B[+w.slice(1)] : a.S[w]; if (!o || o === s || o.gone || a.t < o.sf || isB && (m.g | 0) !== o.g || Math.hypot(o.x - s.x, o.z - s.z) > 16) return;
      if (s.n === o.n) { s.sf = a.t + 1; say(a, 'same', p.id, w, s.n, o.n); return; }
      const up = s.n > o.n, [big, bi, lo, li] = up ? [s, p.id, o, w] : [o, w, s, p.id];
      // A little one is never caught, only tickled.
      if ((up ? !isB && o.soft : s.soft || isB && a.lv < 1)) { s.sf = a.t + 1; if (!isB) o.sf = a.t + 1; say(a, 'boing', p.id, w, s.n, o.n); return; }
      const loB = up && isB, g = loB ? lo.n : Math.max(1, Math.floor(lo.n / 2)), n0 = big.n; if (!(isB && !up)) big.n = Math.min(9999, big.n + g); big.c = (big.c || 0) + 1; big.sf = a.t + .25; say(a, 'pop', bi, li, n0, g);
      if (loB && lo.k) { lo.gone = 1; a.win = p.id; P.arcEnd(a, 4.2); return; } if (loB) { bot(a, lo); return; } lo.n = Math.max(L.start, lo.n - g); lo.r++; const q = far(a, 8); lo.x = q[0]; lo.z = q[1]; lo.a = Math.atan2(q[0], q[1]); lo.sf = a.t + 2.4;
    },
    view: a => ({ F: a.F, B: a.B.map(b => b.gone ? 0 : [r2(b.x), r2(b.z), r2(b.a), b.n, b.g, b.sk]), S: Object.entries(a.S).map(([id, s]) => [id, r2(s.x), r2(s.z), r2(s.a), s.n, s.r, s.sk, s.soft]) }),
    score: s => s.n
  } };
  // ---------- the star slingshot ----------
  // Prices go by tens. WING: what a pair costs, and how many flaps it has.
  P.SLG = { V0: 15, STEP: 3.6, POW: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100], WING: [[0, 1], [20, 2], [50, 3], [100, 4], [160, 5], [250, 6]], FLY: 5 };
  // Everybody pulls, everybody flies, everybody spends stars; whoever is slow is waited for a little.
  P.ARCS.sling = {
    make(a) { a.L = 1; a.sg = 'aim'; a.sT = 0; },
    enter(a, p) { a.S[p.id] = { x: 0, y: 1.9, s: 0, h: 0, w: 0, t: 0, rd: a.sg === 'aim' ? 0 : 1 }; },
    step(a, dt) {
      const L = Object.values(a.S), n = L.length, all = L.every(s => s.rd), some = L.some(s => s.rd); a.sT += dt; a.wait = some ? (a.wait || 0) + dt : 0; if (!n) return false;
      const end = a.sg === 'aim' ? all && a.sT > .4 || n > 1 && a.wait > 9 : a.sg === 'fly' ? all && a.sT > 1 || a.sT > 75 : all && a.sT > .5 || n > 1 && a.wait > 14; if (!end) return false;
      if (a.sg === 'fly') for (const s of L) { s.t += s.s; s.s = 0; } if (a.sg === 'shop' && a.L >= P.SLG.FLY) return true; const was = a.sg; a.sg = { aim: 'fly', fly: 'shop', shop: 'aim' }[was]; if (was === 'shop') a.L++; a.sT = 0; a.wait = 0; for (const s of L) { s.rd = 0; if (a.sg !== 'fly') { s.x = 0; s.y = 1.9; } } return false;
    },
    msg(a, p, m) { const s = a.S[p.id]; if (!s || (m.l | 0) !== a.L || a.ph !== 'play') return; if (m.rd && m.pw && a.sg !== 'aim' || m.rd && !m.pw && a.sg === 'aim') return; if (m.y !== undefined && a.sg === 'fly') { s.x = C(num(m.x), -4, 4); s.y = C(num(m.y), 0, 9999); s.s = C(m.s | 0, 0, 999); s.h = Math.max(s.h, C(m.h | 0, 0, 9999)); s.w = C(m.w | 0, 0, 9); } if (m.rd) s.rd = 1; },
    // Little ones and whoever is behind find more rainbows on the way.
    view: a => { const L = Object.entries(a.S), top = Math.max(...L.map(q => q[1].t)); return { L: a.L, sg: a.sg, S: L.map(([id, s]) => [id, r2(s.x), r2(s.y), s.s, s.h, s.w, s.rd, s.t + s.s, s.soft || L.length > 1 && s.t < top * .7 ? 1 : 0]) }; },
    score: s => s.t + s.s
  };
  // ---------- the star band ----------
  // Everybody plays the same tune together, each on an instrument of their own. All tunes are old and free: note, octave and how many beats, then the chords, bar by bar.
  const BAND = P.BAND = { INS: 4, SONGS: [
    { k: 'twinkle', name: 'Twinkle, Twinkle, Little Star', by: 'an old French tune', bpm: 96, bar: 4, rep: 2, mel: 'c5 c5 g5 g5 a5 a5 g5:2 f5 f5 e5 e5 d5 d5 c5:2 g5 g5 f5 f5 e5 e5 d5:2 g5 g5 f5 f5 e5 e5 d5:2 c5 c5 g5 g5 a5 a5 g5:2 f5 f5 e5 e5 d5 d5 c5:2', ch: 'C F-C F-C G-C C-F C-G C-F C-G C F-C F-C G-C' },
    { k: 'jacques', name: 'Brother John', by: 'an old French tune', bpm: 104, bar: 4, rep: 2, mel: 'c5 d5 e5 c5 c5 d5 e5 c5 e5 f5 g5:2 e5 f5 g5:2 g5:.5 a5:.5 g5:.5 f5:.5 e5 c5 g5:.5 a5:.5 g5:.5 f5:.5 e5 c5 c5 g4 c5:2 c5 g4 c5:2', ch: 'C C C C C C C-G C-G' },
    { k: 'ode', name: 'Ode to Joy', by: 'Beethoven', bpm: 108, bar: 4, rep: 1, mel: 'e5 e5 f5 g5 g5 f5 e5 d5 c5 c5 d5 e5 e5:1.5 d5:.5 d5:2 e5 e5 f5 g5 g5 f5 e5 d5 c5 c5 d5 e5 d5:1.5 c5:.5 c5:2 d5 d5 e5 c5 d5 e5:.5 f5:.5 e5 c5 d5 e5:.5 f5:.5 e5 d5 c5 d5 g4:2 e5 e5 f5 g5 g5 f5 e5 d5 c5 c5 d5 e5 d5:1.5 c5:.5 c5:2', ch: 'C G C C-G C G C G-C G-C G-C G-Am D-G C G C G-C' },
    { k: 'lullaby', name: 'Lullaby', by: 'Brahms', bpm: 84, bar: 3, up: 1, rep: 1, mel: 'e5:.5 e5:.5 g5:2 e5:.5 e5:.5 g5:2 e5:.5 g5:.5 c6 b5 a5 a5 g5 d5:.5 e5:.5 f5 d5 d5:.5 e5:.5 f5:2 d5:.5 f5:.5 b5:.5 a5:.5 g5 b5 c6:2 c5:.5 c5:.5 c6:2 a5:.5 f5:.5 g5:2 e5:.5 c5:.5 f5 g5 a5 g5:2 c5:.5 c5:.5 c6:2 a5:.5 f5:.5 g5:2 e5:.5 c5:.5 f5 e5 d5 c5:2', ch: 'C C C C G G G C F C G C F C G C' },
    { k: 'spring', name: 'Spring', by: 'Vivaldi', bpm: 104, bar: 4, up: 1, rep: 2, mel: 'c5 e5 e5 e5 d5:.5 c5:.5 g5:3 g5:.5 f5:.5 e5 e5 e5 d5:.5 c5:.5 g5:3 g5:.5 f5:.5 e5 f5:.5 g5:.5 f5 e5 d5:3 c5 e5 e5 e5 d5:.5 c5:.5 g5:3 g5:.5 f5:.5 e5 f5:.5 g5:.5 f5 d5 c5:3', ch: 'C C C C C-F G C C C-G C' },
    { k: 'minuet', name: 'Minuet', by: 'Petzold', bpm: 112, bar: 3, rep: 1, mel: 'd6 g5:.5 a5:.5 b5:.5 c6:.5 d6 g5 g5 e6 c6:.5 d6:.5 e6:.5 f#6:.5 g6 g5 g5 c6 d6:.5 c6:.5 b5:.5 a5:.5 b5 c6:.5 b5:.5 a5:.5 g5:.5 f#5 g5:.5 a5:.5 b5:.5 g5:.5 a5:3 d6 g5:.5 a5:.5 b5:.5 c6:.5 d6 g5 g5 e6 c6:.5 d6:.5 e6:.5 f#6:.5 g6 g5 g5 c6 d6:.5 c6:.5 b5:.5 a5:.5 b5 c6:.5 b5:.5 a5:.5 g5:.5 a5 b5:.5 a5:.5 g5:.5 f#5:.5 g5:3', ch: 'G G C G Am G D D G G C G Am G D G' },
    { k: 'cancan', name: 'Can-can', by: 'Offenbach', bpm: 126, bar: 4, rep: 2, mel: 'c5:2 d5:.5 f5:.5 e5:.5 d5:.5 g5 g5 g5:.5 a5:.5 e5:.5 f5:.5 d5 d5 d5:.5 f5:.5 e5:.5 d5:.5 c5:.5 c6:.5 b5:.5 a5:.5 g5:.5 f5:.5 e5:.5 d5:.5 c5:2 d5:.5 f5:.5 e5:.5 d5:.5 g5 g5 g5:.5 a5:.5 e5:.5 f5:.5 d5 d5 d5:.5 f5:.5 e5:.5 d5:.5 c5 g5 c5:2', ch: 'C C G C C C G C' }
  ] };
  // How many places to tap, how much time between two stars at least, how long a star travels, and how early or late still counts.
  BAND.LV = [{ n: 3, gap: .58, go: 2.2, win: .42 }, { n: 4, gap: .42, go: 1.9, win: .32 }, { n: 5, gap: .24, go: 1.7, win: .24 }];
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, songs = {};
  // One tune, ready to play: T: [when, how long, which note, lane or -1 for the ones that play by themselves, beat of the bar], H: the chords, len: seconds.
  P.bandSong = (i, lv) => songs[i + '_' + lv] = songs[i + '_' + lv] || (() => {
    const q = BAND.SONGS[i], L = BAND.LV[lv], sp = 60 / q.bpm, up = q.up || 0, lead = q.bar * (q.bpm > 100 && q.bar < 4 ? 2 : 1) + up; let b = 0; const M = q.mel.split(' ').map(t => { const [n, d] = t.split(':'), m = 12 * (+n.slice(-1) + 1) + PC[n[0]] + (n[1] === '#' ? 1 : 0), r = [b, +(d || 1), m, n.slice(0, -1).toUpperCase()]; b += r[1]; return r; }), beats = b, set = [...new Set(M.map(r => r[2]))].sort((x, y) => x - y), T = [], H = []; let last = -9, n = 0;
    for (let r = 0; r < q.rep; r++) { for (const [at, d, m, nm] of M) { const x = (lead - up + r * beats + at) * sp, on = (at + (up ? q.bar - up : 0)) % 1 < .01, tap = x - last >= L.gap - .001 && (on || lv > 1); if (tap) { last = x; n++; } T.push([x, d * sp, m, tap ? Math.min(L.n - 1, Math.floor(set.indexOf(m) / set.length * L.n)) : -1, Math.floor((at - up + q.bar * 4) % q.bar) + 1, nm]); } q.ch.split(' ').forEach((c, j) => c.split('-').forEach((k, l, a) => H.push([(lead + r * beats + (j + l / a.length) * q.bar) * sp, q.bar / a.length, k]))); }
    return { ...q, i, sp, lead, T, H, n, L, len: (lead + beats * q.rep) * sp + 1.6 };
  })();
  P.ARCS.band = {
    make(a, st) { a.sg = 'pick'; a.sT = 0; a.so = ((st.ar || [])[2] | 0) % BAND.SONGS.length; },
    enter(a, p, st) { a.S[p.id] = { x: 0, i: Math.max(0, st.p.filter(live).indexOf(p)) % BAND.INS, t: 0, rd: a.sg === 'pick' ? 0 : 1 }; },
    step(a, dt) { const L = Object.values(a.S), all = L.length && L.every(s => s.rd), some = L.some(s => s.rd); a.sT += dt; if (a.sg === 'pick') { a.wait = some ? (a.wait || 0) + dt : 0; if (all && a.sT > .6 || a.wait > 12) { a.sg = 'play'; a.sT = 0; } return false; } return a.sT > P.bandSong(a.so, a.lv).len; },
    msg(a, p, m) { const s = a.S[p.id]; if (!s || a.ph !== 'play') return; if (m.i !== undefined) s.i = C(m.i | 0, 0, BAND.INS - 1); if (a.sg === 'pick') { if (m.so) { a.so = (a.so + (m.so > 0 ? 1 : BAND.SONGS.length - 1)) % BAND.SONGS.length; a.wait = 0; } if (m.rd) s.rd = 1; } else if (m.t !== undefined) s.t = C(m.t | 0, s.t, P.bandSong(a.so, a.lv).n); },
    view: a => ({ sg: a.sg, st: r2(a.sT), so: a.so, S: Object.entries(a.S).map(([id, s]) => [id, s.i, s.t, s.rd, s.soft]) }),
    score: s => s.t
  };
  // ---------- the sky trail ----------
  // Everybody runs and jumps along the same path of floating islands, each on their own phone: the host only passes on who is where. Whoever is at the portal waits a little for the others.
  P.ARCS.trail = {
    make(a) { a.sg = 'run'; },
    enter(a, p, st) { a.S[p.id] = { x: (st.p.filter(live).indexOf(p) % 5 - 2) * .7, y: 0, z: 0, a: 0, m: 0, g: 0, f: 0 }; },
    step(a, dt) { const L = Object.values(a.S), n = L.filter(s => s.f).length; a.w = n ? (a.w || 0) + dt : 0; return n && (n === L.length ? a.w > 2.2 : a.w > 50) || a.t > 420; },
    msg(a, p, m) { const s = a.S[p.id]; if (!s || a.ph !== 'play') return; if (m.z !== undefined) { s.x = C(num(m.x), -30, 30); s.y = C(num(m.y), -20, 60); s.z = C(num(m.z), -400, 12); s.a = num(m.a); s.m = C(m.m | 0, 0, 3); s.g = C(m.g | 0, s.g, 999); } if (m.f) s.f = 1; },
    view: a => ({ S: Object.entries(a.S).map(([id, s]) => [id, r2(s.x), r2(s.y), r2(s.z), r2(s.a), s.m, s.g, s.f, s.soft]) }),
    score: s => s.g
  };
  // ---------- the jelly jar ----------
  // Everybody has a jar of their own; the host only keeps the numbers. A big jelly sends the others a rainbow one, which goes with everything.
  P.JELLY = { LEN: 180 };
  const own = (k, len, big) => P.ARCS[k] = {
    make(a, st) { a.r = (st.ar || [])[Object.keys(P.ARCS).indexOf(k)] | 0; },
    enter(a, p) { a.S[p.id] = { s: 0, b: 0, w: 0 }; },
    step(a) { return a.t > len; },
    msg(a, p, m) { const s = a.S[p.id]; if (!s || a.ph !== 'play') return; if (m.s !== undefined) s.s = C(m.s | 0, s.s, 99999); if (m.b !== undefined) s.b = C(m.b | 0, s.b, big); if (m.g && a.t > (s.w || 0)) { s.w = a.t + 4; if (Object.keys(a.S).length > 1) say(a, 'gift', p.id, s.b); } },
    view: a => ({ r: a.r, S: Object.entries(a.S).map(([id, s]) => [id, s.s, s.b, s.soft]) }),
    score: s => s.s
  };
  own('jelly', P.JELLY.LEN, 10);
  // ---------- rainbow tens ----------
  P.TENS = { LEN: 240 }; own('tens', P.TENS.LEN, 999);
  // ---------- crown road ----------
  P.ROAD = { LEN: 180 }; own('road', P.ROAD.LEN, 9999);
  // ---------- toy shelves ----------
  P.CUBBY = { LEN: 210 }; own('cubby', P.CUBBY.LEN, 999);
  // ---------- fly home ----------
  P.FLOCK = { LEN: 210 }; own('flock', P.FLOCK.LEN, 999);
  // ---------- present pop ----------
  P.SNIP = { LEN: 180 }; own('snip', P.SNIP.LEN, 999);
  // ---------- kingdom board ----------
  P.BOARD = { LEN: 300 }; own('board', P.BOARD.LEN, 9999);
  // ---------- rainbow run ----------
  P.RBRUN = { LEN: 170 }; own('rbrun', P.RBRUN.LEN, 9999);
  // ---------- petal words ----------
  P.PETAL = { LEN: 210 }; own('petal', P.PETAL.LEN, 999);
  // ---------- firefly path ----------
  P.GLOWP = { LEN: 210 }; own('glowp', P.GLOWP.LEN, 999);
  // ---------- royal runway ----------
  P.GOWN = { LEN: 210 }; own('gown', P.GOWN.LEN, 9999);
  // ---------- gem garden ----------
  P.GEMG = { LEN: 210 }; own('gemg', P.GEMG.LEN, 999);
  // ---------- hungry portal ----------
  P.PORTA = { LEN: 200 }; own('porta', P.PORTA.LEN, 999);
  // ---------- royal cafe ----------
  P.CAFE = { LEN: 220 }; own('cafe', P.CAFE.LEN, 999);
  // ---------- sky tower ----------
  P.TOWR = { LEN: 200 }; own('towr', P.TOWR.LEN, 999);
  // ---------- bubble friends ----------
  P.BUBB = { LEN: 210 }; own('bubb', P.BUBB.LEN, 999);
  // ---------- the castle cards ----------
  P.PEAKS = { LEN: 210 }; own('peaks', P.PEAKS.LEN, 999);
  // ---------- the moon tiles ----------
  P.MOONT = { LEN: 210 }; own('moont', P.MOONT.LEN, 999);
  // ---------- the secret word ----------
  P.SECW = { LEN: 220 }; own('secw', P.SECW.LEN, 999);
  // ---------- the flower square ----------
  P.SUDO = { LEN: 230 }; own('sudo', P.SUDO.LEN, 999);
  // ---------- frog hop ----------
  P.SFROG = { LEN: 190 }; own('sfrog', P.SFROG.LEN, 999);
  // ---------- one arcade for all games ----------
  const inn = (st, a) => st.p.filter(p => live(p) && !a.out[p.id]);
  P.arcOpen = (st, g, p) => { if (!P.ARCS[g] || st.beat || st.les || st.ask) return false; const a = st.arc; if (a) { delete a.out[p.id]; return true; } const w = (st.ar = Object.keys(P.ARCS).map((k, i) => (st.ar || [])[i] | 0))[Object.keys(P.ARCS).indexOf(g)] | 0; st.arc = { g, n: ++st.bn, by: p.id, t: 0, ph: 'play', out: {}, lv: Math.max(Math.min(2, w >> 1), st.p.filter(live).length > 2 ? 1 : 0), E: [], en: 0, S: {} }; P.ARCS[g].make(st.arc, st); return true; };
  P.arcEnd = (a, s) => { if (!a.end) a.end = a.t + s; };
  P.arcStep = (st, dt) => {
    const a = st.arc, G = P.ARCS[a.g], L = inn(st, a); a.t += dt; if (!L.length) { a.idle = (a.idle || 0) + dt; if (a.idle > (st.p.some(p => p.gone && !p.bot && !a.out[p.id]) ? 30 : .5)) st.arc = null; return; } a.idle = 0;
    for (const p of L) { if (!a.S[p.id]) G.enter(a, p, st); a.S[p.id].soft = p.kid || p.hero && L.length < 2 ? 1 : 0; } for (const id in a.S) if (!L.some(p => p.id === id)) delete a.S[id];
    if (a.ph === 'play') { if (G.step(a, dt, st)) P.arcEnd(a, 0); if (a.end && a.t >= a.end) { a.ph = 'end'; a.te = 0; a.top = L.map(p => [p.id, G.score(a.S[p.id])]).sort((x, y) => y[1] - x[1]); st.ar[Object.keys(P.ARCS).indexOf(a.g)]++; P.pay9(st, Math.min(8, 3 + L.length), L[0].id); } } else if ((a.te += dt) > 45) st.arc = null;
  };
  P.arcMsg = (st, p, m) => { const a = st.arc; if (!a || !live(p)) return; if (m.do === 'bye') { a.out[p.id] = 1; if (!inn(st, a).length) { st.arc = null; st.wt9 = st.t + 7; } return; } if (m.do === 'again') { if (a.ph === 'end' && a.te > 1) { const o = a.out; st.arc = null; P.arcOpen(st, a.g, p); if (st.arc) st.arc.out = o; } return; } if ((m.n | 0) === a.n && !a.out[p.id]) P.ARCS[a.g].msg(a, p, m, st); };
  // What all phones get: ten times a second, and small.
  P.arcView = a => ({ n: a.n, t: r2(a.t), ph: a.ph, E: a.E, ...(a.ph === 'end' ? { top: a.top, win: a.win || '' } : P.ARCS[a.g].view(a)), ...(a.win ? { win: a.win } : {}) });
})();
