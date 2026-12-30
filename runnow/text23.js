// Mile 307: somebody at the college hands one of them something, and says not to tell. It stays a secret until the road needs it.
'use strict';
(() => {
  const R = globalThis.RN; R.VOICES.keep = ['bf_emma', .92];
  // gq: a friend, right after the shot. ga: the one who kept the secret
  const S = {
    dez: ['Where did you GET that?', 'Somebody told me not to tell. I’m telling you now.'], june: ['That was NOT on the packing list!', 'I didn’t put it on the list. I wasn’t supposed to.'], theo: ['You had THAT? This whole time?', 'Surprise! I’m really good at secrets!'], carmen: ['Okay. We are going to talk about that later.', 'Don’t ask. You’re welcome.'], micah: ['You’re so cool! Where did that come from?', 'She said don’t tell anyone! I didn’t tell anyone!'], wren: ['So she found somebody this year.', 'The lady with the trays gave it to me. She knew.'],
    ruth: ['Good heavens! Where was that hiding?', 'I was asked to keep quiet, dears. So I did.'], hank: ['Silver. Now where did you find silver?', 'Somebody trusted me with it. That’s all.'], finn: ['WHAT was THAT?', 'I kept a secret! Me! All day!'], sage: ['I knew you were carrying something heavy.', 'I felt bad about it all day. Now I don’t.'], andre: ['Nice shot! Wait. WHAT?', 'Been carrying that since breakfast.']
  };
  for (const w in S) { R.LINES[w + '-gq'] = [w, S[w][0], 23]; R.LINES[w + '-ga'] = [w, S[w][1], 23]; }
  R.LINES['keep-n1'] = ['keep', 'You’re the ones driving up Pine Road, right? Put this in your bag. And don’t tell anyone.', 23];
  R.JOB.mess[1].find(q => q[0] === 'm_tray')[2] = 'the lady over there keeps looking at you';
  // only the one who carries it reads these: part of the story, seconds in, and the words
  R.GIFT23 = { note: 'A lunch bag. There’s a small old gun in it, with one silver bullet. You push it to the bottom of your backpack.', back: [['car', 60, 'The lunch bag is still at the bottom of your backpack. You haven’t told anyone.'], ['take', 19, 'He throws your backpacks in his trunk. He didn’t look inside.'], ['maze', 9, 'Your backpacks were on the floor outside the cell. The lunch bag is still in yours.'], ['bank', 9, 'Your backpack is soaked. The lunch bag is still there. One shot.']], job: ['Use your one shot', 'what’s in the lunch bag. The big one is right behind you', 'Now!'], done: 'The big one with the red eyes howls, and falls away into the trees.', sus: n => `${n} just put something in their backpack, and won’t say what it is.` };
})();
