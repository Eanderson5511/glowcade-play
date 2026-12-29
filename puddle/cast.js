// Puddle Lane: who everybody is and what they wear.
'use strict';
(() => {
  const P = globalThis.PL = globalThis.PL || {};
  P.HAIRS = ['puffs', 'afro', 'braids']; P.COATS = [0xf27fb0, 0x9a6be0, 0x2fb3ac, 0x4a90e8, 0xf0705a]; P.OUTFITS = ['princess', 'knight', 'coat'];
  // What she can put on. at: where. cost: in the game's own pretend coins. gift: a friend gives it on the way. Everything else is there from the start.
  P.GEAR = { bow: { at: 'hat' }, tiara: { at: 'hat' }, flowers: { at: 'hat', cost: 3 }, horn: { at: 'hat', cost: 8 }, stars: { at: 'hat', gift: 1 }, wings: { at: 'back' }, cape: { at: 'back' }, rainbow: { at: 'back', cost: 5 }, fairy: { at: 'back', cost: 10 }, courage: { at: 'heart', gift: 1 }, dragon: { at: 'back', gift: 1 }, brave: { at: 'scarf', gift: 1 }, honest: { at: 'pin', gift: 1 }, scooter: { at: 'ride' }, bike: { at: 'ride', gift: 1 }, puff: { at: 'ride', gift: 1 }, zoom: { at: 'ride', gift: 1 }, steed: { at: 'ride', gift: 1 }, teddy: { at: 'back', gift: 1 }, band: { at: 'hat', gift: 1 }, lights: { at: 'hat', gift: 1 }, champ: { at: 'back', gift: 1 }, laurel: { at: 'hat', gift: 1 }, jet: { at: 'back', gift: 1 }, notes: { at: 'hat', gift: 1 }, tutu: { at: 'out', gift: 1 }, bloom: { at: 'hat', gift: 1 }, toque: { at: 'hat', gift: 1 }, fold: { at: 'hat', gift: 1 }, quill: { at: 'hat', gift: 1 }, straw: { at: 'hat', gift: 1 }, flutter: { at: 'back', gift: 1 }, crystal: { at: 'hat', gift: 1 } };
  P.has = (k, own) => !k || P.GEAR[k] && (!P.GEAR[k].cost && !P.GEAR[k].gift || (own || []).includes(k));
  P.fit = (f, own) => { f = f || {}; const n = (v, m) => Math.max(0, Math.min(m - 1, v | 0)), g = (k, at) => k && P.GEAR[k] && P.GEAR[k].at === at && P.has(k, own) ? k : ''; return { o: f.o === 3 ? ((own || []).includes('tutu') ? 3 : 0) : n(f.o, 3), c: n(f.c, P.COATS.length), h: n(f.h, 3), hat: f.hat == null ? 'tiara' : g(f.hat, 'hat'), back: f.back == null ? '' : g(f.back, 'back'), heart: f.heart ? g(f.heart, 'heart') : '', scarf: f.scarf ? g(f.scarf, 'scarf') : '', pin: f.pin ? g(f.pin, 'pin') : '', ride: f.ride ? g(f.ride, 'ride') : '' }; };
  // The princess. f: [outfit, colour, hair, hat, back]. missing: one boot is gone until the end.
  P.heroLook = (f, missing) => { const [o, c, hair, hat, back, heart, scarf, pin, ride] = f || [0, 0, 0, 'tiara', ''], col = P.COATS[c] ?? P.COATS[0]; return { skin: 0x8a5638, hair: 0x1c1310, style: P.HAIRS[hair] || 'puffs', band: !hat, top: o === 1 ? 0xcfd6ea : col, trim: o === 3 ? 0xffffff : o === 0 ? 0xfff3dc : o === 1 ? 0xffd45e : 0xfff3dc, sash: col, legs: o === 3 ? 0xffd9e2 : o === 1 ? 0x7f8bb5 : o === 0 ? 0xfff3f8 : [0x7a4fb0, 0x5a6ad0, 0x7a4fb0, 0xffb84d, 0x3d8f8a][c], cut: ['gown', 'knight', 'coat', 'tutu'][o], feet: o === 3 ? [['slip', 0xffa9bd]] : missing ? [['sock', 0xff7eb0, 0xffffff], ['boot', 0xffcf2e]] : [['boot', 0xffcf2e]], lash: 1, studs: 0xffd24a, bag: o === 2 ? 0xb5743c : 0, ties: c === 0 ? 0xffd24a : 0xff7eb0, fine: 1, hat2: hat, back, heart, scarf, pin, ride, pet: 1 }; };
  // Friends who help: [word for a screen reader, look]
  P.HELPERS = [
    ['A warrior queen with a golden crown and purple armor', { big: 1, skin: 0x7a4a30, hair: 0x1a110e, style: 'bun', ties: 0xffcf4a, top: 0xdfe3f2, sash: 0x8a4fc9, legs: 0x6a5a9a, cut: 'knight', feet: [['boot', 0xffcf4a]], lash: 1, studs: 0xffd24a, size: .98, hat2: 'tiara', back: 'cape' }],
    ['A warrior poet king with a beard, a golden crown and a blue cape', { big: 1, skin: 0x6f4329, hair: 0x18100d, style: 'locs', beard: 0x18100d, top: 0xc9d2e6, sash: 0x2f62b8, legs: 0x3a4a78, cut: 'knight', feet: [['boot', 0x8a5a35]], size: 1.06, wide: 1.06, hat2: 'tiara', back: 'cape' }],
    ['A girl with a red raincoat and short dark hair', { skin: 0xe3b18c, hair: 0x231a18, curl: 0, style: 'bob', top: 0xe8484f, trim: 0xffffff, legs: 0x3a5a8c, cut: 'coat', feet: [['boot', 0x3a5a8c]], lash: 1, nose: .85 }],
    ['A boy with locs and a green sweater', { skin: 0x6f4329, hair: 0x1b1210, style: 'locs', top: 0x46a35c, trim: 0xffe08a, stripe: 0xffe08a, legs: 0x35507a, feet: [['shoe', 0xffffff]], size: 1.08 }],
    ['A tall man with a beard', { big: 1, skin: 0x7a4a30, hair: 0x1b1210, style: 'fade', beard: 0x1b1210, top: 0x2f6fb5, trim: 0x24578f, legs: 0x4a4a55, feet: [['shoe', 0x7a5238]], wide: 1.08 }],
    ['A woman with a high bun and a purple dress', { big: 1, skin: 0x9a6343, hair: 0x20140f, style: 'bun', ties: 0xffb84d, top: 0x8a4fc9, trim: 0xffb84d, cut: 'dress', legs: 0x9a6343, sleeve: .4, feet: [['shoe', 0xffb84d]], lash: 1, studs: 0xffd24a, size: .96 }],
    ['A grandma with silver hair and glasses', { big: 1, skin: 0x8f5b3e, hair: 0xcfcac6, browc: 0xb7b0aa, style: 'afro', specs: 0xc0392f, top: 0xf2a7b8, trim: 0xffffff, vest: 0xd9778f, legs: 0x6a6f8c, feet: [['shoe', 0x8a5a7a]], lash: 1, belly: .5, size: .92 }],
    ['A boy with red hair and freckles', { skin: 0xf0c4a2, hair: 0xb5562a, curl: 0, style: 'short', freckle: 1, top: 0xff9d3c, trim: 0xffffff, stripe: 0xffffff, legs: 0x3d7a6a, feet: [['shoe', 0x3f86e0]], eyes: 3, nose: .85 }],
    ['A girl with a blue headscarf', { skin: 0xc98f66, hair: 0x231a18, style: 'scarf', scarf: 0x5fa8d8, top: 0xf6c945, trim: 0xffffff, cut: 'dress', legs: 0x5f6fa8, feet: [['shoe', 0xe8638c]], lash: 1 }]
  ];
  P.LOOKS = { queen: 0, king: 1 }; P.HUGS = ['help', 'gleam', 'clue', 'trail', 'seek', 'home', 'roam', 'roamwood'];
  P.ROYALS = { queen: P.HELPERS[0][1], king: P.HELPERS[1][1] };
  P.NEIGHBORS = {
    baker: { big: 1, skin: 0xc68a62, hair: 0x3a2418, curl: 0, style: 'short', beard: 0x3a2418, hat: 'baker', top: 0xffffff, trim: 0xe8776d, apron: 0xe8776d, legs: 0x5a5f78, feet: [['shoe', 0x4a3a34]], belly: 1.5, wide: 1.1, sleeve: .4 },
    garden: { big: 1, skin: 0x6b4029, hair: 0xd4d0cb, browc: 0xbdb6b0, style: 'short', hat: 'sun', ties: 0x46a35c, top: 0x7fc08a, trim: 0xffffff, apron: 0x4f8a5c, legs: 0x4b5f8a, feet: [['boot', 0x46a35c]], lash: 1, belly: .5, size: .93 },
    mail: { big: 1, skin: 0xe0b088, hair: 0x201816, curl: 0, style: 'long', hat: 'mail', top: 0x8fc0f0, trim: 0x2f6fb5, legs: 0x2f4f80, feet: [['shoe', 0x2a2a30]], bag: 0x8a5a35, lash: 1, size: .98, nose: 1.05 }
  };
})();
