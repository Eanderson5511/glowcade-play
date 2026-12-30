// Lag check: tells apart a slow picture and a slow connection, in one tap, on the big screen and on every phone.
'use strict';
(() => {
  const { setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance, Date } = GC.raw;
  const { el, btn } = GC, now = () => performance.now(), pick = (a, k) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * k))] : 0;
  // How evenly this page draws. mark() is called with every picture, with the milliseconds since the one before.
  const F = []; let race = null; GC.meter = { mark(ms, on) { const t = now(); F.push([t, ms]); while (F.length && t - F[0][0] > 4000) F.shift(); if (on) { if (!race) race = { n: 0, ms: 0, bad: 0, t: t }; if (ms < 1000) { race.n++; race.ms += ms; if (ms > 50) race.bad++; } } },
    // A race is over: keep what it was like, so it can still be read afterwards.
    done(lines) { if (!race || race.ms < 5000) return void (race = null); const r = { fps: Math.round(race.n * 1000 / race.ms), bad: Math.round(race.bad / race.n * 100), net: lines.map(([n, s]) => [n, Math.round(s.top || s.rtt), s.sent > 5 ? Math.max(0, Math.round((1 - s.back / s.sent) * 100)) : 0]) }; race = null; GC.store.set('lastlag', r); return r; } };
  const read = L => { const a = L.map(x => x[1]).sort((x, y) => x - y), sum = a.reduce((x, y) => x + y, 0); return { fps: sum ? Math.round(a.length * 1000 / sum) : 0, slow: Math.round(pick(a, .95)) }; };
  GC.pulse = () => F.length > 5 && now() - F[F.length - 1][0] < 1500 ? JSON.stringify(read(F)) : '';
  const picture = f => f.fps >= 50 && f.slow < 34 ? 'smooth' : f.fps >= 30 ? 'a bit slow' : 'slow', wire = (ms, lost) => ms < 50 && lost < 8 ? 'quick' : ms < 120 && lost < 20 ? 'a bit slow' : 'slow';
  const say = (pic, net, who) => pic === 'slow' && net === 'slow' ? 'Both are slow: the picture and the connection.' : pic === 'slow' ? `It's the picture. ${who} can't draw it fast enough.` : net === 'slow' ? "It's the connection. Move closer to the Wi-Fi, or put everyone on the same one." : pic !== 'smooth' ? `The connection is fine. ${who} draws a bit slowly.` : net !== 'quick' ? 'The picture is fine. The connection is a bit slow.' : 'Both are fine here. If it still feels late, casting or the projector adds the delay. Use a cable or the projector’s game mode.';
  const row = (n, v, k) => el('div', 'lagr ' + (k === 'smooth' || k === 'quick' ? 'ok' : k === 'slow' ? 'bad' : 'so'), el('b', '', n), el('span', '', v));
  // An answer has to wait until the other side has finished its picture. That part belongs to the picture, not to the connection.
  const ownms = (ms, f) => Math.max(0, ms - (f && f.slow > 34 ? f.slow : 0));
  const lost = s => { const n = s.sent - s.s0, b = s.back - s.b0; return n > 4 ? Math.max(0, Math.round((1 - b / n) * 100)) : 0; };

  // On a phone. line: the connection to the big screen, or nothing when this phone runs the game itself.
  GC.lagSheet = (sheet, line, own, toast) => {
    if (GC.lagBusy) return; GC.lagBusy = 1; toast('Checking. Keep playing for 4 seconds.'); const out = el('div', 'lag'), a = []; let t = 0, go = 1; const f = n => { if (!go) return; if (t) a.push([n, n - t]); t = n; requestAnimationFrame(f); }; requestAnimationFrame(f); const st = line && line.st, from = now(); let tm = 0; if (st) { st.s0 = st.sent; st.b0 = st.back; tm = setInterval(() => line.ping(), 80); }
    setTimeout(() => { go = 0; clearInterval(tm); }, 4000); setTimeout(() => {
      GC.lagBusy = 0; sheet('Lag check', out); const me = read(a), far = st && st.far, d = st ? st.all.filter(x => x[0] > from).map(x => x[1]).sort((x, y) => x - y) : [], ms = Math.round(pick(d, .5)), top = Math.round(pick(d, .95)), L = st ? line.fast ? lost(st) : 0 : 0, net = st ? d.length ? wire(ownms(top, far), L) : 'slow' : 'quick', p = own || !far ? me : far, who = own || !far ? 'This phone' : 'The big screen', pic = picture(p);
      out.append(el('p', 'lagsay', say(pic, net, who))); out.append(row(who, `${p.fps} pictures a second, slowest ${p.slow} ms`, pic)); if (st) out.append(row('Connection', d.length ? `${ms} ms, at worst ${top} ms${L ? `, ${L}% lost` : ''}${net !== 'slow' && top > 120 ? ' (waiting for the picture)' : ''}` : 'No answer', net)); if (!own && far) out.append(row('This phone', `${me.fps} pictures a second`, picture(me))); out.append(el('p', 'fine', 'Take a screenshot of this and send it to Claude.')); GC.lagLast = { pic, net, p, ms, top, lost: L };
    }, 4600);
  };
  // Which look the picture has now, how many dots, and what draws it: what somebody else needs to know to make it nicer on this machine.
  const looks = () => { const k = GC.look9 && GC.look9(); return k ? { t: `${['Simple', 'Normal', 'High', 'Best'][k.q] || 'Normal'}, ${k.w} x ${k.h}`, c: 'Drawn by ' + (String(k.chip).replace(/^ANGLE \(|\)$/g, '').replace(/ Direct3D.*| \(0x[0-9a-f]+\).*/i, '').replace('ANGLE Metal Renderer: ', '').split(', ').slice(0, 2).join(' ').replace(/^(\S+) (?=\1)/i, '').slice(0, 60) || 'an unknown chip') } : null; };
  // On the big screen: a small panel that stays up during the race. lines(): [[name, line stats]]
  GC.lagPanel = (root, lines) => {
    const box = el('div', 'lagp'); let tm = 0; const draw = () => { const f = read(F), P = picture(f), N = lines().filter(x => x[1] && x[1].all.length), W = N.map(([n, s]) => { const d = s.all.slice(-12).map(x => x[1]).sort((x, y) => x - y), t = Math.round(pick(d, .9)); return [n, Math.round(pick(d, .5)), t, wire(ownms(t, f), 0)]; }), net = W.some(x => x[3] === 'slow') ? 'slow' : W.some(x => x[3] !== 'quick') ? 'a bit slow' : 'quick'; box.textContent = ''; box.append(el('b', 'lagsay', say(P, net, 'This screen')), row('Picture', `${f.fps} a second, slowest ${f.slow} ms`, P), ...W.map(([n, m, t, k]) => row(n, `${m} ms, at worst ${t} ms`, k))); const k9 = looks(); if (k9) box.append(row('Look', k9.t, 'smooth'), el('span', 'fine', k9.c)); const l = GC.store.get('lastlag', null); if (l) box.append(el('span', 'fine', `Last race: ${l.fps} pictures a second, ${l.bad}% slow ones`)); };
    return () => { if (box.isConnected) { box.remove(); clearInterval(tm); return false; } root.append(box); draw(); tm = setInterval(draw, 1000); return true; };
  };
})();
