// Gotta Go Fast: the story. The Iron Maw eats worlds, and only the star engine can catch it. It broke into 30 pieces, one for every race of the six cups, so every race that is finished wins one back.
// Chapter 7 is what happened the day after: the Party Cup, and a very small Maw.
// Each cup opens with a short scene of a few pictures that plays while the level loads. A tap skips it, and it comes by itself only once. Single races never wait for the story.
(() => {
  const G9 = window.GC = window.GC || {};
  // What everybody says. A scene is a list of shots: [who, line, picture, what else is in it]. who: tell (the storyteller) or a face of Pip, the runaway robot. tools/fast/voices.py reads the lines from here.
  //   maw: [x, y, width in % of the picture, how dark, 'b' for the side view], eng: rings that are done, pan: which way the picture drifts
  const TALES = {
    island: ['Chapter 1', 'The night it got away', [
      ['tell', 'Far away, something is eating whole worlds.', 'space-0', { maw: [4, 22, 52, 0], pan: 'in' }],
      ['tell', 'It is called the Iron Maw.', 'space-0', { maw: [-6, 4, 92, 0], pan: 'left', near: 1 }],
      ['worry', 'I\'m Pip! I kept its engines running, until I ran away with this.', 'ember', { pan: 'right', fall: 1 }],
      ['point', 'The star engine. The only thing fast enough to catch the Maw.', 'space-1', { eng: 6 }],
      ['worry', 'But I crashed, and now it\'s in thirty pieces, all over your world.', 'kaiju', { pan: 'left', rain: 1 }],
      ['brave', 'Every race wins one back. So please, please be fast!', 'grid', { pan: 'in' }]]],
    city: ['Chapter 2', 'It heard us', [
      ['happy', 'Listen! The star engine is humming.', 'space-1', { eng: 1 }],
      ['tell', 'And out in the dark, the Iron Maw heard it too.', 'space-0', { maw: [-4, 10, 84, 0], pan: 'in', near: 1 }],
      ['worry', 'Oh no. It\'s turning around. It\'s coming here!', 'doom', { maw: [60, 6, 26, .5, 'b'], pan: 'right' }],
      ['point', 'The next five pieces fell on the big cities. Go, go, go!', 'neon', { pan: 'in', rain: 1 }]]],
    wild: ['Chapter 3', 'Off the map', [
      ['happy', 'Two rings are done. We\'re really good at this!', 'space-1', { eng: 2 }],
      ['tell', 'The next five pieces fell where the roads get wild.', 'canyon', { pan: 'right', maw: [66, 5, 22, .6, 'b'] }],
      ['worry', 'Some of the animals think the pieces are eggs.', 'lantern', { pan: 'left' }],
      ['point', 'So ask nicely. Then drive away very, very fast.', 'zoo', { pan: 'in' }]]],
    frozen: ['Chapter 4', 'The long shadow', [
      ['tell', 'The Maw is close now. So close that it covers the sun.', 'iceage', { maw: [22, -4, 62, .55, 'b'], pan: 'right' }],
      ['worry', 'That\'s why it\'s so cold! My scarf is working overtime.', 'jingle', { pan: 'left', snow: 1 }],
      ['hi', 'Snow, ghosts and wizards. And somebody is sitting on a piece.', 'tower', { pan: 'right', snow: 1 }],
      ['brave', 'Win these five, and this thing can fly!', 'space-1', { eng: 3 }]]],
    galaxy: ['Chapter 5', 'Off the ground', [
      ['happy', 'Four rings! It flies! It really flies!', 'space-1', { eng: 4 }],
      ['tell', 'The next pieces never landed. They are still up there.', 'moon', { pan: 'right', maw: [58, 6, 34, .3, 'b'] }],
      ['worry', 'One is at the edge of a black hole. Don\'t ask me how.', 'hole', { pan: 'left' }],
      ['point', 'And somebody swallowed one. Yes. We\'re going in there.', 'body', { pan: 'in' }]]],
    journey: ['Chapter 6', 'No looking back', [
      ['tell', 'The Maw has found us. There is no more time for laps.', 'space-0', { maw: [-14, -8, 118, 0], pan: 'in', near: 1 }],
      ['point', 'Five long roads. Five last pieces. And they only go one way.', 'getaway', { pan: 'right' }],
      ['worry', 'One of them is lost in time. I did say all over.', 'rift', { pan: 'left' }],
      ['brave', 'Don\'t stop, and don\'t look back. I\'ll be right behind you!', 'tidal', { pan: 'in' }]]],
    last: ['Chapter 6', 'One piece left', [
      ['tell', 'The last piece is on a ship, high above a world of storms.', 'storm', { pan: 'left' }],
      ['worry', 'And the Maw is eating that world right now!', 'space-0', { maw: [-8, 2, 96, 0], pan: 'in', near: 1 }],
      ['brave', 'Get the piece. Light the engine. And then, we go and get it!', 'space-1', { eng: 5 }]]],
    end: ['The end', 'Every light back on', [
      ['tell', 'The Iron Maw went dark.', 'space-0', { maw: [4, 12, 62, .72], pan: 'out' }],
      ['tell', 'And one by one, all the worlds it ate came back.', 'space-1', { pan: 'left' }],
      ['happy', 'You did it! You really, really did it!', 'grid', { pan: 'out', party: 1 }],
      ['tell', 'They were the fastest racers in the galaxy.', 'space-1', { eng: 6, party: 1 }],
      ['hi', 'So. Same time tomorrow?', 'crab', { pan: 'right', party: 1 }]]],
    party: ['Chapter 7', 'A day off', [
      ['happy', 'No more Maw! So today we do nothing. I packed a picnic.', 'picnic', { pan: 'in' }],
      ['worry', 'Hey! Who ate all the sandwiches?', 'picnic', { pan: 'left', crumb: [-4, 44, 34] }],
      ['tell', 'It was a Maw. The smallest Maw anybody had ever seen.', 'space-1', { pan: 'in', crumb: [22, 16, 56] }],
      ['tell', 'It was not mean. It was only very, very hungry.', 'crab', { pan: 'right', crumb: [28, 34, 40] }],
      ['point', 'So we feed it. Five parties, five races. Before it tries the moon!', 'parade', { pan: 'in', party: 1 }]]],
    partyend: ['Chapter 7', 'Full at last', [
      ['tell', 'The little Maw ate five whole parties. And then it burped.', 'parade', { pan: 'out', crumb: [20, 30, 52] }],
      ['happy', 'It\'s smiling! I think. There are a lot of teeth.', 'picnic', { pan: 'left', crumb: [-6, 34, 44] }],
      ['hi', 'I\'m going to call you Crumb.', 'space-1', { pan: 'in', crumb: [-6, 24, 46] }],
      ['tell', 'And from that day on, nobody in the galaxy had any leftovers.', 'grid', { pan: 'out', party: 1, crumb: [24, 32, 48] }]]],
    tiny: ['Chapter 8', 'The hiccup', [
      ['worry', 'Crumb! Don\'t eat that! That\'s not a snack, that\'s my... oh no.', 'grid', { pan: 'in', crumb: [24, 34, 44] }],
      ['tell', 'It was a shrink ray. And then Crumb got the hiccups.', 'space-1', { pan: 'left', crumb: [20, 18, 58] }],
      ['worry', 'Why is that toaster as big as a house?', 'kitchen', { pan: 'in' }],
      ['tell', 'Everybody was as small as a button. Even the cars.', 'plush', { pan: 'right' }],
      ['point', 'A growing cake! Its five pieces are in five giant places. Come on!', 'bath', { pan: 'in' }]]],
    tinyend: ['Chapter 8', 'Big again', [
      ['happy', 'Five pieces! One bite each. Not you, Crumb. Crumb? Crumb!', 'kitchen', { pan: 'in', party: 1, crumb: [-4, 38, 40] }],
      ['tell', 'Crumb ate the whole cake. And it grew. And it grew.', 'space-0', { pan: 'in', crumb: [8, -6, 84] }],
      ['worry', 'Um. Who is going to tell it to sit?', 'canyon', { pan: 'left', crumb: [30, -10, 92] }],
      ['tell', 'Then it burped. And everybody was the right size again.', 'space-1', { pan: 'out', party: 1, crumb: [22, 24, 50] }],
      ['hi', 'Look, a mouse came home with us! Can we keep it?', 'grid', { pan: 'in', party: 1, crumb: [-6, 40, 34] }]]]
  };
  // The 30 pieces, in the order of the cups' races.
  const PIECES = { island: ['spark ring', 'bubble valve', 'vine belt', 'bounce coil', 'giant bolt'], city: ['flash tube', 'river pump', 'soft spring', 'lucky gear', 'fireproof fuse'], wild: ['purring motor', 'thunder horn', 'glow lens', 'golden cog', 'paper fan'], frozen: ['jingle switch', 'snow vent', 'spell plug', 'moon dial', 'mammoth crank'], galaxy: ['dust filter', 'cloud rudder', 'heart pump', 'laser lighter', 'gravity nut'], journey: ['rooftop key', 'wave piston', 'wind sail', 'time belt', 'star core'] }, SNACKS = ['cheese sandwich', 'teddy cookie', 'seaweed roll', 'gingerbread house', 'firework cake'], CAKE = ['sponge slice', 'whipped cream', 'heap of sprinkles', 'cherry', 'birthday candle'];
  G9.fastTale = { TALES, PIECES, SNACKS }; if (!G9.fastCup) return; // the voices' tool stops here

  const { el, store } = GC, CU = GC.fastCup, U = GC.fastUI, IMG = U.THUMB.replace(/img\/$/, 'story/'), VO = U.THUMB.replace(/img\/$/, 'snd/voice/'), IDS = Object.keys(PIECES), ENG = CU.CUPS.filter(c => IDS.includes(c.id));
  // ---------- how far the story is ----------
  // Kept on the device of whoever runs the races: the scenes that were shown, and the levels that were finished here. What a player finished on this phone counts too.
  const read = () => { const o = store.get('faststory', null) || {}; return { seen: o.seen && typeof o.seen === 'object' ? o.seen : {}, lv: Array.isArray(o.lv) ? o.lv : [] }; }, write = o => store.set('faststory', o);
  const have = () => { const S = new Set([...read().lv, ...(U.bank.log.done || [])]), o = {}; for (const c of ENG) o[c.id] = c.lv.map(l => S.has(l) ? 1 : 0); return o; }, sum = L => L.reduce((a, b) => a + b, 0), count = (h = have()) => IDS.reduce((a, id) => a + sum(h[id]), 0);
  // A level was finished: its piece is won. Returns { l, n: how many there are now, fresh: 1 if it is a new one }
  const won = l => { const a = count(), o = read(); if (l && !o.lv.includes(l)) { o.lv.push(l); write(o); } const n = count(); return { l, n, fresh: n > a ? 1 : 0 }; };
  const off = () => window.GGF_TEST && !window.GGF_TEST.tale;
  // The scene that should come before this race of a cup, or ''. after: the one that comes after it.
  const due = c => { if (!c || off()) return ''; const s = read().seen, id = c.id === 'journey' && c.n === 4 ? 'last' : c.n === 0 ? c.id : ''; return id && !s[id] ? id : ''; }, after = (id, n) => { const e = { journey: 'end', party: 'partyend', tiny: 'tinyend' }[id]; return e && n >= 5 && !off() && !read().seen[e] ? e : ''; }, saw = id => { const o = read(); o.seen[id] = 1; write(o); };

  // ---------- the star engine: a ring for every cup, and a heart of light when all are there ----------
  const pic = (n, c) => { const i = el('img', c || ''); i.alt = ''; i.draggable = false; i.src = IMG + n + '.webp'; return i; };
  const engine = (h, o = {}) => { const box = el('div', 'fseng' + (o.big ? ' big' : '')); box.append(pic('eng-0')); IDS.forEach((id, k) => { const n = typeof h === 'number' ? (k < h ? 5 : 0) : sum(h[id]), i = pic('eng-' + (k + 1), 'r r' + n + (o.at === id ? ' at' : '')); i.style.setProperty('--n', n / 5); i.style.setProperty('--k', k); box.append(i); }); if (typeof h === 'number' ? h > 5 : count(h) >= 30) box.append(pic('eng-7', 'heart')); return box; };
  // What a race brought: the piece and how far the engine is. w from won(), cup: the cup it was raced in, or nothing.
  const crumb = c => { const i = el('img', c || ''); i.alt = ''; i.draggable = false; i.src = IMG + 'crumb.webp'; return i; };
  const piece = (w, cup) => { if (cup === 'tiny') { const k = CU.cup('tiny').lv.indexOf(w.l); if (k >= 0) return el('div', 'fspc', crumb('fscru'), el('div', '', el('span', '', 'For the growing cake you found a'), el('b', '', CAKE[k]), el('em', '', k > 3 ? 'That is all of it! Now nobody look away from Crumb.' : 4 - k + (k > 2 ? ' piece' : ' pieces') + ' to go. Stay small!'))); } if (cup === 'party') { const k = CU.cup('party').lv.indexOf(w.l); if (k >= 0) return el('div', 'fspc', crumb('fscru'), el('div', '', el('span', '', 'You fed Crumb a'), el('b', '', SNACKS[k]), el('em', '', k > 3 ? 'It is full! And it wants to race with you.' : 'It is still hungry.'))); } const c = ENG.find(c => c.id === cup && c.lv.includes(w.l)) || ENG.find(c => c.lv.includes(w.l)); if (!c || !cup && !w.fresh) return ''; const h = have(), k = c.lv.indexOf(w.l), full = sum(h[c.id]) === 5; return el('div', 'fspc', engine(h, { at: c.id }), el('div', '', el('span', '', w.fresh ? 'You won back the' : 'A piece you already have:'), el('b', '', PIECES[c.id][k]), el('em', '', w.n >= 30 ? 'All 30 pieces. The star engine is whole!' : full && w.fresh ? `The ${c.name.replace(/ Cup$/, '').toLowerCase()} ring is whole. ${w.n} of 30 pieces` : w.n + ' of 30 pieces of the star engine'))); };
  // For the menu: how far the story is, and the chapter once more.
  const row = (id, watch) => { const h = have(), T = TALES[id] || TALES.island; return el('div', 'frow fsrow', el('b', '', 'Story'), el('div', 'fspc', id === 'party' || id === 'tiny' ? crumb('fscru') : engine(h, { at: id }), el('div', '', el('span', '', T[0]), el('b', '', T[1]), el('em', '', id === 'party' ? 'Feed the smallest Maw in the galaxy' : id === 'tiny' ? 'Find the five pieces of a growing cake' : count(h) + ' of 30 pieces of the star engine'), U.btn('fcupn', () => { U.tick(); watch(id); }, 'Watch it')))); };

  // ---------- a scene ----------
  let vo = null; const voice = async snd => { if (!snd || !snd.ac || !snd.voice) return null; vo = vo || Promise.all([fetch(VO + 'tale.json').then(r => r.ok ? r.json() : Promise.reject()), fetch(VO + 'tale.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject())]).catch(() => { vo = null; return null; }); const p = await vo; return p && { ix: p[0], b: p[1] }; };
  // host: where it is shown. o: { snd: () => the race's sound, or nothing, hint, keys: 0 for no keyboard, end(why) }. Returns { over: a promise, end(why), load(0 to 1): how far the level is }
  const play = (host, id, o = {}) => {
    const T = TALES[id], box = el('div', 'fstory'), view = el('div', 'fsv'), cap = el('div', 'fscap', el('b'), el('span')), head = el('div', 'fshead', el('span', '', T[0]), el('b', '', T[1])), hint = el('div', 'fshint', o.hint ?? 'Tap to skip'), bar = el('i', 'fsbar', el('s')); let done = 0, tm = 0, k = -1, src = null, ok; const over = new Promise(r => { ok = r; }); box.append(view, head, cap, el('div', 'fsdots', T[2].map(() => el('i'))), hint, bar); host.append(box); saw(id);
    const hushed = () => { try { if (src) src.stop(); } catch (e) { } src = null; }, end = why => { if (done) return; done = 1; clearTimeout(tm); hushed(); removeEventListener('keydown', key); box.classList.add('gone'); setTimeout(() => box.remove(), 420); ok(why); if (o.end) o.end(why); }, key = e => { if (e.key === 'Tab' || e.repeat) return; e.preventDefault(); e.stopPropagation(); end('key'); };
    const shot = ([who, , bg, x = {}]) => { const s = el('div', 'fss pan-' + (x.pan || 'in') + (x.near ? ' near' : '')), b = pic(bg, 'bg'); s.append(b); if (x.maw) { const m = pic(x.maw[4] === 'b' ? 'maw-b' : 'maw-a', 'maw'); m.style.cssText = `--x:${x.maw[0]}%;--y:${x.maw[1]}%;--w:${x.maw[2]}%;` + (x.maw[3] ? `filter:brightness(${1 - x.maw[3]});opacity:${x.maw[4] === 'b' ? 1 - x.maw[3] * .4 : 1}` : ''); s.append(m); } if (x.crumb) { const m = pic('crumb', 'maw'); m.style.cssText = `--x:${x.crumb[0]}%;--y:${x.crumb[1]}%;--w:min(${x.crumb[2]}%,${(x.crumb[2] * 1.25).toFixed(0)}vh)`; s.append(m); } if (x.eng) s.append(engine(x.eng, { big: 1 })); const many = (c, n) => { const d = el('div', 'fsp ' + c); for (let i = 0; i < n; i++) { const q = el('i'); q.style.setProperty('--a', Math.random().toFixed(3)); q.style.setProperty('--b', Math.random().toFixed(3)); q.style.setProperty('--c', Math.random().toFixed(3)); d.append(q); } s.append(d); }; if (x.rain) many('rain', 9); if (x.fall) many('fall', 1); if (x.snow) many('snow', 26); if (x.party) many('party', 30); if (who !== 'tell') s.append(pic('pip-' + who, 'pip')); return s; };
    const next = async () => { if (done) return; if (++k >= T[2].length) return end('done'); const L = T[2][k], s = shots[k], snd = o.snd && o.snd(); hushed(); let len = 0; if (snd && snd.on && snd.voice && vp) try { const i = vp.ix[id + ':' + k]; if (i) { const a = await Promise.race([snd.ac.decodeAudioData(vp.b.slice(i[0], i[0] + i[1])), new Promise((_, no) => setTimeout(no, 700))]); if (done) return; src = snd.ac.createBufferSource(); const g = snd.ac.createGain(); g.gain.value = 1.15 * snd.voice; src.buffer = a; src.connect(g); g.connect(snd.out); src.start(snd.ac.currentTime + .25); snd.duck(.4, i[2] / 1000 + .5); len = i[2] / 1000; } } catch (e) { }
      const old = view.lastElementChild; view.append(s); if (old) setTimeout(() => old.remove(), 900); cap.className = 'fscap'; void cap.offsetWidth; cap.className = 'fscap on' + (L[0] === 'tell' ? ' tell' : ''); cap.firstChild.textContent = L[0] === 'tell' ? '' : 'Pip'; cap.lastChild.textContent = L[1]; box.querySelectorAll('.fsdots i').forEach((d, i) => d.classList.toggle('on', i <= k)); tm = setTimeout(next, 1000 * Math.max(3, len ? len + .95 : 1.5 + L[1].length * .052)); };
    const shots = T[2].map(shot); let vp = null; box.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (o.tap !== 0) end('tap'); }); if (o.keys !== 0) addEventListener('keydown', key);
    // the pictures first, but nobody waits long for them
    (async () => { const all = shots.flatMap(s => [...s.querySelectorAll('img')]), wait = ms => new Promise(r => setTimeout(r, ms)); await Promise.race([Promise.all([...shots[0].querySelectorAll('img')].map(i => i.decode().catch(() => { }))), wait(2500)]); all.forEach(i => i.decode && i.decode().catch(() => { })); try { vp = await Promise.race([voice(o.snd && o.snd()), wait(1500)]) || null; } catch (e) { } next(); })();
    return { over, end, box, get done() { return done; }, load(v) { bar.firstChild.style.width = Math.round(v * 100) + '%'; } };
  };
  GC.fastStory = { TALES, PIECES, have, count, won, due, after, saw, engine, piece, row, play };
})();
