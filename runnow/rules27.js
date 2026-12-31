// Mile 307: where each thing really is, and where somebody stands to do it. at: the place the hands go to; st: the feet
'use strict';
(() => {
  const R = globalThis.RN, W = R.way, MZ = R.maze, H = MZ.T / 2;
  const fix = (P, [x, y, z], r, L) => P.move(x, y, z, () => { for (const id in L) { const s = P.spots[id], [a, b] = L[id]; if (!s) continue; if (a) { const [X, Z] = P.turn(a[0], a[2]); s.x = X; s.z = Z; if (a[1] !== null) s.y = a[1] + P.oy; } if (b) s.st = P.turn(b[0], b[1]); } }, r);
  // the cafeteria
  fix(R.pl8, [R.MESS[0], 0, R.MESS[1]], 0, { m_sand: [[2.95, 1.00, -4.86], [2.95, -4.05]], m_water: [[6.5, 1.24, -6.78], [6.5, -6.23]], m_cook: [[-1.2, 1.3, -5.6], [-1.2, -4.05]], m_friend: [[-1.4, 1.1, 3.4], [-1.4, 2.72]], m_cake: [[6.6, .775, .12], [6.6, -.42]], m_tray: [[11.48, 1.13, -5.6], [10.92, -5.6]], m_door: [[12.92, 1.03, 0], [12.46, 0]] });
  // the car in the parking lot, the same in the dark with the flat tire: its own left is -x, its front is -z
  { const [x, z] = R.LOT; fix(R.pl9, [x, 0, z], 0, { l_in: [[-.975, .885, .25], [-1.50, .30]] }); }
  { const [x, z] = W.at(R.S0, 3.2); fix(R.st9, [x, W.gy(R.S0, 3.2), z], W.a(R.S0), { lantern: [[-1.5, 0, 2.5], [-1.55, 3.10]], jack: [[-1.08, .14, 1.2], [-2.12, 1.2]], spare: [[0, .90, 2.60], [0, 3.22]], hood: [[-.62, .995, -1.45], [-1.30, -1.45]] }); }
  { const [x, z] = W.at(R.S0 - 7.6, 2.2); fix(R.st9, [x, W.gy(R.S0 - 7.6, 2.2), z], W.a(R.S0 - 7.6), { flares: [[0, 0, .3], null] }); }
  // the gas station
  { const [x, z] = W.at(R.SG); fix(R.st9, [x, 0, z], W.a(R.SG), {
    bell: [[24.45, 1.112, 3.6], [23.88, 3.6]], till: [[24.50, 1.13, 5.0], [23.86, 5.0]], cold: [[27.90, 1.15, -3.78], [27.40, -3.72]], pane: [[21.10, 1.55, 2.2], [21.52, 2.2]], cb: [[30.19, .87, 5.77], [29.62, 5.77]], power: [[30.87, 1.42, 2.4], [30.32, 2.4]], fuse: [[29.82, .56, 6.05], [29.40, 6.05]], shoo: [[20.9, 1.4, -3.4], [21.55, -3.4]], blinds: [[21.24, 1.74, 4.4], [21.66, 4.4]],
    candle5: [[24.47, 1.20, 5.78], [23.90, 5.78]], coffee: [[24.17, 1.07, 3.0], [23.86, 3.0]], wall: [[29.08, 1.55, 3.0], [29.62, 3.0]], tire: [[29.96, 1.06, -4.44], [29.40, -4.44]] }); }
  // the prison: everything hangs on a wall
  { const P = R.pl2, D4 = [[0, 1], [0, -1], [1, 0], [-1, 0]], wall = (id, c, w, a, b) => { const [x, z] = MZ.at(c, w), q = D4.find(([i, j]) => !MZ.open(c + i, w + j)); fix(P, [x, 0, z], Math.atan2(q[0], q[1]), { [id]: [a, b] }); };
    wall('jfuse', 5, 8, [0, 1.50, H - .10], [0, H - .62]); wall('jkeys', 10, 11, [0, 1.36, H - .09], [0, H - .60]); wall('jmap', 3, 6, [0, 1.40, H - .045], [0, H - .58]); wall('jear', 9, 8, [0, 1.35, H - .05], [0, H - .46]); wall('levA', ...MZ.A, [0, 1.22, H - .20], [0, H - .78]); wall('levB', ...MZ.B, [0, 1.22, H - .20], [0, H - .78]);
    const g = P.spots.gate; if (g) { g.st = [g.x + 1.02, g.z - .86]; g.at = [g.x + 1.02, .30, g.z]; } }
  // the big house
  { const [x, z] = R.MANOR; fix(R.pl4, [x, 0, z], 0, { door: [[.14, 1.25, 1.10], [.14, 1.60]], c_globe: [[3.4, 1.05, -2.0], [3.4, -2.76]], c_chair: [[-3.6, .60, -2.48], [-3.6, -3.02]], c_rug: [[-2.3, .045, -6.22], [-2.3, -5.72]], c_note: [[5.94, 1.55, -4.9], [5.40, -4.9]], c_frame: [[-3.6, 1.66, .33], [-3.6, -.14]], c_clock: [[4.05, 1.12, .07], [4.02, -.42]], desk: [[.08, .85, -3.92], [0, -3.33]] }); }
  // by the river
  { const P = R.pl6, [x, z, y] = R.POOL, h = (a, b) => R.shoreY(x + a, z + b); fix(P, [x, y, z], 0, { crate: [[-6.38, h(-6.5, -38) + .62, -37.62], [-6.27, -37.12]], pack: [[.6, h(.6, -41.5) + .46, -41.22], [.6, -40.62]], rope8: [[1.80, h(1.7, -41) + 1.0, -41], [1.36, -41]], tarp: [[7.5, h(7.5, -42.5) + .60, -42.55], [7.5, -41.85]], coat: [[-.9, h(-1.5, -47) + 1.40, -46.72], [-.9, -46.20]] }); for (const [k, d] of [['drum5', .93], ['boot5', .06], ['net5', .16]]) { const s = P.spots[k]; if (s) s.y += d - .5; } }
  // friends who are stopped by something on the way still get there
  for (const P of [R.pl7, R.pl8, R.pl9, R.st9, R.pl2, R.pl4, R.pl6]) for (const k in P.spots) { const s = P.spots[k]; if (s.st) { const q = P.push(s.st[0], s.st[1], .2); s.sit = Math.hypot(q[0] - s.st[0], q[1] - s.st[1]) > .3; if (!s.sit) s.st = q.slice(0, 2); } }
})();
