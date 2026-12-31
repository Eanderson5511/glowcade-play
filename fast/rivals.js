// The rival: one of the robots has it in for you. It is whoever wrecked you, or whom you wrecked, and it comes back in every race until you have beaten it three times.
// Then it shakes your hand, gives you a present and is a friend from then on: friends push you along when you drive near them. After that somebody else has a grudge.
// The big screen (or the phone that runs the race) remembers it by the player's name. The others only hear: rv (which robot), rs (the score), fr9 (friends in this race).
'use strict';
(() => {
  const G = window.GGF, M = G.MORE, H = G.H, { say, pay } = H, { min, max, round, abs, floor, sin } = Math, R = Math.random, WINS = 3, PRIZE = 400, GIFT = 1500; G.EXTRA.push('rv', 'rs', 'fr9');
  const key = n => String(n || '').trim().toLowerCase().slice(0, 12) || 'you';
  // What each kind of character does once it has had enough of losing.
  const PEACE = { growl: 'gave you half a sandwich. The good half.', minion: 'made you a medal out of a bottle cap.', vamp: 'offered you a spot at the night races.', yeti: 'said "not bad". That never happens.', snoot: 'admitted that your car is rather nice.', surf: 'says you can borrow the board anytime, dude.', robot: 'saved you as "friend" in all its memory banks.', giant: 'wanted to hug you. You said a handshake is fine.', squid: 'shook your hand eight times.', knight: 'swore to guard your parking spot.' };
  const HEAT = ['wants a word with you', 'has your picture on the garage wall', 'practiced all night for this', 'told everybody that it was luck'];
  // Before the race: whoever has a rival finds it at the start line, in the same machine as last time. In a cup everybody stays who they are. Returns what create does not know about yet.
  G.rivals = (list, book, cup) => { const out = {}, taken = new Set(); for (const p of list) { if (p.bot) continue; const b = book[key(p.n)] || {}, m = out[p.id] = { q: '', w: 0, l: 0, fr: b.f || [] }; if (!b.n) continue; let q = list.find(q => q.bot && q.n === b.n && !q.kid); if (q && taken.has(q.id)) q = null; else if (!q && !cup) { q = [...list].reverse().find(q => q.bot && !q.kid && !taken.has(q.id) && !Object.values(book).some(o => o.n === q.n)); if (q) { q.n = b.n; q.bad = b.b ? 1 : 0; if (b.b) q.i = 8; else if (q.i === 8) q.i = 4; } } if (!q) continue; taken.add(q.id); if (!cup && b.r && G.RIDES[b.r]) { q.ride = b.r; q.col = b.c || ''; } m.q = q.id; m.w = b.w || 0; m.l = b.l || 0; m.old = 1; } return out; };
  const get = (s, id) => s.p.find(p => p.id === id), tell = (s, p, m) => { p.rv = m.q; p.rs = m.w + ' : ' + m.l; };
  const meet = (s, p, q) => { const m = s.riv9[p.id]; if (!m || m.q || !q || !q.bot || q.boss || m.fr.includes(q.n) || Object.values(s.riv9).some(o => o.q === q.id)) return; m.q = q.id; m.w = m.l = 0; tell(s, p, m); s.ev.push({ k: 'rival9', p: p.id, q: q.id }); say(s, p, 'New rival: ' + q.n + '!', '#ff8a5c'); };
  M.each.push((s, dt) => {
    if (s.wait > 0 || s.over || s.nofun || !s.riv9) return;
    for (const p of s.p) {
      if (p.bot) continue; const m = s.riv9[p.id]; if (!m) continue; if (!m.in) { m.in = 1; p.fr9 = s.p.filter(q => q.bot && m.fr.includes(q.n) && q.id !== m.q).map(q => q.id).join(); if (m.q) tell(s, p, m); }
      const q = m.q && get(s, m.q);
      if (!q) { if (!p.fin && G.lapOf(s, p) > 1 && !(p.dead > 0) && s.t > 25) { const L = s.p.filter(q => q.bot && !q.fin && !(q.dead > 0) && !m.fr.includes(q.n)).sort((a, b) => abs(a.s - p.s) - abs(b.s - p.s)); if (L[0] && abs(L[0].s - p.s) < 30) meet(s, p, L[0]); } }
      else {
        if (m.old && !m.hi && s.t > 2.6) { m.hi = 1; s.ev.push({ k: 'rival9', p: p.id, q: q.id }); say(s, p, q.n + ' ' + HEAT[(m.w + m.l) % HEAT.length], '#ff8a5c'); }
        if (p.fin && !m.out) { m.out = q.fin && q.pl < p.pl ? 'l' : 'w'; if (m.out === 'w') { m.w++; const done = m.w >= WINS; pay(s, p, done ? GIFT : PRIZE); say(s, p, done ? q.n + ' gives up! Friends?' : 'You beat ' + q.n + '!', '#8dff9a'); } else { m.l++; say(s, p, q.n + ' got you this time', '#ffb21f'); } tell(s, p, m); }
        // a rival that has dropped back does not give up: it steps on it
        const g = p.s - q.s; if (!p.fin && !q.fin && g > 55 && g < 400 && !(q.dead > 0) && !q.air && !(q.kick > 0) && R() < dt * .5) { q.kick = .9; }
      }
      if (p.fr9 && !p.fin && !(p.dead > 0) && s.t > (m.push || 12)) for (const id of p.fr9.split(',')) { const f = get(s, id); if (f && !(f.dead > 0) && !f.fin && abs(f.s - p.s) < 16 && abs((f.h || 0) - (p.h || 0)) < 5) { m.push = s.t + 22; p.bo = min(1, p.bo + .3); say(s, p, f.n + ' gives you a push!', '#ff9ec7'); s.ev.push({ k: 'dare9', p: p.id }); break; } }
    }
  });
  { const step = G.step; G.step = function (s, I, dt) { const n = s.ev.length, r = step.call(this, s, I, dt); if (!s.riv9 || s.wait > 0 || s.nofun) return r; const L = s.ev; for (let i = L.length >= n ? n : 0, e = L.length; i < e; i++) { const a = L[i]; if (a.k !== 'ko' || !a.q || a.p === a.q) continue; const w = get(s, a.p), l = get(s, a.q); if (!w || !l || w.bot === l.bot) continue; if (w.bot) meet(s, l, w); else meet(s, w, l); } return r; }; }
  // After the race: writes it into the book and says it in one line for each player: [what, why]. Once for each race.
  G.rivalEnd = (s, book) => { const out = s.rivOut9 = s.rivOut9 || {}; if (!s.riv9 || s.rivSaved9) return out; s.rivSaved9 = 1; for (const p of s.p) { const m = !p.bot && s.riv9[p.id], q = m && m.q && get(s, m.q); if (!q) continue; const k = key(p.n), b = book[k] || {}, f = b.f || []; if (m.w >= WINS) { book[k] = { f: [...f.filter(n => n !== q.n), q.n].slice(-20) }; out[p.id] = [q.n + ' is your friend now', q.n + ' ' + PEACE[G.partOf ? G.partOf(q.n) : 'growl'] + ' And $' + GIFT.toLocaleString('en-US') + '.']; continue; }
      book[k] = { n: q.n, w: m.w, l: m.l, r: q.ride, c: q.col || '', b: q.bad ? 1 : 0, f }; const left = WINS - m.w, sc = m.w + ' to ' + m.l; out[p.id] = m.out === 'w' ? ['You beat your rival ' + q.n, sc + '. ' + (left === 1 ? 'Once more, and ' + q.n + ' gives up.' : q.n + ' wants to race you again.')] : m.out === 'l' ? [q.n + ' beat you this time', sc + '. Next race, same grudge.'] : [q.n + ' is still after you', sc + '. This is not over.']; } return out; };

  // ---------- how it looks: a mark over the rival, a heart over friends, and how far away the rival is ----------
  G.OVER = G.OVER || []; let V9 = null; G.OVER.push((HU, c, s, v, p, cam, now, u0, n) => {
    if (p.fin || !(p.rv || p.fr9) || s.wait > 0) return; const { x, y, w, h } = v, up = w < h, u = u0 * (up ? 1.3 : 1), T = window.THREE; V9 = V9 || new T.Vector3;
    const mark = (q, f) => { const e = q && HU.at(q), g = q ? abs(q.s - p.s) : 999; if (!e || !cam || q.dead > 0 || g > 140) return; V9.set(e.x, e.y + 4.1, e.z).project(cam); if (V9.z > 1 || abs(V9.x) > 1 || V9.y > .98 || V9.y < -.9) return; f(x + (V9.x + 1) / 2 * w, max(y + u * 8, y + (1 - V9.y) / 2 * h), max(.45, min(1, 22 / max(1, e.distanceTo(cam.position))))); };
    if (p.fr9) for (const id of p.fr9.split(',')) mark(get(s, id), (X, Y, k) => { const z = u * 2.6 * k; Y -= u * 3.4 * k; c.fillStyle = '#ff6fae'; c.strokeStyle = 'rgba(8,9,12,.8)'; c.lineWidth = z * .3; c.beginPath(); c.moveTo(X, Y + z); c.bezierCurveTo(X - z * 2, Y - z * .2, X - z * .9, Y - z * 1.5, X, Y - z * .5); c.bezierCurveTo(X + z * .9, Y - z * 1.5, X + z * 2, Y - z * .2, X, Y + z); c.stroke(); c.fill(); });
    const q = p.rv && get(s, p.rv); if (!q) return;
    mark(q, (X, Y, k) => { const F = max(u * 1.9, u * 3.1 * k), t = 'Rival', b = sin(now * 7) * u * .5 * k; c.font = `800 ${F}px Unbounded, system-ui, sans-serif`; const W = c.measureText(t).width + F * 1.3, Q = F * 1.6; Y += b; c.fillStyle = '#e5331f'; c.strokeStyle = 'rgba(8,9,12,.75)'; c.lineWidth = u * .5; c.beginPath(); c.roundRect(X - W / 2, Y - Q, W, Q, Q * .3); c.stroke(); c.fill(); c.beginPath(); c.moveTo(X - F * .5, Y - .5); c.lineTo(X + F * .5, Y - .5); c.lineTo(X, Y + F * .6); c.fill(); HU.text(c, t, X, Y - Q * .29, F, '#fff', 'center', 1, 0); });
    const m = u0 * 3.4, W = u * (up ? 47 : 50), Q = u * 6.2, X = x + m, thumbs = HU.o.thumbs, Y = y + m + u0 * (thumbs && up ? 89.5 : G.GAUGE && G.GAUGE[s.tr] ? 55.4 : 48.4), g = round(q.s - p.s), hot = abs(g) < 20 && !(q.dead > 0); c.fillStyle = hot ? 'rgba(120,22,12,.86)' : 'rgba(8,9,12,.72)'; c.beginPath(); c.roundRect(X, Y, W, Q, u * 2); c.fill();
    if (HU.keep) HU.keep(c, X, Y, W, Q); c.fillStyle = '#e5331f'; c.beginPath(); c.roundRect(X + u * 1.4, Y + u * 1.3, u * 1.2, Q - u * 2.6, u * .6); c.fill(); const a = q.n + '  ' + (p.rs || ''), d = q.fin ? 'finished' : q.dead > 0 ? 'wrecked' : g === 0 ? 'side by side' : abs(g) + ' m ' + (g > 0 ? 'ahead' : 'behind'), F = u * 3.6; c.font = `700 ${F}px Figtree, system-ui, sans-serif`; const z = min(1, (W - u * 8) / (c.measureText(a).width + c.measureText(d).width)); HU.text(c, a, X + u * 4, Y + Q * .68, F * z, '#ffb9a8', 'left', 0, 0); HU.text(c, d, X + W - u * 2, Y + Q * .68, F * z, '#fff', 'right', 0, 0);
  });
})();
