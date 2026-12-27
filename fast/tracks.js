// Where the races happen. Points are [x, height, z, width, extra bank]. Places are "point number and a bit".
'use strict';
GGF.tracks.push({
  id: 'ember', name: 'Ember Isle', place: 'A volcano island in the Pacific', theme: 'island', laps: 3, width: 24,
  pts: [[-230, 6, 436], [-90, 6, 446], [60, 7, 432], [200, 12, 372], [292, 20, 262], [322, 17, 140], [282, 30, 34], [322, 40, -76], [276, 48, -192], [160, 66, -236], [62, 92, -186], [52, 112, -96], [16, 118, -10, 20], [-46, 120, 62, 20], [-134, 112, 92], [-226, 74, 52], [-318, 44, -26], [-408, 26, -52], [-470, 16, 26], [-476, 12, 150], [-458, 9, 280], [-396, 7, 382], [-318, 6, 424]],
  loops: [{ at: 18.55, r: 19, adv: 30, shift: 27, w: 17 }],
  zones: [{ k: 'tunnel', a: 10.42, b: 11.76 }, { k: 'bridge', a: 11.76, b: 13.35 }, { k: 'gap', a: 12.42, b: 12.76 }, { k: 'bridge', a: 5.75, b: 6.3 }],
  start: .55,
  film: [{ at: 8.6, d: -90, h: 60, to: 10.6, th: 40, at2: 9.6, d2: -60, h2: 46, secs: 3, txt: 'Ember Isle' }, { at: 17.6, d: -34, h: 14, to: 18.6, th: 12, at2: 18.1, d2: -26, h2: 9, secs: 2.4 }, { at: 12.1, d: 40, h: 22, to: 12.6, th: 0, at2: 12.4, d2: 26, h2: 8, secs: 2.4 }],
  pads: [[1.25, -5], [1.25, 5], [2.5, 6], [3.6, -6], [4.55, 0], [6.55, 6], [7.6, -6], [9.4, 0], [11.9, -4], [11.9, 4], [14.15, 0], [16.4, -6], [18.3, 0], [18.42, 0], [20.4, 5], [21.6, -5]],
  ramps: [{ at: 12.24, w: 21, len: 18, h: 3.4 }, { at: 2.95, d: 7, w: 9, len: 17, h: 3.2 }, { at: 7.15, d: -7, w: 9, len: 17, h: 3 }, { at: 14.4, w: 23, len: 20, h: 3 }, { at: 20.75, d: 6.5, w: 9, len: 17, h: 3.2 }, { at: 1.62, d: 6, w: 11, len: 22, h: 4.4, off: 1, kind: 'pillar' }, { at: 4.62, d: -6, w: 10, len: 18, h: 3.5, off: 1, kind: 'drop' }, { at: 17.25, d: 6, w: 10, len: 18, h: 3.4, off: 1, kind: 'drop' }],
  // Where racers may jump onto each other's machines. Keep loops and gaps out of the 350 metres after it.
  steal: { a: 2.1, b: 4.3 },
  // Giant ramps: secs in the air, dodging what is up there (k: birds, rocks, comets, ice, rockets; see G.SKY).
  skies: [{ at: [15, 98], d: 4.5, w: 13, len: 28, h: 7, secs: 3.2, k: 'rocks' }],
  // Things racers set off themselves, by shooting them (or driving over a plate).
  spots: [{ k: 'barrels', at: 2.3, d: 9 }, { k: 'drop', at: 4.62, ramp: 6 }, { k: 'vents', at: 7.9, d: -5 }, { k: 'rocks', at: 9.15 }, { k: 'lavafall', at: 10.2, d: 6, w: 9 }, { k: 'barrels', at: 13.75, d: -9 }, { k: 'vents', at: 15.3, d: 5 }, { k: 'drop', at: 17.25, ramp: 7 }, { k: 'barrels', at: 20.15, d: 8 }, { k: 'rocks', at: 21.9 }],
  crates: [[1.05, 4], [3.35, 4], [5.4, 4], [8.3, 4], [11.55, 3], [15.4, 4], [17.4, 4], [20.1, 4]],
  stars: [[.9, -7, 7, 7], [3.1, 7, 7, 6, 6], [4.3, 8, -8, 8], [6.4, -7, 7, 6], [7.3, -7, -7, 6, 6], [9.0, 8, -4, 7], [12.35, 0, 0, 7, 7], [14.6, 0, 0, 9, 9], [16.0, -8, 6, 7], [19.4, -6, 6, 7], [20.9, 6.5, 6.5, 6, 6]],
  fixes: [[4.1, -8], [10.2, 7], [16.9, 7], [21.2, -8]],
  // What the island does to the racers. Each starts when the leader gets to a place on a lap.
  events: [
    { k: 'rex', lap: 1, at: 4.35, from: 4.8, to: 8.9 }, { k: 'erupt', lap: 1, at: 11.5, secs: 26 }, { k: 'pillar', lap: 2, at: .7, ramp: 5, block: { at: 1.72, d: -7.5, w: 9 } },
    { k: 'rex', lap: 2, at: 14.7, from: 15.2, to: 18.0 }, { k: 'erupt', lap: 2, at: 19.5, secs: 30 }, { k: 'rex', lap: 3, at: 3.3, from: 3.8, to: 8.9, n: 2 }, { k: 'erupt', lap: 3, at: 10, secs: 60 }]
});

// The shape of the land and what grows on it. h(x, z) is the bare ground before the road is cut into it.
(() => {
  const { clamp: cl, lerp, smooth: sm } = GGF, sin = Math.sin, cos = Math.cos;
  const wob = (x, z, f, p) => sin(x * f + p) * cos(z * f * 1.13 - p * .7) + .5 * sin((x + z) * f * 2.1 + p * 2) * cos((z - x) * f * 1.7) + .25 * sin(x * f * 4.3 - p) * cos(z * f * 4.7 + p);
  GGF.lands = {
    island: {
      sky: 'island', sun: [.8, .47, .36], sunColor: '#ffe2b8', fog: '#b4cbdc', haze: .00085, size: 760, sea: 0, dust: '#5d4a3a',
      h(x, z) {
        const a = Math.atan2(z, x), r = Math.hypot(x, z * .98), coast = 540 + 42 * sin(a * 3 + 1) + 26 * sin(a * 7) + 12 * sin(a * 13 + 2), e = (r - coast) / 90; let y = 9 + wob(x, z, .011, 1.3) * 7 + wob(x, z, .034, 4) * 2.2;
        const c = Math.hypot(x + 14, z - 26), ridge = 1 + .09 * sin(a * 9 + sin(r * .02) * 1.5) + .045 * sin(a * 23 + r * .03) + .02 * sin(a * 47 - r * .05); if (c < 380) y += 205 * Math.pow(sm(1 - c / 380), 1.35) * ridge; if (c < 118) { const rim = 142 + 16 * sin(a * 5 + 1); y = lerp(98, Math.min(y, rim), sm((c - 78) / 38)); }
        { const t = cl(((z + 122) * 50 - (x - 54) * 12) / 2644, 0, 1), d = Math.hypot(x - 54 + 12 * t, z + 122 - 50 * t); if (d < 62) y = lerp(y, Math.max(y, 143 + 9 * sin(x * .13 + z * .07) + 5 * sin(z * .21 - x * .1)), sm((62 - d) / 34)); } // the shoulder the tunnel runs through
        const v = Math.hypot(x - 390, z + 330); if (v < 210) y += 74 * sm(1 - v / 210) * (1 + .15 * sin(a * 31)); return e > 0 ? lerp(y, -26, sm(e * 1.1)) : lerp(y, 3.2, sm(1 + e * 2.2) * .85);
      },
      // How much grass, rock, sand, black rock and soil shows at a place (they are evened out later).
      mix(x, y, z, up, n) { const c = Math.hypot(x + 14, z - 26), black = sm((330 - c) / 130 + (n - .5) * .9), beach = sm((6.4 - y + (n - .5) * 2.4) / 1.6), steep = sm((.86 - up) / .14 + (n - .5) * .4); return [(1 - black) * (1 - beach) * (1 - steep), steep * (1 - black), beach * (1 - steep * .6), black * (1 - beach), (1 - black) * (1 - beach) * (1 - steep) * sm((n - .5) * 5)]; },
      grow: [ // name, how many tries, smallest and largest size, and where it likes to be
        ['tree', 7200, .85, 1.5, (y, up, c) => y > 7.5 && up > .72 && c > 250], ['palm', 520, .8, 1.25, (y, up) => y > 2.4 && y < 9.5 && up > .9], ['fern', 5200, .55, 1.25, (y, up, c) => y > 6.5 && up > .74 && c > 235], ['shrub', 3400, .7, 1.35, (y, up, c) => y > 5.5 && up > .74 && c > 225], ['grass', 15000, .45, .95, (y, up, c) => y > 4.6 && up > .78 && c > 215], ['rock', 900, .4, 2.6, y => y > .4]],
      core: [-14, 26], lava: { x: -14, z: 26, r: 88, y: 103 }, smoke: [-14, 120, 26]
    }
  };
})();
