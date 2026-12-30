// Mile 307: where it starts. A bright Saturday morning, one big dorm room, six friends, and small everyday things to do.
'use strict';
(() => {
  const R = globalThis.RN;
  // first something of your own, then everybody cleans up together
  R.JOB.morning = ['Your Saturday morning', [
    ['a_paper', 'Turn in your paper', 'due in four minutes', 'Hit submit', 1.2, 'It’s in. Four minutes early. That’s basically a week.'],
    ['a_coffee', 'Make coffee', 'for all six of you', 'Start the pot', 1, 'The whole room smells good now.'],
    ['a_fish', 'Feed the fish', 'their name is Professor', 'A small pinch', .8, 'Professor is pleased.'],
    ['a_plant', 'Water the plant', 'it has had a hard week', 'Water it', 1, 'Gerald stands up straight again.'],
    ['a_call', 'Call home', 'you promised', 'Call', 1, 'They say hi. They always say hi.'],
    ['a_music', 'Pick the music', 'something for a sunny day', 'Turn it on', .8, 'Good song. Somebody is already dancing.']
  ]];
  R.JOB.dorm = ['Clean up together', [
    ['d_sofa', 'Tidy the sofa', 'cushions all over', 'Put the cushions back', 1, 'The car keys were under there.'],
    ['d_wash', 'Do the dishes', 'a whole week of them', 'Wash the dishes', 1, 'All clean. And you found the snack bag.'],
    ['d_pizza', 'Clear the table', 'old pizza boxes', 'Throw it all out', 1, 'The road map was under the pizza.'],
    ['d_beds', 'Make the beds', 'all six of them', 'Make the beds', 1, 'Six flashlights were in the blankets.'],
    ['d_desk', 'Tidy the desk', 'paper everywhere', 'Stack it up', 1, 'The camera was under all that paper.'],
    ['d_wear', 'Pick up the clothes', 'nobody says whose', 'Pick them up', 1, 'The tent was under all of that.']
  ]];
  // the group chat: who types what
  R.CHAT18 = {
    dez: ['Everybody up? Car leaves at eight.', 'I checked the tires. We’re good.'], june: ['I made a list. It has a list on it.', 'Theo. My charger. Please.'], theo: ['Day one of the best trip ever', 'Has anybody seen my other shoe'], carmen: ['It’s SATURDAY. Why is it morning.', 'Fine. But I get the front seat.'], micah: ['I packed snacks. And spare snacks.', 'Does the lake have a bathroom?'], wren: ['I’ve been up for hours. The sky’s so pretty.', 'Micah, I packed your sweater.'],
    ruth: ['Good morning, dears! I brought a blanket for everyone.', 'Has everybody eaten?'], hank: ['Up since five. Coffee’s next.', 'Road’s dry. Good day for a drive.'], finn: ['ROAD TRIP!!!', 'Andre. Five dollars says I finish first.'], sage: ['It’s such a good day to go.', 'I made tea for everybody. It’s green. It’s fine.'], andre: ['Did my push-ups. Ready when you are.', 'I can carry everything. Just stack it on me.']
  };
  // small talk while they get ready: one starts, the other answers
  const T18 = [
    ['theo', 'Can I borrow your charger? Just for a minute.', 'june', 'You still owe me twenty dollars. And a charger.'],
    ['dez', 'I’m driving first. I called it last night.', 'carmen', 'You called it in your sleep. That doesn’t count.'],
    ['micah', 'You’re sitting next to me, right?', 'wren', 'Always do. I packed your sweater, too.'],
    ['finn', 'Bet you five I can carry more bags than you.', 'andre', 'You lost that bet last week. Twice.'],
    ['ruth', 'You’re wearing that shirt again.', 'hank', 'It’s a good shirt, Ruth. It’s been places.'],
    ['sage', 'Tea’s ready! Everybody gets a cup.', 'andre', 'Is it supposed to be that green?']
  ];
  R.TALK18 = T18.map(([a, x, b, y], i) => { R.LINES[a + '-dt' + i] = [a, x, 18]; R.LINES[b + '-du' + i] = [b, y, 18]; return [a, b, i]; });
  const L = {
    dez: ['Morning! We’ve got a lake to get to.', 'Okay. Bags, everybody.'], june: ['Morning. I made a list for today.', 'If it’s on the floor, it goes in a drawer.'], theo: ['Say hi to the camera! No? Too early?', 'Best room on this whole floor, right here.'], carmen: ['Is there coffee? Tell me there’s coffee.', 'Look at us. We’re almost adults.'], micah: ['I couldn’t sleep. I was too excited.', 'The RA is going to be so proud.'], wren: ['Look at that sun.', 'This room is nice when you can see it.'],
    ruth: ['Good morning! Look at you all, up with the sun.', 'Many hands, dears. Many hands.'], hank: ['Early start beats a late one.', 'That’ll do. Looks sharp.'], finn: ['Best day ever! It’s road trip day!', 'Done! I win! Were we racing?'], sage: ['What a soft little morning.', 'It feels lighter in here already.'], andre: ['Morning, team. Who needs something carried?', 'I’ll lift the sofa. You get under it.']
  };
  for (const w in L) { R.LINES[w + '-dm1'] = [w, L[w][0], 18]; R.LINES[w + '-dm2'] = [w, L[w][1], 18]; }
  // the RA in the hallway, and home on the phone
  R.VOICES.ra = ['af_heart', 1.04]; R.VOICES.home = ['bf_isabella', .96];
  ['Morning, two oh seven! Ready for your week off?', 'I peeked in. I can see your floor. I’m so proud of you.', 'Okay, sign out right here. All six of you.', 'A whole week at the lake. I’m so jealous. Bring me back a nice rock.', 'Drive safe, you guys. Text me when you get there!'].forEach((t, i) => { R.LINES['ra-r' + (i + 1)] = ['ra', t, 18]; });
  R.LINES['home-h1'] = ['home', 'Hi, sweetheart! Did you eat? Okay. Have fun, and call me from the lake. Love you!', 18];
  R.LINES['teller-dm'] = ['teller', 'They left in the morning. It was a long drive, and nobody minded.', 18];
})();
