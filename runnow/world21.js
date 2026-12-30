// Mile 307 in 3D: people really do what they do. Feeding the fish, pouring, scrubbing, pulling a lever: hands go to the thing, something is in them, and nothing stops for it.
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.paint) return; const F = R.folk, C = R.C, V3 = (x, y, z) => new T.Vector3(x, y, z), J = (p, n) => p.J[F.ix[n]], K = s => s === 'L' ? 1 : -1, sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k, W = R.way, PI = Math.PI;
  const bx = (x, y, z, w, h, d, c, o) => ({ k: 'box', x, y, z, w, h, d, c, ao: 0, ...o }), cy = (x, y, z, r0, r1, h, c, o) => ({ k: 'cyl', x, y, z, r0, r1, h, c, ...o }), ba = (x, y, z, rr, c, o) => ({ k: 'ball', x, y, z, rr, c, n: 12, m: 8, ...o });
  // what is in the hands: a list of simple shapes, then where it sits and how it is turned. two: held by both
  const G = {
    can: [[cy(0, -.11, 0, .062, .066, .13, '#4f8f7a', { shine: .5, n: 16 }), cy(0, .02, 0, .062, .058, .008, '#3f7a68', { n: 16 }), bx(0, -.03, .105, .016, .016, .13, '#4f8f7a', { r: 0, tilt: -.5 }), cy(0, .015, .165, .020, .026, .02, '#3f7a68', { tilt: .9, n: 10 }), bx(0, .055, -.02, .014, .012, .10, '#3f7a68'), bx(0, -.02, -.072, .014, .15, .012, '#3f7a68')], [0, -.045, .03]],
    flakes: [[cy(0, -.05, 0, .026, .026, .085, '#e08a3a', { shine: .4, n: 14 }), cy(0, -.02, 0, .0265, .0265, .03, '#f3ead2', { n: 14, nocap: 1 }), cy(0, .035, 0, .027, .027, .014, '#3a6ea8', { n: 14 })], [0, .0, .01]],
    pot: [[cy(0, -.10, 0, .062, .070, .10, '#2a1a12', { shine: .9, n: 16 }), cy(0, .0, 0, .070, .048, .035, '#2b2b2e', { n: 16 }), cy(0, .035, 0, .046, .046, .012, '#1a1a1c', { n: 16 }), bx(0, -.04, -.085, .02, .12, .02, '#1a1a1c')], [0, -.01, .05]],
    mug: [[cy(0, -.05, 0, .036, .040, .09, '#d98f6a', { shine: .4, n: 14 }), bx(.05, -.005, 0, .016, .05, .010, '#d98f6a')], [0, .01, .01]],
    phone: [[bx(0, 0, 0, .070, .145, .009, '#16161a', { shine: .6 }), bx(0, 0, .0052, .062, .132, .001, '#6fa8d8', { glow: [.35, .5, .7] })], [.0, -.045, .0]],
    cloth: [[bx(0, -.004, 0, .15, .012, .11, '#e3d9b8', {}), bx(.02, .006, .01, .10, .010, .07, '#d6caa4', { lean: .1 })], [0, -.02, .02]],
    plate: [[cy(0, 0, 0, .06, .115, .014, '#e6e3da', { shine: .8, n: 20, tilt: 1.2 })], [0, .02, .02]],
    papers: [[bx(0, 0, 0, .21, .012, .29, '#ece8dc'), bx(.006, .012, .004, .21, .010, .29, '#f4f1e8', { r: .06 }), bx(-.004, .021, 0, .21, .006, .29, '#dfe6ec', { r: -.05 })], [0, .03, .04], 1],
    sheet: [[bx(0, 0, 0, .20, .27, .002, '#e4dcc4'), ...[0, 1, 2, 3, 4, 5, 6].map(i => bx(-.01 + (i % 3) * .004, .095 - i * .031, .0018, .15 - (i * 37 % 5) * .012, .005, .001, '#5a5346'))], [0, .04, .05], 1, [.6, PI, 0]],
    map: [R.PROPS.map, [0, .03, .06], 1, [.65, PI, 0]],
    boxes: [[bx(0, -.02, 0, .33, .040, .33, '#c69a62', {}), bx(.01, .022, .01, .33, .040, .33, '#b98b54', { r: .08 }), bx(0, .043, 0, .20, .002, .20, '#b8432e')], [0, .0, .13], 1],
    cushion: [[ba(0, 0, 0, .2, '#c9813f', { sx: 1.1, sy: .95, sz: .34, n: 18, m: 12 })], [0, .0, .08], 1],
    shirt: [[ba(0, 0, 0, .15, '#6a86b8', { sx: 1.1, sy: .5, sz: .75, n: 14, m: 9, f: (x, y, z) => 1 + .16 * Math.sin(x * 7 + z * 5) }), ba(.05, .05, .02, .10, '#c7b04e', { sx: 1.1, sy: .5, sz: .8, f: (x, y, z) => 1 + .2 * Math.sin(x * 6 - z * 7) })], [0, .02, .05], 1],
    blanket: [[bx(0, 0, 0, .40, .045, .24, '#7f9ec0'), bx(.004, .042, .002, .395, .040, .235, '#93b0cc'), bx(-.003, .080, 0, .39, .036, .23, '#7f9ec0'), bx(.06, .081, .001, .05, .037, .232, '#e8e2d2')], [0, .0, .07], 1],
    lunch: [[bx(0, 0, 0, .13, .05, .11, '#e9dcb8', { lean: .03 }), bx(0, -.002, 0, .134, .018, .114, '#7fa24a'), bx(0, .002, 0, .16, .058, .03, '#dfe6ea', { shine: .8 })], [0, .01, .06], 1],
    bottle: [[cy(0, -.10, 0, .031, .031, .15, '#5aa0c8', { shine: .8, n: 14 }), cy(0, .05, 0, .031, .015, .025, '#5aa0c8', { n: 14 }), cy(0, .075, 0, .016, .016, .02, '#e9e9ea', { n: 12 })], [0, .0, .01]],
    trays: [[bx(0, -.02, 0, .42, .018, .30, '#b4553c', { shine: .4 }), bx(0, .004, 0, .42, .018, .30, '#4c7f9c', { r: .03, shine: .4 }), bx(0, .028, 0, .42, .018, .30, '#b4553c', { r: -.03, shine: .4 })], [0, .0, .14], 1],
    gift: [[bx(0, 0, 0, .12, .09, .12, '#d9566a'), bx(0, 0, 0, .124, .094, .024, '#f3dc7a'), bx(0, 0, 0, .024, .094, .124, '#f3dc7a'), ba(0, .06, 0, .026, '#f3dc7a', { sy: .6 })], [0, .02, .07], 1],
    tire: [[{ k: 'ring', rr: .26, r2: .085, n: 26, m: 9, r: 1.5708, c: '#141415', shine: .12 }, cy(0, -.03, 0, .18, .18, .06, '#9a9da2', { t: 'metal', tilt: 1.5708, n: 16, shine: .8 })], [0, .02, .24], 1],
    bar: [[cy(0, -.32, 0, .013, .013, .64, '#3c3f44', { t: 'metal', tilt: 1.5708, n: 8, shine: .8 })], [0, -.01, .10]],
    flare: [[cy(0, -.12, 0, .014, .014, .22, '#b52a22', { n: 10 }), cy(0, .10, 0, .012, .008, .03, '#ffd27a', { glow: [4, 1.6, .7], n: 8 })], [0, .02, .02]],
    lamp: [R.PROPS.lantern, [0, .0, .01]], torch: [R.PROPS.torch, [0, 0, .03]], keys: [R.PROPS.keys, [0, -.03, .02]], camera: [R.PROPS.camera, [0, .02, .03]], snack: [R.PROPS.popcorn, [0, .05, .02]],
    fuse: [[cy(0, -.03, 0, .012, .012, .07, '#d8d2c0', { n: 10, shine: .6 }), cy(0, -.035, 0, .0135, .0135, .014, '#b08a3a', { t: 'metal', n: 10 }), cy(0, .032, 0, .0135, .0135, .014, '#b08a3a', { t: 'metal', n: 10 })], [0, .0, .02]],
    match: [[bx(0, .02, 0, .003, .06, .003, '#cdb07a'), ba(0, .056, 0, .006, '#ffb45a', { glow: [4, 2, .7], sy: 2 })], [0, .0, .01]],
    small: [[bx(0, 0, 0, .022, .022, .012, '#c8b06a', { shine: .7 })], [0, .0, .01]],
    rock: [[ba(0, 0, 0, .05, '#6d675e', { sx: 1.1, sy: .8, f: (x, y, z) => 1 + .12 * Math.sin(x * 5 + y * 7 + z * 3) })], [0, .01, .01]],
    branch: [[cy(0, -.5, 0, .014, .008, 1.0, '#3d2f20', { tilt: 1.1, n: 7 }), ...[0, 1, 2, 3, 4, 5].map(i => ba((i % 2 ? .08 : -.08), .05 + i * .035, .10 + i * .07, .075, '#2f4a2c', { sy: .5, n: 8, m: 5 }))], [0, .0, .06]],
    sand: [[ba(0, 0, 0, .10, '#b39b6c', { sy: 1.2, sz: .8, n: 14, m: 9 }), cy(0, .10, 0, .035, .045, .03, '#8f7a50')], [0, .02, .05]],
    tools: [[bx(0, 0, 0, .34, .14, .18, '#8a3a2a', { t: 'metal' }), bx(0, .09, 0, .20, .02, .03, '#2a2a2c')], [0, .02, .10], 1],
    rope: [[{ k: 'ring', rr: .09, r2: .016, n: 18, m: 6, r: 0, c: '#b59a6a' }, { k: 'ring', rr: .075, r2: .016, n: 18, m: 6, r: .5, c: '#a88c5c' }], [0, .0, .05], 1],
    book: [[bx(0, 0, 0, .16, .22, .035, '#5a2a30'), bx(.004, 0, 0, .152, .21, .028, '#e2d8bc')], [0, .03, .05], 1, [.6, PI, 0]], cup: [R.PROPS.cup || [], [0, .0, .01]],
    flower: [[cy(0, -.18, 0, .004, .004, .24, '#4c7a3c', { n: 6 }), ...[0, 1, 2, 3, 4].map(i => ba(Math.sin(i * 1.257) * .022, .075, Math.cos(i * 1.257) * .022, .019, '#e8e2ee', { sy: .5 })), ba(0, .08, 0, .012, '#e6b93a')], [0, .02, .02]],
    mic: [[bx(0, 0, 0, .055, .085, .032, '#1b1c1e'), ...[0, 1, 2].map(i => bx(0, .018 - i * .012, .0165, .036, .004, .002, '#6c6e72'))], [0, .03, .02]],
    horn: [[cy(0, -.02, .02, .02, .055, .12, '#c24a30', { tilt: 1.5708, n: 14, shine: .5 }), cy(0, -.08, -.03, .022, .022, .10, '#e8e4da', { n: 12 })], [0, .04, .03]],
    flaregun: [[cy(0, .03, .0, .02, .02, .14, '#c8641e', { tilt: 1.5708, n: 12 }), bx(0, -.03, -.03, .026, .08, .035, '#c8641e')], [0, .02, .03]],
    net: [[ba(0, 0, 0, .13, '#7d735c', { sx: 1.3, sy: .6, n: 12, m: 8, f: (x, y, z) => 1 + .2 * Math.sin(x * 11 + z * 9) })], [0, .02, .06], 1],
    boot: [[bx(0, 0, 0, .09, .20, .10, '#4a3524', {}), bx(0, -.075, .08, .09, .07, .16, '#4a3524', {}), bx(0, -.115, .05, .095, .018, .24, '#1a1512')], [0, .04, .05]],
    knife: [R.PROPS.knife || [], [0, .0, .04]], hat: [[cy(0, -.03, 0, .10, .095, .09, '#4a4438', { t: 'cloth', n: 16 }), cy(0, -.035, 0, .16, .16, .008, '#4a4438', { t: 'cloth', n: 18 })], [0, .02, .08], 1], jacket: [[ba(0, 0, 0, .19, '#3c4a5c', { sx: 1.2, sy: .55, sz: .8, n: 14, m: 9, f: (x, y, z) => 1 + .14 * Math.sin(x * 6 + z * 7) })], [0, .02, .07], 1],
    wood: [[bx(0, 0, 0, .62, .10, .05, '#5b4128', {})], [0, .0, .10], 1]
  };
  // what falls out of something: a thin stream, or a few crumbs
  const WET = { water: ['#a9cfe2', [.10, .16, .20]], brown: ['#3a2216', 0] };
  const stream = c => [cy(0, -.5, 0, .0045, .006, .5, c[0], { n: 7, shine: 1, ...(c[1] ? { glow: c[1] } : {}) })], crumbs = c => Array.from({ length: 12 }, (_, i) => bx((i * 37 % 11 - 5) * .005, -(i * 53 % 17) * .015, (i * 29 % 9 - 4) * .005, .006, .002, .006, c, { r: i }));
  // ---------- the hands ----------
  // where a part of the body really is right now, bent over or sitting down
  const H = (p, n) => p.at(n, V3());
  // at: where, in the person's own space (z is ahead, x is their left); f: fingers point; q: palm faces; k: how closed. All blended in from hanging arms
  const hand = (p, s, e, at, f, q, k = .4, pole) => {
    if (e <= .001) e = .001; const m = K(s), sh = J(p, 'arm' + s), L = p.rest[F.ix.foreL].length() + p.rest[F.ix.handL].length(), sit = p.seat21, n = sit ? V3(m * .13, (p.seat ?? .22) + .20, .26) : V3(m * (Math.abs(sh.x) + (p.fat || .054)), sh.y - L * .955 - .02 - (p.rt21 || 0), .05), a = V3(-.05, -1, .12).lerp(V3(...f), e), b = V3(-1, 0, .15).lerp(V3(...q), e); if (sit && p.nohead) { const y = H(p, 'eyeL'); at = at.clone(); at.y = Math.max(at.y, y.y - (p.act21.q[0] === 'shoe' ? .9 : .34)); at.z = Math.max(at.z, y.z + .27); at.x = C(at.x, -.24, .24); } const to = n.lerp(at, sm(e)); to.z += Math.sin(Math.min(1, e) * PI) * .05;
    p.handTo(s, to, V3(...(pole || [m * .75, -1, -.45]))); p.palm(s, V3(a.x * m, a.y, a.z), V3(b.x * m, b.y, b.z)); p.curl(s, mix(.3, k, e));
  };
  const GR = [-.35, .05, 1], PG = [-1, 0, -.25], UP = [-.12, .05, 1], PU = [-1, .4, 0], DN = [0, -1, -.05], FW = [0, .2, 1];
  // A: the thing itself. u: 0..1 through the act. t: seconds. each verb sets the hands, and gives back what the thing in the hands does
  const two = (p, e, at, w = .15, k = .35) => { hand(p, 'L', e, at.clone().add(V3(w, 0, 0)), UP, PU, k); hand(p, 'R', e, at.clone().add(V3(-w, 0, 0)), UP, PU, k); }, rest = (p, s, e, x = 0) => hand(p, s, x, V3(0, 0, 0), GR, PG, .3), at = (A, x, y, z) => A.clone().add(V3(x, y, z)), wob = (t, a, f) => Math.sin(t * f) * a;
  const low = A => C((1.18 - A.y) / .55, .08, 1), DO = {
    fill(p, A, u, t, e) { const w = sm((u - .3) / .15); hand(p, 'R', e, at(A, -.03, -.02, -.15), GR, PG, 1.1); hand(p, 'L', e, at(A, .07, .20 - .03 * w, -.13 + .04 * w), [0, .05, 1], DN, .75); return {}; },
    pour(p, A, u, t, e) { const w = sm((u - .12) / .16) * (1 - sm((u - .80) / .14)); hand(p, 'R', e, at(A, -.03, .22 + wob(t, .006, 3), -.17), GR, PG, 1.1); hand(p, 'L', e * .8, at(A, .13, .02, -.13), GR, PG, .7); return { rx: .85 * w, out: w > .7 ? 1 : 0, from: [0, -.03, .20] }; },
    shake(p, A, u, t, e) { const w = sm((u - .12) / .14) * (1 - sm((u - .84) / .12)); hand(p, 'R', e, at(A, -.02 + wob(t, .018, 26) * w, .20 + wob(t, .010, 21) * w, -.09), GR, PG, 1.1); hand(p, 'L', e * .7, at(A, .14, .02, -.14), GR, PG, .4); return { rx: 2.1 * w, out: w > .7 ? 1 : 0, from: [0, .02, .06] }; },
    wipe(p, A, u, t, e) { hand(p, 'R', e, at(A, -.02 + wob(t, .10, 7), .03 + (A.wall ? Math.cos(t * 7) * .09 : 0), -.05 + (A.wall ? 0 : Math.cos(t * 7) * .05)), A.wall ? [0, 1, .1] : [-.2, -.25, 1], A.wall ? [0, 0, 1] : DN, .12); hand(p, 'L', e * .9, at(A, .19, .01, -.10), [-.2, -.1, 1], DN, .2); return {}; },
    wash(p, A, u, t, e) { hand(p, 'L', e, at(A, .09, .10, -.16), [-.6, .3, .8], PG, .6); hand(p, 'R', e, at(A, .02 + wob(t, .045, 8), .13 + Math.cos(t * 8) * .035, -.13), [.3, .3, 1], [0, -.2, 1], .35); return { rz: wob(t, .2, 1.3) }; },
    type(p, A, u, t, e) { const j = u < .72 ? 1 : 0, h = u > .74 && u < .9 ? 1 : 0; hand(p, 'L', e, at(A, .075, .055 + Math.abs(wob(t, .016, 19)) * j, -.09), [-.25, -.2, 1], DN, .5); hand(p, 'R', e, at(A, -.075, .055 + Math.abs(Math.cos(t * 16)) * .016 * j + (h ? .10 * Math.sin((u - .74) / .16 * PI) : 0), -.09), [-.25, -.2, 1], DN, .5); return {}; },
    press(p, A, u, t, e) { const w = sm((u - .3) / .14) * (1 - sm((u - .62) / .16)); hand(p, 'R', e, at(A, 0, .02, -.17 + .11 * w), [0, .05, 1], DN, .75); rest(p, 'L', e); return { hit: w }; },
    turn(p, A, u, t, e) { const w = sm((u - .15) / .1) * (1 - sm((u - .85) / .1)), a = t * 4.2; hand(p, 'R', e, at(A, Math.sin(a) * .05 * w, Math.cos(a) * .05 * w, -.09), [Math.sin(a) * .5, .15, 1], [-.6, -Math.cos(a) * .5, .3], .8); rest(p, 'L', e); return {}; },
    crank(p, A, u, t, e) { const a = t * 6; hand(p, 'R', e, at(A, 0, Math.sin(a) * .09, -.08 + Math.cos(a) * .09), GR, PG, 1.2); rest(p, 'L', e); return {}; },
    lever(p, A, u, t, e) { const w = sm((u - .28) / .34), y = .16 - .46 * w; two(p, e, at(A, 0, y, -.09 - .06 * Math.sin(w * PI)), .05, 1.25); return { lean: -.18 * Math.sin(w * PI) + .2 * w }; },
    lift(p, A, u, t, e) { const w = sm((u - .30) / .38), k = A.clone().add(V3(0, 0, -.12)).lerp(V3(0, H(p, 'chest').y - .10, .34), w); two(p, e, k, .17, .3); return { bend: (1 - w) * low(A), held: u > .27 }; },
    put(p, A, u, t, e) { const w = sm((u - .16) / .42) * (1 - sm((u - .9) / .1) * .0), k = V3(0, H(p, 'chest').y - .10, .34).lerp(at(A, 0, .03, -.12), w); two(p, e, k, .17, .3); return { bend: w * low(A), held: u < .82 }; },
    stack(p, A, u, t, e) { const n = 3, f = C(u, 0, .999) * n, i = f | 0, g = f - i, w = sm(g / .7), x = mix(.26, 0, w), y = .04 + i * .045 + Math.sin(w * PI) * .14; two(p, e, at(A, x, y, -.12), .12, .3); return { held: 1, ry: x * .8 }; },
    pump(p, A, u, t, e) { const y = Math.sin(t * 6.4); two(p, e, at(A, 0, .34 + y * .15, -.14), .045, 1.25); return { lean: .10 - y * .14, rx: .75 - y * .22 }; },
    call(p, A, u, t, e) { const m = H(p, 'eyeR'); hand(p, 'R', e, V3(-.125, m.y - .115, m.z - .01), [.25, .85, .1], [1, .1, -.1], .9, [-1, -.8, .1]); rest(p, 'L', e, .0); return { rz: -.12, ry: 1.35, own: 1 }; },
    read(p, A, u, t, e) { const h = H(p, 'chest').y - .02; two(p, e, V3(0, h + wob(t, .004, 2), .36), .13, .9); return { own: 1 }; },
    see(p, A, u, t, e) { const m = H(p, 'eyeL'); hand(p, 'R', e, V3(-.09, m.y + .045, m.z + .05), [.9, .15, .25], [0, -1, .15], .1, [-1, .05, .2]); if (A.wall) hand(p, 'L', e, at(A, .17, -.06, -.03), [0, 1, .1], [0, 0, 1], .1); else rest(p, 'L', e); return { own: 1, lean: .12 }; },
    shine(p, A, u, t, e) { const a = H(p, 'armR').y; hand(p, 'R', e, V3(-.12 + wob(t, .05, 3), a - .02, .50), [0, .0, 1], [-1, 0, -.15], 1.15); hand(p, 'L', e, V3(.10, a + .10, .42), [0, 1, .1], [0, 0, 1], .1); return { own: 1 }; },
    toss(p, A, u, t, e) { const w = sm((u - .30) / .20), a = H(p, 'armR').y; hand(p, 'R', e, V3(-.27, a + .20, -.12).lerp(V3(-.02, a + .05, .55), w), [0, .8, .4], [0, .1, 1], .9 * (1 - w), [-1, -.2, -.5]); hand(p, 'L', e, V3(.18, a - .05, .40 - .3 * w), GR, PG, .3); return { held: u < .46, own: 1, twist: .35 * (1 - w) - .25 * w }; },
    tossback(p, A, u, t, e) { const w = sm((u - .3) / .22), a = H(p, 'armR').y; hand(p, 'R', e, V3(-.18, a - .12, .30).lerp(V3(-.46, a + .12, -.24), w), [0, .6, -.4], [-1, .1, -.4], .9 * (1 - w), [-1, -.4, 0]); rest(p, 'L', e, 0); return { held: u < .44, own: 1, twist: -.55 * w }; },
    open(p, A, u, t, e) { const w = sm((u - .28) / .40); hand(p, 'R', e, at(A, -.04 - .22 * w, 0, -.05 - .24 * w), [-.2, .3, 1], [-1, 0, .1], 1.2); rest(p, 'L', e, 0); return { lean: .06 - .1 * w }; },
    peek(p, A, u, t, e) { const w = sm((u - .2) / .3); hand(p, 'L', e, at(A, .15, .06 + .16 * w, -.12), GR, PG, .7); hand(p, 'R', e, at(A, -.10 + wob(t, .07, 4.5) * w, -.02, -.07 + .05 * w), [0, -.5, 1], DN, .5); return {}; },
    tie(p, A, u, t, e) { const a = t * 6; hand(p, 'L', e, at(A, .07 + Math.sin(a) * .04, .02 + Math.cos(a) * .04, -.13), [-.8, .1, .7], PG, 1); hand(p, 'R', e, at(A, -.07 - Math.sin(a) * .04, .02 - Math.cos(a) * .04, -.13), [-.8, .1, .7], PG, 1); return {}; },
    shakep(p, A, u, t, e) { two(p, e, at(A, 0, wob(t, .02, 13), -.10 + wob(t, .025, 13)), .13, .4); return {}; },
    wave(p, A, u, t, e) { const a = H(p, 'eyeR').y; hand(p, 'R', e, V3(-.30 + wob(t, .07, 9), a + .06, .24), [wob(t, .5, 9), 1, .05], [0, 0, 1], .08, [-1, -.7, 0]); rest(p, 'L', e, 0); return { own: 1 }; },
    shoe(p, A, u, t, e) { hand(p, 'R', e, V3(-.15, H(p, 'footR').y + .10 + (p.seat21 ? .16 : .02), p.seat21 ? .44 : .22), [0, -1, .35], [1, 0, 0], .7); hand(p, 'L', e, V3(.05, (p.seat21 ? .52 : .30), .30), [-.4, -.8, .4], DN, .5); return { own: 1, bend: 1, held: u < .6 }; },
    hear(p, A, u, t, e) { const m = H(p, 'eyeR'); hand(p, 'R', e, V3(-.125, m.y - .01, m.z - .055), [.05, .95, .3], [.3, 0, 1], .35, [-1, -.5, .1]); hand(p, 'L', e, at(A, .12, -.05, -.03), [0, 1, .1], [0, 0, 1], .1); return { roll: -.22 }; },
    yell(p, A, u, t, e) { const m = H(p, 'jaw'); for (const s of ['L', 'R']) hand(p, s, e, V3(K(s) * .085, m.y - .055, m.z + .10), [-.25, .75, .55], [-1, .05, -.35], .3); return { own: 1, jaw: u > .2 && u < .85 ? .34 + wob(t, .05, 15) : 0 }; },
    point(p, A, u, t, e) { const a = H(p, 'armR').y; hand(p, 'R', e, V3(-.22 + .42 * u + wob(t, .01, 9), a + .02 + Math.abs(wob(t, .03, 6)), .50), [0, .05, 1], DN, .9); rest(p, 'L', e, 0); return { own: 1, twist: .3 - .6 * u }; },
    feel(p, A, u, t, e) { hand(p, 'R', e, at(A, -.06 + wob(t, .10, 3.4), .02, -.06), [-.2, -.2, 1], A.up ? [0, 1, 0] : DN, .25); hand(p, 'L', e, at(A, .16, .02, -.14), [-.2, -.2, 1], DN, .2); return {}; },
    hold(p, A, u, t, e) { two(p, e, at(A, 0, 0, -.06), .10, 1.2); return { lean: .06 * wob(t, 1, 9) }; },
    pull(p, A, u, t, e) { const w = sm((u - .22) / .5); two(p, e, at(A, 0, .32 - .52 * w, -.08 - .10 * w), .09, 1.25); return { held: 1, lean: .12 * w }; },
    pass(p, A, u, t, e) { const w = Math.sin(C((u - .15) / .7, 0, 1) * PI), h = H(p, 'chest').y - .12; hand(p, 'R', e, V3(-.10 + .30 * wob(t, 1, 2.2) * w, h + .06, .34 + .10 * w), GR, PG, .9); hand(p, 'L', e, V3(.12 + .30 * wob(t, 1, 2.2) * w, h, .32 + .10 * w), GR, PG, .8); return { own: 1 }; },
    lay(p, A, u, t, e) { const w = sm((u - .1) / .45); hand(p, 'R', e, V3(-.10, H(p, 'chest').y, .34).lerp(at(A, -.02, .06, -.06), w), [-.2, -.5, 1], PG, .8); rest(p, 'L', e, 0); return { held: 1, bend: w * low(A) }; },
    hug(p, A, u, t, e) { two(p, e, at(A, 0, 0, .02), .16, .3); return {}; }
  };
  // which one, what is in the hands, and how low: k = 1 is down on one knee. y moves the hands up or down from the spot
  const JOB = {
    a_paper: ['type'], a_coffee: ['pour', 'pot', { y: .04, wet: 'brown' }], a_fish: ['shake', 'flakes', { y: .22, dust: '#e0a050' }], a_plant: ['pour', 'can', { y: .26, wet: 'water' }], a_call: ['call', 'phone'], a_music: ['turn', 0, { y: .05 }],
    d_sofa: ['put', 'cushion'], d_wash: ['wash', 'plate', { L: 1, y: .06 }], d_pizza: ['lift', 'boxes'], d_beds: ['put', 'blanket'], d_desk: ['stack', 'papers', { y: -.05 }], d_wear: ['lift', 'shirt', { k: .75 }], d_ra: ['read', 'sheet'],
    m_sand: ['stack', 'lunch', { y: -.05 }], m_water: ['fill', 'bottle'], m_cook: ['wave'], m_friend: ['wave'], m_cake: ['put', 'gift', { y: -.08 }], m_tray: ['stack', 'trays', { y: .02 }], m_door: ['open'], l_bag: 0, l_in: ['open'],
    beams: ['press'], dial: ['turn'], roadmap: ['read', 'map'], photo: ['photo', 'camera'], share: ['pass', 'snack'], rear: ['wipe', 'cloth', { wall: 1 }], roll: ['crank'], domeon: ['press'], papers: ['peek'], hush5: ['press'], belts: ['press'], badge: ['point'],
    grip: ['hold'], hazard: ['press'], handle: ['hold'], cooler: ['hold'], lookout: ['point'], yell: ['yell'],
    lantern: ['lay', 'lamp', { k: .8, y: -.2 }], jack: ['pump', 'bar', { k: .85, y: -.12 }], spare: ['lift', 'tire'], flares: ['lay', 'flare', { k: 1 }], hood: ['read', 'map'], watch5: ['shine', 'torch'],
    bell: ['press', 0, { y: .02 }], tire: ['lift', 'tire', { y: -.1 }], till: ['open', 0, { y: -.1 }], cold: ['open'], pane: ['see', 0, { wall: 1 }], cb: ['turn', 0, { y: .08 }], power: ['lever'], fuse: ['peek', 0, { y: .06 }], shoo: ['shine', 'torch'], blinds: ['pull', 0, { y: .1 }], count: ['point'], candle5: ['lay', 'match', { y: -.12 }],
    file: ['point'], mirror: ['see'], clock: ['see'], under: ['feel', 0, { up: 1 }], smell: ['mug', 'cup'], keys: ['point'], levA: ['lever'], levB: ['lever'], gate: ['lever'], jfuse: ['press', 'fuse'], jkeys: ['open', 'keys'], jmap: ['point'], jear: ['hear'], recipe: ['read', 'sheet'],
    s_light: ['shine', 'torch'], s_rock: ['tossback', 'rock'], s_branch: ['pull', 'branch'], s_howl: ['yell'], s_bag: ['tossback', 'snack'], s_call: ['wave'],
    c_branch: ['pull', 'branch'], c_lamp: ['put', 'jacket'], c_track: ['wipe', 'branch'], c_stone: ['shakep'], c_calm: ['shakep'], c_drip: ['put', 'hat'],
    k_lamp: ['lay', 'match'], k_sand: ['shake', 'sand', { dust: '#c2a878' }], k_junk: ['toss', 'tools'], k_rope: ['tie', 'rope'], k_brake: ['lever'], k_call: ['yell'],
    c_globe: ['turn'], c_chair: ['peek'], c_rug: ['peek', 0, { k: 1, y: .10 }], c_note: ['read', 'sheet'], c_frame: ['turn', 0, { y: -.05 }], c_clock: ['open'], desk: ['read', 'book'], door: ['open', 0, { y: -.15 }],
    p_knife: ['lay', 'knife'], p_candle: ['yell'], p_plate: ['stack', 'plate'], p_chair: ['tie'], p_talk: ['wave'], p_wall: ['see'],
    crate: ['peek', 0, { k: .7, y: .1 }], pack: ['peek', 0, { k: 1, y: .15 }], coat: ['peek'], drum5: ['tie', 'rope'], boot5: ['shake', 'boot', { k: .5, y: .1, dust: '#5a6a72' }], net5: ['tie', 'net', { k: .6, y: .1 }], tarp: ['pull', 'jacket'], gapB: ['toss', 'rope'], rope8: ['pull', 'rope', { y: .25 }],
    g_flare: ['up', 'flaregun'], g_horn: ['blow', 'horn'], g_net: ['tossback', 'net'], g_lamp: ['press'], g_cut: ['press'], g_talk: ['say', 'mic'], coffee: ['see'], wall: ['point'], booth: ['call', 'phone']
  }; for (let i = 0; i < 6; i++) { JOB['up' + i] = ['shakep', 0, { k: .9, y: -.05 }]; JOB['f_' + i] = ['lay', 'flower', { k: .55 }]; JOB['bk' + i] = ['open', 'book']; }
  for (const s of ['pin', 'fuse', 'chalk', 'coin', 'match', 'gum']) JOB['s_' + s] = ['shoe', s === 'fuse' ? 'fuse' : 'small'];
  // a few that need no spot of their own
  DO.photo = (p, A, u, t, e) => { const a = H(p, 'eyeR').y; hand(p, 'R', e, V3(-.08, a - .05, .52), GR, PG, .9, [-1, -.8, 0]); hand(p, 'L', e, V3(.09, a - .05, .50), GR, PG, .8, [1, -.8, 0]); return { own: 1, smile: 1, ry: PI }; };
  DO.mug = (p, A, u, t, e) => { const m = H(p, 'jaw'), w = sm((u - .15) / .2) * (1 - sm((u - .75) / .2)); hand(p, 'R', e, V3(-.07, .86, .40).lerp(V3(-.045, m.y - .075, m.z + .15), w), [-.75, .6, .1], [-.3, .1, -1], .8); rest(p, 'L', e, 0); return { own: 1 }; };
  DO.up = (p, A, u, t, e) => { const a = H(p, 'armR').y; hand(p, 'R', e, V3(-.20, a + .46 - (u > .4 && u < .5 ? .05 : 0), .10), [0, 1, .1], [-1, 0, -.1], 1.1, [-1, 0, -.2]); rest(p, 'L', e, 0); return { own: 1, rx: -1.35, glow: u > .4 && u < .7 }; };
  DO.blow = (p, A, u, t, e) => { const m = H(p, 'jaw'); hand(p, 'R', e, V3(-.04, m.y - .05, m.z + .16), [-.7, .6, .3], [-.3, .1, -1], .9); rest(p, 'L', e, 0); return { own: 1 }; };
  DO.say = (p, A, u, t, e) => { const m = H(p, 'jaw'); hand(p, 'R', e, V3(-.05, m.y - .10, m.z + .10), [-.6, .75, .2], [-.4, .1, -1], .8); rest(p, 'L', e, 0); return { own: 1, jaw: .06 + .06 * Math.sin(t * 13) }; };
  DO.take = (p, A, u, t, e) => { const w = sm((u - .34) / .26); hand(p, 'R', e, at(A, -.04, .02, -.08).lerp(V3(-.24, H(p, 'hips').y + .10, .02), w), GR, PG, .9); rest(p, 'L', e, 0); return { held: u > .28 && u < .66, twist: -.25 * w }; };
  DO.aimback = (p, A, u, t, e) => { const a = H(p, 'armR').y, k = u > .42 && u < .52 ? .06 : 0; hand(p, 'R', e, V3(-.42, a + .10 + k, -.30), [-.35, .15 + k * 3, -1], [-1, 0, .3], 1.1, [-1, -.3, .2]); rest(p, 'L', e, 0); return { held: 1, own: 1, twist: -.6, ry: PI + .35 }; };
  R.ACT = JOB; R.ACTS = DO; R.ACTG = G;
  // ---------- the body ----------
  const LEN = { take: 3.6, type: 2.8, pour: 2.8, shake: 2.4, wash: 2.8, stack: 3, pump: 2.8, call: 3, read: 2.4, tie: 2.6, photo: 2.2, yell: 1.8, press: 1.3, toss: 1.4, tossback: 1.1, wave: 1.9, lever: 1.9, shoe: 2 }; R.actLen = id => { const q = JOB[id]; return q ? LEN[q[0]] || 2.2 : 0; };
  const pp = R.Person.prototype, tick0 = pp.tick, SEAT = { ride: 1, drive: 1, slump: 1, huddle: 1, sit: 1 };
  const body = (p, t) => {
    const a = p.act21, e = a.e, o = a.o || {}, k = (a.q[2] && a.q[2].k || 0) * e, ry = a.lean || 0; p.seat21 = 0; const b = (a.bd || 0) * e, hy = J(p, 'hips').y, f = J(p, 'footL').y; const dn = (hy - f) * .52 * k, br = Math.sin(t * 1.5) * .010; p.rt21 = dn;
    p.root.set(0, -.012 - dn - .03 * b, -.10 * b - .10 * k); p.set('hips', .02 + .42 * b + .16 * k, (o.twist || 0) * .4 * e, 0); p.set('spine', .02 + .24 * b + .12 * k + ry * e + br, (o.twist || 0) * .5 * e, (o.roll || 0) * .3 * e); p.set('chest', .10 * b + ry * .6 * e - br, (o.twist || 0) * .5 * e, (o.roll || 0) * .3 * e); p.set('neck', -.12 * b, 0, (o.roll || 0) * .3 * e); p.set('head', .0, 0, (o.roll || 0) * .5 * e); p.set('clavL', 0, 0, -.10); p.set('clavR', 0, 0, .10); p.solve();
    for (const S of ['L', 'R']) { const m = K(S), q = J(p, 'foot' + S), back = S === 'R' ? 1 : 0; p.footTo(S, V3(q.x * (.75 + .3 * k), q.y + back * .09 * k, q.z + (back ? -.30 : .17) * k + (back ? -.10 : .05) * b), V3(m * .12, .05, 1), back * .75 * k, m * .14); }
  };
  pp.tick = function (dt, pose) {
    const a = this.act21; if (!a || pose !== undefined) return tick0.call(this, dt, pose); const base = this.pose, seat = SEAT[base] || this.lap;
    return tick0.call(this, dt, (p, t, d) => {
      if (seat || a.e < .02 || p.sp > .35 && !a.still) { (typeof base === 'function' ? base : R.poses[base] || R.poses.stand)(p, t, d); p.seat21 = seat ? 1 : 0; p.rt21 = 0; if (seat && a.bd > .5) { p.set('spine', .05 + .55 * a.e, 0, 0); p.solve(); } } else body(p, t);
      const A = (a.A || V3(0, 1.05, .46)).clone(); A.wall = a.q[2] && a.q[2].wall; A.up = a.q[2] && a.q[2].up; if (seat && p.nohead && !A.up) { const y = H(p, 'eyeL'); A.y = Math.max(A.y, y.y - .24); A.z = Math.max(A.z, y.z + .43); A.x = C(A.x, -.12, .12); } const o = a.o = DO[a.q[0]](p, A, a.u, t, a.e) || {}; a.bd = Math.max(o.bend || 0, 0); if (o.jaw !== undefined) p.face.jaw = o.jaw; const h = p.held && p.held[a.sl]; if (h && a.n) { h.g.visible = o.held === undefined ? a.e > .35 : !!o.held && a.e > .3; h.o.rot = [(a.r0 ? a.r0[0] : 0) + (o.rx || 0), (a.r0 ? a.r0[1] : 0) + (o.ry || 0), (a.r0 ? a.r0[2] : 0) + (o.rz || 0)]; }
      if (a.fx) { const g = a.fx, v = !!o.out && a.e > .8; g.visible = v; if (v) { p.solve(); const w = p.at('handR', V3()); const top = V3(w.x + o.from[0], w.y + o.from[1], w.z + o.from[2] + .05); if (a.dust) { g.position.copy(top); g.position.y -= (t * .9 % .22); } else { g.position.copy(top); g.scale.set(1, Math.max(.05, top.y - (A.y - .10)) * 2, 1); } } }
    });
  };
  // ---------- the world starts and ends them ----------
  const ONE = { press: 1, turn: 1, open: 1, tossback: 1, wave: 1, lay: 1, point: 1, crank: 1, call: 1 }, TALK = { wave: 1, call: 1, yell: 1, point: 1, shine: 1, see: 1, hear: 1 }, FREE = { dorm: 1, mess: 1, lot: 1, walk: 1, gas: 1, maze: 1, manor: 1, bank: 1, grave: 1 }, CAR = { car: 1, cop: 1, pop: 1 }, pr = R.World.prototype;
  // in the car: where the thing is, in front of the one who sits there
  const NEAR = { rear: [0, .92, .34], roll: [.30, .66, .30], beams: [.26, .74, .42], dial: [-.22, .72, .50], hush5: [-.22, .72, .50], domeon: [-.05, 1.28, .30], belts: [.16, .40, .18], papers: [0, .56, .50], handle: [.26, 1.16, .22], grip: [0, .74, .40], hazard: [-.12, .74, .48], cooler: [0, .60, .40], share: [0, .7, .4], p_knife: [-.10, .84, .42], p_plate: [0, .84, .42], p_chair: [.0, .62, .30], under: [0, .70, .40], k_lamp: [0, .74, .46], k_sand: [.36, .62, .30], k_rope: [.30, .66, .32], k_brake: [-.10, .70, .42], g_lamp: [0, .84, .50], g_cut: [.12, .74, .44], c_lamp: [0, .40, .50], c_branch: [0, .9, .44], c_track: [0, .22, .52], c_stone: [0, .46, .50], c_calm: [.34, .66, .30], c_drip: [0, .52, .46], s_branch: [-.12, 1.5, .34] };
  pr.act21 = function (i, id, live) {
    const p = this.P[i], q = JOB[id]; if (!p || !q || !p.g || !p.g.visible) return; if (p.act21) { if (p.act21.id === id) { p.act21.ok = p.act21.ok || !live; return; } this.stop21(p); }
    const o = q[2] || {}, a = { id, q, t: 0, e: 0, u: 0, len: R.actLen(id), ok: !live, live, ph: this.ph, J: FREE[this.ph] && this.job11 ? this.job11({ ph: this.ph }, id) : null, still: 1 }; if (/^up\d/.test(id)) a.J = null; if (a.J && o.y) a.J.y += o.y; if (!a.J && NEAR[id]) a.A = V3(...NEAR[id]); const g = q[1] && G[q[1]]; a.sl = o.L ? 'L' : 'R'; const tor = q[1] !== 'torch' && q[0] !== 'shine' && p.held && p.held.R && p.held.R.n === 'torch'; // the light goes to the other hand while this one is busy
    if (g && g[0].length) { a.n = q[1]; a.old = p.held && p.held[a.sl] ? p.held[a.sl].n : null; if (g[2] && p.held && p.held.L) { a.oldL = p.held.L.n; p.give('L'); } R.PROPS['x21' + a.n] = g[0]; p.give(a.sl, 'x21' + a.n); const h = p.held[a.sl]; h.o = { at: g[1].slice(), up: g[2] ? 0 : 1, mid: g[2] ? 1 : 0, far: .035, rot: [0, 0, 0] }; a.r0 = g[3]; h.g.visible = false; }
    if (tor) { a.old = 'torch'; if (!a.n) { a.gave = 1; p.give('R'); } if (ONE[q[0]] && !(p.held && p.held.L)) { a.tl = 1; p.give('L', 'torch'); } }
    if (o.wet || o.dust) { a.dust = o.dust; a.fx = R.make9(p.li, o.wet ? stream(WET[o.wet]) : crumbs(o.dust)); a.fx.visible = false; p.g.add(a.fx); } if (a.J) a.J.y -= p.g.position.y; p.act21 = a; return a;
  };
  pr.stop21 = function (p) { const a = p.act21; if (!a) return; p.act21 = null; p.seat21 = 0; if (a.tl) p.give('L'); if (a.gave) p.give('R', 'torch'); if (a.fx) { a.fx.removeFromParent(); a.fx.traverse(o => o.geometry && o.geometry.dispose()); } if (a.n) { p.give(a.sl); if (a.old && !(p.held && p.held[a.sl])) p.give(a.sl, a.old); if (a.oldL) p.give('L', a.oldL); } p.cv21 = null; };
  const set0 = pr.set; pr.set = function (v, s, dt, me) {
    if (this.ks21 && !v.cn) { const L = this.ks21; this.ks21 = null; if (this.kp21 === s.ph) this.P.forEach((p, i) => { const k = L[i]; if (!k) return; p.arms = k[0]; p.lap = k[1]; p.busy = k[2]; p.face.smile = k[3]; p.face.jaw = 0; }); } else if (!this.ks21 && v.cn) { this.kp21 = s.ph; this.P.forEach(p => this.stop21(p)); this.ks21 = this.P.map(p => [p.arms, p.lap, p.busy, Math.min(p.face.smile, .6)]); } // whatever somebody did in a scene ends with that scene
    set0.call(this, v, s, dt, me); const cut = v.cn; this.P.forEach((p, i) => {
      const a = p.act21; if (!a) return; if (cut || a.ph !== s.ph || !p.g.visible) return this.stop21(p); a.t += dt; const go = p.sp > .8 && a.t > .25, end = a.off || go || a.t > a.len && a.ok || a.t > a.len + 6; if (end) { a.off = 1; a.e -= dt / (go ? .18 : .32); if (a.e <= 0) return this.stop21(p); } else a.e = Math.min(1, a.e + dt / .32);
      a.u = a.ok ? C(a.t / a.len, 0, 1) : C(a.t / a.len, 0, .62); const k = sm(a.e); if (!a.J) { if (!CAR[s.ph] && i !== me) p.look = null; return; }
      // turn to it and take the last small step, without walking into anything
      const g = p.g, dx = a.J.x - g.position.x, dz = a.J.z - g.position.z, d = Math.hypot(dx, dz) || 1, ang = Math.atan2(dx, dz), want = Math.max(0, d - .56); if (a.st === undefined) { const P = R.planOf(s.ph); let m = 0; for (let j = 1; j <= 8; j++) { const x = g.position.x + dx / d * want * j / 8, z = g.position.z + dz / d * want * j / 8, [X, Z] = P.push(x, z, .20); if (Math.hypot(X - x, Z - z) > .03) break; m = want * j / 8; } a.st = m; }
      g.position.x += dx / d * a.st * k; g.position.z += dz / d * a.st * k; g.rotation.y += wrap(ang - g.rotation.y) * k; const D = Math.hypot(a.J.x - g.position.x, a.J.z - g.position.z); a.A = V3(0, C(a.J.y, .12, 1.75), C(D, .34, .62)); { const T9 = TALK[a.q[0]] ? 1 : 0; p.look = T9 ? V3(a.J.x + dx / d * 1.6, g.position.y + J(p, 'eyeL').y, a.J.z + dz / d * 1.6) : V3(a.J.x, a.J.y + g.position.y, a.J.z); } p.quick = 7; if (/^(dorm|mess|lot)$/.test(s.ph) && a.u > .75) p.face.smile = Math.max(p.face.smile, .8);
    });
  };
  // the picture of it: beside them, a little ahead, where nothing is in the way
  const seen = (P, h, x, z, e) => P && P.sight ? P.sight({ x: h.x, y: e, z: h.z }, { x, y: e + .1, z }) : 1;
  const clearTo = (P, h, x, z) => { let k = 1; if (P && P.push) for (let i = 1; i <= 8; i++) { const X = mix(h.x, x, i / 8), Z = mix(h.z, z, i / 8), q = P.push(X, Z, .12); if (Math.hypot(q[0] - X, q[1] - Z) > .03) { k = (i - 1) / 8; break; } } return k; };
  pr.cam21 = function (p, ph, tall) {
    const a = p.act21; if (!a || !a.J) return null; const g = p.g.position, y0 = g.y, ang = Math.atan2(a.J.x - g.x, a.J.z - g.z), eye = J(p, 'eyeL').y - (p.rt21 || 0), hy = C(a.J.y, .3, 1.5), mid = V3(mix(g.x, a.J.x, .60), y0 + mix(hy, eye, .44), mix(g.z, a.J.z, .60)), sp = Math.max(.60, eye - hy + .22); let q = p.cv21;
    if (!q) { const P = R.planOf(ph); let best = -9; const h = V3(g.x, 0, g.z); for (const s of [1, -1]) for (const w of [1.25, 1.65, .95, 2.1]) for (const r of [1.3, 1.0]) { const x = g.x + Math.sin(ang + s * w) * r, z = g.z + Math.cos(ang + s * w) * r, c = Math.min(clearTo(P, h, x, z), seen(P, h, x, z, y0 + eye)), F = P && P.facing ? P.facing({ x: g.x + (x - g.x) * c, y: y0 + eye + .1, z: g.z + (z - g.z) * c }, mid) : 9; let m = 1; for (const o of this.P) { if (o === p || !o.g.visible) continue; const X = o.g.position.x, Z = o.g.position.z, dx = x - g.x, dz = z - g.z, u = C(((X - g.x) * dx + (Z - g.z) * dz) / (dx * dx + dz * dz), 0, 1.3); m = Math.min(m, Math.hypot(g.x + dx * u - X, g.z + dz * u - Z)); } const CG = (ph === 'walk' || ph === 'lot') && this.car && this.car.g.visible ? this.car.g.worldToLocal(V3(g.x + (x - g.x) * c, y0 + 1, g.z + (z - g.z) * c)) : null, inn = CG && Math.abs(CG.x) < 1.25 && Math.abs(CG.z) < 2.75 ? -4 : 0; /* never from inside the car */ const v = inn - (F < .5 ? 1.6 - F * 2 : 0) + c * r * 1.2 + Math.min(m, .55) * 1.4 - Math.abs(w - 1.3) * .3; if (v > best) { best = v; q = { s, w, r: Math.max(.55, r * c) }; } } p.cv21 = q; }
    if (a.q && a.q[1] === 'lunch23' && this.kp23) { // over the shoulder, so the face of whoever hands it over can be seen
      const k = this.kp23.g.position, A = Math.atan2(k.x - g.x, k.z - g.z), P = R.planOf(ph), b = [1, -1].map(s => ({ s, c: Math.min(...[clearTo, seen].map(f => f(P, V3(g.x, 0, g.z), g.x + Math.sin(A + s * 2.15) * 1.15, g.z + Math.cos(A + s * 2.15) * 1.15, y0 + eye))) })).sort((x, y) => y.c - x.c)[0], R1 = Math.max(.6, 1.15 * b.c), e = y0 + eye, at = V3(g.x + Math.sin(A + b.s * (2.15 - .08 * a.u)) * R1, e + .12, g.z + Math.cos(A + b.s * (2.15 - .08 * a.u)) * R1); return { at, to: V3(mix(g.x, k.x, .8), e - .26, mix(g.z, k.z, .8)), fov: tall ? 58 : 46 }; }
    const w = q.w + .10 * a.u, r = q.r, at = V3(g.x + Math.sin(ang + q.s * w) * r, y0 + Math.max(eye + .10, .7), g.z + Math.cos(ang + q.s * w) * r), d = at.distanceTo(mid); return { at, to: mid, fov: C(Math.atan(sp * (tall ? 1.0 : .62) / d) * 360 / PI, 30, tall ? 78 : 60) };
  };
  if (R.LAP && !R.LAP.do21) R.LAP.do21 = R.LAP.rest;
})();
