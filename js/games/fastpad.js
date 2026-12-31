// Real game controllers (Xbox, PlayStation, Switch and the like) on the phone or computer that somebody plays on, for
// Gotta Go Fast: in the race and in the menus around it. Touch and keys keep working beside it. Controllers at the big
// screen itself, for players without a phone, are in js/seats.js.
'use strict';
(() => {
  const { el } = GC, $$ = (q, r = document) => [...r.querySelectorAll(q)], now = () => performance.now(), body = document.body;
  // A phone page that sits inside another page only listens when that page is one phone that plays by itself: next to a big screen the controllers belong to the big screen.
  let up = null; try { up = parent !== window && parent.document ? parent : null; } catch (e) { } const mine = () => !(GC.title && GC.title.mine()) && !body.classList.contains('host') && (!up || up.document.body.classList.contains('phones'));
  const all = () => { let L = []; try { L = navigator.getGamepads ? [...navigator.getGamepads()] : []; if (up && !L.some(Boolean)) L = [...up.navigator.getGamepads()]; } catch (e) { } return L.filter(p => p && p.connected && p.buttons.length > 7); };
  const D = .13, soft = v => { const a = Math.abs(v || 0); return a < D ? 0 : Math.sign(v) * Math.min(1, (a - D) / (.95 - D)); };
  // Everything that is connected here, as one controller: sticks x, y, and which of the 16 buttons are down.
  const read = () => { const r = { n: 0, x: 0, y: 0, b: 0, p: null }; for (const p of all()) { r.n++; let b = 0; p.buttons.forEach((q, i) => { if (i < 17 && (q.pressed || q.value > .45)) b |= 1 << i; }); const x = soft(p.axes[0]), y = soft(p.axes[1]); if (Math.abs(x) > Math.abs(r.x)) r.x = x; if (Math.abs(y) > Math.abs(r.y)) r.y = y; r.b |= b; if (b || x || y || !r.p) r.p = p; } return r; };
  const A = 1, B = 2, X = 4, Y = 8, LB = 16, RB = 32, LT = 64, RT = 128, BACK = 256, START = 512, UP = 4096, DN = 8192, LF = 16384, RG = 32768;
  const NAMES = { ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2'], nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR'], std: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT'] }, names = p => NAMES[/054c|sony|dualsense|dualshock|playstation|^wireless controller/i.test(p && p.id || '') ? 'ps' : /057e|nintendo|joy-?con/i.test(p && p.id || '') ? 'nin' : 'std'];

  let cur = read(), was = 0, race = null, seen = 0, on = 0, raf = 0;
  // Whose turn it is on the screen: the controller's (its buttons are written on the ones you touch) or a finger's.
  const show = v => { if (v === on) return; on = v; body.classList.toggle('gpad', !!v); if (!v) { mark(null); key = ''; box = null; } if (v && race && race.names) race.names(names(cur.p)); };
  addEventListener('pointerdown', () => show(0), true);

  // ---------- the menus ----------
  let at = null, box = null, key = '', rep = 0, dir0 = '';
  const vis = e => { if (e.disabled || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.pointerEvents !== 'none'; };
  const film = () => $$('.fstory:not(.gone),.ffilm:not(.gone)').filter(vis).pop();
  const scope = () => { const s = $$('.sheet,.sndp').filter(vis).pop(); if (s) return s; if (body.classList.contains('fopen')) return $$('.ptop,#ui .top').filter(vis).pop(); const k = $$('.fsskip').filter(vis).pop(); return k || body; };
  const items = s => $$('button,a[href],input:not([type=color]),textarea', s).filter(e => vis(e) && !e.closest('.fpad') && !e.closest('.chatq'));
  const text = e => (e.dataset.t || '') + (e.getAttribute('aria-label') || '') + (e.querySelector('strong') || e).textContent.slice(0, 40);
  function mark(e) { if (at && at !== e) at.classList.remove('gpf'); at = e; if (!e) return; e.classList.add('gpf'); box = e.getBoundingClientRect(); key = text(e); }
  const go = e => { mark(e); if (e) { e.scrollIntoView({ block: 'nearest', inline: 'center' }); box = e.getBoundingClientRect(); GC.fastUI.tick && GC.fastUI.tick(6); } };
  // The page is often drawn again after a press. Then the same thing, or whatever stands in its place, has the frame.
  const keep = s => { if (at && at.isConnected && vis(at) && s.contains(at)) return at; const L = items(s); if (!L.length) { mark(null); return null; } let b = null; if (box && key) { b = L.find(e => text(e) === key); if (!b && at) { const cx = box.left + box.width / 2, cy = box.top + box.height / 2; let n = 150; for (const e of L) { if (e.closest('.ptop')) continue; const r = e.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy); if (d < n) { n = d; b = e; } } } } mark(b || L.find(e => e.matches('.fnext')) || L.find(e => e.matches('.frides .on,.go,.fgo')) || L[0]); return at; };
  function move(d, s) {
    const a = keep(s); if (!a) return; const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, h = d === 'l' || d === 'r', sg = d === 'l' || d === 'u' ? -1 : 1; let best = null, n = 1e9; const pan = a.closest('.fpan,.ftabs,.flvs');
    for (const e of items(s)) { if (e === a) continue; const q = e.getBoundingClientRect(), ex = q.left + q.width / 2, ey = q.top + q.height / 2;
      // how far it is that way, from edge to edge, and how far off the line
      const f = h ? sg * (ex - cx) : sg * (ey - cy); if (f < 3) continue; const gap = Math.max(0, h ? (sg > 0 ? q.left - r.right : r.left - q.right) : sg > 0 ? q.top - r.bottom : r.top - q.bottom), off = h ? Math.max(0, q.top - r.bottom + 2, r.top - q.bottom + 2) : Math.max(0, q.left - r.right + 2, r.left - q.right + 2), side = h ? Math.abs(ey - cy) : Math.abs(ex - cx); if (h && off > 0 && !(pan && pan.contains(e))) { if (off > r.height) continue; }
      const hid = !h && (q.right < 0 || q.left > innerWidth) ? 900 : 0, v = gap + f * .15 + off * 2.4 + side * .35 + hid; if (v < n) { n = v; best = e; } }
    if (best) go(best);
  }
  const tabs = d => { const nx = $$('.fnext').filter(vis)[0]; if (nx) return void (d > 0 && press(nx)); /* the first lesson goes page by page */ const L = $$('.ftabs button').filter(e => e.getClientRects().length), k = L.findIndex(e => e.classList.contains('on')); if (k < 0) return; const e = L[(k + d + L.length) % L.length]; e.click(); mark(null); key = ''; box = null; const p = $$('.fpan button').filter(vis); go(p.find(e => e.classList.contains('on')) || p[0] || e); };
  const press = e => { if (!e) return; if (/INPUT|TEXTAREA/.test(e.tagName)) return void e.focus(); e.click(); };
  let told = 0; const tell = () => { if (told || !$$('.ftabs').some(vis)) return; told = 1; const N = names(cur.p), t = el('div', 'gphint', ...[[N[0], 'pick'], [N[4] + ' ' + N[5], 'next page'], ['Start', 'race']].map(([a, b]) => el('span', '', el('b', '', a), b))); body.append(t); setTimeout(() => t.remove(), 7000); };
  // The pages this belongs to: the ones around the race. Other games look after their own controllers.
  const ours = () => { const u = GC.pad && GC.pad.ui; return !u || ['menu', 'results', 'race'].includes(u.k); };
  function menu(nw, t) {
    const f = film(); if (f) { if (nw & (A | B | START)) f.click(); return; }
    const s = scope(), fold = body.classList.contains('fopen'); if (!s) return; const sx = fold ? 0 : cur.x, sy = fold ? 0 : cur.y, b = cur.b, d = b & LF || sx < -.55 ? 'l' : b & RG || sx > .55 ? 'r' : b & UP || sy < -.55 ? 'u' : b & DN || sy > .55 ? 'd' : '';
    if (d !== dir0) { dir0 = d; rep = t + 380; if (d) { if (!at || !s.contains(at)) { keep(s); go(at); } else move(d, s); if (fold && race) race.fold(true); } } else if (d && t > rep) { rep = t + 120; move(d, s); }
    if (at) { const a = keep(s); if (a && a.isConnected) box = a.getBoundingClientRect(); }
    if (nw & A) { const a = keep(s); if (a) { press(a); setTimeout(() => { if (on) keep(scope() || body); }, 60); } }
    if (nw & B) { if (s.matches('.sheet,.sndp')) { s.remove(); mark(null); } else if (fold && race) race.fold(false); }
    if (nw & (LB | LT) && s === body) tabs(-1); if (nw & (RB | RT) && s === body) tabs(1);
    if (nw & START) { if (fold && race) race.fold(false); else { const L = items(s); press(L.find(e => e.matches('.fgo')) || L.find(e => e.matches('.go'))); } }
  }

  // ---------- the race ----------
  // The same layout as at the big screen. There are fewer buttons than things to do: B throws what was picked up, or else the second weapon, and a mine with the stick pulled back. Y is the special move, or a taunt while that recharges.
  let two = 0, top = 0; const drive = u => { const b = cur.b; let x = cur.x, y = cur.y, v = 0; if (b & LF) x = -1; if (b & RG) x = 1; if (b & UP) y = -1; if (b & DN) y = 1; x = Math.sign(x) * Math.abs(x) ** 1.25; if (!u.wr && Math.abs(y) < .45) y = 0; if (b & LT) y = 1;
    if (body.classList.contains('fopen')) return { x: cur.x, y: 0, b: 0, tap: 0 }; if (!(b & B)) two = 0; else if (!two) two = y > .6 && !u.wr ? 128 : u.it ? 2 : 64; if (!(b & Y)) top = 0; else if (!top) top = u.sr == null || u.sr >= .999 ? 512 : 16;
    if (b & A) v |= 4; if (b & X) v |= 8; if (b & LB) v |= 256; if (b & RB) v |= 1; if (b & RT) v |= u.gas ? 32 : 1; if (u.gas && b & UP) v |= 32; return { x, y, b: v | two | top }; };

  // Once for every picture, and by the clock when pictures are slow to come: a quick press must not fall between two of them.
  let lt = 0; setInterval(() => { if (raf && now() - lt > 24) { cancelAnimationFrame(raf); loop(); } }, 12);
  function loop() {
    raf = 0; lt = now(); if (!mine()) return; cur = read(); const t = now(), nw = cur.b & ~was, busy = cur.b || cur.x || cur.y; if (!cur.n) { was = 0; if (race) race.put(0, 0, 0, 0); show(0); return; }
    raf = requestAnimationFrame(loop); if (!ours()) { was = cur.b; if (on) show(0); return; } if (busy) { seen = t; if (!on) { show(1); if (!racing()) tell(); } }
    if (racing()) { if (nw & START || nw & BACK) race.fold(!body.classList.contains('fopen')); else if (body.classList.contains('fopen')) menu(nw, t); else if (at) mark(null); const f = film() || $$('.fsskip button').filter(vis)[0]; if (f && nw & (A | B)) f.click(); const u = race.look(), o = drive(u); race.put(o.x, o.y, o.b, nw & 255 ? 1 : 0); } else if (on) menu(nw, t); was = cur.b;
  }
  const racing = () => race && race.going(), wake = () => { if (!raf && mine() && all().length) { was = read().b; /* whatever is held right now was pressed for something else */ raf = requestAnimationFrame(loop); } };
  addEventListener('gamepadconnected', () => { wake(); was = 0; }); setInterval(wake, 700); const let0 = () => { if (race) race.put(0, 0, 0, 0); }; addEventListener('gamepaddisconnected', () => { if (!all().length) let0(); }); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') let0(); });

  // A shake in the hands: [milliseconds, heavy, light]
  const RUM = { boost: [260, .35, .6], hit: [170, .7, .5], big: [320, 1, .8], wreck: [520, 1, 1], land: [110, .6, .3], thump: [150, .7, .4], danger: [180, .2, .5], quake: [360, .9, .5], go: [240, .5, .8], duel: [90, .2, .7], win: [500, .5, .9], end: [200, .5, .4] };
  const shake = (p, k) => { const r = RUM[k], v = p && p.vibrationActuator; if (!r || !v) return; try { if (v.playEffect) { const q = v.playEffect('dual-rumble', { startDelay: 0, duration: r[0], strongMagnitude: r[1], weakMagnitude: r[2] }); if (q && q.catch) q.catch(() => { }); } else if (v.pulse) v.pulse(r[1], r[0]); } catch (e) { } };

  // The faces of the people you race with: the console makes them and the switches (GC.cam), this game says where they stand. In the garage beside your name, in a race in the free corner by the Taunt button, off the road, the map and the buttons.
  GC.fastCam = box => { const C = GC.cam, at = GC.el('div', 'fcam'), bar = GC.el('div', 'fcamg'); if (!C || !C.home) return () => { }; if (C.switches) bar.append(C.switches()); let was = 2; const count = () => { const m = C.me || {}, n = (C.list ? C.list() : []).length + (m.cam || m.mic ? 1 : 0); at.style.setProperty('--n', Math.max(1, n)); at.classList.toggle('many', n > 2); }, off = C.on && C.on(count), iv = setInterval(() => { if (box.isConnected) return; clearInterval(iv); if (typeof off === 'function') off(); C.home(null); }, 1200);
    return (to, race) => { if (was === race && at.isConnected) return; was = race; at.classList.toggle('race', !!race); if (race) { bar.remove(); to.append(at); } else { bar.append(at); to.append(bar); } count(); C.home(at); }; };

  GC.fastPad = { read, names, shake, hum: k => { if (on && now() - seen < 20000) for (const p of all()) shake(p, k); }, on: () => on, // r: what the race does with it: going() is the race running, look() what the player has, put(x, y, buttons, taps), fold(menu open), names(for the buttons)
    race: r => { race = r; if (on && r.names) r.names(names(cur.p)); wake(); return () => { if (race === r) race = null; }; } };
})();
