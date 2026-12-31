// Mile 307: the words that carry the story. One line for each moment, said once, by whoever is there; everything that only filled the silence is gone.
// The thread: a man counts them, an officer makes sure nobody waits for them, the tire is shot, they are arrested, put in salt and lemon, and set at a table for six.
'use strict';
(() => {
  const R = globalThis.RN, L = R.LINES, SIX = Object.keys(R.VOICES).filter(v => L[v + '-hi']), all = (f, o) => { for (const k in o) for (const v of SIX) L[v + '-' + k] = [v, o[k], f]; }, one = (f, o) => { for (const k in o) L[k] = [k.split('-')[0], o[k], f]; };
  // ---------- one: the morning, the road, the gas station ----------
  all(26, {
    a1: 'The lake is six hours away. If we leave by eight, we’re there before dark.', a2: 'It’s almost nine. Now we’ll be driving in the dark.', m1: 'I found a shortcut. Pine Road. It saves us an hour, and nobody ever uses it.', l2: 'Six seats, six friends. Next stop, the lake.',
    b1: 'It’s the only way to the lake. We’re not stopping for anything.', b2: 'Don’t throw anything at the driver. There’s a river down there, and it ends in a waterfall.', b3: 'There was a man in a suit back there. He was pointing at us, one by one. Like he was counting.', b4: 'Police. Good. Maybe he knows why they closed the woods.', rv: 'The river! We’re going in the river!',
    c9: 'There’s another one on my side. He has the same face.', d1: 'He never asked for a license. He only counted us. Like that man on the road.', d2: 'That wasn’t a nail! Somebody shot our tire!', e1: 'The spare is flat, too. The other officer was standing right next to it.', e2: 'The radio said to wait with the car. So that’s what they want. We’re walking to that gas station.', e3: 'That’s him. The man who counted us. Keep walking.',
    f1: 'The coffee is still warm. Whoever works here just left.', f2: 'The sign went off, too. Somebody cut the power from outside.', f3: 'That’s us on that poster. All six of us. And it was printed today.', f4: 'Every year it’s six. That’s why they keep counting.', f5: 'We paid for that tire! Look in the register!', sn: 'Six people, on this road, in nineteen ninety-nine. And that’s the same officer next to them.'
  });
  one(26, {
    'ra-r5': 'Text me when you get there. If I don’t hear from you by midnight, I’m calling somebody!', 'teller-dm': 'They left late. By eleven forty, theirs was the only car on Pine Road.', 'radio-r2': 'This is the last station before the pines. The army has closed the woods. Four cars went in this week, and none came out. If your car stops tonight, stay with it. Somebody will come for you.',
    'cop-a1': 'There you are. All six.', 'cop-a2': 'You were supposed to wait with the car. That’s how it usually goes.', 'cop-a3': 'Taking a tire, in the dark. That’s all the reason I need. Hands on the counter, one by one.', 'cop-a5': 'It’s not far. And don’t worry about dinner. Dinner’s at midnight.', 'clerk-x1': 'This is the clerk. Get out of my store! They leave the lights on so you’ll stop. I’m going to get help.'
  });
  // ---------- two: the jail and the woods ----------
  all(27, {
    g1: 'You shot at us? You’re a police officer!', g2: 'Then you drink it first.', g3: 'There’s something in the water. Nobody fall asleep. Nobody...', g4: 'The door’s open. Why would he leave the door open?', g5: 'I’m soaked. Salt and lemon. They’re getting us ready to eat.', g6: 'That’s a wolf. And it’s in here with us.', g7: 'That alarm woke up everything in the woods! Get to the gate!',
    h1: 'It’s the lemon! They can smell the lemon on us!', h2: 'Everybody behind the wet stone. It can’t smell us through that.', h3: 'The floor is moving. There’s nothing under us!'
  });
  one(27, { 'cop-i2': 'I put a bullet in your tire, so you’d stay put. And then you walk off and take a new one.', 'cop-i11': 'Am I?', 'cop-i9': 'Oh, it’s not for me. It’s for you. It has to soak in.', 'cop-i10': 'There we are. Sleep tight. We’ll have you ready by midnight.', 'teller-f1': 'Under the woods there was a mine. And the mine only went to one place.' });
  // ---------- three: the mine and the house ----------
  all(28, {
    j1: 'These rails are shiny. Somebody uses this track every night.', j2: 'Big turn! Everybody lean!', j3: 'There’s a house under the mountain. And every light is on.', j4: 'It locked behind us. We need another way out.', j5: 'Somebody wrote a riddle about these books. One of them opens the wall.', j6: 'That woman only moves when nobody’s looking. Somebody keep your eyes on her.', j7: 'Stairs. I can smell pie up there.',
    k1: 'My name’s on this card. It’s the same writing as on the poster.', k2: 'There’s a ring in my slice. The woman on the wall wore that ring.', k3: 'It’s the clerk! In our car!'
  });
  one(28, { 'grey-g2': 'Six. He counted right.' });
  // ---------- four: the way home ----------
  all(29, {
    o1: 'It jumped twenty feet and took down a helicopter. Nothing can land here.', o2: 'Listen. No howling. The river washed the salt off. They lost us.', o3: 'Hello? We’re at the bottom of the falls. There are six of us!', o4: 'They’re not police! Look at their faces!', o5: 'That’s the edge! He said don’t brake!', o6: 'There’s the rope! Reach!', o7: 'One, two, three, four, five, six. We’re all here.', o8: 'That’s not six. Count again. Please count again.', o9: 'There were six of us. There were always six of us.'
  });
  one(29, { 'soldier-s5': 'They’re following the salt on you! Get in the river! It’ll wash it off!', 'pilot-p1': 'Six? In a station wagon? Your RA has been calling everybody since midnight. This is bird three.', 'pilot-p3': 'I can’t land. They pulled bird two out of the air. I’ll hang a rope past the big cliff, over the water. They won’t jump there.', 'pilot-p4': 'Take the speedsters under the tarp, and don’t brake at the edge. You jump, you catch the rope, and I pull you up.' });

  for (const k of ['a1', 'a2', 'a3', 'a5']) L['cop-' + k][2] = 30; // cop26 is already the other officer's file
  // ---------- who may say what, and where. A word is the line that takes its place, 1 keeps the old one, a list is used one after the other. What isn't here is not said ----------
  R.SCRIPT = {
    dorm: { dm1: 'a1', dm2: 'a2', pair: 1, 'ra-r1': 1, 'ra-r3': 1, 'ra-r5': 1, 'home-h1': 1 }, mess: { me1: 'm1', 'cook-k1': 1, 'stu-k1': 1, 'lou-k1': 1, 'keep-n1': 1 }, lot: { lo2: 'l2', 'gw-b1': 1, 'gm-b1': 1, 'gw-b2': 1, 'gm-b2': 1, 'mom-b1': 1, 'dad-b1': 1 }, open: { 'teller-dm': 1 },
    car: { 'radio-r2': 1, road: 'b1', hi: 'b2', 'radio-j1': 1, fig: 'b3', 'radio-r3': 1, blue: 'b4', who: 1 }, crash: { hit: 1, pop: 'rv', 'teller-t2': 1, 'teller-t3': 1 },
    cop: { 'cop-c1': 1, 'cop-c2': 1, 'cop-c3': 1, 'cop-c4': 1, 'cop-c5': 1, 'cop-c6': 1, 'cop-c7': 1, 'cop-c8': 1, 'cop2-o1': 1, two: 'c9' }, pop: { off: 'd1', pop: 'd2' }, walk: { fl2: 'e1', foot: 'e2', man: 'e3', sn1: 'sn', sk8: 1 }, gas: { none: 'f1', 'clerk-x1': 1, out: 'f2', wall: ['f3', 'f4'], sn1: 'sn', sk8: 1 },
    take: { 'cop-a1': 1, 'cop-a2': 1, back: 'f5', 'cop-a3': 1, 'cop-a5': 1 },
    ask: { 'cop-i2': 1, in: 'g1', 'cop-i11': 1, 'cop-i3': 1, 'cop-i4': 1, 'cop-i5': 1, 'cop-i6': 1, 'cop-i7': 1, 'cop-i8': 1, sip: 'g2', 'cop-i9': 1, diz: 'g3', 'cop-i10': 1 }, wake: { 'teller-w1': 1, wake: 'g4', salt: 'g5' }, maze: { how: 'g6', run: 'g7', sn1: 'sn', sk8: 1 }, woods: { run: 'h1' }, cave: { hide: 'h2', 'teller-h1': 1, crk: 'h3' }, fall: { 'teller-f1': 1 },
    cart: { crt: 'j1', lean: 'j2', man: 'j3' }, manor: { dor: 'j4', lib: 'j5', hg1: 'j6', up: 'j7', 'grey-b1': 1, sn1: 'sn', sk8: 1 }, pie: { 'cop-d1': 1, 'cop-d2': 1, 'grey-g2': 1, 'cop-d3': 1, pie: 'k1', 'cop-d4': 1, 'cop-j2': 1, ew: 'k2', 'grey-g4': 1, 'cop-d5': 1 }, smash: { 'clerk-k1': 1, saw: 'k3', 'clerk-k2': 1 },
    out: { 'soldier-s1': 1, 'soldier-s3': 1, 'soldier-s4': 1, 'soldier-s5': 1 }, bank: { wet: 'o2', wal: 'o3', 'pilot-p1': 1, 'pilot-p3': 1, 'pilot-p4': 1, sn1: 'sn', sk8: 1 }, race: { 'cop-e1': 1, gob: 'o4', 'pilot-j1': 1, gq: 1, ga: 1, edg: 'o5' }, leap: { 'pilot-p5': 1, air: 'o6' },
    home: { six: 1, o7: 'o7', o8: 'o8', ha: 1, hb: 1, 'teller-a2': 1, 'teller-a3': 1 }, grave: { bye: 'o9', hm: 1, 'teller-a2': 1, 'teller-a4': 1, 'cop-e3': 1, 'mara-z1': 1, 'mara-z2': 1, 'mara-z3': 1 }
  };
  // lines nobody says any more are not loaded either
  const keep = new Set(['hi']); for (const p in R.SCRIPT) for (const k in R.SCRIPT[p]) { const v = R.SCRIPT[p][k]; (Array.isArray(v) ? v : [v]).forEach(q => keep.add(q === 1 ? k : q)); if (v === 1) keep.add(k); }
  R.KEEP26 = l => { const i = l.indexOf('-'), w = l.slice(0, i), k = l.slice(i + 1); return keep.has(SIX.includes(w) ? k : l) || SIX.includes(w) && /^d[tu]\d$/.test(k); }; for (const l of Object.keys(L)) if (!R.KEEP26(l)) delete L[l];

  // ---------- the group chat in the morning: everybody asks for the one thing that is still missing ----------
  R.CHAT18 = { dez: ['Car leaves at eight. Has anybody seen the keys?'], june: ['I made a list. One job each, and we’re out of here.'], theo: ['Where’s the camera? I’m not going without the camera.'], carmen: ['The RA has to see this room before we go. THIS room.'], micah: ['I packed snacks. And spare snacks.'], wren: ['Look at that sky. We should be on the road already.'], ruth: ['I brought a blanket for everyone. It gets cold up there.'], hank: ['Road’s dry. Good day for a drive.'], finn: ['The tent is somewhere in this room. Somewhere.'], sage: ['I found the lake on the map. It’s so far away from everything.'], andre: ['I can carry everything. Just stack it on me.'] };
  // ---------- small jobs that had no reason ----------
  const J = R.JOB, set = (k, id, o) => { const q = J[k][1].find(q => q[0] === id); if (q) for (const i in o) q[i] = o[i]; };
  set('car', 'rear', { 1: 'Wipe your window', 2: 'and look back along the road', 5: 'Two headlights, far back. They stay exactly that far back.' }); set('cop', 'papers', { 2: 'in the pocket in front of you' }); set('car', 'roadmap', { 5: 'The map stops at mile 306.' }); set('car', 'beams', { 5: 'Now you can see the river, right next to the road.' }); set('shop', 'till', { 1: 'Pay for the tire', 2: 'put the money in the cash register', 3: 'Put the money in', 5: 'Forty dollars, and a note that says sorry.' }); set('shop', 'cold', { 5: 'Pies. Every shelf is pies. Baked today, for dinner at midnight.' });
  set('dark', 'count', { 1: 'Call out for the others', 2: 'stand in the middle, so nobody gets lost', 3: 'Call out', 5: 'All six of you answered.' }); set('dark', 'shoo', { 5: 'The man in the suit. He put a finger to his lips, and counted to six.' });
})();
