// The game maker. An idea goes in; a checked, test-played recipe comes out. Works with the free AI on the phone, or without any AI.
'use strict';
(() => {
  const M = GC.maker = {};
  // Family filter for anything typed or made.
  const BAD = /(f+u+c+k|sh[i1]t|b[i1]tch|\bass(hole)?\b|\bcum\b|\bdick\b|\bcock\b|pussy|\bsex|porn|nude|naked|slut|whore|rape|n[i1]gg|fag+ot|\bretard|cunt|\bkill yourself|suicid|cocaine|heroin|\bmeth\b|nazi|hitler)/i;
  const BADE = /[🔫🔪🗡️💉🍺🍻🍷🍸🍹🥃🚬🍆🍑🖕💊🥂🍾]/u;
  GC.clean = (t, n = 60) => { t = String(t == null ? '' : t).replace(/[<>`\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/https?:\S+|www\.\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, n).trim(); return t.replace(new RegExp(BAD.source, 'gi'), m => '★'.repeat(Math.min(5, m.length))); };
  M.isBad = t => BAD.test(t);
  // word -> picture. Also tells the built-in designer how a thing usually behaves: m move, h hurts, p points, s speed, z size
  const D = {}; const add = (l, o) => l.split(',').forEach(x => { const [e, ...w] = x.trim().split(' '); w.forEach(k => D[k] = { e, n: w[0], ...o }); });
  add('🦈 shark,🐊 crocodile alligator,🐺 wolf,🐯 tiger,🦁 lion,🐻 bear,🦖 dinosaur dino trex,🐉 dragon,👻 ghost,🧟 zombie,👹 monster ogre,🧛 vampire,🤖 robot,👽 alien,🦹 villain,🐍 snake,🕷️ spider,🧙 witch wizard,🐝 bee wasp,🦂 scorpion,💀 skeleton skull,🧌 troll', { m: 'chase', h: 1, s: 2, z: 2 });
  add('🌋 volcano,☄️ meteor comet asteroid,🪨 rock boulder,💣 bomb,⚡ lightning,🔥 fire flame,🧊 icicle,🌪️ tornado,🍳 pan,🪵 log,🎳 bowling', { m: 'fall', h: 1, s: 3, z: 2 }); add('🌊 wave,🚗 car traffic,🚌 bus,🚂 train,🚚 truck,🛸 ufo,🏎️ racecar', { m: 'cross', h: 1, s: 3, z: 3 }); add('🌵 cactus,🪤 trap,🕳️ hole,⚙️ gear saw,🦔 hedgehog', { m: 'still', h: 1, s: 1, z: 2 });
  add('🪙 coin gold money,💎 diamond gem jewel crystal treasure,⭐ star,🍎 apple,🍌 banana,🍓 strawberry,🍒 cherry,🍇 grape,🍉 watermelon,🍕 pizza,🍩 donut doughnut,🍪 cookie,🍭 lollipop,🍬 candy,🧁 cupcake,🎂 cake,🍔 burger hamburger,🌮 taco,🍟 fries,🍿 popcorn,🍦 icecream,🧀 cheese,🥕 carrot,🌽 corn,🥚 egg,🌭 hotdog,🍫 chocolate,🍄 mushroom,🌸 flower,🌻 sunflower,🎁 present gift,🎈 balloon,🎃 pumpkin,❤️ heart,📚 book,🧦 sock,🧸 teddy toy,🎵 music note,🔑 key,⚽ soccer ball,🏀 basketball,🏈 football,⚾ baseball,🐚 shell seashell,🫧 bubble,❄️ snowflake snow,🥞 pancake,🍝 spaghetti pasta,🥦 broccoli,🌶️ pepper chili,🦴 bone,🧩 puzzle,🏆 trophy', { m: 'still', p: 1, s: 2, z: 1 });
  add('🐱 cat kitten,🐶 dog puppy,🐭 mouse mice rat,🐰 rabbit bunny,🐸 frog,🐧 penguin,🦆 duck,🐔 chicken hen,🐤 chick,🐷 pig,🐮 cow,🐑 sheep,🐴 horse,🦄 unicorn,🐟 fish,🐠 clownfish,🐙 octopus,🦀 crab,🐢 turtle,🐬 dolphin,🐳 whale,🦋 butterfly,🐞 ladybug,🐌 snail,🐜 ant,🐵 monkey,🐨 koala,🐼 panda,🦊 fox,🦉 owl,🦜 parrot,🐦 bird,🦇 bat,🧚 fairy,🧜 mermaid,🎅 santa,⛄ snowman,🤡 clown,🥷 ninja,🏴‍☠️ pirate,🧑‍🚀 astronaut,👑 crown', { m: 'flee', p: 2, s: 2, z: 1 });
  M.words = D;
  const WW = { space: 'space planet moon star rocket alien galaxy astronaut ufo asteroid meteor', sea: 'sea ocean water fish shark underwater beach pirate mermaid whale submarine octopus dolphin', forest: 'forest jungle woods tree monkey dinosaur dino camping bear', candy: 'candy cake sweet chocolate cookie donut dessert lollipop birthday', volcano: 'volcano lava fire dragon hot', ice: 'ice snow winter penguin christmas santa cold freeze', city: 'city car street school house robot hero traffic kitchen', desert: 'desert sand cactus cowboy camel egypt taco', night: 'night ghost zombie vampire halloween spooky haunted dream bat witch', farm: 'farm chicken cow pig garden horse sheep duck puppy' };
  const sing = w => D[w] ? w : D[w.replace(/ies$/, 'y')] ? w.replace(/ies$/, 'y') : D[w.replace(/es$/, '')] ? w.replace(/es$/, '') : D[w.replace(/s$/, '')] ? w.replace(/s$/, '') : null;
  const hash = t => { let h = 7; for (const c of t) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return Math.abs(h) % 99991; };
  const cap = t => t.replace(/(^|\s)\S/g, c => c.toUpperCase());

  // Built-in designer: reads the idea's words. No AI and no waiting.
  M.design = idea => {
    const t = ' ' + idea.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\bice cream/g, 'icecream').replace(/\s+/g, ' ') + ' ', ws = t.trim().split(' '), found = []; ws.forEach((w, i) => { const k = sing(w); if (k && !found.some(f => f.e === D[k].e)) found.push({ ...D[k], word: k, i }); });
    const has = x => new RegExp('\\b(' + x + ')').test(t); let world = 'forest', bw = 0; for (const k in WW) { const n = WW[k].split(' ').filter(w => ws.includes(w) || ws.includes(w + 's')).length; if (n > bw) { bw = n; world = k; } } if (!bw) world = GC.pick(Object.keys(WW));
    const verb = (f, re) => { const b = ws.slice(Math.max(0, f.i - 5), f.i).join(' '), a = b.split(/\b(?:and|but|while|then|from|vs|with)\b/).pop(); return re.test(a); }, after = (f, re) => re.test(ws.slice(f.i + 1, f.i + 3).join(' ')), foe = f => { const b = ws.slice(Math.max(0, f.i - 4), f.i).join(' '); return /\b(vs|versus|against|beat|defeat|fight|battle|shoot|blast)\b/.test(b) || /\bfrom( an?| the)?( \w+)?$/.test(b) && !/save|rescue/.test(b) || after(f, /\b(chas|attack|hunt)/); };
    const things = found.slice(0, 5).map(f => { const o = { e: f.e, n: (f.word + (/(s|money|gold|snow|corn|fire|lava|treasure|popcorn|music|traffic|broccoli|spaghetti|pasta|lightning|sheep|fish|mice)$/.test(f.word) ? '' : /(sh|ch|x)$/.test(f.word) ? 'es' : /[^aeiou]y$/.test(f.word) ? '\u0000' : 's')).replace(/y\u0000$/, 'ies').replace(/mans$/, 'men'), m: f.m, s: f.s, z: f.z, p: f.p || 0, h: f.h || 0, c: 6, fx: 'none', hp: 1 }; if (foe(f) || verb(f, /avoid|dodg|escap|run(ning)? (away )?from|watch out|evil|angry|bad|giant|away from|chas(ed|ing) (by|you|us|me)/)) { o.h = 1; o.p = 0; if (o.m === 'still' || o.m === 'flee') o.m = 'chase'; } else if (verb(f, /collect|eat|grab|catch|save|rescue|find|get|steal|gather|feed|hunt|pick/)) { o.h = 0; o.p = Math.max(1, o.p || 2); if (o.m === 'chase') o.m = 'flee'; } if (has('rain|fall') && verb(f, /rain|fall/)) o.m = 'fall'; if (o.h) o.c = o.m === 'chase' ? 3 : 5; return o; });
    const boss = has('boss|giant|huge'), shoot = has('shoot|blast|laser|zap|fight|battle|defeat|cannon'), jump = has('jump|platform|climb|hop|bounc'), team = has('together|team|co-?op|help each|as a family|boss'), surv = has('surviv|last (one|man|person)|dodge|avoid|escape|do not touch|floor is');
    if (!things.some(d => d.p > 0 && !d.h) && !surv) things.push({ e: { space: '⭐', sea: '🐚', forest: '🍄', candy: '🍬', volcano: '💎', ice: '❄️', city: '🪙', desert: '💎', night: '🎃', farm: '🥚' }[world], n: { space: 'stars', sea: 'shells', forest: 'mushrooms', candy: 'candies', volcano: 'gems', ice: 'snowflakes', city: 'coins', desert: 'gems', night: 'pumpkins', farm: 'eggs' }[world], m: 'still', s: 1, z: 1, p: 1, h: 0, c: 8, fx: 'none', hp: 1 });
    if (!things.some(d => d.h)) things.push({ ...{ space: { e: '☄️', n: 'meteors', m: 'cross' }, sea: { e: '🦈', n: 'sharks', m: 'chase' }, forest: { e: '🐻', n: 'bears', m: 'wander' }, candy: { e: '🥦', n: 'broccoli', m: 'bounce' }, volcano: { e: '🔥', n: 'flames', m: 'fall' }, ice: { e: '🧊', n: 'ice blocks', m: 'bounce' }, city: { e: '🚗', n: 'cars', m: 'cross' }, desert: { e: '🌵', n: 'cactuses', m: 'still' }, night: { e: '👻', n: 'ghosts', m: 'chase' }, farm: { e: '🚜', n: 'tractors', m: 'cross' } }[world], s: 2, z: 2, p: 0, h: 1, c: 3, fx: 'none', hp: 1 });
    if (boss) { const b = things.find(d => d.h); Object.assign(b, { z: 5, c: 1, hp: shoot || team ? 24 : 1, m: 'chase', s: 1 }); }
    things.push({ m: 'still', s: 1, z: 1, p: 0, h: 0, c: 1, hp: 1, ...GC.pick([{ e: '⚡', n: 'speed bolts', fx: 'fast' }, { e: '🛡️', n: 'shields', fx: 'shield' }, { e: '⏱️', n: 'freeze clocks', fx: 'freeze' }]) });
    const a = found[0], b = found[1]; const bad = f => things.some(d => d.e === f.e && d.h), many = f => (things.find(d => d.e === f.e) || {}).n || f.word, title = a && b ? cap(many(a)) + (bad(b) !== bad(a) ? ' vs ' : ' and ') + cap(many(b)) : a ? cap(a.word) + ' ' + GC.pick(['Rush', 'Panic', 'Party', 'Mania', 'Dash', 'Scramble']) : cap(world) + ' ' + GC.pick(['Rush', 'Scramble', 'Party']);
    return { t: title, d: cap(idea.slice(0, 1)) + idea.slice(1), w: world, move: jump ? 'jump' : 'fly', btn: shoot || (boss && team) ? 'shoot' : 'dash', goal: team ? 'team' : surv ? 'survive' : 'points', target: 25, time: 60, lives: 3, twist: has('dark|night|spooky') ? 'dark' : GC.pick(['speedup', 'storm', 'giant', 'swap', 'none']), things };
  };

  // Every recipe, whoever wrote it, passes through here. Unknown values fall back, numbers are held in safe ranges, text is plain.
  const one = (v, l, d) => { v = String(v || '').toLowerCase().trim(); return l.includes(v) ? v : d; }, num = (v, a, b, d) => { v = Math.round(+v); return Number.isFinite(v) ? GC.clamp(v, a, b) : d; };
  const emo = (e, n) => { const m = String(e || '').match(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/u); if (m && !BADE.test(m[0]) && m[0].length < 12) return m[0]; for (const w of String(n || '').toLowerCase().split(/[^a-z]+/)) { const k = w && sing(w); if (k) return D[k].e; } return null; };
  M.fix = (r, idea = '') => {
    if (!r || typeof r !== 'object') return null; const o = { v: 1, id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), idea: GC.clean(idea, 140) };
    o.t = GC.clean(r.t || r.title, 26) || 'Mystery Game'; o.d = GC.clean(r.d || r.tagline || idea, 60); o.w = one(r.w || r.world, Object.keys(GC.WORLDS), 'forest'); o.move = one(r.move, ['fly', 'jump'], 'fly'); o.btn = one(r.btn || r.button, ['dash', 'shoot', 'none'], 'dash'); o.goal = one(r.goal, ['points', 'survive', 'team'], 'points');
    o.target = num(r.target, 5, 200, 25); o.time = num(r.time, 30, 120, 60); o.lives = num(r.lives, 1, 5, 3); o.twist = one(r.twist, GC.TWISTS, 'none'); o.seed = num(r.seed, 0, 1e6, hash(o.t + idea)); o.things = [];
    for (const d of (Array.isArray(r.things) ? r.things : []).slice(0, 7)) { if (!d || typeof d !== 'object') continue; const n = GC.clean(d.n || d.name, 18).toLowerCase(), e = emo(d.e || d.emoji, n); if (!e || o.things.some(q => q.e === e && q.n === n)) continue; const h = d.h === true || +d.h > 0 || d.hurts === true ? 1 : 0, hp = num(d.hp, 1, 40, 1); o.things.push({ e, n: n || 'things', m: one(d.m || d.move, GC.MOVES, 'wander'), s: num(d.s || d.speed, 1, 5, 2), z: num(d.z || d.size, 1, 5, 1), c: num(d.c || d.count, 1, h ? 7 : 14, 5), p: h ? 0 : num(d.p || d.points, -5, 10, 0), h, hp: o.btn === 'shoot' ? hp : 1, fx: h ? 'none' : one(d.fx, GC.FXS, 'none') }); }
    if (!o.things.length) return null; let bosses = 0; for (const d of o.things) { if (d.hp > 8) { if (bosses++) d.hp = 3; else { d.c = 1; d.h = 1; d.z = Math.max(4, d.z); d.s = Math.min(3, d.s); } } if (d.h && d.z > 3) d.c = Math.min(d.c, 2); if (d.h && d.m === 'chase') { d.c = Math.min(d.c, 4); d.s = Math.min(d.s, 4); } if (!d.h && !d.p && d.fx === 'none') d.p = 1; if (!d.h && d.fx !== 'none') d.c = Math.min(d.c, 3); }
    // A game must be winnable: something to earn, or something to survive.
    const earn = o.things.some(d => d.p > 0 && !d.h) || (o.btn === 'shoot' && o.things.some(d => d.h)); if (!earn && o.goal !== 'survive') o.things.push({ e: '⭐', n: 'stars', m: 'still', s: 1, z: 1, c: 8, p: 1, h: 0, hp: 1, fx: 'none' }); if (o.goal === 'survive' && !o.things.some(d => d.h)) o.goal = 'points', earn || o.things.push({ e: '⭐', n: 'stars', m: 'still', s: 1, z: 1, c: 8, p: 1, h: 0, hp: 1, fx: 'none' });
    return o;
  };
  // Robots play the new game a few times, far faster than real time, and it is tuned until it is fair.
  M.tune = r => {
    const log = []; for (let round = 0; round < 5; round++) {
      const g = GC.dream({ ...r, target: r.goal === 'points' ? 9999 : r.target }), ps = [0, 1, 2].map(i => ({ id: 'b' + i, i, n: 'B' + i })), s = g.init(ps); if (r.goal === 'team') s.goal = 1e9; let t = 0, firstOut = 0; const pr = {};
      while (!s.over && t < r.time + 4) { const inp = {}; ps.forEach(p => { const b = g.bot(s, p.id) || {}; inp[p.id] = { ...b, ap: b.a && !pr[p.id] }; pr[p.id] = b.a; }); g.step(s, inp, 1 / 30, []); t += 1 / 30; if (!firstOut && s.p.some(p => p.out)) firstOut = t; if (s.end) break; }
      const best = Math.max(...s.p.map(p => p.pts)), team = s.tm; log.push({ t: Math.round(t), best: Math.round(best), team, firstOut: Math.round(firstOut) }); const hz = r.things.filter(d => d.h);
      if (r.goal === 'survive') { if (t < 16) { hz.forEach(d => { if (d.s > 1) d.s--; else d.c = Math.max(1, d.c - 1); }); r.lives = Math.min(5, r.lives + 1); continue; } if (!firstOut && t >= r.time && hz.some(d => d.c < 7)) { hz.forEach(d => { d.c = Math.min(d.z > 3 ? 2 : 7, d.c + 2); d.s = Math.min(5, d.s + 1); }); continue; } break; }
      if (r.goal === 'team') { if (r.things.some(d => d.hp > 8)) { if (!s.boss) { r.things.forEach(d => { if (d.hp > 8) d.hp = Math.max(9, Math.round(d.hp * .75)); else if (d.h) d.c = Math.max(1, d.c - 1); }); r.time = Math.min(120, r.time + 15); continue; } break; } if (team < 8) { r.things.forEach(d => { if (d.p > 0 && !d.h) d.c = Math.min(14, d.c + 3); if (d.h) d.c = Math.max(1, d.c - 1); }); continue; } r.target = GC.clamp(Math.round(team * .8 / 1.8), 5, 400); break; }
      if (best < 5) { r.things.forEach(d => { if (d.p > 0 && !d.h) { d.c = Math.min(14, d.c + 4); if (d.m === 'flee') d.s = Math.max(1, d.s - 1); } if (d.h) d.c = Math.max(1, d.c - 1); }); continue; } r.target = GC.clamp(Math.round(best * .95 / 5) * 5, 5, 200); break;
    } r.log = log; return r;
  };
  // Question games ("make a question game about grandpa") become a round of Who Said That.
  const isAsk = t => /\b(question|questions|ask|quiz|get to know|truth)\b/i.test(t);
  const topic = t => GC.clean(t.replace(/.*\b(about|on|for)\b/i, '').replace(/\b(a|an|the|game|quiz|questions?|make|me)\b/gi, ' '), 40) || 'our family';
  M.asks = t => { const x = topic(t); return [`What is the best thing about ${x}?`, `What is the funniest thing about ${x}?`, `Describe ${x} in three words`, `What would you change about ${x}?`, `What is your favorite memory of ${x}?`, `If ${x} were an animal, which one?`, `What is a secret about ${x}?`, `What would a movie about ${x} be called?`]; };
  M.fixAsk = (r, idea) => { const a = (r && Array.isArray(r.asks) ? r.asks : []).map(q => GC.clean(typeof q === 'string' ? q : q && q.q, 90)).filter(q => q.length > 8 && !q.includes('★')); return { v: 1, kind: 'ask', id: 'g' + Date.now().toString(36), t: GC.clean(r && (r.t || r.title), 26) || cap(topic(idea)).slice(0, 26), d: GC.clean(idea, 60), idea: GC.clean(idea, 140), asks: a.length >= 4 ? a.slice(0, 12) : M.asks(idea) }; };
  M.askGame = r => { const b = GC.games.find(g => g.id === 'said'); return { ...b, id: 'dream:' + r.id, made: 1, recipe: r, name: r.t, tag: r.d, init: ps => b.init(ps, { asks: r.asks }) }; };
  M.game = r => r.kind === 'ask' ? M.askGame(r) : GC.dream(r);

  M.prompt = (idea, old) => isAsk(idea) && !old ? `You write party questions for a family with kids and grandparents. Everyone answers in a few words, then guesses who said what, so questions must be about opinions or silly ideas, never facts.
Topic: "${idea}"
Reply with only JSON: {"t":"short game title","asks":["question 1", ... 10 questions]}` : `You design tiny party games for a family. Turn the idea into one JSON recipe. Reply with only the JSON, no other words.

Fields:
t: fun original title, at most 4 words. d: one short sentence.
w: one of space, sea, forest, candy, volcano, ice, city, desert, night, farm
move: fly (move freely from above) or jump (side view with platforms)
btn: dash, shoot or none
goal: points (first to the target), survive (last one standing) or team (everyone together)
time: seconds, 45 to 90. lives: 2 to 4.
twist: none, speedup, swap, dark, giant, storm or reverse
things: 3 to 6 kinds of things in the game. Each has:
 e: one emoji. n: its name, plural. c: how many, 1 to 12.
 m: still, wander, chase, flee, fall, rise, cross, bounce or orbit
 s: speed 1 to 5. z: size 1 to 5.
 p: points for touching it, 1 to 5, or 0. h: 1 if it hurts, else 0.
 hp: hits to beat it when btn is shoot, 1 to 3, or 24 for one big boss.
 fx: none, grow, shrink, fast, slow, freeze, shield or heart

Example idea: "cats stealing pizza from a sleepy dragon"
{"t":"Pizza Heist","d":"Grab the pizza before the dragon grabs you.","w":"volcano","move":"fly","btn":"dash","goal":"points","time":60,"lives":3,"twist":"speedup","things":[{"e":"🍕","n":"pizzas","c":9,"m":"still","s":1,"z":1,"p":1,"h":0,"hp":1,"fx":"none"},{"e":"👑","n":"golden crowns","c":2,"m":"flee","s":3,"z":1,"p":4,"h":0,"hp":1,"fx":"none"},{"e":"🐉","n":"sleepy dragons","c":1,"m":"chase","s":1,"z":4,"p":0,"h":1,"hp":1,"fx":"none"},{"e":"🔥","n":"fireballs","c":4,"m":"fall","s":3,"z":1,"p":0,"h":1,"hp":1,"fx":"none"},{"e":"🧀","n":"zoom cheese","c":1,"m":"wander","s":2,"z":1,"p":0,"h":0,"hp":1,"fx":"fast"}]}

${old ? `Here is a game they already have:\n${JSON.stringify(M.slim(old))}\nChange it like this: "${idea}"` : `Idea: "${idea}"`}
JSON:`;
  M.slim = r => ({ t: r.t, d: r.d, w: r.w, move: r.move, btn: r.btn, goal: r.goal, time: r.time, lives: r.lives, twist: r.twist, things: r.things });
  M.parse = text => { let s = String(text || ''); const a = s.indexOf('{'); if (a < 0) return null; s = s.slice(a).replace(/```[\s\S]*$/, ''); const tryIt = x => { try { return JSON.parse(x); } catch (e) { return null; } }; const b = s.lastIndexOf('}'); let r = tryIt(s.slice(0, b + 1)); if (r) return r; const c = s.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1'); r = tryIt(c.slice(0, c.lastIndexOf('}') + 1)); if (r) return r; let k = c.lastIndexOf('}'); while (k > 0) { r = tryIt(c.slice(0, k + 1) + ']}'); if (r) return r; k = c.lastIndexOf('}', k - 1); } return null; };
  // ai: async (prompt, maxTokens) => text, or null when there is no AI. Always resolves to a playable game.
  M.make = async (idea, { ai, old, note } = {}) => {
    idea = GC.clean(idea, 140); if (!idea || idea.includes('★')) throw new Error('Try a different idea'); const ask = isAsk(idea) && !old; let r = null, by = 'built-in designer', why = '';
    if (ai) { try { note && note('The AI is dreaming it up'); const x = M.parse(await ai(M.prompt(idea, old), ask ? 420 : 760)); r = ask ? M.fixAsk(x, idea) : M.fix(x, idea); if (r) by = 'AI'; else why = 'The AI answer could not be read'; } catch (e) { why = String(e && e.message || e); } }
    if (!r) r = ask ? M.fixAsk(null, idea) : M.fix(old ? M.remix(old, idea) : M.design(idea), idea); note && note('Robots are test-playing it'); await new Promise(f => setTimeout(f, 30)); if (r.kind !== 'ask') M.tune(r); r.by = by; if (why) r.why = why.slice(0, 120); r.at = Date.now(); return r;
  };
  M.remix = (old, idea) => { const r = JSON.parse(JSON.stringify(M.slim(old))), t = idea.toLowerCase(), n = M.design(idea); if (/fast|hard|quick/.test(t)) r.things.forEach(d => d.s = Math.min(5, d.s + 1)); if (/slow|eas/.test(t)) r.things.forEach(d => d.s = Math.max(1, d.s - 1)); if (/big|giant|huge/.test(t)) r.things.forEach(d => d.z = Math.min(5, d.z + 1)); if (/small|tiny/.test(t)) r.things.forEach(d => d.z = Math.max(1, d.z - 1)); if (/shoot|laser|blast/.test(t)) r.btn = 'shoot'; if (/jump|platform/.test(t)) r.move = 'jump'; if (/together|team/.test(t)) r.goal = 'team'; if (/dark/.test(t)) r.twist = 'dark'; const w = Object.keys(WW).find(k => t.includes(k)); if (w) r.w = w; const ws = t.replace(/[^a-z ]/g, ' ').split(/\s+/).map(sing).filter(Boolean); n.things.forEach(d => { if (ws.some(k => D[k].e === d.e) && !r.things.some(q => q.e === d.e)) r.things.unshift(d); }); r.things = r.things.slice(0, 7); r.t = old.t.replace(/ \d+$/, '') + ' ' + ((+(old.t.match(/ (\d+)$/) || [])[1] || 1) + 1); return r; };
})();
