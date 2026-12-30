// Crumb, a baby Maw that eats party food instead of worlds: won by finishing the Party Cup. Its move: it opens wide and gulps down everything that flies or lies in front of it, and then it has to burp.
// The model is made by tools/fast/rides10.py. How Crumb is won is in js/games/fastmenu.js, its story in js/games/faststory.js.
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { hurt, say } = H, { clamp: cl } = G, { abs, sin, cos, min, max, sign, floor } = Math, R = Math.random, RI = G.RIDES, rnd = (a, b) => a + R() * (b - a);
  RI.crumb = { n: 'Crumb', what: 'Baby space monster', top: 63.8, acc: 40, turn: 1.62, grip: 6.4, eat: .92, hp: 116, m: 1.15, r: 1.35, l: 2.3, hover: 1, col: '#5648c8' }; G.PACK_OF.crumb = 'crumb';
  // glp: seconds that the mouth is still open. glm: how much it has eaten, only where the race runs.
  G.EXTRA.push('glp'); { const f = G.create; G.create = (...a) => { const s = f(...a); for (const p of s.p) p.glp = 0; return s; }; }
  const gone = q => q.dead || q.fin || G.gone(q), FOOD = { toast9: 1, slick: 1, goo: 1, whoop: 1 }, ahead = (s, p, b, z = 34) => { const g = s.T.gapTo(p.s, b.s); return g > -2 && g < z && abs(b.d - p.d) < 6.5 && abs((b.h || 0) - p.h) < 7; };
  G.SPECIAL.crumb = { n: 'Big gulp', what: 'Eats everything in front, then burps rivals out of the way', cd: 13, go: (s, p) => { p.glp = 2.6; p.glm = 0; p.kick = max(p.kick, 2.2); s.ev.push({ k: 'gulp9', p: p.id }); },
    want: (s, p) => s.shots.some(b => b.o !== p.id && ahead(s, p, b, 28)) || s.p.some(q => q !== p && !gone(q) && ahead(s, p, q, 20)) };
  const SAY = ['Eww!', 'Excuse you!', 'Bless you!', 'Garlic!'];
  M.each.push((s, dt) => { for (const p of s.p) { if (!(p.glp > 0)) continue;
    if (p.dead > 0 || p.fin) { p.glp = 0; continue; } p.glp = max(0, p.glp - dt);
    const eat = b => { b.x = 1; p.glm = (p.glm || 0) + 1; p.bo = min(1, p.bo + .1); if (p.glm < 9) s.ev.push({ k: 'nom9', p: p.id, s: b.s, d: b.d, h: b.h || 0 }); };
    for (const b of s.shots) if (!b.x && b.o !== p.id && ahead(s, p, b)) eat(b); for (const a of s.acts) if (!a.x && FOOD[a.k] && a.o !== p.id && ahead(s, p, a)) eat(a);
    if (p.glp > 0) continue;
    // full: one big burp. The more it ate, the further it goes.
    const n = min(8, p.glm || 0), far = 17 + n * 3; p.glm = 0; p.kick = max(p.kick, 1 + n * .15); s.ev.push({ k: 'burp9', p: p.id, n });
    for (const q of s.p) if (q !== p && !gone(q) && !(q.safe > 0) && ahead(s, p, q, far)) { s.why = ['special']; q.m += (sign(q.d - p.d) || (R() < .5 ? 1 : -1)) * (q.kid ? 7 : 13); if (hurt(s, q, 9, p, { spin: q.kid ? .25 : .7, slow: .8 }) && !q.dead) say(s, q, SAY[floor(R() * 4)], '#c8f07a'); }
  } });
  // It floats, so nothing sticky holds it. And it is always a little hungry: food crates fill its boost.
  M.ride.crumb = (s, p, dt) => { if (!p.on && !p.dead && p.v > 30) p.bo = min(1, p.bo + dt * .012); };

  // ---------- how it looks ----------
  const V = G.View && G.View.prototype, T = window.THREE; if (!V || !T) return; const { ON } = G, two = (x, y, z, ...o) => [[x, y, -z, ...o], [x, y, z, ...o]];
  { const at = [-.34, 2.46, .92]; G.RIG.crumb = { seat: [at[0] + .06, at[1] + .42, 0, .42], high: at[1] + 1.4, spins: [], fire: [[-2.3, 1.42, 0, .22]], guns: two(1.35, 1.5, 1.12), size: [2.2, 1.35], lean: 5, cam: 1.18, tall: 3.4 }; G.MAN.crumb = { pose: 'sit', at: [at[0], at[1], 0, at[2]], hands: [.12, 2.86, .17], hold: 'wheel' }; }
  // The air that rushes into its mouth while it gulps: a funnel of three ribbons that spins, with crumbs in it. The burp is a green cloud that rolls ahead.
  G.MINE.gulp0 = q => { for (let k = 0; k < 3; k++) { const L = []; for (let i = 0; i <= 14; i++) { const u = i / 14, a = k * 2.094 + u * 5.2, r = .3 + 4.4 * u ** 1.3; L.push([u * 9, cos(a) * r, sin(a) * r]); } q.tube(L, .2, ['#ffffff', '#8f7cff', '#ffc04a'][k], {}, 26); } }; G.ARMPOOL.gulp0 = [6]; const GM = new T.Matrix4(), GR = new T.Matrix4();
  const drive = V.drive; V.drive = function (s, p, c, dt) { const out = drive.call(this, s, p, c, dt); if (!(p.glp > 0) || !c.show || !c.f) return out;
    if (c.g) { const k = min(1, p.glp * 5, (2.6 - p.glp) * 5 + .01), j = 1 + k * (.09 + .05 * sin(this.t * 24)); c.g.matrix.scale(this.glV = (this.glV || new T.Vector3()).set(1 + k * .05, j, j)); c.g.updateMatrixWorld(true); }
    if (c.g) { const k = min(1, p.glp * 4, (2.6 - p.glp) * 4 + .05); this.arm('gulp0', GM.copy(c.g.matrixWorld).multiply(GR.makeTranslation(1.9, 1.15, 0)).multiply(GR.makeRotationX(-this.t * 17)), k, k, 1); }
    if (dt > 0) { const f = c.f; for (let i = 0; i < (G.LITE ? 2 : 4); i++) { const z = rnd(8, 20), y = rnd(-4.5, 4.5), u = rnd(-.6, 4.5), l = rnd(.28, .46); this.smoke.put({ x: c.c.x + f[0] * z - f[2] * y, y: c.c.y + 1 + u, z: c.c.z + f[2] * z + f[0] * y, vx: f[0] * (p.v - z / l * .85) + f[2] * y / l, vy: -u / l, vz: f[2] * (p.v - z / l * .85) - f[0] * y / l, l, s: rnd(.4, .8), e: .06, c: [[.36, .3, .95], [.98, .98, 1], [1, .66, .2]][i % 3], a: .85, g: 0, ax: 'v' }); } } return out; };
  const at9 = (v, e) => { const c = v.cars[e.p]; return c && c.c ? c : null; };
  ON.nom9 = function (s, e) { const q = this.spotOf(e.s, e.d, e.h), c = at9(this, e); for (let i = 0; i < 9; i++) { const l = rnd(.18, .34); this.glow.put({ x: q[0], y: q[1] + .5, z: q[2], vx: c ? (c.c.x - q[0]) / l : 0, vy: c ? (c.c.y + 1 - q[1]) / l : 4, vz: c ? (c.c.z - q[2]) / l : 0, l, s: .2, e: .05, c: [2.4, 1.5, .5], g: 0 }); } };
  ON.gulp9 = function (s, e) { const c = at9(this, e); if (c) this.shake(c.c.x, c.c.y, c.c.z, .1, 36); };
  ON.burp9 = function (s, e) { const c = at9(this, e); if (!c || !c.f) return; const f = c.f, p = s.p.find(q => q.id === e.p), v = p ? p.v : 40; for (let i = 0; i < 40 + e.n * 4; i++) { const u = rnd(14, 40 + e.n * 4), y = rnd(-9, 9); this.smoke.put({ x: c.c.x + f[0] * 2, y: c.c.y + 1, z: c.c.z + f[2] * 2, vx: f[0] * (v + u) - f[2] * y, vy: rnd(-1, 6), vz: f[2] * (v + u) + f[0] * y, l: rnd(.6, 1.1), s: rnd(.7, 1.2), e: 2.8, c: i % 3 ? [.45, .8, .12] : [.8, 1, .3], a: .8, g: 0, must: 1 }); } this.shake(c.c.x, c.c.y, c.c.z, .22, 46); };
  Object.assign(G.FAKEP, { glp: 1 });
})();
