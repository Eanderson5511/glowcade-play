// Mile 307: where everybody stands when the officer walks into the gas station. Used by the rules, the pictures and the phone.
'use strict';
(() => {
  const R = globalThis.RN, C = R.C, W = R.way, sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); }, U = 23.80, A0 = 2.75;
  // a place in the shop: u goes in from the road, w goes along the front
  const at = (u, w) => { const a = W.a(R.SG), [X, Z] = W.at(R.SG), c = Math.cos(a), s = Math.sin(a); return [X + u * c + w * s, Z - u * s + w * c]; };
  const T = R.TAKE26 = { at, clock: v => v.a26 ? v.T - v.a26 + T.turn : Math.min(v.T, T.turn - .1), turn: 19.6, step: n => Math.min(.62, 3.1 / Math.max(1, n - 1)), spot: (i, n) => [U, A0 + i * T.step(n)], face: d => { const [x, z] = at(0, 0), [p, q] = at(1, 0); return Math.atan2((p - x) * d, (q - z) * d); },
    look: (i, n) => { const [x, z] = at(...T.spot(i, n)), [p, q] = at(21.9, .6); return Math.atan2(p - x, q - z); }, cuff: (i, n) => 22.6 + i * T.gap(n), gap: n => Math.min(1.15, 5.2 / Math.max(1, n - 1)), end: n => T.cuff(n - 1, n) + 1.7,
    // the officer: in through the door, a stop in front of everybody, then along the row
    cop: (t, n) => { if (t < 3.6) { const k = C((t - .5) / 3.1, 0, 1), e = k * (2 - k) * .35 + k * .65; return [18.6 + 3.3 * e, .1 + .5 * sm(k * 1.4 - .4), t < 3.0 ? 'go' : 'row']; } const s0 = [21.9, .6]; if (t < 20.6) return [...s0, 'row']; const L = [T.spot(0, n)[0] - .62, T.spot(0, n)[1]]; if (t < 22.2) { const k = sm((t - 20.6) / 1.6); return [s0[0] + (L[0] - s0[0]) * k, s0[1] + (L[1] - s0[1]) * k, 'go']; } const q = (t - T.cuff(0, n)) / T.gap(n), i = C(Math.floor(q), 0, n - 1), f = i < n - 1 ? sm((q - i - .62) / .38) : 0; return [L[0], T.spot(i + (q < 0 ? 0 : f), n)[1], i]; } };
})();
