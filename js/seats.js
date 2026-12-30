// Players at the big screen without a phone: gamepads, and two people on one keyboard. Also the small bar with Save and
// the like, for old games played this way.
'use strict';
(() => {
  const { setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance, Date } = GC.raw;
  const { el, btn } = GC, G = GC.seats = {}; let S = null, A = null; const pads = new Map(), keys = { k1: null, k2: null }, held = { k1: new Set(), k2: new Set() };
  // our button bits: 1 up, 2 down, 4 left, 8 right, 16 A, 32 B, 64 select, 128 start, 256 X, 512 Y, 1024 L, 2048 R, 4096 L2, 8192 R2
  const MAP = { k1: { KeyW: 1, KeyS: 2, KeyA: 4, KeyD: 8, KeyG: 16, KeyF: 32, KeyT: 256, KeyR: 512, KeyQ: 1024, KeyE: 2048, Digit3: 4096, Digit4: 8192, Digit1: 64, Digit2: 128 }, k2: { ArrowUp: 1, ArrowDown: 2, ArrowLeft: 4, ArrowRight: 8, KeyL: 16, KeyK: 32, KeyO: 256, KeyI: 512, KeyU: 1024, KeyP: 2048, Digit8: 4096, Digit9: 8192, Backspace: 64, Enter: 128 } };
  const NAME = { k1: 'Left keys', k2: 'Right keys' }, sent = new Map();
  // Buttons sit where the hand expects them: bottom, right, left, top.
  const FACE = { gen: [32, 256, 16, 1024, 512, 2048], n64: [16, 32, 32, 16, 1024, 2048], a26: [32, 32, 32, 32, 0, 0], lynx: [32, 16, 32, 16, 1024, 2048] }, STD = [32, 16, 512, 256, 1024, 2048], TWO = new Set(['nes', 'gb', 'gba', 'sms', 'gg', 'pce']);
  const bitsOf = (p, sys) => { const f = FACE[sys] || STD; let r = 0; p.buttons.forEach((b, i) => { if (!(b.pressed || b.value > .5)) return; if (i < 6) { let v = f[i]; if (TWO.has(sys)) v = [32, 16, 32, 16, 1024, 2048][i]; r |= v; } else if (i === 6 || i === 7) r |= sys === 'n64' ? 4096 : i === 6 ? 4096 : 8192; else if (i === 8) r |= 64; else if (i === 9) r |= 128; else if (i > 11 && i < 16) r |= [1, 2, 4, 8][i - 12]; }); return r; };
  const dead = v => Math.abs(v || 0) < .18 ? 0 : Math.max(-1, Math.min(1, v * 1.08));

  // One player's buttons, turned into what the game on the screen wants.
  function give(p, r, ax) {
    const g = A.game(), o = sent.get(p.id) || { r: 0, n: [0, 0], t: '' }; let m;
    if (g && g.raw) m = { r, s: ax ? ax.slice(0, 4).map(v => Math.round(v * 40) / 40) : [0, 0, 0, 0] }; else if (g && g.retro) { const sys = g.sys, an = sys === 'n64' || (sys === 'psx' && S.stick && S.stick()); let q = r; if (ax && !an) { if (ax[1] < -.45) q |= 1; if (ax[1] > .45) q |= 2; if (ax[0] < -.45) q |= 4; if (ax[0] > .45) q |= 8; } let s = null; if (an) { s = ax ? ax.slice(0, 4) : [0, 0, 0, 0]; if (sys === 'n64' && !ax) { s[0] = (r & 8 ? 1 : 0) - (r & 4 ? 1 : 0); s[1] = (r & 2 ? 1 : 0) - (r & 1 ? 1 : 0); } } m = { r: q }; if (s) m.s = s.map(v => Math.round(v * 40) / 40); }
    else { const x = (r & 8 ? 1 : 0) - (r & 4 ? 1 : 0) || (ax ? ax[0] : 0), y = (r & 2 ? 1 : 0) - (r & 1 ? 1 : 0) || (ax ? ax[1] : 0), a = r & (16 | 32) ? 1 : 0, b = r & (256 | 512) ? 1 : 0; if (a && !o.a) o.n[0]++; if (b && !o.b) o.n[1]++; o.a = a; o.b = b; m = { i: [Math.round(x * 40) / 40, Math.round(y * 40) / 40, a, b, o.n[0], o.n[1]] }; }
    const t = JSON.stringify(m); if (t !== o.t) { o.t = t; sent.set(p.id, o); A.hear(p, m); } sent.set(p.id, o);
  }
  // In the lobby and on the results a gamepad picks and starts the game.
  function steer(r, was) { const n = r & ~was; if (S.phase === 'lobby') { if (n & 4) A.act({ k: 'step', d: -1 }); else if (n & 8) A.act({ k: 'step', d: 1 }); else if (n & (32 | 16 | 128)) A.act({ k: 'play' }); } else if (S.phase === 'results') { if (n & (32 | 128)) A.act({ k: 'again' }); else if (n & 16) A.act({ k: 'lobby' }); } }

  // Once for every picture, and by the clock when pictures are slow to come: a quick press must not fall between two of them.
  let pollT = 0; const pollR = () => { requestAnimationFrame(pollR); poll(); }, pollS = () => { if (performance.now() - pollT > 24) poll(); };
  function poll() {
    pollT = performance.now(); let l = []; try { l = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { } const now = new Set();
    for (const p of l) { if (!p || !p.connected) continue; const id = 'g' + p.index; now.add(id); let q = pads.get(id); const g = A.game(), sys = g && g.retro && S.phase === 'play' ? g.sys : '', r = bitsOf(p, sys), ax = [0, 1, 2, 3].map(k => dead(p.axes[k])); if (!q) { if (!r) continue; q = { was: r, p: S.local(id, 'Gamepad ' + (p.index + 1)), hold: 0 }; if (!q.p) continue; pads.set(id, q); list(); continue; }
      if (S.hold) { q.was = r; continue; } if (g && g.free && S.phase === 'play' && r & 128 && !(q.was & 128) && S.pause(q.p)) { q.was = r; continue; } if (S.phase === 'play' || S.phase === 'intro') give(q.p, r, ax); else { const v = r | (ax[0] < -.6 ? 4 : 0) | (ax[0] > .6 ? 8 : 0); steer(v, q.was); q.was = v; continue; }
      if ((r & 192) === 192 && g && g.retro) { if (!q.hold) q.hold = performance.now(); else if (performance.now() - q.hold > 900) { q.hold = Infinity; bar(1); } } else q.hold = 0; q.was = r; }
    for (const [id, q] of pads) if (!now.has(id)) { pads.delete(id); S.unlocal(id); list(); }
  }
  const press = (e, d) => { if (S.hold && d) return; if (S.phase !== 'play' && S.phase !== 'intro') return; if (/INPUT|TEXTAREA/.test(e.target.tagName || '')) return; for (const k of ['k1', 'k2']) { const p = keys[k], b = MAP[k][e.code]; if (!p || !b) continue; e.preventDefault(); e.stopImmediatePropagation(); d ? held[k].add(b) : held[k].delete(b); let r = 0; for (const x of held[k]) r |= x; if ((r & 3) === 3) r &= ~3; if ((r & 12) === 12) r &= ~12; give(p, r, null); return; } };
  G.keys = on => { for (const k of ['k1', 'k2']) { held[k].clear(); if (on) keys[k] = S.local(k, NAME[k]); else { S.unlocal(k); keys[k] = null; } } list(); };

  // ---------- the page that explains it ----------
  let box = null; const list = () => { if (box && box.isConnected) { const o = box; open(); o.remove(); } };
  const cap = (...k) => k.map(x => el('kbd', '', x));
  function open() {
    const two = !!keys.k1, n = pads.size; box = el('div', 'seats', el('div', 'sc', el('h2', '', 'Play at this screen'), el('div', 'sg',
      el('div', 'sb', el('b', '', 'Gamepads'), el('p', '', n ? n + (n > 1 ? ' gamepads are in.' : ' gamepad is in.') + ' Press a button on another one to add it.' : 'Plug one in or pair it, then press any button on it. Up to 4 work.')),
      el('div', 'sb', el('b', '', 'Two players, one keyboard'), el('div', 'sk', el('span', '', 'Left: ', cap('W', 'A', 'S', 'D'), ' move, ', cap('G'), ' is A, ', cap('F'), ' is B, ', cap('2'), ' is Start'), el('span', '', 'Right: ', cap('↑', '←', '↓', '→'), ' move, ', cap('L'), ' is A, ', cap('K'), ' is B, ', cap('Enter'), ' is Start'), el('span', '', 'More buttons: ', cap('T', 'R', 'Q', 'E', '3', '4'), ' and ', cap('O', 'I', 'U', 'P', '8', '9'), ' are X, Y, L, R, L2 and R2. ', cap('1'), ' and ', cap('⌫'), ' are Select.')), btn(two ? 'Stop using two' : 'Use the keyboard for two', two ? 'ghost' : 'go', () => G.keys(!two)))),
      el('p', 'sf', 'These play old games and the moving games. Drawing, quiz and board games need a phone each, or Play here.'), btn('Done', 'ghost', () => box.remove()))); A.root.append(box); return box;
  }
  G.open = open;
  // The gamepad of one player at this screen, for a shake in the hands, and whether a player here holds one.
  G.padOf = pid => { for (const [id, q] of pads) if (q.p && q.p.id === pid) { let l = []; try { l = [...navigator.getGamepads()]; } catch (e) { } return l.find(p => p && p.connected && 'g' + p.index === id) || null; } return null; };

  // ---------- Save, discs and End game for old games ----------
  let b = null, bt = 0; const lone = () => { const s = A.live(); return s && s.seat && s.seat[0]; };
  function bar(stay) { const g = A.game(); if (!g || !g.retro || S.phase !== 'play') { if (b) b.remove(); b = null; return; } clearTimeout(bt); if (!b || !b.isConnected) { const v = g.view(A.live(), lone()) || {}, go = (t, m) => btn(t, 'mini', () => g.msg(A.live(), lone(), m)); b = el('div', 'rbar', go('Save', { k: 'save' }), go('Go back to my save', { k: 'load' }), v.discs > 1 ? go('Next disc', { k: 'disc' }) : null, g.sys === 'psx' ? go('Stick on or off', { k: 'stick' }) : null, v.taps ? go(v.tap ? 'Back to 2 controllers' : 'Use more controllers', { k: 'tap' }) : null, document.fullscreenEnabled ? btn('Full screen', 'mini', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { })) : null, btn('End game', 'mini', e => { if (e.target.dataset.s) { b.remove(); b = null; A.act({ k: 'lobby' }); } else { e.target.dataset.s = 1; e.target.textContent = 'Sure?'; } })); A.root.append(b); } bt = setTimeout(() => { if (b) b.remove(); b = null; }, stay ? 9000 : 3500); }

  G.start = (s, a) => { S = s; A = a; addEventListener('keydown', e => press(e, 1), true); addEventListener('keyup', e => press(e, 0), true); addEventListener('blur', () => { for (const k of ['k1', 'k2']) if (keys[k]) { held[k].clear(); if (S.phase === 'play') give(keys[k], 0, null); } }); addEventListener('pointermove', e => { if (e.movementX || e.movementY) bar(); }); addEventListener('pointerdown', () => bar()); pollR(); setInterval(pollS, 12); };
})();
