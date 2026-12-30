// Mile 307: down the stairs to breakfast, out to the parking lot, bags in the car, and somebody who says goodbye. Still a sunny Saturday.
'use strict';
(() => {
  const R = globalThis.RN;
  R.JOB.mess = ['Breakfast before the road', [
    ['m_sand', 'Pack sandwiches', 'for the drive', 'Wrap them up', 1, 'Twelve sandwiches. Finn counted twice.'],
    ['m_water', 'Fill the bottles', 'by the juice', 'Fill them', 1, 'Six cold bottles.'],
    ['m_cook', 'Thank the cook', 'best pancakes on campus', 'Say thank you', .6, 'You get two extra pancakes for that.'],
    ['m_friend', 'Say bye to a friend', 'they saved you a seat', 'Say bye', .6, 'They want pictures. Lots of pictures.'],
    ['m_cake', 'Wish Lou a happy birthday', 'Lou is 21 today', 'Happy birthday!', .8, 'Lou almost cried. Good crying.'],
    ['m_tray', 'Stack the trays', 'somebody has to', 'Stack them', 1, 'That’s a very neat stack.']
  ]];
  R.BYE = [['My girlfriend', 'girl'], ['My boyfriend', 'boy'], ['My partner', 'part'], ['My best friend', 'pal'], ['My mom', 'mom'], ['My dad', 'dad'], ['Nobody today', '']];
  R.BYEHOW = [['A quick kiss', 'kiss'], ['A big hug', 'hug'], ['Just wave', 'wave']];
  const T19 = [
    ['finn', 'Bet you I can eat three pancakes before we go.', 'andre', 'Five dollars. Go.'],
    ['carmen', 'Did you really check the tires?', 'dez', 'Twice. And the oil. Stop worrying.'],
    ['june', 'Did you pay that parking ticket?', 'theo', 'I’m going to. After the trip. Probably.'],
    ['wren', 'Eat something. You get grumpy in the car.', 'micah', 'I don’t get grumpy. I get quiet.'],
    ['hank', 'I drove up that way once. Pretty country.', 'ruth', 'You say that about every road, Hank.'],
    ['sage', 'I made everybody a bracelet for the trip.', 'june', 'Okay, that’s actually really sweet.']
  ];
  R.TALK19 = T19.map(([a, x, b, y], i) => { R.LINES[a + '-et' + i] = [a, x, 19]; R.LINES[b + '-eu' + i] = [b, y, 19]; return [a, b, i]; });
  const L = {
    dez: ['Smell that? Pancakes.', 'Big bags on the bottom. I have a system.', 'Everybody in? Count off!'], june: ['Ten minutes. Then we go. It’s on the list.', 'That fits. I measured it.', 'Seat belts, please. All of you.'], theo: ['The best cafeteria in the world. I said it.', 'Careful, that one’s mostly cameras.', 'Goodbye, campus! Don’t change!'], carmen: ['Coffee. Finally.', 'That’s one week of outfits. Don’t judge me.', 'Window seat. Thank you.'], micah: ['They have the good syrup today!', 'Is there room for my pillow?', 'I’m so ready for this.'], wren: ['It’s loud in here. I kind of like it.', 'Mine’s small. Put it anywhere.', 'It’s a beautiful day to drive.'],
    ruth: ['Good morning, everybody. Good morning!', 'Mind your backs, dears.', 'Off we go. How lovely.'], hank: ['Eggs. Toast. That’s all a person needs.', 'I’ve packed a car or two. Hand it here.', 'Good car. She’ll get us there.'], finn: ['PANCAKES!', 'Mine goes on top! It has the snacks!', 'Road trip! Road trip! Road trip!'], sage: ['Everybody looks so happy today.', 'Thank you, little suitcase.', 'Bye, trees. See you in a week.'], andre: ['Double eggs. It’s a travel day.', 'I got it. I got that one, too.', 'Let’s roll!']
  };
  for (const w in L) ['me1', 'lo1', 'lo2'].forEach((l, i) => { R.LINES[w + '-' + l] = [w, L[w][i], 19]; });
  Object.assign(R.VOICES, { cook: ['bm_fable', 1], stu: ['af_nova', 1.05], lou: ['am_adam', 1.05], gw: ['af_jessica', 1], gm: ['am_adam', .96], mom: ['bf_alice', .98], dad: ['bm_daniel', .95] });
  const N = { 'cook-k1': 'Hey, thank you! Take two extra. It’s a long drive.', 'stu-k1': 'Have the best week! Send me pictures of everything!', 'lou-k1': 'You guys! You remembered! Come here!', 'gw-b1': 'I’m going to miss you. Have the best time, okay?', 'gw-b2': 'Go have fun! Tell me everything when you’re back!', 'gm-b1': 'Hurry back, okay? I love you.', 'gm-b2': 'Have a good one! Bring me something from the lake!', 'mom-b1': 'Did you pack a jacket? Come here, give me a hug.', 'dad-b1': 'Check the oil. And have fun. In that order.' };
  for (const k in N) R.LINES[k] = [k.split('-')[0], N[k], 19];
})();
