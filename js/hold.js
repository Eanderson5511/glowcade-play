// Pause, for every game: one clock that can stand still, and the menu that comes with it.
// The games keep using performance.now, Date.now, setTimeout, setInterval and requestAnimationFrame as always: here those get a clock that stops while the game is paused.
// The console itself (phones, chat, this menu) takes the real ones from GC.raw, so it goes on. Sound, films and moving styles stop as well.
// Names for the games, all optional.   On the big screen, in GC.games: can(st) 0 = no pause right now, redo(st, old) = "Restart" goes on from here after a fresh init, redoName, keep(st) = save before leaving, left = what is lost by leaving.
// On a phone, in what GC.kinds[k] returns: back() = one step back, true when there was one; set(back) = its settings, as nodes, or its own page that calls back() when it closes; more(back) = [[label, function], ...]; home() = 1 on a screen where Back leads to the list of games.
'use strict';
(() => {
  const W = window, perf = performance, D0 = Date.now.bind(Date), P0 = perf.now.bind(perf), T0 = W.setTimeout.bind(W), C0 = W.clearTimeout.bind(W), I0 = W.setInterval.bind(W), R0 = W.requestAnimationFrame.bind(W), K0 = W.cancelAnimationFrame.bind(W);
  const raw = GC.raw = { performance: { now: P0 }, Date: { now: D0 }, setTimeout: T0, clearTimeout: C0, setInterval: I0, clearInterval: W.clearInterval.bind(W), requestAnimationFrame: R0, cancelAnimationFrame: K0 };
  let off = 0, at = 0, held = 0, quiet = 0; const now = () => (held ? at : P0()) - off, moved = new Map(), later = [], framed = new Map(), frames = [];
  // A timer that rings during a pause, or whose time was not over because of one, rings later. Its number stays the same.
  W.setTimeout = (f, ms, ...a) => { if (typeof f !== 'function') return T0(f, ms); ms = Math.max(0, +ms || 0); const due = now() + ms, ring = () => { const left = due - now(); if (held) { moved.set(key, 0); later.push(() => moved.has(key) && moved.set(key, T0(ring, Math.max(0, left)))); return; } if (left > 3) { moved.set(key, T0(ring, left)); return; } moved.delete(key); f(...a); }, key = T0(ring, ms); return key; };
  W.clearTimeout = k => { C0(k); if (moved.has(k)) { C0(moved.get(k)); moved.delete(k); } };
  W.setInterval = (f, ms, ...a) => typeof f !== 'function' ? I0(f, ms) : I0(() => { if (!held) f(...a); }, ms);
  W.requestAnimationFrame = f => { const draw = t => { if (held) { framed.set(key, 0); frames.push([key, draw, f]); return; } framed.delete(key); f(t - off); }, key = R0(draw); return key; };
  W.cancelAnimationFrame = k => { K0(k); if (framed.has(k)) { K0(framed.get(k)); framed.delete(k); } };
  try { perf.now = now; } catch (e) { } Date.now = () => Math.round(D0() - off - (held ? P0() - at : 0));

  // Sound: every place where sound is made is known here, and none may wake up during a pause.
  const boxes = new Set(), slept = new Set(), AC = W.AudioContext || W.webkitAudioContext, films = new Set(), stopped = new Set(), mine = e => e.srcObject || e.closest && e.closest('.awake,.h9') || e.classList && e.classList.contains('awake') || e.muted && e.loop;
  if (AC) { const base = W.BaseAudioContext ? W.BaseAudioContext.prototype : AC.prototype, g0 = base.createGain, r0 = AC.prototype.resume; base.createGain = function () { if (this instanceof AC) { boxes.add(this); if (quiet && this.state === 'running') { slept.add(this); this.suspend().catch(() => { }); } } return g0.apply(this, arguments); }; AC.prototype.resume = function () { boxes.add(this); if (quiet) { slept.add(this); return Promise.resolve(); } return r0.apply(this, arguments); }; }
  { const M = W.HTMLMediaElement && HTMLMediaElement.prototype, p0 = M && M.play; if (M) M.play = function () { if (!mine(this)) { films.add(this); if (quiet) { stopped.add(this); return Promise.resolve(); } } return p0.apply(this, arguments); }; }
  let still = [];
  const hush = on => {
    if (on === quiet) return; quiet = on;
    if (on) { for (const c of boxes) { if (c.state === 'closed') boxes.delete(c); else if (c.state === 'running') { slept.add(c); c.suspend().catch(() => { }); } } for (const e of films) { if (!e.paused && !e.ended) { stopped.add(e); e.pause(); } else if (!e.isConnected) films.delete(e); } try { if (W.speechSynthesis && speechSynthesis.speaking) speechSynthesis.pause(); } catch (e) { } }
    else { for (const c of slept) if (c.state !== 'closed') c.resume().catch(() => { }); slept.clear(); const L = [...stopped]; stopped.clear(); for (const e of L) if (e.getAttribute('src') || e.currentSrc) { const p = e.play(); if (p && p.catch) p.catch(() => { /* a browser that wants a tap for sound: the film goes on without it, not stuck */ if (!e.isConnected || !e.paused || quiet) return; e.muted = true; const q = e.play(); if (q && q.catch) q.catch(() => { }); }); } try { if (W.speechSynthesis) speechSynthesis.resume(); } catch (e) { } }
  };
  const clock = GC.clock = {
    get held() { return !!held; }, get quiet() { return !!quiet; }, now,
    // soft: only the sound, for a phone that came in during the pause and still has to put its picture up.
    hold(soft) { hush(1); if (soft || held) return; at = P0(); held = 1; try { still = document.getAnimations().filter(a => a.playState === 'running' && !(a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.h9,.toast,.cover,.sheet'))); still.forEach(a => a.pause()); } catch (e) { still = []; } },
    go() { if (held) { off += P0() - at; held = 0; for (const f of later.splice(0)) f(); for (const [k, d] of frames.splice(0)) if (framed.has(k)) framed.set(k, R0(d)); for (const a of still.splice(0)) try { if (a.playState === 'paused') a.play(); } catch (e) { } } hush(0); },
    // One more picture of the same moment, when the phone was turned or the window changed.
    look() { if (!held) return; const t = now(); for (const [k, , f] of frames.splice(0)) if (framed.has(k)) { framed.delete(k); try { f(t); } catch (e) { console.warn('a picture during the pause', e); } } }
  };
  let turn = 0; addEventListener('resize', () => { if (!held) return; C0(turn); turn = T0(clock.look, 160); });

  // ---------- the menu ----------
  // o: root, act(what) what = go, again, menu, back; the rest is what the big screen said: { w: who, me: 1 = that is this player, n: count, re: name of Restart or '', b: 1 = may stop it for everybody, left: what is lost }
  const el = (...a) => GC.el(...a), btn = (...a) => GC.btn(...a);
  GC.holdBox = o => {
    let box = null, m = null, page = '', key = ''; const near = () => !!box && box.isConnected, focus = () => { if (!box) return; if (GC.title && GC.title.nav) GC.title.nav(box, () => api.back()); const g = box.querySelector('.go') || box.querySelector('button'); if (g) g.focus({ preventScroll: true }); };
    const open = cls => { if (!near()) { box = el('div', 'h9'); for (const t of ['pointerdown', 'pointerup', 'pointermove', 'click', 'touchstart', 'touchend']) box.addEventListener(t, e => e.stopPropagation()); box.addEventListener('contextmenu', e => e.preventDefault()); o.root.append(box); } box.className = 'h9 ' + cls; box.textContent = ''; };
    const X = (t, f, c = '') => btn(t, 'h9b ' + c, () => { o.buzz && o.buzz(12); f(); });
    const main = () => { page = 'main'; open('on'); const more = o.more ? o.more(main) || [] : []; box.append(el('div', 'h9c', el('small', '', m.me ? 'You paused the game' : m.w ? m.w + ' paused the game' : 'The game is paused'), el('h2', '', 'Paused'), X('Continue', () => o.act('go'), 'go'), m.re ? X(m.re, () => ask('again')) : '', more.map(([t, f]) => X(t, () => { if (f() !== 0) aside(); })), X('Settings', set), X('Back to menu', () => ask('menu')))); focus(); };
    // One question, so that nobody loses a game by accident.
    const ask = what => { page = 'ask'; open('on'); const all = m.b && m.of > 1; const t = what === 'again' ? m.re + '?' : m.b ? 'Back to the menu?' : 'Leave the game?', d = what === 'again' ? (all ? 'It starts over for everybody.' : 'It starts over from the beginning.') : m.b ? (all ? 'This stops the game for everybody. ' : '') + (m.left || '') : 'The others play on. You can join them again.'; box.append(el('div', 'h9c', el('h2', '', t), el('p', '', d), X('No, go back', main, 'go'), X(what === 'again' ? 'Yes, start over' : m.b ? 'Yes, to the menu' : 'Yes, leave', () => o.act(what)))); focus(); };
    const set = () => { page = 'set'; const back = () => { if (page === 'set' && m) main(); }, own = o.set ? o.set(back) : null; if (own === true) return aside(); open('on'); box.append(el('div', 'h9c wide', el('div', 'h9t', X('Back', main, 'sm'), el('h2', '', 'Settings')), el('div', 'h9s', own || '', basics(o, aside)))); focus(); };
    // Another page lies on top (the game's own settings, chat, help): this one waits until that is closed.
    const aside = () => { page = 'aside'; open('aside'); const at = o.inside && o.inside(); if (at && GC.title && GC.title.nav) GC.title.nav(at, () => api.back()); const w = raw.setInterval(() => { if (page !== 'aside' || !near()) return raw.clearInterval(w); if (!o.inside || !o.inside()) { raw.clearInterval(w); main(); } }, 150); };
    const api = {
      get on() { return near(); }, get page() { return near() ? page : ''; }, root: () => box,
      put(n) { m = n; if (n.n) { page = 'count'; open('num'); box.append(el('b', '', String(n.n))); return; } const k = JSON.stringify(n); if (!near() || page === 'count') { key = k; main(); } else if (k !== key) { key = k; if (page === 'main') main(); } },
      back() { if (page === 'main') o.act('go'); else if (page === 'count') o.act('stop'); else if (page !== 'aside' || !o.inner || !o.inner()) main(); }, shut() { if (box) box.remove(); box = m = null; page = key = ''; }
    }; return api;
  };
  // Settings that every game has.
  const basics = (o, aside) => { const A = GC.audio, S = GC.snd, seg = (n, on, f) => { const r = el('div', 'h9g'), draw = v => { r.textContent = ''; for (const [k, t] of [[1, 'On'], [0, 'Off']]) { const b = btn(t, k === (v ? 1 : 0) ? 'on' : '', () => { f(k); draw(k); }); b.setAttribute('aria-pressed', k === (v ? 1 : 0)); r.append(b); } }; draw(on); return el('div', 'h9r', el('b', '', n), r); }; return [o.sound === false || !A ? '' : seg('Sound', A.on, v => { A.on = !!v; if (GC.title && GC.title.opt) { GC.title.opt.snd = v; GC.store.set('opt', GC.title.opt); } }), ...(o.tools ? o.tools() : []).filter(Boolean).map(([t, f]) => btn(t, 'h9b sm', () => { f(); if (o.inside && o.inside()) aside(); }))]; };
})();
