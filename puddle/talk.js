// Princess Adventure: talking to the game. Off until a grown-up turns it on in Options, and the microphone is only on while a game listens.
// What she says is understood on this phone by ear/hear.js and forgotten at once. Tapping always works too, and a word that isn't caught never counts as wrong.
'use strict';
(() => {
  const P = globalThis.PL = globalThis.PL || {}, store = () => GC.store, low = w => w.toLowerCase().replace(/[.!?,]/g, '').replace(/’/g, "'");
  const MIC = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><rect x="17" y="5" width="14" height="24" rx="7" fill="currentColor"/><path d="M10 22c0 8 6 14 14 14s14-6 14-14M24 36v7M17 43h14"/></svg>';
  P.Ear = class {
    static get can() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && globalThis.WebAssembly && globalThis.DecompressionStream && globalThis.Worker && GC.audio); }
    static get on() { return P.Ear.can && !!store().get('puddleear', 0); }
    static set on(v) { store().set('puddleear', v ? 1 : 0); }
    constructor(base) { this.base = base; this.id = 0; const { el } = GC; this.E = el('div', 'pl-ear'); this.E.innerHTML = MIC; this.E.setAttribute('aria-hidden', 'true'); }
    async start() {
      const st = await navigator.mediaDevices.getUserMedia({ video: false, audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); this.st = st; if (this.dead) return this.stop(); for (const t of st.getTracks()) t.onended = () => this.stop(); this.vis = () => { if (document.hidden) this.stop(); }; document.addEventListener('visibilitychange', this.vis);
      await new Promise((ok, no) => { const w = this.w = new Worker(this.base + 'ear/hear.js'); this.no = no; w.onerror = e => no(new Error(e.message || 'worker')); w.onmessage = e => { const m = e.data; if (m.k === 'ready') ok(); else if (m.k === 'no') no(new Error(m.why)); else this.got(m); }; w.postMessage({ k: 'start' }); });
      if (this.dead) return; const ac = GC.audio.ctx(); if (ac.state !== 'running') await ac.resume().catch(() => { }); const s = this.src = ac.createMediaStreamSource(st), n = this.node = ac.createScriptProcessor(2048, 1, 1), z = this.z = ac.createGain(); z.gain.value = 0; n.onaudioprocess = e => { if (!this.cb || performance.now() < this.from) return; const a = new Float32Array(e.inputBuffer.getChannelData(0)); this.w.postMessage({ k: 'pcm', a }, [a.buffer]); }; s.connect(n); n.connect(z); z.connect(ac.destination); this.sr = ac.sampleRate; this.ready = 1;
    }
    // Listen for words in a row; cb gets how many of them were heard from the start (0: something was said, but it couldn't make it out).
    hear(seq, near, cb, pick, long) { if (!this.ready || this.dead) return; const s = seq.map(low), D = near.map(low).filter((w, i, L) => !s.includes(w) && L.indexOf(w) === i); this.cb = cb; this.from = performance.now() + 90; this.w.postMessage({ k: 'ask', id: ++this.id, seq: s, pick, long, else9: D, sr: this.sr }); this.E.className = 'pl-ear on'; }
    hush() { this.cb = null; if (this.w) this.w.postMessage({ k: 'off' }); this.E.className = 'pl-ear'; }
    got(m) { if (m.k === 'loud') { this.E.style.setProperty('--v', m.v.toFixed(2)); return; } if (m.id !== this.id || !this.cb) return; if (m.k === 'think') { this.E.className = 'pl-ear on think'; return; } const f = this.cb; this.cb = null; this.ms = m.ms; this.E.className = 'pl-ear' + (m.n ? ' yes' : ''); f(m.n); }
    stop() { this.dead = 1; this.cb = null; this.ready = 0; if (this.vis) document.removeEventListener('visibilitychange', this.vis); if (this.st) this.st.getTracks().forEach(t => { t.onended = null; t.stop(); }); for (const n of [this.src, this.node, this.z]) if (n) try { n.disconnect(); } catch (e) { } if (this.node) this.node.onaudioprocess = null; if (this.w) this.w.terminate(); this.w = this.st = this.src = this.node = null; if (this.no) this.no(new Error('stopped')); this.E.remove(); if (this.off) this.off(); }
  };
  // Words that sound least like this one, so that a cough or another word isn't taken for it.
  P.notLike = (w, all, n = 8) => { const a = low(w), far = q => { const b = low(q); return (b[0] !== a[0] ? 2 : 0) + (b.at(-1) !== a.at(-1) ? 1 : 0) + Math.min(2, Math.abs(b.length - a.length)) + Math.random(); }; return all.filter(q => low(q) !== a && !P.twin(q, w)).sort((x, y) => far(y) - far(x)).slice(0, n); };

  // Little games that listen too: turn() says what she could say now ({ seq, near, pick, long, got }), or nothing when it isn't her turn. It only listens while the game is quiet.
  P.listens = (m, turn) => {
    if (!P.Ear.on) return; const e = new P.Ear(m.o.base); m.e8 = e; let on = 0, key = ''; e.off = () => clearInterval(iv); e.start().then(() => { if (m.dead) return e.stop(); m.E.append(e.E); m.E.classList.add('eared'); }, x => { clearInterval(iv); console.warn('ear', String(x && x.name), String(x && x.message)); e.stop(); });
    const iv = setInterval(() => { if (m.dead) { clearInterval(iv); e.stop(); return; } if (!e.ready) return; const q = performance.now() > (m.qt || 0) + 120 ? turn() : null, k = q ? q.seq.join() : ''; if (on && k !== key) { on = 0; e.hush(); } if (!q || on) return; on = 1; key = k; e.hear(q.seq, q.near, n => { on = 0; if (m.dead) return; m.idle = 0; if (n && P.voiceHit) P.voiceHit(q.seq.length === 1 && q.seq[0].length > 2); q.got(n); }, q.pick, q.long); }, 150);
  };
  P.NUM = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
  // Letters whose names sound alike: when she says one of them, the others in its row are not what it is compared with.
  const ROWS = ['bcdegptvz', 'mn', 'ahjk', 'fsx', 'iy', 'quw', 'o', 'l', 'r']; P.farLetters = c => { const r = ROWS.find(q => q.includes(c)) || c; return [...'abcdefghijklmnopqrstuvwxyz'].filter(q => !r.includes(q)); };

  // ---------- the card in Options ----------
  P.talkCard = (M, back) => {
    const { el, btn } = GC, on = P.Ear.on, again = () => P.talkCard(M, back); let ear = null, box = null; const end = () => { if (ear) ear.stop(); ear = null; }, X = (t, c, f) => btn(t, c, () => { M.touch(); f(); });
    const go = () => { box.textContent = ''; const L = P.SIGHT[0], w = L[Math.random() * L.length | 0], b = el('b', 'pl-tw', w), out = el('p', 'pl-tr', 'Getting ready. The first time, it loads about 5 MB.'); box.append(b, out); const listen = () => { if (!ear || !box.isConnected) return end(); ear.hear([w], P.notLike(w, L), n => { if (!box.isConnected) return end(); out.textContent = n ? 'It heard you: ' + w + '!' : 'It couldn’t make that out. Say it again, a little closer.'; if (n) { M.snd.play('right'); setTimeout(() => { if (ear && box.isConnected) go2(); }, 1300); } else setTimeout(listen, 700); }); };
      const go2 = () => { const e9 = ear; go.e = e9; go(); }; if (go.e) { ear = go.e; go.e = null; box.append(ear.E); out.textContent = 'Say it out loud.'; return listen(); } ear = new P.Ear(M.o.base); const me = ear; box.append(ear.E); ear.start().then(() => { if (!box.isConnected) return end(); out.textContent = 'Say it out loud.'; listen(); }, e => { console.warn('ear', String(e && e.name), String(e && e.message)); if (ear !== me) return; end(); const no = /NotAllowed|Permission|Security/.test(String(e && e.name)); out.textContent = no ? 'The microphone isn’t allowed here. You can allow it in the browser’s settings for this page.' : 'The microphone can’t start on this phone. Tapping works for everything.'; }); };
    const top = [el('h2', '', 'Talking to the game'), el('p', '', 'She sees a word, hears it, and says it herself. The game listens, says it again, and tells what it means. It works in the word meadows, in the counting and spelling games, on the islands, in every book, and with the magic words: tap the wand while she walks, and say go, jump or spin.'), el('p', '', 'This phone understands the words by itself. What she says is never saved and never sent to anyone, and the microphone is only on while a game listens. Small voices are hard to understand, so a word it misses never counts as wrong, and tapping always works.')];
    if (!P.Ear.can) return M.card9('talk', M.back9(back), ...top, el('p', '', 'This browser can’t do it yet. Updating the phone may help.'));
    box = el('div', 'pl-try'); if (on) box.append(X('Try it', 'pl-gn', () => go())); const wait = setInterval(() => { if (!box.isConnected && box.was) { clearInterval(wait); end(); } if (box.isConnected) box.was = 1; }, 400);
    M.card9('talk', M.back9(() => { end(); back(); }), ...top, on ? box : '', on ? X('Turn it off', 'pl-gno', () => { end(); P.Ear.on = 0; again(); }) : X('Turn it on', 'pl-gn', () => M.sum9('This lets the games she can talk to use this phone’s microphone. The phone will ask you to allow it.', () => { P.Ear.on = 1; if (P.voiceOn) P.voiceOn(); again(); })));
  };
})();
