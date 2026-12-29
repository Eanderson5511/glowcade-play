// Puddle Lane: the two places as plain numbers. Where things stand, what is in the way, and how to walk round it.
// x goes right, z comes towards you, metres. Tall things stand at the back, low things in front.
'use strict';
(() => {
  const P = globalThis.PL = globalThis.PL || {}, PI = Math.PI, S = .5;
  const make = M => {
    const { X0, X1, Z0, Z1, WATER } = M, NX = Math.round((X1 - X0) / S), NZ = Math.round((Z1 - Z0) / S), inPond = M.inPond = (x, z, k = 1) => WATER.some(w => ((x - w[0]) / (w[2] * k)) ** 2 + ((z - w[1]) / (w[3] * k)) ** 2 < 1);
    M.free = (x, z, r = .3) => { if (x < X0 + r || x > X1 - r || z < Z0 + 1.0 + r || z > Z1 - r) return false; for (const c of M.round) if (Math.hypot(x - c[0], z - c[1]) < c[2] + r) return false; for (const b of M.box) if (x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r) return false; return !inPond(x, z, 1 + r * .22); };
    let G = null; const grid = () => { if (G) return G; G = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) G[j * NX + i] = M.free(X0 + (i + .5) * S, Z0 + (j + .5) * S, .27) ? 1 : 0; return G; };
    const cell = (x, z) => [Math.max(0, Math.min(NX - 1, Math.floor((x - X0) / S))), Math.max(0, Math.min(NZ - 1, Math.floor((z - Z0) / S)))], mid = (i, j) => [X0 + (i + .5) * S, Z0 + (j + .5) * S];
    // The closest place where somebody can stand.
    M.sky = (x, z) => x > X0 + .4 && x < X1 - .4 && z > Z0 + 1.7 && z < Z1 - .4; M.near = (x, z) => { if (M.free(x, z, .27)) return [x, z]; const g = grid(); let best = null, d9 = 1e9; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (g[j * NX + i]) { const [a, b] = mid(i, j), d = Math.hypot(a - x, b - z); if (d < d9) { d9 = d; best = [a, b]; } } return best || [x, z]; };
    const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .2); for (let i = 1; i < n; i++) if (!M.free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, .25)) return false; return true; };
    // A way there as a list of points, never null: if there is none, straight to the closest place.
    M.path = (x, z, tx, tz) => {
      const from = M.near(x, z), to = M.near(tx, tz); if (clear(from, to)) return [to]; const g = grid(), [si, sj] = cell(...from), [ti, tj] = cell(...to), N = NX * NZ, cost = new Float32Array(N).fill(1e9), prev = new Int32Array(N).fill(-1), start = sj * NX + si, end = tj * NX + ti, open = [[0, start]]; cost[start] = 0; let guard = 0;
      while (open.length && guard++ < 9000) { let b = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[b][0]) b = i; const [, c] = open.splice(b, 1)[0]; if (c === end) break; const i = c % NX, j = (c - i) / NX; for (const [di, dj, w] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]) { const a = i + di, q = j + dj; if (a < 0 || q < 0 || a >= NX || q >= NZ) continue; const n = q * NX + a; if (!g[n] || di && dj && (!g[j * NX + a] || !g[q * NX + i])) continue; const k = cost[c] + w; if (k < cost[n]) { cost[n] = k; prev[n] = c; open.push([k + Math.hypot(a - ti, q - tj), n]); } } }
      if (prev[end] < 0 && end !== start) return [to]; const L = [to]; for (let c = end; c !== start && c >= 0; c = prev[c]) L.push(mid(c % NX, (c - c % NX) / NX)); L.push(from); L.reverse(); const O = []; let a = 0; while (a < L.length - 1) { let b = L.length - 1; while (b > a + 1 && !clear(L[a], L[b])) b--; O.push(L[b]); a = b; } return O;
    };
    // Where to stand to do something with a thing at x, z: on the camera's side of it if there is room.
    M.stand = (x, z, fx, fz, r = 1.05) => { let best = null, d9 = 1e9; for (let i = 0; i < 16; i++) for (const q of [r, r + .4, r + .9, r + 1.6]) { const a = i / 16 * PI * 2, X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; if (!M.free(X, Z, .27)) continue; const d = Math.hypot(X - fx, Z - fz) * .6 + q * 2.2 - Math.cos(a) * 1.1; if (d < d9) { d9 = d; best = [X, Z]; } } return best || M.near(x, z); }; return M;
  };
  const lane = make({
    k: 'lane', X0: -23, X1: 23, Z0: -5.6, Z1: 13.4, WATER: [[13.2, 8.4, 3.9, 2.7]],
    // Places with a name: [x, z, which way somebody there looks]
    at: { porch: [-18.5, -3.4, PI], start: [-16.6, -1.2, PI], baker: [-9.2, -3.1, PI], garden: [14.2, -2.2, PI], mail: [6.6, -2.7, PI], queen: [-12.9, -2.5, PI], king: [-21.0, -1.7, PI], gleam: [1.2, 8.4], duck: [12.6, 8.2, PI] },
    PUDDLES: [[-13.4, .6, 1.25], [-7.6, 1.2, .95], [-1.6, .3, 1.35], [4.2, 1.7, .9], [10.6, .2, 1.15], [17.4, 1.4, 1.0], [-10.4, 8.6, 1.1], [1.2, 8.4, 1.3], [-17.6, 9.6, .85], [7.8, 7.4, .9]], HIDE: [],
    TOYS: { bell: [-2.4, -4.2], cat: [-4.7, 6.1], frog: [9.9, 9.9], snail: [-1.2, -3.4], swing: [-18.4, 7.6], lamp: [-5.6, -2.9], lamp2: [10.2, -3.0], tree: [-.4, 6.0], hopper: [-11.4, 5.2], flowers: [17.2, -3.2], duck: [12.6, 8.2], pot: [-14.2, -3.6], box: [3.6, -1.5], barrow: [18.6, -1.6], slide: [-13.7, 7.8], basket: [-7.2, -2.4], bush: [-3.2, 9.6], drum: [-19.6, 4.6], log: [6.6, 10] },
    round: [[-9.0, 6.6, .3], [-6.8, 6.6, .3], [-16.6, 4.0, .5], [-12.9, -2.5, .35], [-21.0, -1.7, .35], [-14.2, -3.6, .42], [3.6, -1.5, .38], [18.6, -1.6, .62], [-7.2, -2.4, .42], [-3.2, 9.6, .85], [-19.6, 4.6, .55], [6.6, 10, .7], [-.4, 6.0, .75], [-5.6, -2.9, .22], [10.2, -3.0, .22], [-9.2, -3.1, .4], [14.2, -2.2, .4], [6.6, -2.7, .4], [-11.4, 5.2, .5], [-21.8, 1, .7], [21.8, 3.4, .8], [-21.6, 11.6, .9]],
    box: [[-22.4, -5.6, -20.7, -4.3], [-16.3, -5.6, -14.7, -4.3], [-20.3, 7.1, -16.5, 8.1], [-15.6, 6.4, -13.6, 9.6], [-11.2, -4.6, -7.6, -3.7], [7.6, -4.4, 9.4, -2.6], [15.4, -4.6, 19.2, -2.5], [-12.2, -4.6, -11.4, -3.9]], TRAIL: []
  });
  const wood = make({
    k: 'wood', X0: -20, X1: 20, Z0: -6, Z1: 13, WATER: [[-9.6, 8.6, 3.6, 2.4]],
    at: { start: [-14.6, .2, PI], arch: [-15.4, -3.0], unicorn: [-6.6, -2.4, PI], tree: [1.6, -5.2], nest: [1.6, -2.1, PI], stand: [.1, -.8], queen: [-2.5, -1.5, PI], king: [4.1, -.9, PI], glade: [14.6, 6.2], mossy: [10.0, -3.2], pip: [8.2, -2.1] },
    TRAIL: [],
    // Where a little star can hide: x, z, how high it peeps out
    HIDE: [['shrooms', -12.6, 3.9, 1.1], ['crystal', 6.2, 1.3, .95], ['hollow', -4.2, 9.4, .85], ['fern', 16.6, .2, .8], ['berry', 9.4, 9.9, 1.0], ['stump', -17.2, 7.4, .75]],
    PUDDLES: [[-3.2, 3.4, 1.0], [12.4, .9, 1.05], [6.8, 11.2, 1.0]],
    TOYS: { owl: [7.6, -3.4], drum1: [-10.8, 2.0], drum2: [-9.6, 2.9], drum3: [-11.0, 3.3], chime1: [12.4, -3.4], chime2: [13.4, -3.0], chime3: [14.3, -3.4], sheep: [7.4, 4.8], sheep2: [-6.4, 5.2], lily: [-9.0, 8.8], shrooms: [-12.6, 3.9], crystal: [6.2, 1.3], hollow: [-4.2, 9.4], fern: [16.6, .2], berry: [9.4, 9.9], stump: [-17.2, 7.4], tree: [1.6, -4.2] },
    round: [[10.0, -3.4, 1.15], [8.2, -2.1, .28], [-2.5, -1.5, .35], [4.1, -.9, .35], [-15.4, -3.0, 1.0], [-6.6, -2.6, .75], [1.6, -4.9, 1.9], [1.6, -2.1, .85], [-12.6, 3.9, .7], [6.2, 1.3, .6], [-4.2, 9.4, .85], [16.6, .2, .6], [9.4, 9.9, .8], [-17.2, 7.4, .6], [7.6, -3.4, .4], [12.4, -3.4, .3], [13.4, -3.0, .3], [14.3, -3.4, .3], [18.6, 7.4, .9], [-18.8, 2.4, .8], [18.8, -3, .9], [13.8, 11.6, .9], [-14.6, 11.8, .9]], box: []
  });
  // Inside her castle, and inside the planetarium. The way out is always on the left.
  const castle = make({ k: 'castle', X0: -7.6, X1: 7.6, Z0: -5.2, Z1: 5.4, WATER: [], PUDDLES: [], HIDE: [], TRAIL: [], at: { start: [-5.2, -2.4, PI], door: [-5.6, -4.3], queen: [-1.55, -2.5, PI], king: [1.55, -2.5, PI], bed: [5.3, -2.7], mirror: [-3.6, -3.9], pray: [-5.6, 2.6], book: [3.15, -2.5], gleam: [0, 0] },
    TOYS: { harp: [-6.7, .2], horse: [3.4, 2.2], tower: [-3.0, 3.6], globe: [6.6, 1.6], bear: [6.7, -.6], key1: [-.9, 3.9], key2: [-.3, 3.9], key3: [.3, 3.9], key4: [.9, 3.9] }, round: [[-6.7, .2, .5], [3.15, -3.2, .5], [3.4, 2.2, .5], [-3.0, 3.6, .5], [6.6, 1.6, .4], [6.7, -.6, .4], [-1.55, -2.5, .35], [1.55, -2.5, .35], [-3.6, -4.2, .4]], box: [[4.4, -4.6, 6.2, -1.9], [-2.4, -4.6, 2.4, -3.0]] });
  const ballet = make({ k: 'ballet', X0: -7.6, X1: 7.6, Z0: -5.2, Z1: 5.4, WATER: [], PUDDLES: [], HIDE: [], TRAIL: [], at: { start: [-5.0, -2.2, PI], door: [-5.6, -4.3], queen: [5.7, .9, PI], king: [6.7, 1.7, PI], coach: [-.72, -2.5, PI], spot: [.62, -1.7], slippers: [2.9, -1.6], gleam: [0, 0] },
    TOYS: { piano: [6.0, -3.3], rack: [-6.6, .4], mbox: [-4.4, 3.4], bear: [2.6, 3.5] }, round: [[-.72, -2.5, .35], [2.9, -2.2, .55], [5.7, .9, .35], [6.7, 1.7, .35], [-4.4, 3.4, .5], [2.6, 3.5, .4]], box: [[4.9, -4.6, 7.1, -2.2], [-7.4, -.1, -5.8, .9], [-3.9, -5.2, 3.9, -4.2]] });
  const bakery = make({ k: 'bakery', X0: -7.6, X1: 7.6, Z0: -5.2, Z1: 5.4, WATER: [], PUDDLES: [], HIDE: [], TRAIL: [], at: { start: [-5.0, -2.2, PI], door: [-5.6, -4.3], queen: [-.9, -1.5, PI], king: [4.1, -1.3, PI], baker: [-.7, -4.2, PI], cake: [1.6, .3], gleam: [0, 0] },
    TOYS: { oven: [5.0, -4.3], jar: [-6.5, .9], ginger: [-6.2, 3.6], sacks: [6.9, -.9], till: [-.6, -3.45], cups: [6.6, 2.2] }, round: [[-6.5, .9, .6], [6.9, -.9, .6], [6.6, 2.2, .7], [-.9, -1.5, .35], [4.1, -1.3, .35], [1.6, -.65, 1.0]], box: [[3.6, -5.2, 6.4, -3.1], [-3.3, -5.2, 1.9, -2.9], [-7.2, 3.2, -5.2, 4.0]] });
  const dome = make({ k: 'dome', X0: -7, X1: 7, Z0: -5.4, Z1: 5.6, WATER: [], PUDDLES: [], HIDE: [], TRAIL: [], at: { start: [-4.3, -1.6, PI], door: [-4.9, -3.5], queen: [-2.3, -.9, PI], king: [2.5, -.9, PI], scope: [4.4, .9], mosaic: [-3.2, 2.7], rocket: [-5.6, .9], gleam: [0, 0] },
    TOYS: { alien: [5.6, -1.9], globe: [.2, 3.9] }, round: [[0, -2.2, 1.0], [4.6, .4, .6], [-5.6, .9, .55], [5.6, -1.9, .4], [.2, 3.9, .4], [-2.3, -.9, .35], [2.5, -.9, .35], [-6.2, -4.4, 1.6], [6.2, -4.4, 1.6], [-6.4, 5.0, 1.2], [6.4, 5.0, 1.2]], box: [] });
  // Inside the giant storybook: a page of paper with a path along it.
  const paper = make({ k: 'paper', X0: -13, X1: 13, Z0: -3.6, Z1: 6.6, WATER: [], PUDDLES: [], HIDE: [], TRAIL: [], at: { start: [-10.6, .4, PI], door: [-12.0, -2.6], queen: [-8.6, -1.4, PI], king: [7.2, -1.3, PI], pc_tree: [1.8, -2.3], pc_house: [-5.6, -2.9], pc_sea: [10.4, -2.4], pc_flower: [-3.4, 4.6], pc_grass: [4.6, 4.0], pc_balloon: [10.4, 3.6], pc_sun: [-1.6, -2.7], gleam: [0, 0] },
    TOYS: {}, round: [[-8.6, -1.4, .35], [7.2, -1.3, .35], [1.6, -3.8, .5], [-12.2, 3.2, .8], [11.2, 2.4, .5], [-3.4, 3.1, .5], [4.6, 2.8, .7], [-7.0, 1.0, .6]], box: [] });
  // The Cloud Garden: portals along the back, the gate home on the left.
  const cloud = make({ k: 'cloud', X0: -14.6, X1: 14.6, Z0: -4.9, Z1: 10.6, WATER: [], PUDDLES: [], HIDE: [], TRAIL: [], at: { start: [-11.4, -1.2, PI], door: [-11.8, -4.2], to_castle: [-6.6, -4.2], to_ballet: [-2.2, -4.2], to_dome: [2.2, -4.2], to_wood: [6.6, -4.2], jump: [7.4, 8.4], queen: [10.2, -2.6, PI], king: [11.6, -2.1, PI], gleam: [0, 0] },
    TOYS: { gloom: [-6.0, 1.9], sunny: [13.2, 2.4], bunny: [-12.6, 3.4], bell1: [-3.0, 3.9], bell2: [-2.0, 4.1], bell3: [-1.0, 4.1], bell4: [0, 3.9] }, round: [[-6.0, 1.9, .75], [10.2, -2.6, .35], [11.6, -2.1, .35], [13.2, 2.4, .8], [-12.6, 3.4, .6], [-3.0, 3.9, .2], [-2.0, 4.1, .2], [-1.0, 4.1, .2], [0, 3.9, .2]], box: [] });
  // Boxes to pop, bubbles, and star coins up in the air: [what, x, z]
  lane.ITEMS = [['box', -14.4, 3.2], ['box', -13.2, 3.5], ['coin', -11.6, .4], ['bub', -9.0, 4.2], ['box', -5.8, 2.9], ['coin', -4.3, .9], ['bub', -1.8, 3.4], ['box', 1.6, 3.6], ['box', 2.7, 3.9], ['coin', 2.2, 1.4], ['bub', 5.6, 4.8], ['box', 8.4, 3.0], ['coin', 8.8, .5], ['bub', 11.6, 4.0], ['box', 13.2, 3.0], ['coin', 15.2, .9], ['box', 16.6, 4.6], ['bub', -19.4, 2.9]];
  wood.ITEMS = [['box', -13.0, 1.6], ['coin', -11.6, -.2], ['bub', -8.6, -1.0], ['box', -7.4, 2.2], ['coin', -5.0, .3], ['bub', -4.6, 6.2], ['box', -.6, 2.6], ['box', .6, 2.9], ['coin', 2.8, 1.6], ['bub', 4.2, 4.4], ['box', 8.2, 5.8], ['coin', 8.6, 2.2], ['box', 10.4, 3.9], ['bub', 13.6, 5.2], ['box', 15.2, 2.0], ['coin', 14.4, 2.9], ['box', -14.8, 6.0], ['bub', 1.4, 9.4]];
  // Bouncy mushrooms, and the magic sparkles: a trail through the air from each mushroom, and a few on the ground. [x, how high, z]
  const trail = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[1.8, 2.95], [3.4, 2.9], [5, 2.6], [6.6, 2.3], [8.2, 2.0]].map(([q, y]) => [a[0] + (b[0] - a[0]) * q / d, y, a[1] + (b[1] - a[1]) * q / d]); };
  lane.PADS = [[-10.6, 3.6], [8.6, 5.6], [-5.0, 8.4]]; lane.GEMS = [...trail(lane.PADS[0], [0, 3.2]), ...trail(lane.PADS[1], [18.6, 8.2]), ...trail(lane.PADS[2], [-14, 10.6]), [-20.2, .6, 1.6], [-2.6, .6, -1.6], [16.4, .6, -.6], [3.2, .6, 11.2], [-19.2, .6, 11.4]];
  wood.PADS = [[-10.8, 5.4], [3.4, 7.4], [11.0, 3.6]]; wood.GEMS = [...trail(wood.PADS[0], [0, 5.6]), ...trail(wood.PADS[1], [13, 8.4]), ...trail(wood.PADS[2], [1, 3.0]), [-17.2, .6, .4], [-1.2, .6, 11.4], [9.6, .6, -.8], [17.2, .6, 4.6], [-7.4, .6, 11.8]];
  cloud.PADS = [[-9.2, 6.4], [3.4, 6.8], [9.4, 4.4]]; cloud.GEMS = [...trail(cloud.PADS[0], [1.5, 7.6]), ...trail(cloud.PADS[1], [13.6, 8.8]), ...trail(cloud.PADS[2], [-1, 1.4]), [-13.6, .6, 9.4], [-4.4, .6, -2.4], [4.4, .6, -2.4], [13.6, .6, -3.4], [-6.4, .6, 9.8]];
  cloud.ITEMS = [['box', -12.6, 6.6], ['coin', -3.4, 1.0], ['bub', -6.0, 9.0], ['box', 4.6, 2.4], ['coin', 6.6, .6], ['bub', 11.4, 6.6], ['box', 12.4, 9.4], ['bub', .6, 9.6]];
  P.places = { lane, wood, castle, dome, ballet, cloud, bakery, paper }; P.map = lane;
})();
