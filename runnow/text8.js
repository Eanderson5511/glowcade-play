// Mile 307: everybody is good at something, and everybody has a weak spot that a friend can help with.
'use strict';
(() => {
  const R = globalThis.RN;
  // name, what they can do, their weak spot, what it does, what helps
  R.TRAIT = [
    { id: 'strong', n: 'Strong', d: 'moves big levers and pulls heavy ropes', w: 'Bad knee', x: 'slows down after a lot of running', h: 'wrap' },
    { id: 'map', n: 'Good with maps', d: 'sees everything useful lying around', w: 'Asthma', x: 'runs out of breath in dust and smoke', h: 'inh' },
    { id: 'cam', n: 'Night camera', d: 'sees in the dark without a flashlight', w: 'Diabetic', x: 'gets shaky and slow when blood sugar is low', h: 'choc' },
    { id: 'jump', n: 'Jumps far', d: 'gets across gaps nobody else can', w: 'Scared of the dark', x: 'the dark gets to them when nobody is close', h: 'near' },
    { id: 'small', n: 'Small and quick', d: 'crawls through tiny windows', w: 'Hates being alone', x: 'panics when nobody is close', h: 'near' },
    { id: 'quiet', n: 'Very quiet', d: 'moves without being seen', w: 'Bad eyes', x: 'can’t see much when their glasses drop', h: 'glass' }
  ];
  R.TWHO = { dez: 0, june: 1, theo: 2, carmen: 3, micah: 4, wren: 5, ruth: 5, hank: 0, finn: 0, sage: 3, andre: 0 };
  R.ITEM = { choc: 'chocolate bar', juice: 'juice box', inh: 'inhaler', mask: 'dust mask', wrap: 'knee wrap', stick: 'walking stick', lamp: 'lantern', glow: 'glow stick', radio: 'walkie-talkie', bear: 'teddy bear', kit: 'rescue kit', spray: 'rescue spray', glass: 'glasses', spare: 'spare pair of glasses' };
  // told to the one who feels it, and to the others
  R.SICK = [
    ['Your knee is giving out. A knee wrap or a walking stick helps, and both are close.', 'has a bad knee. A knee wrap and a walking stick are close to you'],
    ['You can’t catch your breath. An inhaler or a dust mask helps, and both are close.', 'can’t breathe. An inhaler and a dust mask are close to you'],
    ['Your blood sugar is low. Chocolate or juice helps, and both are close.', 'has low blood sugar. Chocolate and juice are close to you'],
    ['It’s so dark. Get close to a friend, or find a light.', 'is scared of the dark. Go stand close, or bring the lantern or the glow stick'],
    ['Where is everybody? Get close to a friend.', 'is panicking all alone. Go stand close, or bring the walkie-talkie or the teddy bear'],
    ['Your glasses fell off! Look on the floor close to you.', 'dropped their glasses. Help look, or bring the spare pair']
  ];
  const sk = { dez: ['Hold up. Something’s wrong with me.', 'Thanks. I owe you one.', 'Stand back. I got this.'], june: ['Guys? I don’t feel right.', 'Thank you. That’s so much better.', 'Okay. This one is me.'], theo: ['Uh, my hands are shaking. That’s not good.', 'You’re a lifesaver. Like, literally.', 'Watch this. Somebody film it.'], carmen: ['Wait. Wait, I need a second.', 'Don’t tell anyone. But thank you.', 'Move. I’ve done worse in heels.'], micah: ['I don’t feel good. I really don’t feel good.', 'You came back for me!', 'I can do it. Let me do it!'], wren: ['Something is off. With me, for once.', 'That was kind. I’ll remember it.', 'Quiet, please. I’ll do it.'], ruth: ['Oh dear. Give me a moment, children.', 'Bless you, sweetheart.', 'Step aside, dear.'], hank: ['Hang on. The old engine’s sputtering.', 'Much obliged.', 'Let the old man through.'], finn: ['Lads, I’m not feeling right at all.', 'You’re a good one, you are.', 'Out of the way. I have it.'], sage: ['My whole body says stop.', 'I feel you. Thank you.', 'Breathe out. I’ve got this.'], andre: ['Yo, hold on. I’m not okay.', 'Respect. For real.', 'Light work. Stand back.'] };
  for (const w in sk) ['sk8', 'th8', 'st8'].forEach((l, i) => { R.LINES[w + '-' + l] = [w, sk[w][i], 8]; });
  // something is on the car
  const mo = { dez: ['Uh. What was that? On the roof?', 'Did you see its face? Did you see its face?', 'It’s off. It’s off! Do not stop this car.'], june: ['That was not a branch.', 'It smiled at me. It was upside down and it smiled.', 'It let go. Okay. Nobody open a window.'], theo: ['Dude. Something just landed on us.', 'I got that on camera. I hate that I got that on camera.', 'We lost it! We actually lost it!'], carmen: ['Please tell me the bags fell over.', 'No. No, no, no. I’m done. I want to go home.', 'And stay off my car!'], micah: ['There’s somebody on top of us!', 'It looked right at me!', 'It’s standing up. Guys, it’s standing up again.'], wren: ['We have a passenger.', 'It knows what we look like now.', 'It isn’t hurt. Look. It’s waving.'], ruth: ['Something’s up there, dear.', 'Good heavens, that poor thing’s face.', 'Off you go. Shoo.'], hank: ['That’s no luggage.', 'I’ve seen a lot of road. Never seen that.', 'Keep your foot down and don’t look back.'], finn: ['Somebody’s on the roof!', 'Did it just knock on the windshield?', 'Ha! Good riddance to you!'], sage: ['It’s breathing up there. Hear that?', 'Its eyes were wrong. All wrong.', 'It let go. It wanted us to see it let go.'], andre: ['Hey. Hey! Get off the roof!', 'Nope. Nope. That’s a no from me.', 'And don’t come back!'] };
  for (const w in mo) ['mo1', 'mo2', 'mo3'].forEach((l, i) => { R.LINES[w + '-' + l] = [w, mo[w][i], 9]; });
})();
