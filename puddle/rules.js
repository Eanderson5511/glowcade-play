// Puddle Lane: how the mystery goes. Runs in one place, on the big screen or on the first phone. No pictures and no sound here, so it can be tested by itself.
// Nobody can lose. A wrong answer gets a kind hint, and everything waits for as long as the players want.
'use strict';
(() => {
  const PI = Math.PI, P = globalThis.PL, L0 = P.places.lane, r2 = v => Math.round(v * 100) / 100, C = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, d = 0) => isFinite(+v) ? +v : d, dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  const human = p => !p.bot && !p.gone, people = st => st.p.filter(human), hero = st => st.p.find(p => p.hero) || st.p[0];
  const EV = (st, k, o = {}) => { st.ev.push({ n: ++st.en, k, ...o }); if (st.ev.length > 60) st.ev.splice(0, st.ev.length - 60); };
  const say = (st, v) => { st.say = { n: (st.say ? st.say.n : 0) + 1, v }; };
  const shuffle = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const at = st => P.places[P.where(st)];
  P.steps = k => (P.BEATS[k] || []).map(b => (b.s || 0) + (b.v ? P.len(b.v) + .4 : 0));

  P.make = (ps, o = {}) => {
    const st = { run: Math.random().toString(36).slice(2, 7), coins: 0, own: [], it: {}, les: null, wins: 0, p: [], ph: 'dress', T: 0, t: 0, ev: [], en: 0, beat: null, bn: 0, say: null, done: {}, hides: [], ask: null, an: 0, got: [], lead: '', put: 0, name: P.clean(o.name) || P.HERO, named: P.clean(o.name) ? 1 : 0, over: 0, won: 0, day: 0, room: '', pig: 0, nap: 0, en8: P.FULL, eT: 0, bk: 0, fr: [], gm: { lane: [], wood: [], cloud: [] }, fl: 0, mo: 0, q2: 0, ck: null, pc: Array(7).fill(-1), pcw: 0, fm: 0, tb: 0, sj: 0, rl: 0, tr: [], gl: [0, 0, 0], gd: P.PLOTS.map(() => 0), hv: 0 };
    if (o.save) P.load(st, o.save); ps.forEach(p => P.join(st, p)); say(st, st.cont ? 'cont' : 'dress'); return st;
  };
  // ---------- kept between games: coins, clothes, and how far the story has come ----------
  const KEEP = { dress: '', open: '', ride: 'gleam', arrive: 'gleam', homecut: 'home', back: 'home', done: 'party', more: 'roam', roamwood: 'roam' };
  P.saveOf = st => { const h = hero(st); if (!h) return null; const c = st.ph === 'dress' && st.cont; return { v: 1, ph: c ? c.ph : KEEP[st.ph] ?? st.ph, done: c ? c.done : Object.keys(st.done), got: c ? c.got : st.got.map(g => g[0]), hides: c ? c.hides : st.hides, coins: st.coins, own: st.own, wins: st.wins, fit: h.fit, seen: st.seen ? 1 : 0, en8: st.en8, bk: st.bk, fr: st.fr, gm: st.gm, fl: st.fl, mo: st.mo, q2: st.q2, ck: st.ck, pc: st.pc, pcw: st.pcw, wd: st.wd | 0, gd: st.gd.map(q => q ? [q[0], q[1], Math.round(q[2]), q[3]] : 0), hv: st.hv, fm: st.fm, tb: st.tb, sj: st.sj, rl: st.rl, tr: st.tr, gl: st.gl }; };
  P.load = (st, d) => { try { if (!d || d.v !== 1) return; st.coins = C(d.coins | 0, 0, 9999); st.own = (d.own || []).filter(k => P.GEAR[k]); st.wins = d.wins | 0; st.fl = C(d.fl | 0, 0, 99); st.mo = d.mo ? 1 : 0; st.q2 = C(d.q2 | 0, 0, P.MYS.length); st.ck = P.cakeOk(d.ck); st.wd = C(d.wd | 0, 0, 9999); st.pc = st.pc.map((_, i) => Array.isArray(d.pc) ? C(num(d.pc[i], -1) | 0, -1, 7) : -1); st.pcw = d.pcw ? 1 : 0; st.hv = C(d.hv | 0, 0, 9999); st.fm = C(d.fm | 0, 0, 9999); st.tb = C(d.tb | 0, 0, 9999); st.sj = C(d.sj | 0, 0, 9999); st.rl = C(d.rl | 0, 0, 9999); st.gl = [0, 1, 2].map(i => C(num((d.gl || [])[i]) | 0, 0, 9999)); st.tr = (Array.isArray(d.tr) ? d.tr : []).map(q => C(num(q) | 0, 0, 9)).slice(-5); /* what was planted has grown while she was away */ st.gd = P.PLOTS.map((_, i) => { const q = Array.isArray(d.gd) && d.gd[i]; return Array.isArray(q) ? [C(num(q[0]) | 0, 0, P.CROPS.length - 1), C(num(q[1], 5) | 0, 1, 10), 100, 1] : 0; }); st.seen = d.seen || 0; st.en8 = C(d.en8 ?? P.FULL, 1, P.FULL) | 0; st.bk = (d.bk | 0) % P.BOOK.length; st.fr = P.FRUIT.filter(k => (d.fr || []).includes(k)); for (const k in st.gm) st.gm[k] = [...new Set(((d.gm || {})[k] || []).map(i => i | 0))].filter(i => i >= 0 && i < P.places[k].GEMS.length); st.fit = P.fit(d.fit, st.own); if (d.ph && P.PH.includes(d.ph) && KEEP[d.ph] === undefined) { const ok = d.ph !== 'seek' && d.ph !== 'home' || (d.hides || []).length === 4; st.cont = { ph: ok ? d.ph : 'nest', done: (d.done || []).filter(k => P.QUEST[k]), got: d.got || [], hides: d.hides || [] }; } } catch (e) { } };
  // Pick up the story where it was.
  const on = st => { const c = st.cont; st.cont = null; for (const k of c.done) st.done[k] = 1; go(st, c.ph); if (c.ph === 'seek' || c.ph === 'home') { const N = P.places.wood.HIDE.map(h => h[0]); if (c.hides.every(k => N.includes(k))) { st.hides = c.hides; const h = hero(st); st.got = (c.ph === 'home' ? c.hides : c.hides.filter(k => c.got.includes(k))).map(k => [k, h.id]); st.lead = h.id; } if (st.got.length === 4 && st.ph === 'seek') go(st, 'home'); } if (c.ph === 'help' || c.ph === 'clue') { const n = P.points(st).length; if (!n) go(st, c.ph === 'help' ? 'askA' : 'askB'); else if (c.ph === 'help' && n < 3) say(st, 'h' + n); } };
  P.clean = t => String(t || '').replace(/[^\p{L}\p{N} '\-.]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  P.join = (st, q) => {
    const was = st.p.find(p => p.id === q.id); if (was) { was.gone = 0; was.off = 0; was.sl = was.el = 0; return was; } const k = st.p.length, look = freeLook(st) ?? k % P.HELPERS.length;
    const p = { id: q.id, n: q.n, i: q.i, kid: q.kid ? 1 : 0, bot: q.bot ? 1 : 0, hero: 0, look, fit: P.fit(st.fit), ok: q.bot ? 1 : 0, x: 0, z: 0, a: Math.PI, sp: 0, gone: 0, sl: 0, el: 0 }; st.p.push(p); if (!st.p.some(x => x.hero && human(x))) { const h = people(st).find(x => x.kid) || people(st)[0]; if (h) crown(st, h); if (h === p && st.fit) p.fit = P.fit(st.fit, st.own); } else if (p.kid && st.ph === 'dress' && !st.p.some(x => x.hero && x.kid)) crown(st, p); spot(st, p); return p;
  };
  // The first grown-up is Mom, the second is Dad. Whoever plays the princess takes nobody's place.
  const freeLook = (st, me) => { const used = st.p.filter(p => !p.hero && p !== me).map(p => p.look); return P.HELPERS.map((_, i) => i).find(i => !used.includes(i)); };
  const crown = (st, p) => { const was9 = p.hero; st.p.forEach(q => { if (q.hero && q !== p) { q.hero = 0; q.ok = q.bot; p.hero = 1; if (st.p.some(x => x !== q && !x.hero && x.look === q.look)) q.look = freeLook(st, q) ?? q.look; } }); if (!was9 && st.p.some(q => q !== p)) { st.name = P.HERO; st.named = 0; } p.hero = 1; };
  const spot = (st, p) => { const h = hero(st), k = st.p.indexOf(p), M = at(st), s = p.hero || st.ph === 'dress' || st.ph === 'open' ? M.at.start : [h.x, h.z]; const q = M.near(s[0] + (p.hero ? 0 : (k % 2 ? 1 : -1) * (.7 + (k >> 1) * .6)), s[1] + (p.hero ? 0 : .5 + (k % 3) * .3)); p.x = q[0]; p.z = q[1]; p.a = Math.PI; };
  P.leave = (st, id) => { const p = st.p.find(q => q.id === id); if (p) { p.gone = 1; p.off = 0; } };

  // A cake as a phone sent it, or as it was saved: who it is for, flavor, icing, candles, and what is on it.
  P.cakeOk = d => { if (!d || typeof d !== 'object') return null; const n = (v, m) => C(num(v) | 0, 0, m); return { w: n(d.w, 2), f: n(d.f, 2), i: n(d.i, 4), c: n(d.c, 10), t: (Array.isArray(d.t) ? d.t : []).slice(0, 24).filter(Array.isArray).map(q => [C(num(q[0]) | 0, -110, 110), n(q[1], 110), C(num(q[2]) | 0, -110, 110), n(q[3], 5)]) }; };

  // Everybody to one spot, side by side.
  const gather = (st, x, z, a = PI, face) => { const M = at(st); st.put++; st.p.forEach((p, k) => { const o = (p.hero ? 0 : (k % 2 ? 1 : -1) * (.75 + (k >> 1) * .55)), q = M.near(x + o, z + (p.hero ? 0 : .35 + (k % 3) * .2)); p.x = q[0]; p.z = q[1]; p.a = face ? Math.atan2(-(face[0] - p.x), -(face[1] - p.z)) : a; p.way = null; }); };
  // Through a door, in or out. The whole family comes along.
  const enter = P.enter = (st, k) => { const was = st.room; st.pig = 0; st.spots = {}; st.room = k; EV(st, 'door', { w: k || was }); if (k) { const A = at(st).at, b = was && A['to_' + was] && k !== 'cloud'; gather(st, ...(b ? A['to_' + was] : A.start)); if (!b) say(st, P.ROOMS[k].say); } else { const d = P.ROOMS[was].in; gather(st, d[0], d[1] + 1.3); } };

  // ---------- the story, part by part ----------
  const go = P.go = (st, ph) => {
    st.ph = ph; st.T = 0; st.nap = 0; st.ask = null; st.les = null; st.room = ''; st.pig = 0; st.spots = {}; const M = at(st), near = (...a) => gather(st, ...a);
    if (ph === 'open') { near(...M.at.start); const on9 = () => play(st, 'open', () => go(st, 'help')); st.seen = 1; on9(); // the intro movie is on the main menu, for whoever wants it
    }
    if (ph === 'help') { if (!st.put) near(...M.at.start); say(st, 'h0'); }
    if (ph === 'askA') play(st, 'askA', () => ask(st, 'A'));
    if (ph === 'gleam') { if (!st.put) near(4.2, 3.4); say(st, 'v0'); }
    if (ph === 'ride') { near(...M.at.start); say(st, 'v3'); st.star = {}; }
    if (ph === 'arrive') { near(...M.at.start); play(st, 'arrive', () => go(st, 'clue')); }
    if (ph === 'clue') { if (!st.put) near(...M.at.start); say(st, 'c0'); }
    if (ph === 'askB') { if (!st.put) near(...M.at.start); ask(st, 'B'); }
    if (ph === 'trail') { if (!st.put) near(...M.at.start); say(st, 't0'); }
    if (ph === 'nest') { near(...M.at.stand, 0, M.at.nest); play(st, 'nest', () => { gift(st, 'dragon'); knit(st, 'brave', () => { gift(st, 'brave'); go(st, 'fight'); }); }); }
    if (ph === 'fight') { if (!st.put) near(...M.at.stand, 0, M.at.nest); say(st, 'f0'); st.fn = 0; }
    if (ph === 'seek') { if (!st.put) near(...M.at.stand); st.hides = shuffle(M.HIDE.map(h => h[0])).slice(0, 4); st.got = []; say(st, 'k0'); }
    if (ph === 'home') { if (!st.put) near(...M.at.start); say(st, 'k5'); }
    if (ph === 'homecut') { near(...M.at.stand, 0, M.at.nest); play(st, 'home', () => { grow(st, 'goodness'); go(st, 'back'); }); }
    if (ph === 'back') { say(st, 'h9'); st.star = {}; }
    if (ph === 'party') { st.gl9 = 0; st.put++; say(st, 'y1'); }
    if (ph === 'done') { near(...M.at.start); st.wins++; play(st, 'close', () => { gift(st, 'bike'); go(st, 'more'); }); }
    if (ph === 'more') { st.won = 1; near(...M.at.start); say(st, 'end'); } if (ph === 'roam') { near(...(st.was9 ? [2.6, 5.6] : M.at.start)); st.was9 = 0; say(st, 'free'); } if (ph === 'roamwood') { near(...M.at.start); st.was9 = 1; say(st, 'free2'); }
  };
  const wear = (st, k) => { if (!st.own.includes(k)) st.own.push(k); const h = hero(st), g = P.GEAR[k]; if (h && k === 'tutu') h.fit = { ...h.fit, o: 3 }; else if (h && g && g.at !== 'ride') h.fit = { ...h.fit, [g.at]: k }; };
  const gift = (st, k) => { wear(st, k); EV(st, 'gift', { w: k }); };
  // Mom crochets the present. When somebody plays Mom, she makes it on her own phone; otherwise it is ready by itself.
  const knit = (st, k, then) => { const m = people(st).find(p => !p.hero && p.look === 0), ready = () => { st.les = null; play(st, k, then); }; if (!m) return ready(); st.les = { n: ++st.bn, w: 'yarn', g: 'yarn', id: m.id, t9: 0, ready }; };
  // Energy: it goes down very slowly while she runs about outside, and never below one. Sleep, a prayer, the Good Book and time with Mom and Dad fill it again. Low energy only makes her a little slower.
  P.FULL = 5; const rest = (st, n, id) => { const was = st.en8; st.en8 = Math.min(P.FULL, was + n); st.eT = 0; if (st.en8 > was) EV(st, 'rest', { n9: st.en8 - was, id }); };
  // Something good that she did makes a new fruit grow on her tree. Each of the nine once.
  const grow = (st, k) => { if (!st.fr.includes(k)) { st.fr = [...st.fr, k]; EV(st, 'grow', { w: k }); } };
  const pay = (st, n, id) => { st.coins += n; EV(st, 'coin', { n9: n, id }); };
  // Where Mom or Dad stands when nobody plays them: in their own place, or wherever the piggyback ride ended.
  const spotOf = (st, w) => (st.spots || {})[P.where(st) + w] || at(st).at[w];
  const down = st => { const h = hero(st), w = st.pig; if (!w) return; if (!st.pid) st.spots = { ...st.spots, [P.where(st) + w]: [r2(h.x), r2(h.z)] }; st.pig = 0; EV(st, 'pig', { w: '', x: r2(h.x), z: r2(h.z) }); if (st.t - (st.pgT || 0) > 5) rest(st, 1); };
  const play = (st, k, then) => { down(st); st.beat = { n: ++st.bn, k, i: 0, t: 0, L: P.steps(k), then }; };
  const ask = (st, k) => { const Q = P.ASK[k]; st.ask = { k, n: ++st.an, op: Q.op, no: [], v: {} }; say(st, Q.v); };
  // What can be done right now: [name, x, z]. The picture shows a bubble over each.
  // The second mystery: where its next step is from here, or the way there. [x, z, what to do]
  const mys = st => { if (st.ph !== 'roam' && st.ph !== 'roamwood' || !st.wins && !st.own.includes('bike') || st.q2 >= P.MYS.length || st.beat || st.over || st.les) return null; const Q = P.MYS[st.q2], w = P.where(st), A = at(st).at; if (Q.at === w) return [...Q.p, '']; if (st.room) return [...A.door, 'door']; if (w === 'wood') return [...A.arch, 'arch']; return Q.at === 'wood' ? [...A.gleam, 'gleam'] : [...P.ROOMS[Q.at].in, Q.at]; };
  const step2 = st => { const Q = P.MYS[st.q2]; if (Q.b === 'eg3') { const h = hero(st); st.spots = { ...st.spots, woodqueen: [r2(h.x - 1.05), r2(h.z - .95)], woodking: [r2(h.x + .15), r2(h.z - 1.25)] }; } play(st, Q.b, () => { if (!Q.g) { st.q2++; return; } const p = hero(st); st.les = { n: ++st.bn, w: 'mys', g: Q.g, id: p.id, free: 1 }; }); };
  P.points = st => { const L = points(st), m = mys(st); if (m) L.push(['mys', m[0], m[1]]); return L; };
  const points = st => {
    if (st.beat || st.over || st.les) return []; const M = at(st), A = M.at, open = k => !st.done[k]; if (st.room) return [...({ castle: ['bed', 'mirror', 'pray', 'book', 'toybox'], dome: ['scope', 'mosaic', 'rocket', 'jar'], ballet: ['slippers'], bakery: ['cake'], paper: P.PKIND.filter((_, i) => st.pcw || st.pc[i] < 0).map(k => 'pc_' + k), plot: [...st.gd.map((q, i) => !q || q[2] >= 100 || !q[3] ? 'gd' + i : '').filter(Boolean), 'to_farm'], farm: ['eggbox', 'sorter', 'pens', 'pony'], cloud: ['to_castle', 'to_ballet', 'to_dome', 'to_wood', 'jump'] }[st.room]), 'door'].filter(k => !P.LATER.includes(k)).map(k => [k, A[k][0], A[k][1]]); switch (st.ph) {
      case 'help': return ['baker', 'garden', 'mail'].filter(open).map(k => [k, A[k][0], A[k][1]]);
      case 'gleam': return [['gleam', ...A.gleam]];
      case 'clue': return P.CLUES.filter(open).map(k => [k, A[k][0], A[k][1]]);
      case 'trail': return [['fizz', A.nest[0], A.nest[1]]];
      case 'seek': return st.hides.filter(k => !st.got.some(g => g[0] === k)).map(k => { const h = M.HIDE.find(q => q[0] === k); return [k, h[1], h[2]]; });
      case 'roam': return [...['baker', 'garden', 'mail'].map(k => [k, A[k][0], A[k][1]]), ['gleam', ...A.gleam], ['castle', ...P.ROOMS.castle.in], ['dome', ...P.ROOMS.dome.in], ['ballet', ...P.ROOMS.ballet.in], ['fruit', ...P.TREE], ['race', ...P.GO9], ['words', ...P.WRD9]];
      case 'roamwood': return [['unicorn', A.unicorn[0], A.unicorn[1]], ['arch', A.arch[0], A.arch[1]], ['glade', ...A.glade], ...Object.keys(P.GLOW9).map(k => [k, ...A[k]]), ['mossy', A.mossy[0], A.mossy[1]]];
      case 'home': return [['tree', A.nest[0], A.nest[1]]];
    } return [];
  };
  const next = st => { const n = P.points(st).length; if (st.ph === 'help') { if (!n) go(st, 'askA'); else say(st, 'h' + n); } else if (!n) go(st, 'askB'); else say(st, 'c' + n); };
  const A9 = st => at(st).at.pray;
  P.act = (st, p, id) => {
    if (id === 'mys') { const m = mys(st); if (!m || dist(p, m[0], m[1]) > 4.6 || st.ask || !p.hero && human(hero(st))) return false; if (m[2]) return P.act(st, p, m[2]); EV(st, 'did', { w: id, id: p.id }); step2(st); return true; }
    if (id === 'fruit' || id === 'race' || id === 'words') { if (!P.opens(st) || st.beat || st.les || st.ask || dist(p, ...P.outAt(id)) > 4.6) return false; EV(st, 'did', { w: id, id: p.id }); st.les = { n: ++st.bn, w: id, g: id === 'words' ? 'wordfly' : id, id: p.id, free: 1 }; return true; }
    if (P.ROOMS[id] && id !== 'farm') { const d = P.ROOMS[id].in; if (!P.opens(st) || st.beat || st.les || st.ask || !p.hero && human(hero(st)) || dist(p, d[0], d[1]) > 4.6) return false; enter(st, id); return true; }
    const q = P.points(st).find(q => q[0] === id); if (!q || dist(p, q[1], q[2]) > 4.6) return false; EV(st, 'did', { w: id, id: p.id });
    if (st.room) { if (id === 'door') { if (p.hero || !human(hero(st))) enter(st, st.room === 'farm' ? 'plot' : ''); } else if (id === 'jump') st.les = { n: ++st.bn, w: id, g: 'dive', id: p.id, free: 1 }; else if (id.startsWith('to_')) { const k = id.slice(3); if (!p.hero && human(hero(st))) return false; if (k !== 'wood') enter(st, k); else if (st.ph === 'roam') { EV(st, 'door', { w: 'cloud' }); go(st, 'roamwood'); } else say(st, 'pnot'); } else if (id === 'bed') play(st, 'bed', () => { st.nap = r2(150 - st.T); gather(st, 4.0, -1.0); rest(st, 9); grow(st, 'self'); say(st, 'en2'); }); else if (id === 'pray') { st.pr = (st.pr || 0) % 3 + 1; play(st, 'pray' + st.pr, () => { gather(st, A9(st)[0] + 1.2, A9(st)[1]); rest(st, 2); grow(st, 'peace'); }); } else if (id === 'book') st.les = { n: ++st.bn, w: id, g: 'book', id: p.id, free: 1 }; else if (id === 'scope') st.les = { n: ++st.bn, w: id, g: 'planets', id: p.id, free: 1 }; else if (id === 'rocket') st.les = { n: ++st.bn, w: id, g: 'space', id: p.id, free: 1 }; else if (id === 'toybox') st.les = { n: ++st.bn, w: id, g: P.TOYS9[st.tb % 4], id: p.id, free: 1 }; else if (id === 'jar') st.les = { n: ++st.bn, w: id, g: 'stars100', id: p.id, free: 1 }; else if (P.FARM9[id]) st.les = { n: ++st.bn, w: id, g: P.FARM9[id][0], id: p.id, free: 1 }; else if (id.startsWith('gd')) { const i = +id.slice(2), q = st.gd[i]; st.les = { n: ++st.bn, w: id, g: !q ? 'plant' : q[2] >= 100 ? 'pick' : 'water', id: p.id, free: 1 }; } else if (id.startsWith('pc_')) st.les = { n: ++st.bn, w: id, g: 'crayon', id: p.id, free: 1 }; else if (id === 'cake') st.les = { n: ++st.bn, w: id, g: 'cake', id: p.id, free: 1 }; else if (id === 'slippers') st.les = { n: ++st.bn, w: id, g: 'dance', id: p.id, free: 1 }; else if (id === 'mosaic') st.les = { n: ++st.bn, w: id, g: 'stars', id: p.id, free: 1 }; return true; }
    // A friend: first they say what they want, then the phone of whoever came opens their game, and at the end they say thank you.
    if (P.QUEST[id] && st.ph.startsWith('roam')) st.les = { n: ++st.bn, w: id, g: P.QUEST[id].game, id: p.id, free: 1 };
    else if (P.GLOW9[id]) st.les = { n: ++st.bn, w: id, g: P.GLOW9[id][0], id: p.id, free: 1 };
    else if (id === 'glade') st.les = { n: ++st.bn, w: id, g: 'fight', id: p.id, free: 1 };
    else if (id === 'mossy') { const on = () => { st.les = { n: ++st.bn, w: id, g: 'song', id: p.id, free: 1 }; }; if (st.mo) on(); else play(st, 'pip', on); }
    else if (id === 'arch') go(st, 'roam'); else if (st.ph === 'roam' && id === 'gleam') play(st, 'gleam', () => go(st, 'roamwood'));
    else if (P.QUEST[id]) play(st, id, () => { st.les = { n: ++st.bn, w: id, g: P.QUEST[id].game, id: p.id }; });
    else if (id === 'gleam') play(st, 'gleam', () => go(st, 'ride')); else if (id === 'fizz') go(st, 'nest');
    else if (st.ph === 'seek') { st.got.push([id, p.id]); st.lead = p.id; EV(st, 'found', { w: id, id: p.id, i: st.got.length }); pay(st, 1, p.id); say(st, 'k' + st.got.length); if (st.got.length === 4) { st.q = { t: st.t + P.len('k4') + .5, fn: () => go(st, 'home') }; } }
    else if (id === 'tree') go(st, 'homecut'); return true;
  };
  // The game of a friend is finished, however many tries it took.
  const learned = (st, d) => { if (st.les.ready) return st.les.ready(); const { w, id, free, g: gm } = st.les, Q = P.QUEST[w]; st.les = null; if (w.startsWith('gd')) {
      const i = +w.slice(2), q = st.gd[i], set = v => { st.gd = st.gd.map((o, j) => j === i ? v : o); }; if (gm === 'plant') { set([C(num(d && d.k) | 0, 0, P.CROPS.length - 1), C(num(d && d.n, 5) | 0, 1, 10), 14, 0]); pay(st, 1, id); say(st, 'ga1'); } else if (gm === 'water' && q) { set([q[0], q[1], Math.max(q[2], 40), 1]); pay(st, 1, id); grow(st, 'patience'); say(st, 'ga2'); } else if (gm === 'pick') { set(0); st.hv++; pay(st, 3, id); rest(st, 1); if (st.hv >= 2 && !st.own.includes('straw')) { const [x, z] = P.PLOTS[i]; gather(st, x, z + 1.35); st.spots = { ...st.spots, plotqueen: [r2(x - .98), r2(z + 1.25)] }; play(st, 'harv', () => gift(st, 'straw')); } else say(st, 'ga3'); } return; } if (w === 'toybox') { st.tb++; pay(st, 3, id); if (st.tb >= 4 && !st.own.includes('teddy')) { gather(st, .4, 1.1); play(st, 'toys1', () => gift(st, 'teddy')); } else say(st, 'tb' + (1 + st.tb % 2)); return; } if (w === 'jar') { pay(st, 5, id); if (!st.sj++) { gather(st, 1.0, 1.4); play(st, 'jar1', () => { }); } else say(st, 'sj4'); return; } if (P.GLOW9[w]) { const i = Object.keys(P.GLOW9).indexOf(w); st.gl = st.gl.map((q, j) => q + (i === j ? 1 : 0)); pay(st, 4, id); grow(st, P.GLOW9[w][1]); if (st.gl.every(q => q > 0) && !st.own.includes('lights')) { const h = hero(st); gather(st, h.x, h.z); play(st, 'wise1', () => gift(st, 'lights')); } else say(st, 'gw' + (1 + (st.gl[0] + st.gl[1] + st.gl[2]) % 2)); return; } if (P.FARM9[w]) { st.fm++; pay(st, 3, id); grow(st, P.FARM9[w][2]); if (w === 'pony' && !st.own.includes('steed')) { gather(st, .5, .5); st.spots = { ...st.spots, farmqueen: [-.6, .35], farmking: [-1.5, .7] }; play(st, 'pony1', () => gift(st, 'steed')); } else say(st, P.FARM9[w][1]); return; } if (w === 'fruit') { if (st.fr.length === 9 && !st.own.includes('bloom')) play(st, 'bloom', () => gift(st, 'bloom')); return; } if (w === 'words') { st.wd = Math.max(st.wd | 0, C(num(d && d.k) | 0, 0, 9999)); pay(st, 4, id); say(st, 'wm9'); return; } if (w === 'rocket') { pay(st, 5, id); rest(st, 1); if (!st.own.includes('jet')) play(st, 'jet', () => gift(st, 'jet')); else say(st, 'yes3'); return; } if (w.startsWith('pc_')) { const i = P.PKIND.indexOf(w.slice(3)); st.pc = st.pc.map((c, j) => j === i ? C(num(d && d.c, 3) | 0, 0, 7) : c); pay(st, 1, id); if (!st.pcw && st.pc.every(c => c >= 0)) { st.pcw = 1; say(st, 'pp3'); st.q = { t: st.t + 3.6, fn: () => { if (st.room !== 'paper') return; const M = at(st), h = hero(st); gather(st, C(h.x, -9, 9), Math.max(h.z, .6)); pay(st, 5, id); play(st, 'pdrag', () => gift(st, 'fold')); } }; } else say(st, 'pp' + (st.ppn = (st.ppn || 0) % 3 + 1)); return; } if (w === 'cake') { st.ck = P.cakeOk(d) || { w: 0, f: 0, i: 1, c: 3, t: [] }; pay(st, 4, id); rest(st, 1); grow(st, 'kindness'); const [x, z] = P.places.bakery.at.cake; gather(st, x - 1.2, z + .1); { const { bakeryqueen, bakeryking, ...S9 } = st.spots || {}; st.spots = S9; if (st.ck.w < 2) S9['bakery' + ['queen', 'king'][st.ck.w]] = [x + 1.35, z - .1]; } play(st, 'cake' + st.ck.w, () => { if (!st.own.includes('toque')) play(st, 'toque', () => gift(st, 'toque')); }); return; } if (w === 'race') { pay(st, 5, id); grow(st, 'patience'); const own = st.own.includes('zoom'); play(st, own ? 'raced' : 'zoom', () => { if (!own) { gift(st, 'zoom'); } }); return; } if (Q) grow(st, 'kindness'); if (w === 'glade') { st.fl++; pay(st, 5, id); grow(st, 'gentleness'); say(st, 'glw'); return; } if (w === 'mys') { const Q = P.MYS[st.q2]; pay(st, 3, id); if (Q) { grow(st, 'goodness'); play(st, Q.e, () => { st.q2++; if (st.q2 === 5) { gift(st, 'notes'); pay(st, 10, id); } if (st.q2 === P.MYS.length) { gift(st, 'quill'); pay(st, 10, id); } }); } return; } if (w === 'jump') { pay(st, 4, id); if (st.room === 'cloud') { enter(st, ''); st.dv9 = 1; } say(st, 'dv3'); return; } if (w === 'mossy') { pay(st, 4, id); grow(st, 'patience'); if (!st.mo) { st.mo = 1; play(st, 'mossy', () => { }); } else say(st, 'yes3'); return; } if (w === 'slippers') grow(st, 'joy'); if (w === 'scope' || w === 'mosaic') grow(st, 'patience'); if (free) { if (w === 'book') { grow(st, 'faith'); st.bk = (st.bk + 1) % P.BOOK.length; rest(st, 9); say(st, 'en2'); return; } pay(st, Q ? Q.coins : 3, id); if (w === 'slippers') { rest(st, 1); if (!st.own.includes('tutu')) { play(st, 'tutu', () => { gift(st, 'tutu'); }); return; } } if (w === 'scope') rest(st, 1); if (w === 'scope') { st.sk9 = 1 - (st.sk9 || 0); play(st, 'sky' + (1 + st.sk9), () => { }); } else say(st, 'yes3'); return; } st.done[w] = id; pay(st, Q.coins, id); play(st, w + '2', () => { if (w === 'unicorn') gift(st, 'stars'); next(st); }); };
  const pick = (st, p, o) => {
    const a = st.ask, Q = a && P.ASK[a.k]; if (!Q || !Q.op.includes(o) || a.no.includes(o)) return; const h = hero(st); if (!p.hero && !p.bot && human(h)) { a.v[p.id] = o; EV(st, 'vote', { id: p.id, w: o }); return; } // helpers can only point; the princess decides
    if (o === Q.right) { const k = a.k; st.ask = null; EV(st, 'right', { w: o }); play(st, 'right' + k, () => { if (k === 'A') { const M = at(st), h = hero(st), q = M.near(M.at.queen[0] + .9, M.at.queen[1] + 1.2); st.put++; st.p.forEach((p, i) => { const z = M.near(q[0] + (p === h ? 0 : 1 + i * .5), q[1] + (p === h ? 0 : .7)); p.x = z[0]; p.z = z[1]; p.a = PI; }); knit(st, 'mom', () => { gift(st, 'courage'); go(st, 'gleam'); }); } else go(st, 'trail'); }); } else { a.no.push(o); EV(st, 'wrong', { w: o }); say(st, Q.wrong(o)); }
  };
  // The parade: where everybody is, from the time alone, so that all screens agree.
  P.march = (k, T) => { const s = -17 + T * .92 - k * 1.25, x = C(s, -21.5, 21.5); return [x, .15 + (k % 2 ? .55 : -.55) * (k ? 1 : 0) + .3 * Math.sin(x * .3), -Math.PI / 2]; };
  P.PARTY = 34;

  // ---------- what the phones send ----------
  // Another game, or a new one, with the same people. Whoever loads a saved game goes straight on with it.
  P.reload = (st, d, name) => { const n = P.make([], { save: d, name }), keep = { p: st.p, ev: st.ev, en: st.en, run: st.run, saves: st.saves, put: st.put + 1, bn: st.bn + 9, an: st.an, t: st.t, say: st.say }; for (const k in st) if (!(k in n) && !(k in keep) && k !== 'over' && k !== 'won') delete st[k]; Object.assign(st, n, keep); const go9 = !!st.cont; st.p.forEach(p => { p.ok = p.bot || go9 ? 1 : 0; if (p.hero) p.fit = P.fit(st.fit, st.own); spot(st, p); }); if (go9) { EV(st, 'load', {}); } };
  P.msg = (st, id, m, cap) => {
    const p = st.p.find(q => q.id === id); if (!p || !m) return; p.gone = 0; p.off = 0; switch (m.k) {
      case 'hi': p.sl = p.el = 0; return;
      case 'mv': p.sl = m.s | 0; p.el = m.e | 0; if (['dress', 'party', 'ride', 'back'].includes(st.ph) || st.beat || (m.w | 0) !== st.put) return; { const M = at(st), [x, z] = [C(num(m.x), M.X0, M.X1), C(num(m.z), M.Z0, M.Z1)]; p.x = x; p.z = z; p.a = num(m.a); p.sp = C(num(m.sp), 0, 9999) | 0; p.j = m.j | 0; p.b = m.b ? 1 : 0; p.y = C(m.y | 0, 0, 60); } return;
      case 'do': P.act(st, p, String(m.w)); return;
      case 'pick': if (st.ask && st.ask.n === m.n) pick(st, p, String(m.w)); return;
      case 'dress': if (m.fit && p.hero) p.fit = P.fit({ ...p.fit, ...m.fit }, st.own); if (m.look != null) p.look = C(m.look | 0, 0, P.HELPERS.length - 1); if (m.ok) { if (m.fresh && st.cont) { st.cont = null; } p.ok = 1; } return;
      case 'buy': { const g = P.GEAR[m.w]; if (!p.hero || !g || !g.cost || st.own.includes(m.w) || st.coins < g.cost) return; st.coins -= g.cost; st.own.push(m.w); p.fit = { ...p.fit, [g.at]: m.w }; EV(st, 'buy', { w: m.w, id }); } return;
      case 'won': if (st.les && st.les.n === m.n) learned(st, m.d); return;
      case 'again': if (st.ph === 'more' && (cap || p.hero)) { Object.assign(st, { ph: 'dress', done: {}, got: [], hides: [], cont: null, rd: 0, put: 0, was9: 0 }); st.p.forEach(q => { q.ok = q.bot; }); say(st, 'dress'); } return;
      case 'explore': if (st.ph === 'more' && (cap || p.hero)) go(st, 'roam'); return;
      case 'zap': if (st.ph === 'fight' && !p.hero && st.t - (p.zp || -9) > .9) { p.zp = st.t; EV(st, 'zap', { id }); } return;
      case 'fought': if (st.ph === 'fight' && !st.beat && (p.hero || !human(hero(st)))) { pay(st, P.FIGHT, id); grow(st, 'gentleness'); play(st, 'fought', () => play(st, 'honest', () => { gift(st, 'honest'); go(st, 'seek'); })); } return; // the princess always lands the last sparkle
      // A hug from Mom or Dad, with a verse. Dad swings her round or throws her up as well. Never the same verse twice in a row.
      case 'hug': { const w = m.w === 'king' ? 'king' : 'queen', L = ((st.hn = (st.hn || 0) + 1) % 2 ? P.TELL : P.SAYS)[w].filter(k => k !== st.lv), h = hero(st), n9 = P.LOOKS[w], q = people(st).find(x => !x.hero && x.look === n9), z = q ? [q.x, q.z] : spotOf(st, w); if (st.beat || st.les || st.ask || !P.HUGS.includes(st.ph) || st.t - (st.hugT || -99) < 1.5 || !z || !p.hero && p !== q || dist(h, z[0], z[1]) > 4.6 || P.where(st) === 'wood' && !q && !P.past(st, 'fight')) return; st.lv = L[Math.random() * L.length | 0]; const K = w === 'king' ? ['hug', 'swing', 'toss'] : ['hug']; st.hk = ((st.hk ?? -1) + 1) % 3; play(st, ['duo', w, K[st.hk % K.length], st.lv].join('_'), () => { st.hugT = st.t; rest(st, 1); grow(st, 'love'); }); st.beat.at = [r2(z[0]), r2(z[1])]; return; }
      // Up on Mom's or Dad's back, and down again. She still says where to go, unless somebody plays that parent.
      case 'pig': { const w = m.w === 'king' ? 'king' : 'queen', h = hero(st); if (st.pig) { if (p.hero || st.pid === id) down(st); return; } const q = people(st).find(x => !x.hero && x.look === P.LOOKS[w]), z = q ? [q.x, q.z] : spotOf(st, w); if (st.beat || st.les || st.ask || !P.HUGS.includes(st.ph) || !z || !p.hero && p !== q || dist(h, z[0], z[1]) > 4.6 || P.where(st) === 'wood' && !q && !P.past(st, 'fight')) return; st.pig = w; st.pid = q ? q.id : ''; st.pgT = st.t; EV(st, 'pig', { w }); say(st, w === 'king' ? 'pig1' : 'pig2'); return; }
      // From the main menu straight to the ballet lesson.
      case 'ball': if (p.hero && P.opens(st) && !st.beat && !st.les && !st.ask && !st.pig) { enter(st, 'ballet'); st.say = null; st.les = { n: ++st.bn, w: 'slippers', g: 'dance', id: p.id, free: 1 }; } return;
      // A grown-up marked something she did in real life. The words of the quest stay on her phone; only the step comes here.
      case 'real': { if (!p.hero || st.t - (st.rl9 ?? -9) < 1.5) return; st.rl9 = st.t; const w = m.w === 'end' ? 'end' : m.w === 'half' ? 'half' : m.w === 'big' ? 'big' : 'step', k = { end: 'laurel', half: 'champ' }[w] || 'band', own = st.own.includes(k), free = !st.beat && !st.les && !st.ask && !st.pig && P.HUGS.includes(st.ph); st.rl++; pay(st, { end: 30, half: 15, big: 15, step: 5 }[w], id); rest(st, 9); if (w === 'end') { grow(st, 'faith'); st.tr = [...st.tr, C(num(m.i) | 0, 0, 9)].slice(-5); } if (own && w !== 'end' || !free) { if (!own) gift(st, k); say(st, w === 'end' ? 'rq5' : st.rl % 2 ? 'rq2' : 'rq3'); return; } { const h = hero(st); gather(st, h.x, h.z); } play(st, w === 'end' ? 'real3' : w === 'half' ? 'real2' : 'real1', () => { if (!own) gift(st, k); }); return; }
      case 'movie': { if (!(cap || p.hero) || st.beat || st.les || st.ask || st.pig || st.ph !== 'more' && st.ph !== 'dress' && !P.WALK.includes(st.ph)) return; // it can be watched from anywhere; afterwards everybody stands where they stood
        const L = P.where(st) === 'lane' ? [] : st.p.map(q => [q, q.x, q.z, q.a]), set = () => { if (L.length) st.put++; }; play(st, 'movie', () => { L.forEach(([q, x, z, a]) => { q.x = x; q.z = z; q.a = a; }); set(); }); if (L.length) { const M = P.places.lane; L.forEach(([q], i) => { const z = M.near(M.at.start[0] + (i ? 1.2 + i * .5 : 0), M.at.start[1] + (i ? .8 : 0)); q.x = z[0]; q.z = z[1]; q.a = Math.PI; }); set(); } return; }
      // Something along the way is popped or caught. It comes back after a while.
      case 'item': { const M = at(st), i = m.i | 0, q = (M.ITEMS || [])[i], k = M.k + i; if (!q || !P.HUGS.includes(st.ph) || dist(p, q[1], q[2]) > 3.4 || st.it[k] > st.t) return; st.it[k] = st.t + 80; pay(st, q[0] === 'box' ? 2 : 1, id); EV(st, 'item', { i, id, w: M.k }); return; }
      // A magic sparkle. Whoever of the family catches it, it counts for the princess.
      case 'gem': { const M = at(st), i = m.i | 0, q = (M.GEMS || [])[i], L = st.gm[M.k]; if (!q || !L || L.includes(i) || !P.HUGS.includes(st.ph) || dist(p, q[0], q[2]) > 3.4) return; st.gm = { ...st.gm, [M.k]: [...L, i] }; EV(st, 'gem', { i, id, w: M.k, n9: L.length + 1 }); if ((L.length + 1) % 5 === 0) pay(st, 2, id); return; }
      case 'spin': if (st.t - (p.sp7 || -9) > .4) { p.sp7 = st.t; EV(st, 'spin', { id }); } return;
      case 'learn': if (st.t - (p.lt9 || -9) > 6) { p.lt9 = st.t; pay(st, 3, id); } return;
      case 'stars': if (st.star && !st.star[id] && (st.ph === 'ride' || st.ph === 'back' || st.beat)) { st.star[id] = 1; const n = C(m.n / 4 | 0, 1, 3); pay(st, n, id); } return;
      // The four places to keep a game. Only the princess, or whoever leads the room.
      case 'slot': { const V = st.saves, i = C(m.i | 0, 0, 3); if (!V || !(cap || p.hero)) return; V.keep(P.saveOf(st)); if (m.do === 'save') { V.put(i, P.saveOf(st)); st.sl9 = (st.sl9 || 0) + 1; } else if (m.do === 'load') { V.use(i); P.reload(st, V.save, P.clean(m.n)); } else if (m.do === 'new') { V.clear(i); V.use(i); P.reload(st, null, ''); } return; }
      case 'be': if (st.ph === 'dress' && !p.hero) { crown(st, p); p.ok = 0; } return;
      case 'toy': if (st.t - (p.toy || -9) > .25) { p.toy = st.t; if (p.hero && ['pup', 'freddy', 'pickle'].includes(m.w)) grow(st, 'gentleness'); EV(st, 'toy', { w: String(m.w).slice(0, 12), id }); } return;
      case 'jump': EV(st, 'jump', { id, x: r2(num(m.x)), z: r2(num(m.z)) }); return;
      case 'name': if (cap || p.hero) { const n = P.clean(m.n); if (n) { st.name = n; st.named = 1; } } return;
      case 'skip': if ((cap || p.hero) && st.beat) st.beat.i = 99; else if ((cap || p.hero) && st.ph === 'party') st.T = P.PARTY; return;
    }
  };

  // ---------- time goes by ----------
  P.step = (st, dt) => {
    if (st.over) return; dt = Math.min(.1, dt); st.t += dt; st.T += dt;
    const h = hero(st); if (h && h.gone) { h.off += dt; if (h.off > 40) { const n = people(st)[0]; if (n) { h.hero = 0; n.hero = 1; n.ok = 1; } } }
    const b = st.beat; if (b) { b.t += dt; while (b.i < b.L.length && b.t >= b.L[b.i]) { b.t -= b.L[b.i]; b.i++; } const B9 = (P.BEATS[b.k] || [])[b.i]; if (B9 && B9.gift && b.gi !== b.i && b.t > .3) { b.gi = b.i; wear(st, B9.gift); } if (b.i >= b.L.length) { st.beat = null; b.then && b.then(); } return; }
    if (st.q && st.q.t <= st.t) { const f = st.q.fn; st.q = null; f(); return; }
    if (st.ph === 'more') return; if (st.ph === 'dress') { if (h && h.ok && people(st).length) { st.rd = (st.rd || 0) + dt; if (st.rd > (people(st).every(p => p.ok) ? .6 : 6)) { if (st.cont) on(st); else go(st, 'open'); } } else st.rd = 0; return; }
    if (st.ph === 'ride' && st.T > P.RIDE) return go(st, 'arrive'); if (st.ph === 'back' && st.T > P.BACK) return go(st, 'party');
    // If whoever was playing a friend's game is gone, somebody else gets it.
    if (st.les && st.les.ready) { const w = st.p.find(p => p.id === st.les.id); st.les.t9 += dt; if (!w || w.gone || st.les.t9 > 24) { st.les.ready(); return; } } else if (st.les) { const w = st.p.find(p => p.id === st.les.id); if (!w || w.gone) { st.les.t = (st.les.t || 0) + dt; if (st.les.t > 3) { const n = people(st).find(p => p.hero) || people(st)[0]; if (n) { st.les = { ...st.les, id: n.id, n: ++st.bn, t: 0 }; } } } }
    { const k = at(st).k, L = st.gm[k], g = P.GEMGIFT[k]; if (L && L.length === P.places[k].GEMS.length && !st.own.includes(g) && P.HUGS.includes(st.ph) && !st.les && !st.ask && !st.pig) { if ((st.gw9 = (st.gw9 || 0) + dt) > 2.4) { st.gw9 = 0; play(st, g, () => gift(st, g)); return; } } }
    if (st.pig && st.pid) { const q = st.p.find(p => p.id === st.pid); if (!q || q.gone) { st.pig = 0; } else { h.x = q.x; h.z = q.z; h.a = q.a; } }
    if (st.ph !== 'dress') for (const q of st.gd) if (q && q[2] < 100) q[2] = Math.min(100, q[2] + dt * (q[3] ? 5 : 1.3)); // things grow wherever she is, and faster with water
    if (P.opens(st) && !st.les && !st.ask && !st.pig && (st.eT += dt) > P.TIRE) { st.eT = 0; if (st.en8 > 1) { st.en8--; if (st.en8 === 1) say(st, st.enS === 1 ? 'en3' : 'en1'); st.enS = st.en8 === 1 ? 1 - (st.enS || 0) : st.enS; } }
    if (st.ph === 'home') { const q = at(st).at.nest; for (const p of people(st)) if (dist(p, q[0], q[1]) < 2.1) { go(st, 'homecut'); return; } }
    if (st.ph === 'party') { if (st.T > 11 && !st.gl9) { st.gl9 = 1; say(st, 'v_glad'); } if (st.T > 14 && st.gl9 === 1) { st.gl9 = 2; say(st, 'v_glad2'); } st.p.forEach((p, k) => { const o = [h, ...st.p.filter(q => q !== h)].indexOf(p), q = P.march(o, st.T); p.x = q[0]; p.z = q[1]; p.a = q[2]; }); if (st.T > P.PARTY) go(st, 'done'); return; }
    for (const p of st.p) if (p.bot) friend(st, p, h, dt);
  };
  // A computer friend: strolls along behind the princess.
  const friend = (st, p, h, dt) => { const d = dist(p, h.x, h.z), k = st.p.filter(q => q.bot).indexOf(p); p.re = (p.re || 0) - dt; if (d > 1.7 + k * .5 && p.re <= 0) { p.re = .7; p.way = at(st).path(p.x, p.z, h.x + (k % 2 ? 1 : -1) * 1.1, h.z + .6 + k * .3); } let q = Math.min(3.3, d) * dt; while (p.way && p.way.length && q > 0) { const w = p.way[0], e = dist(p, w[0], w[1]); if (e <= q) { p.x = w[0]; p.z = w[1]; q -= e; p.way.shift(); } else { p.a = Math.atan2(-(w[0] - p.x), -(w[1] - p.z)); p.x += (w[0] - p.x) / e * q; p.z += (w[1] - p.z) / e * q; q = 0; } } };

  // ---------- what a screen gets ----------
  // The slow part goes out only when something in it changed, until the phone says that it has it.
  P.slow = st => ({ ph: st.ph, room: st.room, pig: st.pig, pid: st.pig ? st.pid : '', nap: st.nap, en8: st.en8, bk: st.bk, fr: st.fr, gm: st.gm[at(st).k] || [], fl: st.fl, mo: st.mo, q2: st.q2, ck: st.ck, pc: st.room === 'paper' ? st.pc : 0, pcw: st.pcw, tr: st.room === 'castle' ? st.tr : 0, gd: st.room === 'plot' ? st.gd.map(q => q ? [q[0], q[1], q[2] >= 100 ? 100 : Math.floor(q[2] / 8) * 8, q[3]] : 0) : 0, wd: st.wd | 0, spots: st.spots || {}, run: st.run, cast: st.p.map(q => [q.id, q.n, q.i, q.hero, q.bot, q.gone && !q.bot ? 1 : 0, q.look, q.hero ? [q.fit.o, q.fit.c, q.fit.h, q.fit.hat, q.fit.back, q.fit.heart, q.fit.scarf, q.fit.pin, q.fit.ride] : 0, 0, q.ok, q.kid]), pts: P.points(st).map(q => [q[0], r2(q[1]), r2(q[2])]), done: Object.keys(st.done), got: st.got, hides: st.hides, lead: st.lead, it: (at(st).ITEMS || []).map((_, i) => i).filter(i => st.it[at(st).k + i] > st.t), coins: st.coins, own: st.own, seen: st.seen ? 1 : 0, les: st.les ? { n: st.les.n, w: st.les.w, g: st.les.g, id: st.les.id } : 0, cont: st.cont ? 1 : 0, wins: st.wins, ask: st.ask ? { k: st.ask.k, n: st.ask.n, op: st.ask.op, no: st.ask.no, v: st.ask.v } : 0, say: st.say, beat: st.beat ? { n: st.beat.n, k: st.beat.k, at: st.beat.at } : 0, put: [st.put, ...st.p.map(q => [r2(q.px ?? q.x), r2(q.pz ?? q.z), r2(q.a)])], name: st.name, named: st.named, slots: st.saves ? st.saves.list() : [] });
  const quick = st => ({ T: r2(st.T), b: st.beat ? [st.beat.n, st.beat.i, Math.round(st.beat.t * 10) / 10] : 0, ps: st.p.map(q => [r2(q.x), r2(q.z), r2(q.a), (q.gone ? 1 : 0) | (q.b ? 2 : 0), q.j | 0, q.y | 0]) });
  // Positions change all the time; the ones in `put` only count at the moment when everybody is moved.
  const frozen = st => { if (st.pz !== st.put) { st.pz = st.put; st.pp = st.p.map(q => [r2(q.x), r2(q.z), r2(q.a)]); } while (st.pp.length < st.p.length) { const q = st.p[st.pp.length]; st.pp.push([r2(q.x), r2(q.z), r2(q.a)]); } return st.pp; };
  const slow = st => { const s = P.slow(st); s.put = [st.put, ...frozen(st)]; return s; };
  P.view = (st, id, cap) => {
    const p = st.p.find(q => q.id === id); if (!p) return null; const s = slow(st), j = JSON.stringify(s); if (j !== p.ss) { p.ss = j; p.sv = (p.sv || 0) + 1; } const v = { k: 'puddle', run: st.run, me: st.p.indexOf(p), cap: cap ? 1 : 0, ...quick(st) }; if ((p.sl | 0) < p.sv) v.sl = { v: p.sv, ...s }; const ev = st.ev.filter(e => e.n > (p.el | 0)).slice(0, 10); if (ev.length) v.ev = ev; return v;
  };
  P.tvView = st => [quick(st), slow(st), st.ev];
})();
