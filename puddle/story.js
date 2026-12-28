// Puddle Lane: every word of the first mystery, and how its little scenes go. Used by the rules, by the picture and by the tool that records the voices.
'use strict';
(() => {
  const P = globalThis.PL = globalThis.PL || {};
  P.GAME = 'Princess Adventure'; P.CASE = 'The Missing Yellow'; P.HERO = 'Princess'; // what she is called until somebody types a name
  P.own = n => !!n && n.toLowerCase() !== P.HERO.toLowerCase();
  // The voices say Princess; the words on the screen say Princess and her name.
  P.named = (t, n) => P.own(n) ? t.replace(/Princess(?! Adventure)/g, /^princess /i.test(n) ? n : 'Princess ' + n) : t;
  // Spoken lines: who says it, and what. N is the storyteller, S the princess. Everybody types a name of their own, so the voices say Princess, and the words on the screen add the name.
  P.LINES = {
    name: ['N', 'Princess Adventure!'], title: ['N', 'The mystery of the missing yellow!'], who: ['N', 'What’s your name? Tap the letters, then press the big green button!'], hey: ['N', 'Hello, Princess! What a lovely name!'],
    dress: ['N', 'Do you want to be a princess, or a princess knight? Pick one, then press the big green button!'], dress2: ['N', 'Who do you want to be? Pick one, then press the big green button!'], ward: ['N', 'Dress up time! Pick anything you like.'], cont: ['N', 'Welcome back, Princess! Press the big green button to keep going.'],
    o1: ['N', 'Good morning, Puddle Lane! The rain has stopped, and today is the Puddle Parade!'], o2: ['N', 'Our princess is putting on her yellow rain boots. One boot goes on, and...'], o3: ['S', 'Hey! Where is my other boot?'], o4: ['N', 'Uh oh. It’s gone! This is a real mystery!'], o5: ['S', 'I can solve it! Come on, Pickle! Come on, Freddy! Hold on tight, Hammy!'],
    h0: ['N', 'Let’s ask the neighbors. Tap on a friend to say hello!'], h2: ['N', 'Two more friends to ask!'], h1: ['N', 'One more friend to ask!'],
    b1: ['baker', 'Good morning, Princess! Oh, crumbs! My big yellow bowl is gone!'], b2: ['S', 'Your yellow bowl is gone? I’ll find it!'], b3: ['baker', 'Thank you! And can you help me count my berries for the parade cake?'], b4: ['baker', 'You did it! Look at that cake! Here are three shiny coins for you.'],
    g1: ['garden', 'Hello, dear Princess! Have you seen my yellow watering can?'], g2: ['S', 'A yellow watering can? Don’t worry, I’ll find it!'], g3: ['garden', 'Oh, thank you! And can you help me add up my flowers?'], g4: ['garden', 'Wonderful! Look how tall they grew! Here are three shiny coins for you.'],
    m1: ['mail', 'Hey there, Princess! Somebody took my yellow umbrella!'], m2: ['S', 'A yellow umbrella? I’ll find that too!'], m3: ['mail', 'My letters got all mixed up too. Can you help me spell some words?'], m4: ['mail', 'You’re a super speller! Now the balloons can go up! Here are three shiny coins for you.'],
    q1: ['S', 'A boot, a bowl, a watering can, and an umbrella.'], q2: ['N', 'What is the same about all of them? Tap the color!'], qw: ['N', 'Good try! Look at the pictures again.'], q3: ['S', 'They’re all yellow!'], q4: ['N', 'Yes! Everything yellow is going missing. But where is it going?'],
    e1: ['queen', 'There’s my girl! You helped all our friends, so I crocheted you something.'], e3: ['queen', 'It’s a courage heart! Courage means you try, even when you feel a little scared.'], e4: ['S', 'Thank you, Mom!'],
    v0: ['N', 'Look! One of the puddles is glowing. Tap it and see!'], v1: ['S', 'Wow! It’s a magic door!'], v2: ['N', 'Hold on tight. Here we go!'], v3: ['N', 'Slide your finger to fly. Catch the stars!'],
    x1: ['N', 'Welcome to the Glimmer Wood, where magic creatures live!'], x2: ['S', 'It’s so pretty! But why is that big tree so dark?'], c0: ['N', 'Look, somebody is over there. Tap the picture bubble to say hello!'],
    u1: ['unicorn', 'Hello, Princess! I’m Opal. The stars saw who took the yellow things.'], u5: ['unicorn', 'Can you draw their picture in the sky?'], s1: ['N', 'Tap the stars, one by one.'], u2: ['unicorn', 'You did it! Look, somebody with wings and a curly tail!'], u4: ['N', 'And here is a present for you. A crown made of stars!'],
    w2: ['N', 'Who has wings and a curly tail? Tap who you think it was!'], wunicorn: ['N', 'Opal has a horn, but she has no wings. Try again!'], wowl: ['N', 'The owl has wings, but no curly tail. Try again!'], wfrog: ['N', 'The frog has no wings at all! Try again!'], w3: ['S', 'It was a little dragon!'], w4: ['N', 'A baby dragon! That was brilliant thinking, Princess.'],
    t0: ['N', 'Let’s go and find the little dragon!'],
    d1: ['S', 'Hello, little dragon! You have my boot!'], d2: ['fizz', 'Oh! Hello. I’m Fizz. I’m so sorry I took it.'], d3: ['S', 'But why did you take all the yellow things?'], d4: ['fizz', 'The Star Tree lost its light. I thought yellow things would make it shine again.'], d7: ['S', 'Don’t be sad, Fizz. We can help the tree!'], d8: ['fizz', 'Really? Then you can have wings, just like mine!'], d5: ['fizz', 'The Grumbles did it! They gobbled up all the little stars.'], d6: ['S', 'Then let’s get the stars back! I’m ready!'],
    p1: ['N', 'Look who came through the puddle! It’s Mom and Dad!'], p2: ['queen', 'I made you a bravery scarf! Now your sparkles are extra strong.'], p3: ['S', 'Fizz, thank you for telling the truth.'], p4: ['queen', 'That was honest! So I made you an honesty star. It glows when something is hiding.'],
    j1: ['king', 'My brave girl! You were kind, and you were true, so here is something just for you!'], j2: ['king', 'It’s a bike of your own! And Freddy can ride in the basket.'], j3: ['S', 'Wow! Thank you, Dad!'],
    yarn: ['N', 'Time to crochet! Tap the yarn to make something for your princess.'], sc: ['N', 'Hop on your scooter! Helmet on, and away we go!'], bk: ['N', 'Hop on your bike! Helmet on, and away we go!'], ft: ['N', 'Now you’re walking again.'],
    f0: ['N', 'Here come the Grumbles! Tap them to pop them with sparkles!'], f1: ['N', 'Tap the grumpy cloud to pop it!'], f3: ['N', 'Oops! Time for a puppy cuddle. Now you’re strong again!'], f4: ['N', 'Wow, that’s a big one! Tap, tap, tap!'], f5: ['N', 'Time for your super sparkle! Tap the big star!'], f6: ['N', 'Hooray! You popped all the Grumbles!'],
    f7: ['grumble', 'Oh! I feel much better. We were only grumpy because nobody played with us.'], f8: ['S', 'You can play with us!'], d9: ['N', 'And look! The little stars flew out into the wood. Let’s find them!'],
    k0: ['N', 'Four little stars are hiding in the wood. Look where Freddy sits, and tap what wiggles!'], k1: ['N', 'One little star!'], k2: ['N', 'Two little stars!'], k3: ['N', 'Three little stars!'], k4: ['N', 'Four little stars! You found them all!'], k5: ['N', 'Now take them to the Star Tree.'],
    r1: ['N', 'There they go, up and up!'], r2: ['fizz', 'It’s shining! Oh, thank you, Princess!'], r3: ['S', 'Next time, just ask. Friends help each other.'], r4: ['N', 'So everybody gets their yellow things back. And you know what that means!'], h9: ['N', 'Time to fly home. Catch the stars!'],
    y1: ['N', 'It’s time for the Puddle Parade! Tap anywhere to dance and splash!'], y2: ['N', 'You solved the mystery! You are wonderful, Princess!'], z1: ['N', 'And back on her porch, our princess puts on her yellow rain boots. One boot goes on, and...'], z2: ['S', 'Hey! There’s a star in my boot!'], z3: ['fizz', 'That’s from me. Thank you for being my friend.'], y3: ['S', 'Mystery solved!'],
    end: ['N', 'That’s the end for now! More magic is still being made. You can play again, or keep exploring!'], free: ['N', 'Explore as much as you like! Tap a friend to play and win coins.'], free2: ['N', 'Welcome back to the Glimmer Wood! Tap the star to go home again.'],
    mv1: ['N', 'Once upon a time, the sun came up over a little kingdom full of puddles.'], mv2: ['N', 'And there lived a princess with a big, brave heart.'], mv3: ['N', 'With Mom and Dad, she rides as fast as the wind!'], mv5: ['N', 'They race, and they climb to the very top!'], mv6: ['N', 'They jump through magic doors, all the way to space!'], mv7: ['N', 'They dive through the clouds, and no dragon is too big for them!'], mv4: ['N', 'But that morning, one by one, the yellow things disappeared!'],
    joy: ['N', 'Slide your thumb on the circle to walk!'], tjump: ['N', 'Tap the shoe button to jump!'], tspin: ['N', 'Tap the dancer to twirl! Your sparkles pop boxes and bubbles!'], ttalk: ['N', 'Somebody is close by! Tap the talking bubble to say hello!'], hugme: ['N', 'Tap Mom or Dad for a hug!'],
    pickle: ['N', 'This is Pickle, your puppy!'], freddy: ['N', 'This is Freddy, your cat. He loves cuddles!'], hammy: ['N', 'This is Hammy, your hamster. He squeaks when something is near!'],
    i1: ['N', 'Tap where you want to go.'], i2: ['N', 'Tap the picture bubble, and we’ll go there.'],
    many: ['N', 'How many are there? Tap each one to count, then tap the number.'], more: ['N', 'Let’s add them up! How many all together?'], and: ['N', 'and'], again: ['N', 'Good try! Let’s count them together.'], spell: ['N', 'Let’s spell a word!'], find: ['N', 'Tap the letter'], yes1: ['N', 'Great job!'], yes2: ['N', 'You got it!'], yes3: ['N', 'Wow, well done!'],
    buy: ['N', 'It’s yours! You look amazing!'], poor: ['N', 'Let’s win some more coins for that one!']
  };
  // Mom and Dad always have a kind word from the Bible. Each one: who says it, the words of the World English Bible (public domain), where they stand, and what they mean for her.
  // Every one was compared with the text at ebible.org/eng-web. Pieces are true pieces: nothing inside them is changed.
  P.VERSE = {
    made: ['queen', 'I am fearfully and wonderfully made.', 'Psalm 139:14', 'God made you wonderful, just the way you are.'],
    strong: ['king', 'Be strong and courageous. Don’t be afraid.', 'Joshua 1:9', 'You can be brave, my girl. God goes with you.'],
    afraid: ['queen', 'When I am afraid, I will put my trust in you.', 'Psalm 56:3', 'Brave hearts feel scared sometimes too. You’re never alone.'],
    able: ['queen', 'I can do all things through Christ who strengthens me.', 'Philippians 4:13', 'God helps you do hard things.'],
    with: ['king', 'Don’t you be afraid, for I am with you.', 'Isaiah 41:10', 'God is right here with you, and so are we.'],
    help: ['king', 'God is our refuge and strength.', 'Psalm 46:1', 'God holds you close. Now, up you go!'],
    kind: ['king', 'And be kind to one another, tender hearted.', 'Ephesians 4:32', 'Being kind makes new friends.'],
    true: ['queen', 'You will know the truth, and the truth will make you free.', 'John 8:32', 'Telling the truth makes your heart feel light.'],
    seek: ['king', 'Seek, and you will find.', 'Matthew 7:7', 'Keep looking, my girl. I know you can!'],
    light: ['queen', 'You are the light of the world.', 'Matthew 5:14', 'Your kind heart shines on everybody.'],
    all: ['king', 'With God all things are possible.', 'Matthew 19:26', 'Take all the time you need. You can do it!'],
    glad: ['king', 'Rejoice in the Lord always!', 'Philippians 4:4', 'That means, be happy and dance!'],
    love: ['queen', 'Love never fails.', '1 Corinthians 13:8', 'I love you every day, my sweet girl.'],
    loved: ['king', 'I have loved you with an everlasting love.', 'Jeremiah 31:3', 'That’s a love that never, ever ends.'],
    day: ['queen', 'We will rejoice and be glad in it!', 'Psalm 118:24', 'Today is a gift. Let’s enjoy it together!'],
    patient: ['queen', 'Love is patient and is kind.', '1 Corinthians 13:4', 'And so are you, my sweet girl.']
  };
  for (const k in P.VERSE) { const [w, t, r, m] = P.VERSE[k]; P.LINES['v_' + k] = [w, t, r]; P.LINES['v_' + k + '2'] = [w, m]; }
  // What each of them says with a hug.
  P.SAYS = { queen: ['love', 'made', 'day', 'patient'], king: ['loved', 'strong', 'kind', 'glad'] };
  // Words to spell, easy ones first. Numbers and letters are lines too: n1 to n10, la to lz, and w_cat for the word itself.
  P.WORDS = ['cat', 'dog', 'sun', 'bee', 'hat', 'owl', 'star', 'frog', 'boot', 'bowl', 'cake', 'moon', 'tree', 'duck'];
  ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].forEach((w, i) => { P.LINES['n' + (i + 1)] = ['N', w[0].toUpperCase() + w.slice(1) + '.']; });
  for (const c of 'abcdefghijklmnopqrstuvwxyz') P.LINES['l' + c] = ['N', c.toUpperCase()]; for (const w of P.WORDS) P.LINES['w_' + w] = ['N', w[0].toUpperCase() + w.slice(1) + '!'];
  // How long each line is, in seconds, is in voice/len.js. Without it, a guess from the number of letters.
  P.len = id => (P.LEN && P.LEN[id]) || (P.LINES[id] ? .8 + P.LINES[id][1].length * .068 : 0);
  // Little scenes. Each step: line, picture to show, what the camera does, what somebody does, a present.
  const ALL4 = ['boot', 'bowl', 'can', 'umbrella'], ask = (k, a, b, c, pic) => [{ v: a, cam: k, pic }, { v: b, cam: 'with:' + k, do: 'point' }, { v: c, cam: k }];
  const duo = (w, k, v, x = {}) => [{ v: 'v_' + v, cam: 'duo', duo: [w, k, k === 'hug' ? 'i' : ''], ...x }, { v: 'v_' + v + '2', cam: 'duo', duo: [w, 'hug', k === 'hug' ? 'o' : ''], ...x }];
  P.BEATS = {
    // The little movie before the story. duo: a grown-up and the princess together: who, what they do, and i for only the start or o for only the end.
    movie: [{ s: 1.3, cam: 'dawn' }, { v: 'mv1', cam: 'dawn' }, { v: 'mv2', cam: 'twirl', do: 'dance' }, ...duo('queen', 'hug', 'made'), ...duo('king', 'toss', 'strong'), { v: 'mv3', reel: 'horses' }, { v: 'mv5', reel: ['race', 'climb'] }, { v: 'mv6', reel: ['portal', 'space'] }, { v: 'mv7', reel: ['dive', 'dragon'] }, { v: 'mv4', cam: 'vanish', gone: 1 }, { v: 'name', s: .9, cam: 'poster', do: 'cheer' }],
    open: [{ s: 1.4, cam: 'lane' }, { v: 'o1', cam: 'lane' }, { v: 'o2', cam: 'porch' }, { v: 'o3', cam: 'face', pic: 'boot', mood: 'wow' }, { v: 'o4', cam: 'porch', pic: 'boot' }, { v: 'o5', cam: 'face', do: 'cheer', bark: 1 }],
    baker: ask('baker', 'b1', 'b2', 'b3', 'bowl'), garden: ask('garden', 'g1', 'g2', 'g3', 'can'), mail: ask('mail', 'm1', 'm2', 'm3', 'umbrella'), baker2: [{ v: 'b4', cam: 'see:baker', do: 'cheer' }], garden2: [{ v: 'g4', cam: 'see:garden', do: 'cheer' }], mail2: [{ v: 'm4', cam: 'see:mail', do: 'cheer' }],
    askA: [{ v: 'q1', cam: 'face', do: 'think', pics: ALL4 }], rightA: [{ v: 'q3', cam: 'face', do: 'cheer' }, { v: 'q4', cam: 'face', do: 'shrug' }],
    mom: [{ v: 'e1', cam: 'queen', yarn: 1 }, { v: 'e3', cam: 'gift', do: 'cheer', gift: 'courage' }, ...duo('queen', 'hug', 'afraid'), { v: 'e4', cam: 'queen2', do: 'hug' }],
    gleam: [{ v: 'v1', cam: 'gleam', mood: 'wow' }, { v: 'v2', cam: 'gleam2', do: 'cheer', jump: 1 }], arrive: [{ s: 1.2, cam: 'wood' }, { v: 'x1', cam: 'wood' }, { v: 'x2', cam: 'dark', mood: 'wow' }],
    unicorn: [{ v: 'u1', cam: 'unicorn' }, { v: 'u5', cam: 'unicorn' }], unicorn2: [{ v: 'u2', cam: 'unicorn', pic: 'shadow' }, { v: 'u4', cam: 'gift', do: 'cheer', gift: 'stars' }],
    rightB: [{ v: 'w3', cam: 'face', do: 'cheer', pic: 'fizz' }, { v: 'w4', cam: 'face' }],
    nest: [{ v: 'd1', cam: 'nest', do: 'wave' }, { v: 'd2', cam: 'fizz' }, { v: 'd3', cam: 'nest', do: 'shrug', pics: ALL4 }, { v: 'd4', cam: 'dark' }, { v: 'd7', cam: 'nest', do: 'hug' }, { v: 'd8', cam: 'gift', do: 'cheer', gift: 'dragon' }, { v: 'd5', cam: 'fizz' }, { v: 'd6', cam: 'face', do: 'cheer' }],
    brave: [{ v: 'p1', cam: 'folks', do: 'cheer' }, { v: 'p2', cam: 'gift', do: 'cheer', gift: 'brave', pic: 'brave' }, ...duo('queen', 'hug', 'able')], honest: [{ v: 'p3', cam: 'nest', do: 'hug' }, { v: 'p4', cam: 'gift', do: 'cheer', gift: 'honest' }, ...duo('queen', 'hug', 'true')],
    fought: [{ v: 'f7', cam: 'grum' }, { v: 'f8', cam: 'nest', do: 'wave' }, ...duo('king', 'toss', 'kind'), { v: 'd9', cam: 'fly', stars: 1 }],
    home: [{ v: 'r1', cam: 'rise' }, { s: 6, cam: 'glow', lit: 1 }, { v: 'r2', cam: 'fizz' }, ...duo('queen', 'hug', 'light'), { v: 'r3', cam: 'nest', do: 'hug' }, { v: 'r4', cam: 'face', do: 'cheer', pics: ALL4 }],
    close: [{ v: 'y2', cam: 'party', do: 'dance' }, { v: 'z1', cam: 'porch', home: 1 }, { v: 'z2', cam: 'face', home: 1, pic: 'starboot', mood: 'wow' }, { v: 'z3', cam: 'pals', home: 1 }, { v: 'j1', cam: 'king', home: 1 }, { v: 'j2', cam: 'gift', home: 1, do: 'cheer', pic: 'bike' }, { v: 'j3', cam: 'duo', home: 1, duo: ['king', 'swing', ''], s: 1.4 }, ...duo('king', 'hug', 'loved', { home: 1 }), ...duo('queen', 'hug', 'love', { home: 1 }), { v: 'y3', cam: 'pals', home: 1, do: 'cheer' }, { s: 1.2, cam: 'pals', home: 1 }]
  };
  for (const w in P.SAYS) for (const v of P.SAYS[w]) for (const k of w === 'king' ? ['hug', 'swing', 'toss'] : ['hug']) P.BEATS[['duo', w, k, v].join('_')] = duo(w, k, v);
  // Friends who want something: the game they play with you, what comes after, coins, a present.
  P.QUEST = { baker: { game: 'count', coins: 3 }, garden: { game: 'add', coins: 3 }, mail: { game: 'spell', coins: 3 }, unicorn: { game: 'stars', coins: 2 } };
  P.FIGHT = 3; // coins for popping the Grumbles
  P.CLUES = ['unicorn'];
  P.ASK = { A: { v: 'q2', pic: ALL4, op: ['blue', 'yellow', 'red'], right: 'yellow', wrong: () => 'qw' }, B: { v: 'w2', pic: ['shadow'], op: ['unicorn', 'fizz', 'frog', 'owl'], right: 'fizz', wrong: o => 'w' + o } };
  // The parts of the story, in order, and which of the two places each one is in.
  P.PH = ['dress', 'open', 'help', 'askA', 'gleam', 'ride', 'arrive', 'clue', 'askB', 'trail', 'nest', 'fight', 'seek', 'home', 'homecut', 'back', 'party', 'done', 'more', 'roam', 'roamwood'];
  P.past = (s, ph) => P.PH.indexOf(s.ph) >= P.PH.indexOf(ph);
  P.placeOf = ph => { if (ph === 'roamwood') return 'wood'; const i = P.PH.indexOf(ph); return i >= P.PH.indexOf('ride') && i < P.PH.indexOf('party') ? 'wood' : 'lane'; };
  P.RIDE = 24; P.BACK = 11;
})();
