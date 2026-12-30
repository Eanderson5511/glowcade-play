// The home crowd: people (or elves, penguins, parrots, little green aliens) who stand behind a fence and cheer. They jump and wave when somebody comes past, and whoever drives close to them gets high fives.
'use strict';
(() => {
  const G = window.GGF; if (!G || !G.MORE) return; const { clamp: cl, smooth: sm } = G, { sin, cos, hypot, PI, abs, max, min, floor } = Math, M = G.MORE, { say, pay } = G.H;
  // Where they stand on each level. at: [from, to, side (0 both), steps of a stand behind the fence], in metres from the start line, or with pt: 1 in point numbers of the level. who: see KIND below.
  const START = [[-46, 104, 0, 2]], FINISH = [[-150, 70, 0, 2]];
  G.CROWD = {
    kitchen: { who: 'cap', name: 'little cooks', c: ['#e8463c', '#fffaf0', '#ffc62e', '#58b04a', '#3f86d8'], at: START },
    bath: { who: 'crown', name: 'bath dolls', c: ['#ff9ec4', '#2fa8b8', '#ffd23a', '#b89af0', '#9ce8c0'], at: START },
    picnic: { who: 'elf', name: 'garden gnomes', c: ['#e8443c', '#3f9ae8', '#5cb548', '#ffc22e', '#8a55e0'], at: START },
    jingle: { who: 'elf', name: 'elves', c: ['#d8322e', '#2f9a4c', '#f4f0e6', '#c8281e', '#1f7a3c', '#ffc22e'], at: START },
    vinewild: { who: 'parrot', name: 'parrots', c: ['#f0483e', '#2f9fe8', '#3fc06a', '#ffb02e', '#ff7ab0'], skin: ['#2f6fd8', '#f0483e', '#ffc22e', '#2fb08a'], at: START },
    tower: { who: 'wizard', name: 'little wizards', c: ['#5a3ab8', '#2f4fb0', '#8a2f6a', '#1f6a5a', '#b8862a'], at: START },
    moon: { who: 'alien', name: 'little aliens', c: ['#ff7ab0', '#7ae8ff', '#ffd23a', '#b88aff'], skin: ['#7fd06a', '#5ac890', '#a8e05a'], at: START },
    pharaoh: { who: 'cloth', name: 'crowd', c: ['#f4ecd8', '#e8d0a0', '#2f8fb8', '#c8483a'], at: [[-170, 50, 0, 2]] },
    canyon: { who: 'cowboy', name: 'cowboys', c: ['#c8483a', '#2f6fb0', '#e8b04a', '#5a8a4a'], at: START },
    zoo: { who: 'cap', name: 'visitors', c: ['#f0483e', '#ffc22e', '#2f9fe8', '#5ab85a', '#ff7ab0'], at: START },
    lantern: { who: 'shroom', name: 'mushroom people', c: ['#e8484e', '#ff8a4a', '#5ac8c0', '#b07ae8'], at: START },
    aussie: { who: 'cowboy', name: 'crowd', c: ['#ffc22e', '#2f8a4c', '#f0823e', '#f4f0e6'], at: START },
    erie: { who: 'bobble', name: 'crowd', c: ['#2f5fb0', '#c8281e', '#f4f0e6', '#ffb02e', '#3f8a6a'], at: START },
    stlouis: { who: 'cap', name: 'crowd', c: ['#c8202e', '#f4f0e6', '#24407a', '#ffc22e'], at: [[-186, -62, 0, 2], [142, 258, 0, 2]] },
    iceage: { who: 'penguin', name: 'penguins', c: ['#ff9a2e', '#ff5a4a', '#5ab8f0', '#ffd23a'], skin: ['#24303f', '#1c2634', '#2f3c4e'], at: START },
    story: { who: 'crown', name: 'kings and queens', c: ['#c8322e', '#3a5ac8', '#8a3ab0', '#2f9a6a', '#e87ab0'], at: START },
    // One way from here to there: they wait at the finish. at: metres from the finish line.
    getaway: { who: 'cap', name: 'airport crew', c: ['#ff9a2e', '#f4f0e6', '#2f6fd8', '#ffd23a'], deck: 1, at: FINISH },
    tidal: { who: 'bobble', name: 'lighthouse friends', c: ['#c8281e', '#f4f0e6', '#2f5fb0', '#ffb02e'], deck: 1, at: FINISH },
    rift: { who: 'alien', name: 'people from tomorrow', c: ['#7ae8ff', '#ff7ab0', '#b88aff', '#ffd23a'], skin: ['#7fd06a', '#5ac8e0', '#c8a0ff'], deck: 2, at: FINISH }
  };
  const HAND = { penguin: 'High flipper!', alien: 'High three!', parrot: 'High wing!' };
  // In metres of the lap: { a, len, sd, n }
  const zones = G.crowdZones = T => T.crowd9 = T.crowd9 || (() => { const C = G.CROWD[T.def.id]; if (C && T.run) { const x = T.start + T.laps * T.part; return C.at.map(([a, b, sd, n]) => ({ a: x + a, len: min(b, T.len - x - 6) - a, sd, n })); } return C ? C.at.map(([a, b, sd, n]) => { const x = C.pt ? T.at(a) : T.mod(T.start + a); return { a: x, len: C.pt ? T.mod(T.at(b) - x) : b - a, sd, n }; }) : []; })();
  const open = (T, i) => (!T.kind[i] || G.CROWD[T.def.id].deck > 1) && !T.stick[i] && !T.gap[i];

  // High fives: drive close to people and every hand you touch is worth a little boost and some money.
  M.each.push((s, dt) => {
    const T = s.T, Z = zones(T); if (!Z.length) return; const C = G.CROWD[T.def.id]; for (const p of s.p) {
      if (p.bot || p.dead || p.fin || p.air || p.spin > 0 || p.v < 24) { p.hi9 = 0; continue; } const x = T.mod(p.s), e = T.width(x) / 2 - abs(p.d), z = Z.find(z => T.run ? x >= z.a && x - z.a < z.len : T.mod(x - z.a) < z.len), on = z && open(T, T.ix(x)); if (on && (p.hc9 || 0) < s.t) { p.hc9 = s.t + 5 + Math.random() * 3; s.ev.push({ k: 'cheer9', p: p.id, s: p.s, d: p.d }); } if (e > 3.2 || !on || z.sd && z.sd * p.d <= 0) { if (p.hi9 > 0) p.hi9 = max(0, p.hi9 - dt); continue; }
      p.hi9 = (p.hi9 || 0) + dt; if (p.hi9 < .7) continue; p.hi9 = 0; if ((p.hx9 || 0) < s.t - 6) p.hn9 = 0; p.hx9 = s.t; p.hn9 = (p.hn9 || 0) + 1; p.bo = min(1, p.bo + .07); const big = p.hn9 % (C.pt ? 5 : 3) === 0; pay(s, p, big ? 100 : 15); say(s, p, big ? `The ${C.name || 'crowd'} love${/s$|people$/.test(C.name || '') ? '' : 's'} you! +$100` : (HAND[C.who] || 'High five!') + (p.hn9 > 1 ? ' x' + p.hn9 : ''), big ? '#ffe08a' : '#ff9ad0'); s.ev.push({ k: 'hi9', p: p.id, s: p.s, d: p.d, z: Math.sign(p.d) || 1, big: big ? 1 : 0 });
    }
  });

  const T = window.THREE; if (!T || !G.shape) return;
  // Confetti for every high five.
  if (G.ON) G.ON.hi9 = function (s, e) { const q = this.spotOf(e.s + 3, e.d + e.z * 3.5, 1.8), n = e.big ? 46 : 14, C = [[2.4, .5, .4], [2.4, 1.7, .3], [.3, 1.8, 1.6], [2.2, .6, 1.5]]; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * (e.big ? 9 : 5); this.glow.put({ x: q[0], y: q[1], z: q[2], vx: cos(a) * v, vy: 4 + Math.random() * 7, vz: sin(a) * v, l: .5 + Math.random() * .6, s: .12, e: .03, c: C[i % 4], g: 12 }); } };

  // ---------- who they are ----------
  // Colours: a plain one as it is, glow 1 the clothes of this one, glow 2 its skin, glow 3 an arm (moves round the shoulder at .36, 1.44).
  const dk = '#3a4468', hair = '#3a2820', body = (s, lite, leg = dk) => { if (lite) s.box(.5, .8, .24, leg); else for (const e of [-1, 1]) s.box(.2, .8, .24, leg, { x: e * .15 }); s.box(.62, .75, .36, '#fff', { y: .78, glow: 1 }); s.gem(.27, '#fff', { y: 1.8, glow: 2 }, 0); arms(s); }, arms = (s, w = .17) => { for (const e of [-1, 1]) s.box(w, .8, .18, '#fff', { x: e * .4, y: .72, glow: 3 }); };
  const KIND = {
    plain: (s, l) => { body(s, l); s.box(.44, .3, .36, hair, { y: 1.86, z: -.09 }); },
    cap: (s, l) => { body(s, l); s.box(.5, .2, .46, '#fff', { y: 1.93, glow: 1 }); s.box(.44, .06, .3, '#fff', { y: 1.93, z: .32, glow: 1 }); if (!l) s.box(.42, .24, .2, hair, { y: 1.74, z: -.17 }); },
    elf: (s, l) => { body(s, l, '#2f5a3a'); s.cone(.33, .7, '#fff', { y: 1.9, glow: 1 }, 5); s.box(.58, .13, .54, '#f8f4ea', { y: 1.87 }); s.gem(.11, '#f8f4ea', { y: 2.62 }, 0); if (!l) for (const e of [-1, 1]) s.cone(.09, .3, '#fff', { x: e * .27, y: 1.8, rz: -e * 1.3, glow: 2 }, 3); },
    bobble: (s, l) => { body(s, l); s.box(.5, .32, .5, '#fff', { y: 1.88, glow: 1 }); s.box(.55, .12, .55, '#f8f4ea', { y: 1.86 }); s.gem(.15, '#f8f4ea', { y: 2.3 }, 0); s.box(.52, .15, .44, '#f8f4ea', { y: 1.5 }); },
    cowboy: (s, l) => { body(s, l); s.cyl(.52, .52, .06, '#8a5a34', { y: 1.95 }, l ? 6 : 8); s.box(.42, .3, .4, '#9a683e', { y: 1.98 }); },
    cloth: (s, l) => { body(s, l, '#e8d8b0'); s.box(.6, .5, .34, '#2f6fa8', { y: 1.58, z: -.12 }); s.box(.62, .1, .36, '#ffc83a', { y: 1.72, z: -.12 }); s.box(.54, .14, .5, '#ffc83a', { y: 1.98 }); },
    crown: (s, l) => { s.cone(.55, 1.3, '#fff', { glow: 1 }, 6); s.box(.56, .5, .36, '#fff', { y: 1, glow: 1 }); s.gem(.27, '#fff', { y: 1.8, glow: 2 }, 0); arms(s); s.box(.6, .14, .42, '#f8f4ea', { y: 1.46 }); s.cyl(.26, .3, .14, '#ffc83a', { y: 2 }, 6); if (!l) for (let i = 0; i < 4; i++) s.cone(.07, .2, '#ffc83a', { x: cos(i * 1.57) * .24, z: sin(i * 1.57) * .24, y: 2.14 }, 3); },
    wizard: (s, l) => { s.cone(.62, 1.9, '#fff', { glow: 1 }, 6); s.gem(.27, '#fff', { y: 1.8, glow: 2 }, 0); arms(s, .2); s.cyl(.5, .5, .05, '#fff', { y: 1.95, glow: 1 }, 6); s.cone(.32, .95, '#fff', { y: 1.97, glow: 1 }, 5); s.gem(.12, '#ffd86a', { y: 2.95 }, 0); if (!l) s.cone(.2, .5, '#e8e4dc', { y: 1.66, z: .18, rx: PI }, 4); },
    shroom: (s, l) => { s.cyl(.36, .28, 1.1, '#f4e6cc', {}, 6); s.gem(.3, '#fff4dc', { y: 1.3 }, 0); s.gem(.74, '#fff', { y: 1.72, sy: .62, glow: 1 }, l ? 0 : 1); s.gem(.2, '#fff8e8', { y: 2.12, sy: .5 }, 0); for (let i = 0; i < (l ? 3 : 5); i++) { const a = i / (l ? 3 : 5) * 6.283 + 1.57; s.gem(.15, '#fff8e8', { x: cos(a) * .55, z: sin(a) * .55, y: 1.86 }, 0); } for (const e of [-1, 1]) s.box(.13, .7, .13, '#f4e6cc', { x: e * .36, y: .78, glow: 3 }); for (const e of [-1, 1]) s.box(.07, .12, .05, '#2a2028', { x: e * .11, y: 1.24, z: .27 }); },
    penguin: (s, l) => { s.gem(.62, '#fff', { y: .92, sy: 1.5, sx: .9, sz: .85, glow: 2 }, l ? 0 : 1); s.gem(.46, '#f8f8f4', { y: .86, z: .2, sy: 1.5, sz: .85 }, 0); s.cone(.12, .34, '#ff9a2e', { y: 1.46, z: .5, rx: 1.57 }, 4); for (const e of [-1, 1]) { s.box(.26, .1, .4, '#ff9a2e', { x: e * .22, z: .16 }); s.box(.12, .8, .28, '#fff', { x: e * .46, y: .68, glow: 3 }); if (!l) s.box(.08, .1, .05, '#fff', { x: e * .15, y: 1.58, z: .42 }); } s.box(.66, .15, .6, '#fff', { y: 1.22, glow: 1 }); },
    parrot: (s, l) => { s.gem(.5, '#fff', { y: .95, sy: 1.5, sx: .85, sz: .8, glow: 1 }, l ? 0 : 1); s.gem(.4, '#fff', { y: 1.74, glow: 1 }, l ? 0 : 1); s.gem(.3, '#fff8e8', { y: .85, z: .26, sy: 1.5 }, 0); s.cone(.17, .44, '#ffc22e', { y: 1.72, z: .46, rx: 2 }, 4); for (const e of [-1, 1]) { s.box(.14, .1, .07, '#1c1418', { x: e * .17, y: 1.82, z: .3 }); s.box(.12, .1, .34, '#ffb02e', { x: e * .2, z: .1 }); s.box(.1, .86, .4, '#fff', { x: e * .42, y: .7, glow: 3 }); } s.cone(.1, .5, '#fff', { y: 2.05, z: -.08, rx: -.4, glow: 2 }, 3); s.box(.3, .1, .7, '#fff', { y: .42, z: -.5, rx: -.5, glow: 2 }); },
    alien: (s, l) => { s.cone(.46, 1.3, '#fff', { glow: 1 }, 6); s.gem(.46, '#fff', { y: 1.62, sx: 1.15, sy: .95, glow: 2 }, l ? 0 : 1); s.gem(.22, '#fff', { y: 1.66, z: .36 }, 0); s.gem(.11, '#1c1830', { y: 1.66, z: .54 }, 0); for (const e of [-1, 1]) { s.box(.05, .4, .05, '#fff', { x: e * .2, y: 1.98, rz: -e * .3, glow: 2 }); s.gem(.09, '#ffe86a', { x: e * .32, y: 2.42 }, 0); } arms(s, .13); }
  };

  // ---------- where they stand ----------
  // Nothing else grows or stands where the crowd does.
  G.crowdKeep = tr => { const Z = zones(tr); if (!Z.length || G.CROWD[tr.def.id].pt) return null; const o = G.spot(), P = []; for (const z of Z) for (let x = -4; x < z.len + 4; x += 4) for (const sg of z.sd ? [z.sd] : [1, -1]) { const i = tr.ix(z.a + x); if (!open(tr, i)) continue; tr.put(z.a + x, sg * (tr.W[i] / 2 + 9.5), 0, o); P.push(o.p[0], o.p[2]); } return (x, z, r = 0) => { for (let i = 0; i < P.length; i += 2) if (hypot(P[i] - x, P[i + 1] - z) < 6.5 + r) return true; return false; }; };
  // The fences and stands they are behind.
  G.crowdStands = (W, tr, drop) => {
    const Z = zones(tr); if (!Z.length || G.CROWD[tr.def.id].pt) return; const C = G.CROWD[tr.def.id], PAL = C.c, cream = C.fence || '#fff3da', back = C.back || PAL[0], o = G.spot(), fence = G.shape(s => { s.box(5.9, .16, .16, cream, { y: 1.05 }); s.box(5.9, .12, .12, cream, { y: .5 }); for (const x of [-2.9, 0, 2.9]) s.box(.18, 1.15, .18, cream, { x }); for (let i = 0; i < 6; i++) s.slab([[-.42, 0], [.42, 0], [0, -.62]], .07, PAL[i % PAL.length], { x: -2.4 + i * .96, y: 1.05, z: .1 }); }), stand = [1, 2].map(n => G.shape(s => { for (let k = 0; k < n; k++) { s.box(7.9, 3.7 + k * .75, 1.5, k % 2 ? '#c9a27a' : '#b88a62', { y: -3, z: -k * 1.5 }); s.box(7.9, .18, .2, PAL[(k * 2 + n) % PAL.length], { y: .56 + k * .75, z: -k * 1.5 + .75 }); } s.box(7.9, 1, .14, back, { y: .7 + n * .75, z: -n * 1.5 + .72 }); }));
    const deck = C.deck && G.shape(s => { s.box(8, .5, 9.5, '#8a6a4c', { y: -.5, z: 0 }); for (const x of [-3.4, 3.4]) for (const q of [-3.6, 3.6]) s.box(.5, 26, .5, '#6a5038', { x, y: -26.4, z: q }); });
    for (const z of Z) for (const [shape, step, d] of [[fence, 6, 6.5], [stand[z.n - 1], 8, 9.4], ...(deck ? [[deck, 8, 9.2]] : [])]) for (let x = 0; x < z.len; x += step) for (const sg of z.sd ? [z.sd] : [1, -1]) { const i = tr.ix(z.a + x); if (!ok(W, tr, i, z.a + x, sg, d, o)) continue; drop(shape, o.p[0], lift(W, tr, i, o) - .1, o.p[2], 1, Math.atan2(-o.t[2], o.t[0]) + (sg > 0 ? PI : 0)); }
  };
  // On a deck they stand as high as the road, whatever is under it: water, clouds or nothing at all.
  const lift = (W, tr, i, o) => G.CROWD[tr.def.id].deck ? max(W.level(o.p[0], o.p[2]), tr.P[i][1]) : W.level(o.p[0], o.p[2]);
  // Is there ground here, on this side, that no other piece of road runs over and that isn't far below?
  const big = (W, tr) => W.big9 = W.big9 || (() => { const o = G.spot(); return (W.F && W.F.marks || W.L.marks || []).filter(m => m.on !== 'road' && !m.abs && (m.d || m.x != null)).map(m => { if (m.x != null) return [m.x, m.z, 3.5 * min(1.5, m.s || 1)]; tr.put(tr.at(m.at), m.d, 0, o); return [o.p[0], o.p[2], 3.5 * min(1.5, m.s || 1)]; }); })();
  const ok = (W, tr, i, s, sg, d, o) => { if (!open(tr, i)) return false; tr.put(s, sg * (tr.W[i] / 2 + d), 0, o); if (W.clear(o.p[0], o.p[2]) < d - .8) return false; if (G.CROWD[tr.def.id].pt) return true; if (G.CROWD[tr.def.id].deck) return W.level(o.p[0], o.p[2]) < tr.P[i][1] + 1.5 && !big(W, tr).some(m => hypot(m[0] - o.p[0], m[1] - o.p[2]) < m[2]); if (big(W, tr).some(m => hypot(m[0] - o.p[0], m[1] - o.p[2]) < m[2])) return false; return abs(W.level(o.p[0], o.p[2]) - tr.P[i][1]) < 4; };

  // The people themselves. Their arms and jumps are worked out while they are drawn, so a thousand of them cost next to nothing.
  G.crowdLive = (W, tr, sc) => {
    const Z = zones(tr); if (!Z.length) return; const C = G.CROWD[tr.def.id], o = G.spot(), rn = G.seed(41), rs = (a, b) => a + rn() * (b - a), few = G.LITE ? .42 : 1, NR = G.LITE ? 4 : 8, clock = { value: 0 }, PAL = C.c, skin = C.skin || ['#8a5636', '#6b4028', '#f0c49a', '#c98f62', '#e8b48a', '#a86e48'];
    const who = G.shape(s => (KIND[C.who] || KIND.plain)(s, few < 1)).done().clone(), at = [], R9 = Array.from({ length: NR }, () => new T.Vector4(0, -999, 0, 0));
    for (const { a, len, sd, n } of Z) for (let k = 0; k <= n; k++) for (let x = 1; x < len; x += (k ? 1.25 : 1.05) * (C.wide || 1) / few) for (const sg of sd ? [sd] : [1, -1]) { if (rn() < .14) continue; const i = tr.ix(a + x), d = k ? 9.4 + (k - 1) * 1.5 : 7.4 + rs(0, .5); if (!ok(W, tr, i, a + x + rs(-.2, .2), sg, d, o)) continue; let y = lift(W, tr, i, o) - .1 + (k ? .7 + (k - 1) * .75 : .1); if (k && !C.pt) { /* on the same step as the stand, which lies level */ const X = a + floor(x / 8) * 8, p = o.p.slice(), q = [...o.t]; tr.put(X, sg * (tr.W[tr.ix(X)] / 2 + 9.4), 0, o); y = lift(W, tr, tr.ix(X), o) - .1 + .7 + (k - 1) * .75; o.p[0] = p[0]; o.p[2] = p[2]; } at.push([o.p[0], y, o.p[2], Math.atan2(-o.t[2], o.t[0]) + (sg > 0 ? PI : 0) + rs(-.25, .25), rs(.86, 1.12) * (k ? 1 : rn() < .22 ? .72 : 1)]); }
    if (!at.length) return;
    // Their own small paint: light from the sun and the sky, and the haze, all worked out per corner. Much less to get ready than the paint everything else has.
    const LU = { uR9: { value: R9 }, t: clock, sd: { value: W.sunDir }, sc: { value: new T.Color() }, h1: { value: new T.Color() }, h2: { value: new T.Color() }, fc: { value: sc.fog.color }, fd: { value: sc.fog.density } }, wm = new T.ShaderMaterial({ uniforms: LU, vertexShader: `attribute vec3 color, iC, iS; attribute float aG, iP; uniform vec4 uR9[${NR}]; uniform float t; uniform vec3 sd, sc, h1, h2; varying vec3 vC; varying float vD;
      void main() { vec3 q = position, w9 = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xyz; float e9 = 0.; for (int i = 0; i < ${NR}; i++) e9 = max(e9, smoothstep(62., 14., distance(w9, uR9[i].xyz))); float wv = pow(max(0., sin(t * .9 - (w9.x + w9.z) * .022)), 16.); e9 = max(max(e9, wv), .1 + .1 * sin(t * .7 + iP * 3.)); float j9 = abs(sin(t * (6.4 + iP * .35) + iP));
      if (aG > 2.5) { float s9 = sign(q.x), an = (.25 + 2.35 * e9 + .38 * sin(t * 9. + iP * 2. + s9) * e9) * s9, co = cos(an), si = sin(an); vec2 c9 = q.xy - vec2(s9 * .36, 1.44); q.xy = vec2(s9 * .36, 1.44) + vec2(c9.x * co - c9.y * si, c9.x * si + c9.y * co); }
      q.y += j9 * e9 * .55; q.x += sin(t * 2. + iP * 4.) * .05 * q.y; vec3 n = normalize(mat3(instanceMatrix) * normal), c = aG < .5 ? color : aG < 1.5 ? iC : iS; vC = c * (.31831 * (sc * max(dot(n, sd), 0.) + mix(h2, h1, n.y * .5 + .5)) + .17); vec4 p = viewMatrix * modelMatrix * instanceMatrix * vec4(q, 1.); vD = -p.z; gl_Position = projectionMatrix * p; }`,
      fragmentShader: 'uniform vec3 fc; uniform float fd; varying vec3 vC; varying float vD; void main() { gl_FragColor = vec4(mix(fc, vC, exp(-fd * fd * vD * vD)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    // In pieces along the road, so what is behind you is not drawn at all, and far away only some of them.
    const E9 = new T.Euler(), Q9 = new T.Quaternion(), M9 = new T.Matrix4(), S9 = new T.Vector3(), P9 = new T.Vector3(), BLK = 90, herd = []; for (let a = 0; a < at.length; a += BLK) { const L = at.slice(a, a + BLK).sort(() => rn() - .5), g = who.clone(), im = new T.InstancedMesh(g, wm, L.length), c = new Float32Array(L.length * 3), S = new Float32Array(L.length * 3), F = new Float32Array(L.length); L.forEach(([x, y, z, ry, k], i) => { im.setMatrixAt(i, M9.compose(P9.set(x, y, z), Q9.setFromEuler(E9.set(0, ry, 0)), S9.setScalar(k * 1.25))); c.set(G.rgb(PAL[floor(rn() * PAL.length)]), i * 3); S.set(G.rgb(skin[floor(rn() * skin.length)]), i * 3); F[i] = rn() * 6.28; }); g.setAttribute('iC', new T.InstancedBufferAttribute(c, 3)); g.setAttribute('iS', new T.InstancedBufferAttribute(S, 3)); g.setAttribute('iP', new T.InstancedBufferAttribute(F, 1)); im.computeBoundingSphere(); im.boundingSphere.radius += 3; sc.add(im); herd.push(im); }
    W.herd = herd; let turn = 0;
    W.tick.push(t => { clock.value = t; const s = W.race; LU.sc.value.copy(W.sun.color).multiplyScalar(W.sun.intensity); LU.h1.value.copy(W.hemi.color).multiplyScalar(W.hemi.intensity); LU.h2.value.copy(W.hemi.groundColor).multiplyScalar(W.hemi.intensity); LU.fd.value = sc.fog.density;
      let i = 0; if (s) for (const p of s.p) { if (i >= NR) break; if (p.dead || p.bot && p.pos > 2 && s.p.length > NR) continue; const P = tr.P[tr.ix(p.s)]; R9[i++].set(P[0], P[1], P[2], 0); } for (; i < NR; i++) R9[i].set(0, -999, 0, 0);
      if (s && s.p.length && (turn = (turn + 1) % 12) === 0) { const L = s.p.filter(p => !p.bot || p.pos < 2); for (const m of herd) { const c = m.boundingSphere.center; let d = L.length && !(s.wait > 0) ? 1e9 : 0; if (d) for (const p of L) { const P = tr.P[tr.ix(p.s)]; d = min(d, hypot(P[0] - c.x, P[2] - c.z)); } m.visible = d < (few < 1 ? 330 : 430); m.count = Math.ceil(m.instanceMatrix.count * (d < 100 ? 1 : d < 200 ? .7 : .4)); } } });
  };
})();
