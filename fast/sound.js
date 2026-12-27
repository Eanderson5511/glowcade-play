// Everything you hear: the voice of every ride, the weapons, and the mix. Bumps, skids and the rumble under two engines start from Kenney's free sounds (CC0); the rest is made here from noise and tones.
'use strict';
(() => {
  const G = window.GGF = window.GGF || {}, R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, SR = 32000, TAU = 6.2832, abs = Math.abs, sin = Math.sin;

  // ---------- making sounds ----------
  const make = (sec, f) => { const a = new Float32Array(SR * sec | 0); f(a); return a; }, env = (t, a, d) => t < a ? t / a : Math.exp(-(t - a) / d);
  const low = (a, k0, k1 = k0) => { let y = 0, z = 0; const n = a.length; for (let i = 0; i < n; i++) { const k = k0 + (k1 - k0) * i / n; y += (a[i] - y) * k; z += (y - z) * k; a[i] = z; } return a; };
  const high = (a, k) => { let y = 0; for (let i = 0; i < a.length; i++) { y += (a[i] - y) * k; a[i] -= y; } return a; };
  const noise = (a, g) => { for (let i = 0; i < a.length; i++) a[i] += (R() * 2 - 1) * g(i / SR); return a; };
  const tone = (a, f, g, sq = 0) => { let p = 0; for (let i = 0; i < a.length; i++) { const t = i / SR, v = g(t); p += f(t) / SR; if (!v) continue; const s = sin(p * TAU); a[i] += (sq ? Math.tanh(s * sq) : s) * v; } return a; };
  const plus = (a, b, k = 1, at = 0) => { const o = at * SR | 0; for (let i = 0; i < b.length && i + o < a.length; i++) a[i + o] += b[i] * k; return a; };
  const hiss = (sec, g, k0, k1) => low(noise(new Float32Array(SR * sec | 0), g), k0, k1);
  // A ring at one pitch, moving as it goes: what turns a buzz into a throat.
  const ring = (a, f, bw, k = 1) => { const o = new Float32Array(a.length); let y = 0, z = 0; const r = Math.exp(-Math.PI * bw / SR), g = (1 - r) * 2; let c = 0; for (let i = 0; i < a.length; i++) { if (i % 32 === 0) c = 2 * r * Math.cos(TAU * f(i / SR) / SR); const v = a[i] * g + c * y - r * r * z; z = y; y = v; o[i] = v * k; } return o; };
  // An animal's voice: a rough buzz through a mouth that opens and shuts.
  const voice = (sec, f0, g, mouth, breath = .08) => { const b = make(sec, a => { let p = 0; for (let i = 0; i < a.length; i++) { const t = i / SR; p = (p + f0(t) / SR) % 1; a[i] = ((p < .5 ? p * 4 - 1 : 3 - p * 4) ** 3 + (R() * 2 - 1) * breath) * g(t); } }), o = new Float32Array(b.length); for (const [f, bw, k] of mouth) plus(o, ring(b, f, bw), k * 6); return o; };
  // Every sound comes out equally loud in its loudest moment, so the numbers in the mix below mean something.
  const even = (a, want = .3) => { const w = SR / 20 | 0; let m = 0; for (let i = 0; i + 1 < a.length; i += w) { let e = 0, n = 0; for (let j = i; j < i + w && j < a.length; j++, n++) e += a[j] * a[j]; m = Math.max(m, e / w); } const k = want / (Math.sqrt(m) || 1); for (let i = 0; i < a.length; i++) { const v = a[i] * k; a[i] = abs(v) < .7 ? v : Math.sign(v) * (.7 + .29 * Math.tanh((abs(v) - .7) / .29)); } const n = Math.min(200, a.length >> 2); for (let i = 0; i < n; i++) a[a.length - 1 - i] *= i / n; return a; };
  const notes = (L, d, gap, v, sq = 0) => a => L.forEach((f, k) => tone(a, () => f, t => t < k * gap ? 0 : env(t - k * gap, .004, d) * v, sq));

  const BANK = {
    // bangs
    boom: () => make(1.9, a => { noise(a, t => env(t, .004, .42)); low(a, .32, .02); tone(a, t => 74 * Math.exp(-t * 2.2) + 24, t => env(t, .004, .5) * .5, 2); }),
    crash: () => make(2.6, a => { noise(a, t => env(t, .02, .9) * (.5 + .5 * abs(sin(t * 23 + sin(t * 61))))); low(a, .22, .04); tone(a, () => 46, t => env(t, .02, .6) * .3, 2); }),
    quake: () => make(3, a => { noise(a, t => env(t, .3, 1.1) * (.6 + .4 * sin(t * 31))); low(a, .03, .012); tone(a, t => 31 + 4 * sin(t * 9), t => env(t, .3, 1) * .05, 2); for (let k = 0; k < 9; k++) plus(a, hiss(.12, t => env(t, .001, .03), .4, .1), .12, .2 + R() * 1.6); }),
    // four kinds of gun, and the tank's
    gun0: () => make(.13, a => { noise(a, t => env(t, .001, .02)); low(a, .55, .14); tone(a, t => 210 * Math.exp(-t * 24) + 70, t => env(t, .001, .026) * .7, 3); }),
    gun1: () => make(.26, a => { noise(a, t => env(t, .002, .07)); low(a, .2, .04); tone(a, t => 120 * Math.exp(-t * 14) + 46, t => env(t, .001, .06) * .3, 2); for (let k = 0; k < 5; k++) plus(a, hiss(.03, t => env(t, .001, .006), .9), .2, .03 + k * .022 + R() * .01); }),
    gun2: () => make(.8, a => { noise(a, t => env(t, .0005, .012) * 1.4); plus(a, hiss(.8, t => env(t, .004, .22), .24, .04), 1.7); tone(a, t => 2300 * Math.exp(-t * 4), t => env(t, .001, .1) * .2); tone(a, t => 520 * Math.exp(-t * 40) + 52, t => env(t, .001, .08) * .7, 2); }),
    gun3: () => make(.2, a => { tone(a, t => 2600 * Math.exp(-t * 13) + 700, t => env(t, .001, .045) * .5); tone(a, t => 3910 * Math.exp(-t * 11) + 900, t => env(t, .001, .03) * .3); plus(a, high(hiss(.06, t => env(t, .001, .012), .95), .4), .5); }),
    cannon: () => make(1.1, a => { tone(a, t => 150 * Math.exp(-t * 11) + 34, t => env(t, .001, .17), 2.4); plus(a, hiss(1.1, t => env(t, .002, .16), .5, .03), 1.2); tone(a, () => 187, t => t < .1 ? 0 : env(t - .1, .001, .2) * .12, 1.5); }),
    hot: () => make(.9, a => { noise(a, t => env(t, .02, .3) * (.45 + .55 * Math.max(0, sin(t * 70)))); high(a, .3); low(a, .4, .1); tone(a, t => 340 - 150 * t, t => env(t, .002, .1) * .5, 4); }),
    // what comes out of crates
    rocket: () => make(1.2, a => { plus(a, hiss(1.2, t => env(t, .03, .42), .12, .34)); tone(a, t => 300 + 500 * t, t => env(t, .02, .16) * .16, 3); tone(a, t => 90 * Math.exp(-t * 6) + 40, t => env(t, .002, .07) * .6, 2); }),
    tick: () => make(.05, a => tone(a, () => 1760, t => env(t, .002, .012), 2)),
    lock: () => make(.3, a => { tone(a, () => 2093, t => t % .1 < .055 ? env(t % .1, .002, .1) : 0, 2.4); low(a, .7); }),
    alarm: () => make(.12, a => { tone(a, () => 988, t => env(t, .003, .04), 4); tone(a, () => 1318, t => env(t, .003, .03) * .5, 2); low(a, .5); }),
    throw: () => make(.28, a => { noise(a, t => sin(Math.min(1, t / .28) * 3.14) ** 2); low(a, .12, .34); }),
    grenade: () => make(.5, a => { tone(a, t => 640 * Math.exp(-t * 3) + 160, t => env(t, .001, .05), 1.4); plus(a, hiss(.4, t => sin(Math.min(1, t / .4) * 3.14) ** 2, .1, .3), .7, .05); }),
    mine: () => make(.5, a => { tone(a, () => 210, t => env(t, .001, .05), 3); [.16, .27, .38].forEach((w, k) => tone(a, () => 880 + k * 220, t => t < w ? 0 : env(t - w, .002, .025) * .6, 3)); }),
    laser: () => make(1, a => { tone(a, t => 620 + 240 * sin(t * 60) - t * 260, t => (t < .86 ? env(t, .01, 2) : 0) * .5, 4); tone(a, t => 1250 - t * 500, t => (t < .86 ? env(t, .01, 1.2) : 0) * .25); low(a, .5); }),
    shield: () => make(.8, a => { tone(a, t => 260 + 700 * t, t => env(t, .08, .3) * .5); tone(a, t => 392 + 1050 * t, t => env(t, .1, .3) * .35); }),
    block: () => make(.6, a => { for (const [f, k] of [[620, 1], [1490, .6], [2630, .4]]) tone(a, () => f, t => env(t, .001, .13) * k); tone(a, t => 1800 * Math.exp(-t * 9), t => env(t, .001, .05) * .5); }),
    slip: () => make(.7, a => { tone(a, t => 700 + 900 * t - 2600 * Math.max(0, t - .28), t => env(t, .03, .34) * (.6 + .4 * sin(t * 90)), 1.2); plus(a, hiss(.16, t => env(t, .01, .05), .4), .6); }),
    knock: () => make(.3, a => { tone(a, t => 330 * Math.exp(-t * 6) + 170, t => env(t, .001, .035), 1.6); tone(a, () => 770, t => env(t, .001, .016) * .7); tone(a, t => 260, t => t < .07 ? 0 : env(t - .07, .001, .03) * .5, 1.5); }),
    emp: () => make(1.5, a => { tone(a, t => 70 + 900 * Math.exp(-t * 5), t => env(t, .004, .35) * .6, 3); noise(a, t => R() < .03 ? env(t, .01, .7) : 0); tone(a, () => 48, t => env(t, .01, .5) * .5, 2); }),
    down: () => make(1.1, a => { tone(a, t => 240 * Math.exp(-t * 2.6) + 18, t => env(t, .01, .45), 5); low(a, .3, .06); }),
    ice: () => make(.7, a => { plus(a, high(hiss(.7, t => env(t, .06, .22), .7, .5), .2), .35); [1865, 2217, 2794, 3729].forEach((f, k) => tone(a, () => f, t => t < k * .06 ? 0 : env(t - k * .06, .002, .1) * .4)); }),
    freeze: () => make(.9, a => { for (let k = 0; k < 9; k++) { const f = 1400 + R() * 3800, w = R() * .25; tone(a, () => f, t => t < w ? 0 : env(t - w, .001, .07) * .25); } noise(a, t => env(t, .002, .05) * .6); }),
    flame: () => make(2.1, a => { noise(a, t => (t < 1.7 ? env(t, .05, 3) : env(t - 1.7, .001, .12) * .56) * (.55 + .45 * sin(t * 47 + 3 * sin(t * 19)))); low(a, .17, .07); for (let k = 0; k < 26; k++) plus(a, hiss(.02, t => env(t, .001, .005), .9), .22, R() * 1.8); }),
    twister: () => make(2, a => { noise(a, t => env(t, .4, .8) * (.6 + .4 * sin(t * 15))); const b = ring(a, t => 380 + 240 * sin(t * 7), 90), c = ring(a, t => 900 + 300 * sin(t * 5 + 1), 160); low(a, .08); plus(a, b, 5); plus(a, c, 2.4); }),
    magnet: () => make(1, a => { tone(a, t => 110 + 130 * t, t => env(t, .1, .45) * (.55 + .45 * Math.sign(sin(t * TAU * (9 + 14 * t)))), 5); tone(a, t => 55, t => env(t, .1, .4) * .6, 2); low(a, .3); }),
    bees: () => make(1.4, a => { for (const f of [204, 221, 236, 252]) tone(a, t => f * (1 + .06 * sin(t * (11 + f % 7)) + .02 * sin(t * 61)), t => env(t, .15, .6) * .3, 6); high(a, .12); low(a, .4); }),
    glue: () => make(.7, a => { tone(a, t => 130 + 70 * sin(t * 31) * Math.exp(-t * 3), t => env(t, .02, .16), 2); plus(a, hiss(.6, t => env(t, .01, .14) * (R() < .5 ? 1 : .2), .13, .05), 1.5); }),
    splat: () => make(.5, a => { plus(a, hiss(.5, t => env(t, .002, .07), .3, .06), 1.4); tone(a, t => 260 * Math.exp(-t * 16) + 70, t => env(t, .002, .05)); for (let k = 0; k < 5; k++) { const w = .08 + R() * .25, f = 300 + R() * 500; tone(a, t => f + 900 * Math.max(0, t - w), t => t < w ? 0 : env(t - w, .002, .012) * .5); } }),
    glove: () => make(.5, a => { tone(a, t => 170 + 420 * t + 60 * sin(t * 130), t => env(t, .004, .14), 2); tone(a, t => 1100 + 500 * sin(t * 88), t => env(t, .004, .1) * .2); }),
    punch: () => make(.45, a => { tone(a, t => 170 * Math.exp(-t * 17) + 44, t => env(t, .001, .09), 2.4); noise(a, t => env(t, .001, .014)); tone(a, t => 700 - 900 * t, t => t < .06 ? 0 : env(t - .06, .004, .09) * .25); }),
    shrink: () => make(.8, a => tone(a, t => 1100 * Math.exp(-t * 2.6) * (1 + .12 * sin(t * 75)), t => env(t, .01, .34), 1.5)),
    unshrink: () => make(.7, a => tone(a, t => 240 * Math.exp(t * 2.4) * (1 + .12 * sin(t * 75)), t => env(t, .02, .34), 1.5)),
    meteor: () => make(2, a => { const e = t => cl(t / 1.5, 0, 1) ** 2 * (t > 1.7 ? cl((2 - t) / .3, 0, 1) : 1); plus(a, hiss(2, e, .22, .08), 1.6); tone(a, t => 1500 - 560 * t, t => e(t) * .22, 1.2); }),
    meteorhit: () => make(2.4, a => { noise(a, t => env(t, .003, .5) + (t > .16 ? env(t - .16, .003, .7) : 0)); low(a, .4, .015); tone(a, t => 96 * Math.exp(-t * 3) + 21, t => env(t, .002, .7) * .7, 2.4); for (let k = 0; k < 12; k++) plus(a, hiss(.06, t => env(t, .001, .02), .5, .2), .5, .25 + R() * 1.4); }),
    // the race itself
    nitro: () => make(.24, a => { tone(a, t => 880 + 1500 * t, t => env(t, .004, .07) * .4); tone(a, t => 1320 + 1900 * t, t => env(t, .02, .07) * .3); }),
    crate: () => make(.42, notes([523, 784, 1047], .1, .06, .4, 1.4)), fix: () => make(.6, notes([440, 554, 659, 880], .14, .07, .4)), trick: () => make(.5, notes([659, 988, 1319], .13, .05, .35)), lap: () => make(.8, notes([587, 740, 880, 1175], .2, .08, .4, 1.5)), coin: () => make(.3, notes([1568, 2093], .07, .05, .4, 1.2)),
    pad: () => make(.7, a => { noise(a, t => env(t, .04, .22)); low(a, .1, .42); tone(a, t => 180 + 700 * t, t => env(t, .02, .22) * .5, 2); }), whoosh: () => make(.8, a => { noise(a, t => sin(Math.min(1, t / .8) * 3.14) ** 1.5); low(a, .06, .3); }), pass: () => make(.55, a => { noise(a, t => sin(Math.min(1, t / .55) * 3.14) ** 3); low(a, .34, .07); }),
    splash: () => make(1, a => { noise(a, t => env(t, .01, .26)); low(a, .5, .08); for (let k = 0; k < 7; k++) { const w = .15 + R() * .6, f = 400 + R() * 700; tone(a, t => f + 1400 * Math.max(0, t - w), t => t < w ? 0 : env(t - w, .003, .02) * .2); } }), stomp: () => make(.5, a => tone(a, t => 62 * Math.exp(-t * 5) + 26, t => env(t, .004, .13), 2)),
    horn: () => make(.55, a => { for (const f of [392, 494]) tone(a, () => f, t => (t < .16 || t > .22) && t < .5 ? .4 : 0, 5); low(a, .4); }), beep: () => make(.3, a => { tone(a, () => 440, t => env(t, .004, .12), 3); low(a, .4); }), go: () => make(.8, a => { tone(a, () => 880, t => env(t, .004, .35), 3); low(a, .4); }),
    roar: () => make(2, a => { const b = hiss(2, t => env(t, .1, .7) * (.6 + .4 * sin(t * 190)), .2, .08); tone(a, t => (88 + 40 * sin(Math.min(1, t / 1.4) * 3.1)) * (1 + .05 * sin(t * 160)), t => env(t, .12, .8), 6); for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * .7 + b[i] * 2.4); low(a, .2, .1); }),
    // gear changes, and what the animals say
    shift: () => make(.16, a => { noise(a, t => env(t, .002, .025)); low(a, .3, .1); tone(a, t => 130, t => env(t, .002, .03) * .5, 3); }), sigh: () => make(.34, a => { noise(a, t => env(t, .01, .08) * (.6 + .4 * sin(t * 210))); high(a, .3); low(a, .5, .2); }), growl: () => make(.7, a => { tone(a, t => 60 + 34 * sin(Math.min(1, t / .5) * 3), t => env(t, .05, .24) * (.6 + .4 * sin(t * 140)), 5); low(a, .22, .1); }),
    bark: () => { const w = voice(.17, t => 620 - 1500 * t, t => env(t, .008, .045), [[t => 1000 - 900 * t, 180, 1], [() => 2100, 260, .5]], .3); return make(.5, a => { plus(a, w, 1); plus(a, w, .9, .24); }); },
    meow: () => voice(.75, t => 430 + 330 * sin(Math.min(1, t / .62) * 2.6), t => sin(Math.min(1, t / .75) * 3.14) ** .7, [[t => 700 + 1100 * sin(Math.min(1, t / .7) * 3), 130, 1], [t => 2500 - 500 * t, 240, .4]]),
    yowl: () => voice(1.2, t => (330 + 240 * sin(Math.min(1, t / 1.1) * 2.9)) * (1 + .05 * sin(t * 38)), t => sin(Math.min(1, t / 1.2) * 3.14) ** .5, [[t => 800 + 500 * sin(t * 6), 140, 1], [t => 1900 + 300 * sin(t * 9), 220, .55]], .16),
    chime: () => make(1.3, a => [1047, 1319, 1568, 2093, 2637].forEach((f, k) => { const w = k * .055; tone(a, () => f, t => t < w ? 0 : env(t - w, .002, .28) * .3); tone(a, () => f * 2.76, t => t < w ? 0 : env(t - w, .001, .06) * .1); })),
    // for browsers that cannot speak: a silly mumble
    mumble: () => { const L = [[300, 700], [420, 1900], [600, 1100], [340, 900], [640, 1700]], a = new Float32Array(SR * 1.15 | 0); L.forEach(([f1, f2], k) => plus(a, voice(.19, t => 190 + 40 * sin(k * 2.1) - 90 * t, t => sin(Math.min(1, t / .19) * 3.14) ** .8, [[() => f1, 90, 1], [() => f2, 130, .6]]), 1, k * .2 + (k > 2 ? .05 : 0))); return a; }
  };

  // ---------- loops: the voices of the rides ----------
  // Something that fires again and again: every beat is a few short rings. f: beats a second, n: how many before it repeats, r: rings [pitch, how long, how loud], pat: uneven spacing, loud: uneven strength, hiss: dirt.
  const fire = o => { const L = Math.round(o.n / o.f * SR), a = new Float32Array(L), P = o.pat || [0], A = o.loud || [1]; for (let i = 0; i < o.n; i++) { const at = ((i + P[i % P.length]) / o.f + (o.jit || 0) * (R() - .5) / o.f) * SR | 0, v = A[i % A.length] * (1 + (R() - .5) * (o.rough ?? .3)); for (const [f, d, k] of o.r) { const n = Math.min(L, d * 5 * SR | 0), w = TAU * f * (1 + (R() - .5) * .04) / SR; for (let j = 0, q = (at + L * 2) % L; j < n; j++) { a[q] += sin(j * w) * Math.exp(-j / (d * SR)) * k * v; if (++q === L) q = 0; } } if (o.hiss) { const [d, k, c] = o.hiss, n = Math.min(L, d * 5 * SR | 0); let y = 0; for (let j = 0, q = (at + L * 2) % L; j < n; j++) { y += ((R() * 2 - 1) - y) * c; a[q] += y * Math.exp(-j / (d * SR)) * k * v; if (++q === L) q = 0; } } } if (o.push) for (let i = 0; i < L; i++) a[i] = Math.tanh(a[i] * o.push); return a; };
  // The end melts into the start, so nobody hears it go round.
  const round = (a, sec = .1) => { const n = sec * SR | 0, L = a.length - n, o = a.slice(0, L); for (let i = 0; i < n; i++) { const k = i / n; o[i] = a[i] * Math.sqrt(k) + a[L + i] * Math.sqrt(1 - k); } return o; };
  const level = (a, want = .2) => { let e = 0, m = 0; for (const v of a) m += v; m /= a.length; for (const v of a) e += (v - m) ** 2; const k = want / (Math.sqrt(e / a.length) || 1); for (let i = 0; i < a.length; i++) { const v = (a[i] - m) * k; a[i] = abs(v) < .6 ? v : Math.sign(v) * (.6 + .38 * Math.tanh((abs(v) - .6) / .38)); } return a; };
  // Turning a recording into part of a loop.
  const from = (b, sec, at = .5) => round(b.getChannelData(0).slice(at * b.sampleRate | 0, (at + sec) * b.sampleRate | 0));
  const air = (k, sec = 2) => round(hiss(sec, () => 1, k)), over = (a, b, k) => { for (let i = 0; i < a.length; i++) a[i] += b[i % b.length] * k; return a; };
  const LOOP = {
    wind: () => air(.06), burn: () => over(air(.14), ring(air(.5), () => 240, 120), 2), skid: B => B.skid ? from(B.skid, 2.6) : air(.3), hum: () => make(1, a => { for (const f of [110, 220, 331]) tone(a, () => f, t => .3 * (1 + .3 * sin(t * TAU * 6))); }), chop: () => fire({ f: 13, n: 13, r: [[62, .018, 1], [140, .01, .6]], hiss: [.014, 1.6, .16], rough: .15 }), swarm: () => round(make(1.2, a => { for (const f of [204, 221, 236, 252]) tone(a, t => f * (1 + .05 * sin(t * (11 + f % 7))), () => .3, 6); high(a, .12); low(a, .4); })), storm: () => { const a = air(.1, 3); return over(a, ring(a, t => 420 + 260 * sin(t * TAU / 1.45), 80), 6); },
    // a racing car: tight and bright, with a howl on top
    comet0: () => fire({ f: 92, n: 92, r: [[190, .011, 1], [410, .005, .6], [95, .012, .5]], hiss: [.003, .3, .5], rough: .22 }), comet1: () => fire({ f: 128, n: 128, r: [[330, .007, 1], [860, .0035, .9], [1750, .0018, .5]], hiss: [.002, .5, .8], rough: .16, push: 1.6 }),
    // a monster truck: slow, uneven, chesty, with a blower whining over it
    brute0: () => fire({ f: 33, n: 32, pat: [0, .16, -.05, .1], loud: [1, .7, .9, .6], r: [[58, .032, 1], [118, .02, .8], [240, .008, .6], [520, .005, .4]], hiss: [.008, .7, .3], rough: .35 }), brute1: () => { const a = fire({ f: 46, n: 48, pat: [0, .14, -.04, .1], loud: [1, .75, .95, .7], r: [[82, .02, .9], [176, .013, 1], [430, .006, 1], [790, .004, .6]], hiss: [.006, 1, .5], push: 1.8 }); const c = Math.round(620 * a.length / SR) / (a.length / SR); return tone(a, () => c, () => .3, 2); },
    // a motorbike: one small cylinder in a hurry, all rasp
    hornet0: () => fire({ f: 74, n: 74, loud: [1, .55], r: [[430, .006, 1], [860, .004, .8], [150, .006, .5]], hiss: [.002, .7, .9], rough: .45 }), hornet1: () => fire({ f: 118, n: 118, loud: [1, .5], r: [[610, .0042, 1], [1330, .0024, .9], [240, .004, .4]], hiss: [.0015, .9, .95], rough: .4, push: 2 }),
    // a rocket skateboard: little wheels rattling over the road, and the rockets
    board0: () => { const a = fire({ f: 26, n: 26, jit: .5, loud: [1, .4, .7, .3], r: [[1650, .0025, .7], [820, .004, .6]], hiss: [.006, 1, .5], rough: .8 }); return over(a, high(air(.3, 1), .1), .22); }, board1: () => { const a = air(.2); over(a, ring(a, () => 520, 160), 1.4); return a; },
    // a jet: a whistle that climbs, and a roar behind it
    swift0: () => { const a = make(1, a => { for (const [f, k] of [[1480, .5], [2220, .3], [2960, .2], [742, .14]]) tone(a, () => f, () => k); }); return over(a, air(.5, 1), .16); }, swift1: () => { const a = air(.1); for (let i = 0; i < a.length; i++) a[i] *= 1 + .25 * sin(i / a.length * TAU * 34); return a; },
    // a helicopter: blades, and a thin turbine
    whirl0: () => fire({ f: 11, n: 11, loud: [1, .82], r: [[60, .02, 1], [130, .012, .9], [310, .006, .6]], hiss: [.02, 2.2, .24], rough: .1 }), whirl1: () => { const a = make(1, a => { for (const [f, k] of [[840, .3], [1262, .16]]) tone(a, t => f, () => k, 1.5); }); return over(a, fire({ f: 22, n: 22, r: [[190, .008, .8]], hiss: [.01, 1.2, .3] }), .8); },
    // a tank: a clattering diesel, and tracks that squeak and clank
    tank0: B => { const a = fire({ f: 21, n: 21, pat: [0, .06, -.03], loud: [1, .8, .9], r: [[46, .03, 1.2], [98, .018, .8], [1100, .0016, .5]], hiss: [.004, 1.1, .5], rough: .35 }); return B.moto ? over(a, level(from(B.moto, a.length / SR + .1), .25), .5) : a; }, tank1: () => { const a = fire({ f: 15, n: 15, loud: [1, .5, .75], r: [[690, .006, .8], [1480, .004, .6], [180, .012, .9]], hiss: [.01, .9, .3], rough: .4 }); return tone(a, t => 1900 + 260 * sin(t * TAU * 3), t => .1 * Math.max(0, sin(t * TAU * 5)) ** 3); },
    // the dog: four paws in a gallop (two, two, and a breath in the air), and panting
    shiba0: () => paws([0, .11, .36, .46], .5, [[74, .02, 1], [150, .009, .6]], .9, .2), shiba1: () => { const a = new Float32Array(SR * .5 | 0); plus(a, hiss(.17, t => sin(Math.min(1, t / .17) * 3.14) ** 1.4, .42), 1); plus(a, hiss(.15, t => sin(Math.min(1, t / .15) * 3.14) ** 1.4, .24), .8, .25); return a; },
    // the big cat: padded feet, and a purr that rises with speed
    maine0: () => paws([0, .13, .4, .5], .56, [[72, .022, 1], [170, .012, .7]], .6, .18), maine1: () => purr(26, .75, 520),
    // the lazy cat: a deep purr that breathes in and out, with an easy trot
    tabby0: () => purr(18, 1.6, 290), tabby1: () => paws([0, .25], .5, [[84, .018, .8], [230, .009, .5]], .6, .2),
    // an open racing machine: a flat scream, very high up
    razor0: () => fire({ f: 176, n: 176, r: [[1050, .003, 1], [2100, .0018, .9], [350, .004, .3]], hiss: [.0015, .4, .9], rough: .08 }), razor1: () => fire({ f: 262, n: 262, r: [[1900, .0018, 1], [3800, .0011, .9], [790, .003, .5]], hiss: [.001, .6, 1], rough: .05, push: 2 }),
    // a big old cruiser: slow and deep, over a real engine's rumble
    duke0: B => { const a = fire({ f: 17, n: 24, pat: [0, .2, -.06, .12, .05, -.1, .16, 0], loud: [1, .62, .9, .7, 1, .55, .82, .7], r: [[41, .045, 1.1], [82, .028, .9], [165, .014, .7], [330, .008, .6]], hiss: [.012, .5, .16], rough: .25 }); return B.engine ? over(a, level(from(B.engine, a.length / SR + .1), .25), .55) : a; }, duke1: () => fire({ f: 27, n: 32, pat: [0, .18, -.05, .1], loud: [1, .65, .95, .7], r: [[64, .03, 1], [128, .02, 1], [250, .011, .9], [470, .006, .7]], hiss: [.007, .6, .24], push: 1.6 }),
    // the electric one: a hum that sings; and as a unicorn, metal hooves
    nova0: () => make(1, a => { for (const [f, k] of [[220, .5], [440, .3], [663, .22], [1320, .1]]) tone(a, () => f, t => k * (1 + .12 * sin(t * TAU * 5))); }), nova1: () => make(1, a => { tone(a, t => 880 + 26 * sin(t * TAU * 7), () => .3, 1.3); tone(a, t => 1764, () => .14); tone(a, t => 2640 + 30 * sin(t * TAU * 11), () => .1); }), hoof0: () => paws([0, .14, .3], .52, [[1180, .02, .6], [2140, .012, .4], [330, .012, .9], [92, .016, .8]], .5, .5), hoof1: () => round(make(1.2, a => { for (const f of [784, 1175, 1568]) tone(a, t => f, t => .2 * (1 + .6 * sin(t * TAU * (f % 5 + 2)))); }))
  };
  // Feet: when each one lands in a stride, how long the stride is, and what the landing sounds like.
  const paws = (at, sec, r, dirt, k) => { const a = new Float32Array(SR * sec * 2 | 0); for (let s = 0; s < 2; s++) at.forEach((w, i) => { const v = (i % 2 ? .75 : 1) * (.9 + R() * .2), b = make(.14, b => { for (const [f, d, g] of r) tone(b, t => f * (1 + Math.exp(-t * 90) * .5) * (i % 2 ? 1.07 : 1), t => env(t, .001, d) * g); }); plus(b, hiss(.1, t => env(t, .002, .014), k), dirt); plus(a, b, v, w + s * sec); }); return a; };
  // Purring is a soft flutter, a little stronger breathing out than in.
  const purr = (f, breath, m) => { const n = Math.round(f * breath * 2), a = fire({ f, n, r: [[62, .012, .7], [128, .008, .8], [m, .006, 1], [m * 2.1, .003, .6]], hiss: [.009, 1.3, .24], rough: .3 }), L = a.length; for (let i = 0; i < L; i++) { const q = i / L * 2, k = q % 1; a[i] *= (q < 1 ? 1 : .62) * (.25 + .75 * Math.min(1, sin(k * 3.14) * 2.4)); } return a; };

  // How each ride behaves. A racing engine climbs through its gears; the rest go by speed. m: what to do now: [rate of the first loop, its loudness, rate of the second, its loudness, how open the sound is].
  // x: { sp: speed (1 is flat out), ld: how hard it is working 0..1, rev: engine speed from the gearbox, on: boosting, air, st: steering }
  const car = (r0, r1, g0 = 1, g1 = 1, lo = 500, hi = 6500) => x => [r0 * x.rev, g0 * (1 - .55 * x.ld), r1 * x.rev, g1 * (.12 + .88 * x.ld), lo + hi * (x.ld * .7 + x.rev * .25)], run = (stride, g0, g1, pant) => x => { const k = cl(x.sp, .25, 1.6); return [stride * (.55 + .62 * k), x.air ? 0 : g0 * cl(x.sp * 3, 0, 1), pant * (.7 + .4 * k), g1 * (.35 + .65 * x.ld), 9000]; };
  const VOICE = {
    comet: { v: 1, gears: 6, lo: .62, hi: 1.42, shift: 'sigh', skid: 1, m: car(1, .92) }, brute: { v: 1.25, gears: 4, lo: .66, hi: 1.34, shift: 'shift', skid: .75, m: car(1, .95, 1, 1.05, 340, 3600) }, hornet: { v: .85, gears: 6, lo: .66, hi: 1.55, shift: 'shift', skid: 1.2, m: car(1, .9, .9, 1, 900, 9000) },
    board: { v: .9, m: x => [.45 + .95 * x.sp, x.air ? 0 : cl(x.sp * 1.6, 0, 1) * .8, .7 + .45 * x.sp + (x.on ? .35 : 0), .22 + .6 * x.ld + (x.on ? .5 : 0), 1600 + 5000 * x.ld] }, swift: { v: .85, m: x => [.5 + .62 * x.sp + (x.on ? .12 : 0), .55, .75 + .4 * x.sp, .35 + .55 * x.ld + (x.on ? .5 : 0), 1800 + 6000 * x.ld] }, whirl: { v: 1.05, m: x => [1.02 + .16 * x.sp, 1 + abs(x.st) * .4 + (x.on ? .25 : 0), .8 + .3 * x.sp, .28 + .3 * x.ld, 2200 + 4500 * x.ld] },
    tank: { v: 1.1, gears: 3, lo: .72, hi: 1.25, shift: 'shift', m: x => [x.rev, 1, .35 + .85 * x.sp, x.air ? 0 : cl(x.sp * 1.4, 0, 1) * .62, 900 + 4200 * x.ld] },
    shiba: { v: 1, boost: 'bark', skid: .4, m: run(1, 1.15, .5, 1) }, maine: { v: 1.05, boost: 'meow', skid: .3, m: x => { const q = run(1, .95, 0, 1)(x); q[2] = .85 + .75 * x.sp; q[3] = .55 + .45 * x.ld; return q; } }, tabby: { v: 1.25, boost: 'yowl', skid: .3, m: x => [.86 + .3 * x.sp, 1, .7 + .75 * x.sp, x.air ? 0 : cl(x.sp * 3, 0, 1) * .55, 3800] },
    razor: { v: .82, gears: 7, lo: .6, hi: 1.36, shift: 'shift', skid: 1, m: car(1, .96, .9, 1, 1200, 11000) }, duke: { v: 1.55, gears: 3, lo: .7, hi: 1.5, shift: 'growl', skid: .9, m: car(1, .9, 1.1, 1.1, 260, 2200) }, nova: { v: .8, boost: 'chime', skid: .7, m: x => [.45 + .95 * x.sp + (x.air ? .1 : 0), .8, .4 + 1.05 * x.sp, .1 + .5 * x.ld, 6000] }, hoof: { v: .95, boost: 'chime', m: x => { const q = run(1.05, 1, 0, 1)(x); q[2] = .8 + .3 * x.sp; q[3] = .1 + (x.on ? .4 : .08 * x.ld); return q; } }
  };
  const KIND = p => p.ride === 'nova' && (p.form || p.frm > .5) ? 'hoof' : VOICE[p.ride] ? p.ride : 'comet';

  // ---------- made once, kept for the next race ----------
  const BUF = {}, FILES = { engine: 'engine', moto: 'engine-motorcycle', skid: 'skid', impact: 'impact' }, here = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, ''), keep = (k, a) => { const b = new AudioBuffer({ length: a.length, numberOfChannels: 1, sampleRate: SR }); b.copyToChannel(a, 0); return BUF[k] = b; };
  let slice = 0; const rest = async () => { const n = performance.now(); if (n - slice > 9) { await new Promise(r => setTimeout(r)); slice = performance.now(); } }; G.rest = rest;
  let files = null; const fetchAll = () => files = files || Promise.all(Object.entries(FILES).map(async ([k, f]) => { try { const o = new OfflineAudioContext(1, 1, SR); BUF[k + '_'] = await o.decodeAudioData(await (await fetch(here + 'snd/' + f + '.mp3')).arrayBuffer()); } catch (e) { } }));
  const raw = () => ({ engine: BUF.engine_, moto: BUF.moto_, skid: BUF.skid_ });
  const loops = async L => { for (const k of L) if (!BUF[k]) { keep(k, level(LOOP[k](raw()))); await rest(); } };
  let ctx = null;

  // how loud each kind of sound is, from off to loud
  const STEP = { m: [0, .42, .88, 1.35], f: [0, .32, .64, .95], v: [0, .45, .8, 1] };
  G.Sound = class {
    // o.ac: a clock to play against in tests. o.lite: a controller that only plays its own ride.
    constructor(o = {}) {
      const C = window.AudioContext || window.webkitAudioContext, U = window.GC && GC.fastUI && GC.fastUI.sound; this.o = o; this.on = !!(o.ac || C); this.away = new Set(); this.told = new Set(); this.cars = {}; this.live = []; this.last = {}; this.b = BUF; if (!this.on) return;
      const ac = this.ac = o.ac || (ctx = ctx || U && U.ac || new C({ latencyHint: 'interactive' })), gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
      // everything meets in a limiter, so a pile-up is loud but never torn
      const lim = this.lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = .003; lim.release.value = .16; this.end9 = gain(.62, ac.destination); lim.connect(this.end9); this.out = gain(1, lim);
      this.fx = gain(1, this.out); this.eng = gain(1, this.fx); this.duckE = gain(1, this.eng); this.shots = gain(1, this.fx); this.mus = gain(1, this.out); this.duckM = gain(1, this.mus); this.amb = gain(1, this.fx); this.lv = { m: 2, f: 2, v: 2 }; this.vol(U ? U.get() : null);
      if (U) this.off = U.on(v => this.vol(v)); this.wake = () => { if (this.dead || document.hidden) return; if (this.ac.state !== 'running' && this.ac.resume) this.ac.resume().catch(() => { }); }; this.hide = () => { if (document.hidden) this.ac.suspend().catch(() => { }); else this.wake(); }; if (!o.ac) { for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, this.wake, { passive: true }); document.addEventListener('visibilitychange', this.hide); this.wake(); this.beat = setInterval(() => { if (this.tune) this.tune.tick(); if (this.heard && ac.currentTime - this.heard > .7) this.hush(); }, 90); }
      if (G.Tune && !o.lite) this.tune = new G.Tune(this, ac, this.duckM, this.amb);
    }
    vol(v) { if (v) this.lv = { ...this.lv, ...v }; if (!this.on) return; const t = this.ac.currentTime; this.mus.gain.setTargetAtTime(STEP.m[this.lv.m] ?? .88, t, .04); this.fx.gain.setTargetAtTime(STEP.f[this.lv.f] ?? .64, t, .04); }
    get voice() { return STEP.v[this.lv.v] ?? .8; }
    // lv: the level about to be raced (its song and background), or nothing for the menu.
    async load(lv, rides) {
      if (!this.on) return; await fetchAll(); if (this.o.lite) { await loops(['wind', 'burn', 'skid', ...rides.flatMap(k => [k + 0, k + 1])]); for (const k of ['shift', 'sigh', 'growl', 'bark', 'meow', 'yowl', 'chime', 'mumble']) await this.bank(k); return; }
      if (!BUF.impact && BUF.impact_) keep('impact', even(BUF.impact_.getChannelData(0).slice())); for (const k in BANK) await this.bank(k); await loops(Object.keys(LOOP)); if (this.tune) await this.tune.load(lv || 'menu');
    }
    async bank(k) { if (BUF[k]) return; keep(k, even(BANK[k]())); await rest(); }
    song(id, o) { if (this.on && this.tune) this.tune.play(id, o); }

    // One sound, once. v: loudness, pr: how much it matters. When too many play at once the least important one gives way.
    play(k, v = 1, rate = 1, pan = 0, pr = v) {
      const ac = this.ac, b = BUF[k]; if (!this.on || !b || !this.o.ac && ac.state !== 'running' || v < .012) return 0; const n = ac.currentTime; if (n - (this.last[k] ?? -9) < (k.startsWith('gun') ? .045 : .035)) return 0; this.last[k] = n; const L = this.live = this.live.filter(a => a.end > n);
      if (L.length >= 16) { const w = L.reduce((a, b) => b.pr < a.pr ? b : a); if (w.pr >= pr) return 0; w.g.gain.setTargetAtTime(0, n, .012); try { w.s.stop(n + .06); } catch (e) { } L.splice(L.indexOf(w), 1); }
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); if (abs(pan) > .05 && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = cl(pan, -.85, .85); g.connect(p); p.connect(this.shots); } else g.connect(this.shots); s.start(); L.push({ s, g, pr, end: n + b.duration / rate }); return 1;
    }
    // Engines and music step back for a moment when something big happens to you.
    duck(k, hold = .25) { const t = this.ac.currentTime; if (t < (this.dkT || 0) && k >= this.dk) return; this.dk = k; this.dkT = t + hold; for (const [g, a] of [[this.duckE, k], [this.duckM, .35 + .65 * k]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(a, t, .012); g.gain.setTargetAtTime(1, t + hold, .22); } }
    loop(k, to) { const ac = this.ac, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = BUF[k]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(to); s.start(0, R() * s.buffer.duration * .98); return { s, g }; }
    // A ride's voice: two loops through one filter.
    voiceOf(p, own) {
      const k = KIND(p), ac = this.ac; if (!BUF[k + 0] || !BUF[k + 1]) return null; const f = ac.createBiquadFilter(), g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null; f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = 1200; g.gain.value = 0; f.connect(g); if (pan) { g.connect(pan); pan.connect(this.duckE); } else g.connect(this.duckE);
      const c = { k, f, g, pan, own, a: this.loop(k + 0, f), b: this.loop(k + 1, f), v: p.v, ld: .5, rev: .7, gear: 0, sh: 0, was: 0, more: {} }; if (own) for (const q of ['skid', 'wind', 'burn']) if (BUF[q]) c.more[q] = this.loop(q, this.duckE); return c;
    }
    shut(c) { const t = this.ac.currentTime; c.g.gain.setTargetAtTime(0, t, .03); for (const q of [c.a, c.b, ...Object.values(c.more)]) { q.g.gain.setTargetAtTime(0, t, .03); try { q.s.stop(t + .2); } catch (e) { } } }
    // Sets a voice for this moment. vol: how loud, dop: the pitch bend of something rushing by, tc: how smoothly.
    drive(c, p, dt, vol, dop = 1, pan = 0, tc = .05) {
      const V = VOICE[c.k], t = this.ac.currentTime, set = (q, v) => q.setTargetAtTime(v, t, tc), sp = Math.max(0, p.v) / 64, on = p.on || p.kick > 0 ? 1 : 0, off = p.dead > 0 || p.fin && sp < .1, quiet = p.emp > 0, acc = dt > 0 ? (p.v - c.v) / dt : 0; c.v = p.v;
      const want = quiet || off ? 0 : on ? 1 : p.spin > 0 ? .15 : p.air ? .6 : cl(.52 + acc * .03, .08, .85); c.ld += (want - c.ld) * Math.min(1, dt * 9); c.sh = Math.max(0, c.sh - dt);
      if (V.gears) { const n = V.gears, q = sp / 1.02 * n; let g = Math.min(n, Math.floor(q)); if (g < c.gear && q > c.gear - .3) g = c.gear; if (g !== c.gear) { if (g > c.gear && c.own && sp > .15 && !off && t - (c.at || 0) > .3) { c.sh = .13; c.at = t; this.play(V.shift, .16 * vol * c.own, .92 + R() * .16, 0, .2); } c.gear = g; } const top = Math.min(1.25, (q - g + (g ? 1.6 : .15)) / (g ? 2.6 : 1.15)); let rev = V.lo + (V.hi - V.lo) * cl(top, 0, 1.2); if (p.air) rev = V.hi * 1.04; if (c.sh > 0) rev *= .86; if (p.dr) rev *= 1.05; if (quiet) rev = .3; c.rev += (rev - c.rev) * Math.min(1, dt * (c.sh > 0 ? 26 : p.air ? 6 : 13)); }
      const x = { sp, ld: c.sh > 0 ? c.ld * .35 : c.ld, rev: c.rev, on, air: p.air && !(c.k === 'swift' || c.k === 'whirl') ? 1 : 0, st: p.st || 0 }, m = V.m(x), loud = (off ? 0 : quiet ? .25 : p.ice > 0 ? .35 : 1) * V.v * vol * (.72 + .28 * cl(sp, 0, 1) + .2 * on);
      set(c.a.s.playbackRate, cl(m[0] * dop, .1, 4)); set(c.a.g.gain, m[1]); set(c.b.s.playbackRate, cl(m[2] * dop, .1, 4)); set(c.b.g.gain, m[3]); set(c.f.frequency, p.ice > 0 ? 300 : Math.min(12000, m[4])); set(c.g.gain, loud); if (c.pan) set(c.pan.pan, cl(pan, -.8, .8));
      if (on && !c.was && c.own && !off) { c.was = 1; if (V.boost && t - (c.bk ?? -9) > 1.4) { c.bk = t; this.play(V.boost, .5 * vol * c.own, .94 + R() * .12, 0, .8); } } else if (!on) c.was = 0;
      const M = c.more; if (M.skid) { const slide = (p.dr || p.spin > 0 || p.slk > 0) && !p.air && !off; set(M.skid.g.gain, slide ? .5 * (V.skid || 0) * vol : 0); set(M.skid.s.playbackRate, .85 + sp * .3); set(M.wind.g.gain, off ? 0 : vol * cl(sp - .45, 0, 1) * .5 * (p.air ? 1.5 : 1)); set(M.wind.s.playbackRate, .7 + sp * .6); set(M.burn.g.gain, on && !off ? vol * .55 : 0); set(M.burn.s.playbackRate, .85 + sp * .3); }
    }

    // Once a picture: your own ride in full, the nearest few quietly, everyone else silent, and whatever just happened.
    hear(s, evs, ids, dt) {
      if (!this.on || !this.o.ac && this.ac.state !== 'running') return; const t = this.ac.currentTime, own = s.p.filter(p => ids.includes(p.id)), here = own.filter(p => !this.away.has(p.id)), many = Math.max(1, own.length), share = 1 / Math.sqrt(many); this.heard = t; dt = Math.max(.001, dt); if (this.quiet) { this.quiet = 0; this.eng.gain.setTargetAtTime(1, t, .1); }
      this.wait9 = (this.wait9 || 0) + dt; if (this.wait9 > .024 || this.o.ac) { this.engines(s, own, here, many, share, this.wait9); this.wait9 = 0; } this.what(s, evs, own, here, share); if (this.tune && !this.o.ac) this.tune.tick();
    }
    // Forty times a second is plenty for engines.
    engines(s, own, here, many, share, dt) {
      const t = this.ac.currentTime, T = s.T, near = p => { let b = 1e9, w = null, g = 0; for (const o of own) { const q = T.gapTo(o.s, p.s), z = Math.hypot(q, (p.d - o.d) * 1.6, p.h - o.h); if (z < b) { b = z; w = o; g = q; } } return [b, w, g]; };
      // who gets a voice: yours, then the nearest. One that already has it keeps it unless somebody is clearly closer.
      const list = s.p.filter(p => !here.includes(p) && !(p.dead > 0) && !p.hid).map(p => { const [z, w, g] = near(p); return { p, z: this.away.has(p.id) ? 9 : z, w, g }; }).filter(a => a.z < 75).sort((a, b) => a.z * (this.cars[a.p.id] ? .7 : 1) - b.z * (this.cars[b.p.id] ? .7 : 1)).slice(0, this.away.size ? 5 : many > 2 ? 2 : 3), use = new Set([...here, ...list.map(a => a.p)].map(p => p.id));
      for (const id in this.cars) { const c = this.cars[id], p = s.p.find(q => q.id === id); if (!use.has(id) || !p || c.k !== KIND(p) || !!c.own !== here.includes(p)) { this.shut(c); delete this.cars[id]; } }
      for (const p of here) { const c = this.cars[p.id] = this.cars[p.id] || this.voiceOf(p, share); if (c) this.drive(c, p, dt, .62 * share, 1, many > 1 ? (own.indexOf(p) / (many - 1) - .5) * .5 : 0); }
      for (const a of list) { const p = a.p, c = this.cars[p.id] = this.cars[p.id] || this.voiceOf(p, 0); if (!c) continue; const shut = (a.w.v - p.v) * Math.sign(a.g || 1), dop = cl(1 + shut / 150, .8, 1.25), pan = (p.d - a.w.d) / (5 + abs(a.g) * .5); this.drive(c, p, dt, .36 * share * (1 - cl(a.z / 75, 0, 1)) ** 1.6, dop, pan, .06);
        // rushing by each other: a breath of wind on that side
        const side = Math.sign(a.g); if (c.side && side !== c.side && abs(a.g) < 7 && abs(a.w.v - p.v) > 9 && a.w.v > 20) this.play('pass', cl(abs(a.w.v - p.v) / 45, .15, .6) * share, 1, cl(pan * 2, -.8, .8), .25); c.side = side; }
      // things on the road that make a noise the whole time they are near: two at most
      const go = { heli: ['chop', .74, .8, 130], twister: ['storm', 1, .8, 120], tornado: ['storm', .9, .8, 120], bees: ['swarm', 1, .5, 60], swarm: ['swarm', 1, .5, 60] }, big = s.acts.filter(a => go[a.k]).map(a => ({ a, z: Math.min(1e9, ...own.map(p => Math.hypot(T.gapTo(p.s, a.s), a.h || 0))) })).sort((a, b) => a.z - b.z).slice(0, 2); this.act = this.act || [null, null];
      for (let i = 0; i < 2; i++) { const e = big.find(b => this.act[i] && this.act[i].id === b.a.id) || big.find(b => !this.act.some(c => c && c.id === b.a.id)), c = this.act[i]; if (c && (!e || c.id !== e.a.id)) { c.g.gain.setTargetAtTime(0, t, .1); c.s.stop(t + .6); this.act[i] = null; } if (e) { const [k, r, v, far] = go[e.a.k], c = this.act[i] = this.act[i] || (BUF[k] ? { ...this.loop(k, this.duckE), id: e.a.id } : null); if (c) { c.g.gain.setTargetAtTime(cl(1 - e.z / far, 0, 1) ** 2 * v, t, .08); c.s.playbackRate.setTargetAtTime(r, t, .1); } } }
      // your own warnings: a rocket coming, aiming, guns too hot, engine off
      let inc = 0, aim = 0; for (const p of here) { const w = this.last['w' + p.id] = this.last['w' + p.id] || {}; inc = Math.max(inc, p.inc || 0); if (p.lk && p.lkt < .3) aim = 1; if (p.hot && !w.hot) this.play('hot', .3 * share, 1, 0, .5); w.hot = p.hot; if (p.emp > 0 && !(w.emp > 0)) { this.play('down', .6, 1, 0, 1); this.duck(.3, .5); } w.emp = p.emp; if (p.sh > 0 && !w.sh) w.sh = BUF.hum ? this.loop('hum', this.duckE) : 0; if (w.sh) { w.sh.g.gain.setTargetAtTime(p.sh > 0 ? .12 : 0, t, .08); if (!(p.sh > 0)) { w.sh.s.stop(t + .5); w.sh = 0; } } }
      if (inc > 0 && t - (this.al || 0) > .34 - inc * .16) { this.al = t; this.play('alarm', .42, 1, 0, 1.2); } if (aim && t - (this.ai || 0) > .09) { this.ai = t; this.play('tick', .13, 1, 0, .3); }
    }
    // What just happened, each thing with its own sound.
    what(s, evs, own, here, share) {
      const T = s.T, ids = own.map(p => p.id), get = id => s.p.find(p => p.id === id), mine = id => ids.includes(id), spot = (x, d, far = 130) => { let b = 0, pan = 0; for (const p of own) { const g = T.gapTo(p.s, x), z = 1 - Math.hypot(g, p.d - (d || 0)) / far; if (z > b) { b = z; pan = ((d || 0) - p.d) / (6 + abs(g) * .6); } } return [b * b, pan]; };
      // from a place, or from a racer: yours is loud and in the middle, others by how near they are
      const at = (k, v, e, r = 1, far = 130, pr = v) => { const [b, pan] = spot(e.s, e.d, far); this.play(k, v * b, r, pan, pr * b); return b; }, by = (k, v, e, r = 1, pr = v, o = .55) => { const p = get(e.p); if (!p) return; if (mine(e.p)) return this.play(k, v * share ** .5, r, 0, pr * 1.6); const [b, pan] = spot(p.s, p.d); this.play(k, v * b * o, r, pan, pr * b * .7); }, some = (a = .92, b = .16) => a + R() * b, close = (e, far = 26) => spot(e.s, e.d, far)[0];
      for (const e of evs) { const p = e.p && get(e.p); switch (e.k) {
        case 'count': this.play('beep', .5, 1, 0, 2); break; case 'go': this.play('go', .6, 1, 0, 2); break;
        case 'bullet': { const g = p && p.kit ? p.kit[2] : 0; by('gun' + (g || 0), [.34, .46, .6, .34][g || 0], e, some(), .3, .3); break; }
        case 'cannon': by('cannon', .8, e, some(.94, .1), .8); if (mine(e.p)) this.duck(.55, .12); break;
        case 'boom': { const b = at('boom', .95, e, (e.r > 6 ? .8 : 1) * some(.88, .24), 200, 1.1); if (close(e) > .1) this.duck(.4, .22); break; }
        case 'lava': at('boom', .75, e, some(.68, .2), 170); break; case 'erupt': this.play('quake', .8, .8, 0, 1); this.play('crash', .7, .6, 0, 1.2); break; case 'quake': this.play('quake', .95, 1, 0, 1.4); break;
        case 'wreck': at('boom', 1, e, some(.76, .14), 200, 1.4); at('impact', .7, e, .7); if (mine(e.p)) this.duck(.22, .6); break;
        case 'hit': if (mine(e.p) && e.n > 9) { this.play('impact', cl(e.n / 40, .25, .7), some(.9, .3), 0, 1); this.duck(.5, .12); } break;
        case 'use': by({ grenade: 'grenade', mine: 'mine', rocket: 'rocket', laser: 'laser', shield: 'shield', ice: 'ice' }[e.w] || (BUF[e.w] && BANK[e.w] ? e.w : 'throw'), .6, e, e.w === 'mine' || e.w === 'grenade' ? 1 : some(.96, .08), .7); break;
        case 'slip': by('slip', .6, e, some(), .8); break; case 'knock': at('knock', e.big ? .8 : .5, e, some(.85, .35)); break; case 'emp': this.play('emp', .9 * Math.max(mine(e.p) ? 1 : 0, spot(e.s, e.d, 90)[0]), 1, 0, 1.2); break; case 'freeze': at('freeze', .85, e, 1, 130, 1); break; case 'shatter': at('freeze', .45, e, 1.4); break; case 'thaw': at('freeze', .5, e, 1.2); break; case 'chip': if (mine(e.p)) this.play('knock', .4, 1.7, 0, .9); break;
        case 'block': by('block', .5, e, 1, .9); break; case 'lock': if (mine(e.p)) this.play('lock', .3, 1, 0, .9); break; case 'aim': if (mine(e.p)) this.play('alarm', .5, .8, 0, 1.2); break; case 'dodge': if (mine(e.p)) this.play('trick', .5, 1.2, 0, 1); break; case 'hunt': if (mine(e.p)) this.play('horn', .45, .55, 0, .9); break; case 'strafe': at('gun0', .5, e, some(.72, .1), 110); break;
        case 'roar': this.play('roar', .95 * Math.max(.12, spot(e.s, e.d, 220)[0]), e.sad ? .75 : 1, 0, 1.2); break; case 'stomp': at('stomp', .85, e, 1, 90); break; case 'crash': this.play('crash', .9 * Math.max(.15, spot(e.s, e.d, 260)[0]), 1, 0, 1.3); break; case 'thud': at('stomp', .8, e, 1.4); break; case 'spot': at('impact', .7, e, 1.2, 160); break; case 'drop': at('slip', .8, e, .6); break;
        case 'bash': at('impact', .4 + e.z * .4, e, some(.9, .3), 90); if (close(e, 12) > .2) this.duck(.55, .1); break; case 'scrape': if (e.z) by('impact', .4, e, 1.4, .3); break; case 'land': by('impact', .55 * e.z, e, .8, .5); break; case 'splash': by('splash', .7, e, some(), .8); break; case 'whoosh': by('whoosh', .6, e); break;
        case 'star': by('nitro', .22, e, some(1, .1), .3, .4); break; case 'crate': by('crate', .4, e, 1, .7, .4); break; case 'fix': by('fix', .4, e, 1, .6, .4); break; case 'pad': by('pad', .5, e, 1, .6, .5); break; case 'drift': by('pad', .3, e, 1.3, .4, .4); break; case 'trick': by('trick', .3, e, 1 + e.n * .06, .6, .3); break; case 'landed': by('pad', .45, e, 1.1, .6, .4); break; case 'cash': if (mine(e.p) && e.n >= 30) this.play('coin', .2, 1, 0, .4); break;
        case 'leap': by('whoosh', .5, e, 1.35, .5); break; case 'bark': by('bark', .5, e, some(.94, .12), .8); break;
        case 'taunt': { const k = p ? KIND(p) : 'comet', a = VOICE[k].boost; by(a || 'horn', .45, e, a ? 1.08 : { tank: .5, brute: .7, duke: .6, hornet: 1.3, razor: 1.4, board: 1.6, swift: 1.15, whirl: .9 }[k] || 1, .8); break; }
        case 'lap': if (mine(e.p)) { this.play('lap', .4, 1, 0, 1); if (e.last && this.tune) this.tune.fast(); } break; case 'finish': if (mine(e.p)) { this.play('lap', .5, .8, 0, 1.2); if (this.tune) this.tune.sting(e.n <= 3 ? 'win' : 'done'); } break; case 'boss': if (this.tune) this.tune.sting('boss'); break;
        case 'tease': if (G.Talk && this.voice && mine(e.p) && !this.told.has(e.p)) G.Talk.speak(e, this); break;
        // the newer weapons and anything added later: a sound of the same name, from where it happened
        default: if (BANK[e.k] && BUF[e.k]) { if (e.s == null && !e.p && e.by) { by(e.k, .7, { p: e.by }, some(.95, .1), .9); break; } if (e.s != null && !mine(e.p)) { at(e.k, .8, e, some(.95, .1), e.k.startsWith('meteor') ? 220 : 120, .9); if (e.k === 'meteorhit' && close(e, 40) > .1) this.duck(.35, .3); } else if (e.p) by(e.k, .7, e, some(.95, .1), .9); else this.play(e.k, .6, 1, 0, .8); }
      } }
      if (evs.some(e => e.k === 'go') && this.tune) { this.tune.sting('start'); this.tune.play(T.def.id); } if (this.tune && (this.bs = (this.bs || 0) + 1) % 30 === 0) this.tune.boss(s.p.some(p => p.boss && !(p.dead > 0) && !p.fin) || s.acts.some(a => a.boss));
    }
    // A phone that is only the controller: just its own ride, from the few numbers the big screen sends.
    ride(p, dt) { if (!this.on || this.ac.state !== 'running') return; this.heard = this.ac.currentTime; if (this.quiet) { this.quiet = 0; this.eng.gain.setTargetAtTime(1, this.ac.currentTime, .1); } let c = this.cars.me; if (c && c.k !== KIND(p)) { this.shut(c); c = 0; } c = this.cars.me = c || this.voiceOf(p, 1); if (c) this.drive(c, p, dt, .42, 1, 0, .09); else if (this.asked !== KIND(p)) this.load(0, [this.asked = KIND(p)]); }
    // Nobody is driving any more: engines go quiet. They come back with the next picture.
    hush() { if (!this.on || this.quiet) return; this.quiet = 1; this.heard = 0; this.eng.gain.setTargetAtTime(0, this.ac.currentTime, .12); for (const id in this.cars) this.shut(this.cars[id]); this.cars = {}; for (const c of this.act || []) if (c) { c.g.gain.setTargetAtTime(0, this.ac.currentTime, .1); c.s.stop(this.ac.currentTime + .6); } this.act = null; for (const k in this.last) if (k[0] === 'w' && this.last[k] && this.last[k].sh) { this.last[k].sh.s.stop(); delete this.last[k]; } }
    end() { if (!this.on || this.dead) return; this.hush(); this.dead = 1; if (G.Talk) G.Talk.stop(); if (this.tune) this.tune.end(); clearInterval(this.beat); if (this.off) this.off(); for (const e of ['pointerdown', 'keydown', 'touchend']) removeEventListener(e, this.wake); document.removeEventListener('visibilitychange', this.hide); const o = this.end9; o.gain.setTargetAtTime(0, this.ac.currentTime, .08); setTimeout(() => { try { o.disconnect(); } catch (e) { } }, 500); this.on = false; }
  };
  Object.assign(G.Sound, { BANK, LOOP, VOICE, BUF, SR, kit: { make, env, low, high, noise, tone, plus, hiss, ring, round, level, even, keep, voice, rest } });
})();
