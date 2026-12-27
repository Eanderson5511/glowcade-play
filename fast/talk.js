// What the robots and the bad guys shout: when they pass you, when they knock you, and when you pass them back.
// Only ever about driving. {n} is the player's name as they typed it: plain text, cut to 12 letters, said on this device and nowhere else.
'use strict';
(() => {
  const G = window.GGF = window.GGF || {}, R = Math.random, abs = Math.abs;
  const LINES = {
    // somebody goes past a player
    pass: ['You suck!', 'You suck, {n}!', 'Ha! Too slow!', 'Too slow, {n}!', 'Bye bye, {n}!', 'Eat my dust!', 'Eat my dust, {n}!', 'Is that your top speed?', 'Is that all you got, {n}?', 'Did you leave the brake on?', 'Hey {n}, the gas is on the right!', 'My toaster is faster than you!', 'Snails are passing you, {n}!', 'See you at the finish. Or not!', 'Wave goodbye, {n}!', 'Out of my way!', 'Move it, {n}!', 'Beep beep! Fast lane!', 'Are you parked?', 'Are you parked, {n}?', 'Nice car. Shame about the driving!', 'Who taught you to drive?', '{n}, who gave you a license?', 'I could do this backwards!', 'Zoom zoom! Bye, {n}!', 'Look, {n}! No hands!', 'Hello! And goodbye!', 'You drive like a shopping cart!', 'Last place called, {n}. It misses you!', 'Try the other pedal!', 'I win, you lose!', 'Better luck next year!', 'Better luck next year, {n}!', 'That was easy!', 'That was too easy, {n}!', 'Were you even trying?', 'Did you stop for a snack, {n}?', 'Wake up, {n}! It is a race!', 'Catch me if you can!', 'You will never catch me, {n}!', 'Enjoy the view of my bumper!', 'Do you need directions, {n}?', 'Shall I send you a postcard?', 'Boo! Slowpoke!'],
    // somebody hits a player
    hit: ['Oops! Did I do that?', 'Bonk!', 'Bonk! Sorry, {n}! Not sorry!', 'Watch where I am going!', 'That is my road, {n}!', 'Special delivery!', 'Special delivery for {n}!', 'Tag! You are it, {n}!', 'Coming through!', 'Bumper cars! I love it!', 'Was that your car?', 'Gotcha!', 'Gotcha, {n}!', 'Free car wash!'],
    // somebody wrecks a player
    wreck: ['Boom! You suck!', 'Boom! Bye, {n}!', 'You dropped something. Your car!', 'You need a mechanic, {n}!', 'Some assembly required!', 'Hope you kept the box, {n}!', 'And that is how you do it!', 'Parts for sale!', 'Take the bus, {n}!', 'Nap time, {n}!', 'That will not buff out!', 'Do you want fries with that crash?'],
    // a player goes past them again
    back: ['Hey! No fair!', 'Hey! No fair, {n}!', 'Cheater!', 'I was tying my shoes!', 'I let you do that!', 'I let you do that, {n}!', 'Get back here!', 'Get back here, {n}!', 'I want a do-over!', 'My engine sneezed!', 'You got lucky!', 'You got lucky, {n}!', 'That does not count!', 'Wait! I was not ready!', 'Rude!', 'So rude, {n}!', 'I am telling the referee!', 'Oh come on!', 'Grr! Next lap, {n}!', 'Hey, that was my spot!', 'The sun was in my eyes!', 'Who put a rocket in {n}?', 'Slow down, {n}! Please?', 'I hate it when that happens!'],
    // a player wrecks them
    ouch: ['Ow! My paint!', 'Not the paint, {n}!', 'I just washed this!', 'I will remember that, {n}!', 'My mom gave me that car!', 'You will pay for that!', 'You will pay for that, {n}!', 'Worst day ever!', 'I am okay! I am okay!', 'That was brand new!'],
    // each level's own: boss is the big one, gang is its helpers
    ember: { boss: ['This is my volcano!', 'Too hot for you, {n}?', 'I eat race cars for lunch!', 'Feel the heat, {n}!', 'You are toast, {n}!'], gang: ['You are lava! I mean, late!', 'Hot hot hot! Bye, {n}!', 'My tires are on fire. I like it!', 'Boss said slow you down!'] },
    jingle: { boss: ['No presents for you, {n}!', 'You are on my slow list!', 'Coal for {n}! Lots of coal!', 'I cancelled your snow day!', 'Ho ho no!'], gang: ['Snowball incoming!', 'Slippery when slow, {n}!', 'I wrapped your brakes!', 'You drive like a snowman, {n}!'] },
    vinewild: { boss: ['I roll sixes! What do you roll?', 'Your turn is over, {n}!', 'Go back three spaces, {n}!', 'My board, my rules!', 'Miss a turn, {n}!'], gang: ['Ooh ooh! Slowpoke!', 'You rolled a one, {n}!', 'Lost in the jungle, {n}?', 'Swing and a miss!'] },
    siege: { boss: ['Surrender the lead, {n}!', 'Your race ends here!', 'My fleet is faster!', 'You cannot outrun me, {n}!', 'Your engines are out of luck!'], gang: ['Target is slow. Very slow!', 'Pew pew! Bye, {n}!', 'Enemy in last place!', 'Shields up, thumbs down!'] },
    tower: { boss: ['I turned your car into a pumpkin!', 'Detention for {n}!', 'You failed driving class, {n}!', 'Abraca-slowpoke!', 'My broom has more horsepower!'], gang: ['Did you skip flying class, {n}?', 'Poof! I am ahead!', 'Homework for {n}: drive faster!', 'I put a slow spell on you!'] },
    blood: { boss: ['Welcome to my castle. Now leave!', 'You drive like it is noon, {n}!', 'I have been racing for 600 years!', 'The night is mine, {n}!', 'You are a pain in the neck!'], gang: ['Fangs for the easy pass!', 'Things that go bump: {n}!', 'You should be in bed, {n}!', 'Bat you did not see me!'] },
    moon: { boss: ['One small step. One giant loss!', 'You are lost in space, {n}!', 'No air, no brakes, no mercy!', 'I own this moon, {n}!', 'Float away, {n}!'], gang: ['Boing! Passed you!', 'Houston, {n} has a problem!', 'Even the rocks are faster!', 'Moon bounce! Bye!'] },
    pharaoh: { boss: ['Bow to the king of the road!', 'I waited 3000 years to pass you!', 'You are cursed with slowness!', 'My camel is faster, {n}!', 'Kneel, {n}! Or just stop!'], gang: ['Wrap it up, {n}!', 'Stuck in the sand, {n}?', 'Sand in your engine?', 'You drive like a mummy!'] },
    neon: { boss: ['This city sleeps. So do you!', 'You are out of battery, {n}!', 'I run these streets!', 'Lights out, {n}!', 'Error: {n} too slow!'], gang: ['Red light for you, {n}!', 'I got you on camera being slow!', 'Upgrade your driving, {n}!', 'Loading {n}. Please wait!'] },
    coral: { boss: ['You are in deep water, {n}!', 'Sink or swim! You sink!', 'I rule the sea!', 'You drive like a wet sock!', 'Down you go, {n}!'], gang: ['Blub blub! Bye bye!', 'You are all wet, {n}!', 'Something smells fishy. Your driving!', 'Get off my reef, {n}!'] },
    canyon: { boss: ['This town is too small for {n}!', 'Draw! Oh wait, I win!', 'Reach for the brakes!', 'Get along, {n}!', 'I am the fastest in the West!'], gang: ['Yee-haw! Slowpoke!', 'Hold your horses, {n}!', 'Your horse called. It quit!', 'Git! Shoo! Bye, {n}!'] },
    hole: { boss: ['Nothing escapes me, {n}!', 'I have beaten a thousand worlds!', 'This is the end of the road!', 'You are only space dust, {n}!', 'Fall behind forever!'], gang: ['Going down, {n}?', 'Gravity likes you, {n}!', 'You are bending time. Being late!', 'Boss fight? You wish!'] },
    doom: { boss: ['It is the end of the world. And you are late!', 'Doom for {n}!', 'I break worlds before breakfast!', 'Run, {n}, run!', 'Everything ends. You first!'], gang: ['The sky is falling, {n}!', 'The end is near. So is last place!', 'Kaboom! Bye, {n}!', 'Out of road? Too bad!'] },
    zoo: { boss: ['I am the king of this zoo!', 'Back in your cage, {n}!', 'Do not feed the slow driver!', 'You are at the petting zoo, {n}!', 'Hear me roar! Hear you snore!'], gang: ['A sloth just passed you, {n}!', 'You drive like a penguin, {n}!', 'Monkey see, monkey pass!', 'Turtle crossing! Oh, it is {n}!'] }
  };
  // A line travels as a short key, like "pass:12" or "zoo.boss:3", so a phone can look it up and put its own player's name in.
  const list = k => { const [a, b] = k.split('.'); return b ? (LINES[a] || {})[b] : LINES[a]; }, NAME = n => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 12), named = n => { n = NAME(n); return n && n !== 'You' ? n : ''; };
  const text = (l, n) => { const [k, i] = String(l).split(':'), L = list(k); return L && L[+i] ? L[+i].replace('{n}', NAME(n) || 'you') : ''; };
  const bags = {}, choose = (k, name) => { const L = list(k); if (!L) return ''; const want = name && R() < .5 ? 1 : 0, b = bags[k + want] = bags[k + want] && bags[k + want].length ? bags[k + want] : L.map((t, i) => [t, i]).filter(([t]) => t.includes('{n}') === !!want).map(a => a[1]).sort(() => R() - .5); return b.length ? k + ':' + b.pop() : ''; };

  // Watches the race and adds { k: 'tease', p: who hears it, q: who says it, l: the line, c: whose voice, n: name } to what happened.
  class Watch {
    constructor() { this.side = {}; this.next = {}; this.owe = {}; this.seen = 0; }
    say(s, evs, p, q, kind) {
      if (s.t < 5 || s.t < (this.next[p.id] || 0) || p.fin || p.bot) return; const lv = s.T && s.T.def ? s.T.def.id : s.tr, mean = kind === 'pass' || kind === 'hit' || kind === 'wreck', own = LINES[lv] && mean ? q.boss ? 'boss' : (q.bad || q.gang) && R() < .5 ? 'gang' : '' : '', l = choose(own ? lv + '.' + own : kind, named(p.n)); if (!l) return;
      this.next[p.id] = s.t + 6 + R() * 2.5; const i = s.p.indexOf(q); evs.push({ k: 'tease', p: p.id, q: q.id, l, c: (i < 0 ? 0 : i % 20) + (q.boss ? 40 : q.bad ? 20 : 0), n: named(p.n) }); if (mean) this.owe[p.id + q.id] = 1; else delete this.owe[p.id + q.id];
    }
    look(s, evs, ids) {
      if (s.wait > 0 || !s.T) return; const T = s.T, get = id => s.p.find(p => p.id === id); if (s.t < this.seen) { this.side = {}; this.next = {}; } this.seen = s.t;
      for (let i = 0, n = evs.length; i < n; i++) { const e = evs[i]; if (e.k === 'wreck') { const p = get(e.p), w = get(e.by); if (p && w && p !== w) { if (w.bot && ids.includes(p.id)) this.say(s, evs, p, w, 'wreck'); else if (p.bot && ids.includes(w.id)) this.say(s, evs, w, p, 'ouch'); } }
        else if (e.k === 'hit' && e.n >= 9 && ids.includes(e.p)) { const p = get(e.p), w = p && p.last && s.t - p.last.t < .1 && get(p.last.id); if (w && w.bot && !(p.dead > 0) && R() < .16) this.say(s, evs, p, w, 'hit'); }
        else if (e.k === 'bash' && e.z > .45) for (const id of ids) { const p = get(id); if (!p || abs(T.gapTo(p.s, e.s)) > 4 || abs(p.d - e.d) > 4) continue; const w = s.p.find(q => q !== p && q.bot && !(q.dead > 0) && abs(T.gapTo(q.s, e.s)) < 4.5 && abs(q.d - e.d) < 4); if (w && R() < .16) this.say(s, evs, p, w, 'hit'); }
        else if (e.k === 'boss') { const b = s.p.find(q => q.boss); if (b) for (const id of ids) { const p = get(id); if (p) { this.next[id] = 0; this.say(s, evs, p, b, 'pass'); } } } }
      for (const id of ids) { const p = get(id); if (!p || p.fin) continue; const S = this.side[id] = this.side[id] || {}; if (p.dead > 0 || p.hid) { this.side[id] = {}; continue; }
        for (const q of s.p) { if (q === p || !q.bot) continue; const g = q.s - p.s; if (q.dead > 0 || q.fin || abs(g) > 60) { delete S[q.id]; continue; } const now = g > 3 ? 1 : g < -3 ? -1 : 0, was = S[q.id]; if (!now) continue; S[q.id] = now; if (!was || was === now || abs(g) > 25) continue;
          if (now > 0) { if (q.bad || q.boss || R() < .7) this.say(s, evs, p, q, 'pass'); } else if (this.owe[id + q.id] || R() < .3) this.say(s, evs, p, q, 'back'); } }
    }
  }

  // ---------- out loud ----------
  // Everyone has a voice of their own: [how high, how fast]. Bad guys growl, the boss growls slowly.
  const VOICE = [[1.7, 1.1], [.8, 1.15], [1.35, 1.35], [2, 1.05], [.6, 1], [1.5, .85], [1.1, 1.45], [1.9, 1.3], [.9, .85], [1.25, 1.1], [.7, 1.3], [1.6, 1.2]], sort = c => c >= 40 ? [.1, .8] : c >= 20 ? [.25 + (c % 4) * .12, .95 + (c % 3) * .1] : VOICE[c % 12];
  const SS = () => window.speechSynthesis; let talking = 0, broken = 0, seen = 0, list9 = null; const voices = () => { try { const L = SS().getVoices().filter(v => /^en/i.test(v.lang)); return list9 = L.some(v => v.localService) ? L.filter(v => v.localService) : L; } catch (e) { return []; } };
  const speak = (e, snd) => {
    const now = performance.now(), t = text(e.l, named(e.n)); if (!t || now < talking || !snd || !snd.voice) return 0; const say = t.replace(/[^\p{L}\p{N} .,!?'-]/gu, ''), [pitch, rate] = sort(e.c | 0), long = 500 + say.length * 75 / rate, mumble = () => { snd.play('mumble', .55 * snd.voice, .55 + pitch * .42, 0, 1.5); }; talking = now + long + 400; snd.duck(.5, Math.min(2.6, long / 1000));
    if (broken > 1 || !SS() || !window.SpeechSynthesisUtterance) { mumble(); return 1; }
    try {
      if (SS().speaking && now - seen > 6000) SS().cancel(); else if (SS().speaking || SS().pending) return 0; const u = new SpeechSynthesisUtterance(say), L = list9 && list9.length ? list9 : voices(); if (L.length) u.voice = L[(e.c | 0) % L.length]; u.lang = u.voice ? u.voice.lang : 'en-US'; u.pitch = pitch; u.rate = rate; u.volume = snd.voice; let on = 0; seen = now; u.onstart = () => { on = 1; broken = 0; };
      u.onend = () => { talking = Math.min(talking, performance.now() + 300); }; const no = () => { if (on) return; on = 1; broken++; mumble(); }; u.onerror = q => { if (!/interrupted|cancell?ed/.test(q.error)) no(); }; setTimeout(() => { if (!on && !(SS().speaking && !SS().pending)) { try { SS().cancel(); } catch (e) { } no(); } }, 1500); SS().speak(u); G.Talk.spoken = say;
    } catch (q) { broken = 9; mumble(); } return 1;
  };
  const stop = () => { try { if (SS()) SS().cancel(); } catch (e) { } talking = 0; }; try { if (SS()) { voices(); SS().addEventListener && SS().addEventListener('voiceschanged', voices); } } catch (e) { }
  G.Talk = { LINES, Watch, text, speak, stop, list };
})();
