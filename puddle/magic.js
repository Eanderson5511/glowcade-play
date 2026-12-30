// Princess Adventure: magic words. Three words on the screen; she says one (or taps it), and the princess does it. The game says the word, she says it, the game says it again and tells what it means.
// The microphone is only on while the words are showing, and only if a grown-up turned it on in Options. Tapping always works.
'use strict';
(() => {
  const P = globalThis.PL = globalThis.PL || {}, store = () => GC.store;
  // In this order: three at a time, and the next three once these have been used.
  const SETS = P.MAGIC = [['go', 'stop', 'jump'], ['up', 'down', 'spin'], ['left', 'right', 'run'], ['fly', 'walk', 'sing']];
  const ARR = (g, a, c = '#fff') => { g.save(); g.rotate(a); g.strokeStyle = c; g.lineWidth = 13; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-28, 0); g.lineTo(26, 0); g.moveTo(4, -23); g.lineTo(28, 0); g.lineTo(4, 23); g.stroke(); g.restore(); }, disc = (g, c, n) => { g.fillStyle = c; g.beginPath(); if (n) for (let i = 0; i < n; i++) g.lineTo(Math.cos((i + .5) / n * 6.283) * 58, Math.sin((i + .5) / n * 6.283) * 58); else g.arc(0, 0, 56, 0, 7); g.closePath(); g.fill(); };
  const PIC = { go: g => { disc(g, '#46b865'); ARR(g, 0); }, stop: g => { disc(g, '#ef5a6b', 8); g.fillStyle = '#fff'; g.fillRect(-26, -7, 52, 14); }, up: g => { disc(g, '#5aa9ee'); ARR(g, -Math.PI / 2); }, down: g => { disc(g, '#a07fe8'); ARR(g, Math.PI / 2); }, left: g => { disc(g, '#ff8f5a'); ARR(g, Math.PI); }, right: g => { disc(g, '#2fb3a6'); ARR(g, 0); },
    run: g => { disc(g, '#ffb52e'); g.translate(-9, 0); ARR(g, 0); g.translate(24, 0); ARR(g, 0); }, walk: g => { disc(g, '#7fc96a'); g.fillStyle = '#fff'; for (const [x, y] of [[-20, 16], [16, -16]]) { g.beginPath(); g.ellipse(x, y, 13, 20, .5, 0, 7); g.fill(); g.beginPath(); g.arc(x + 14, y - 21, 6, 0, 7); g.fill(); } }, fly: g => { disc(g, '#6cc4f0'); g.fillStyle = '#fff'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(d * 12, -34, d * 50, -34, d * 44, -4); g.bezierCurveTo(d * 40, 12, d * 20, 10, 0, 18); g.fill(); } }, sing: g => { disc(g, '#ff7eb0'); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.ellipse(-16, 22, 13, 10, -.3, 0, 7); g.ellipse(24, 14, 13, 10, -.3, 0, 7); g.fill(); g.beginPath(); g.moveTo(-6, 20); g.lineTo(-6, -26); g.lineTo(34, -34); g.lineTo(34, 12); g.stroke(); } };
  const pic = w => w === 'jump' ? P.draw2('leap', 128) : w === 'spin' ? P.draw2('twirl', 128) : P.pic(128, 128, g => { g.translate(64, 64); PIC[w](g); }), used = () => store().get('puddlemagic', {}), DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  P.magicPic = () => P.pic(128, 128, g => { g.translate(64, 66); g.strokeStyle = '#7a5fd0'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-36, 40); g.lineTo(6, -6); g.stroke(); const st = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.571, q = i % 2 ? r * .46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }; st(15, -16, 32, '#ffc21f'); st(-34, -24, 12, '#ff7eb0'); st(40, 28, 13, '#6cc4f0'); });
  // One letter apart: too close to tell from a very short word, so she gets the benefit of the doubt.
  const near1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; const [s, l] = a.length < b.length ? [a, b] : [b, a]; let i = 0; while (i < s.length && s[i] === l[i]) i++; return s.length === l.length ? s.slice(i + 1) === l.slice(i + 1) : s.slice(i) === l.slice(i + 1); };
  P.Magic = class {
    constructor(play) {
      const { el, btn } = GC; this.p = play; this.t0 = performance.now(); this.idle = this.t0; this.said = {}; this.ear = null; this.free = 0; this.E = el('div', 'pl-mag'); play.box.append(this.E); play.box.classList.add('magic'); const u = used(); this.si = Math.max(0, SETS.findIndex(S => S.some(w => (u[w] || 0) < 2))); if (SETS.every(S => S.every(w => (u[w] || 0) > 1))) this.si = Math.random() * SETS.length | 0;
      this.row(); this.talk([P.Ear && P.Ear.on ? 'mg0' : 'mg1']); if (P.Ear && P.Ear.on) { const e = new P.Ear(play.o.base); this.e9 = e; e.off = () => { if (this.ear === e) this.ear = null; }; e.start().then(() => { if (this.dead) return e.stop(); this.ear = e; if (!this.hold) this.E.append(e.E); }, x => { console.warn('ear', String(x && x.name), String(x && x.message)); e.stop(); }); }
      if (P.Callers && this.p.W.D && !this.p.W.D.room) { const f = this.fb = btn('', 'pl-mgf', () => { this.p.touch(); this.idle = performance.now(); this.p.snd.play('pop'); if (this.R) this.R.style.display = 'none'; if (this.ear) this.ear.E.remove(); f.remove(); this.p.box.classList.add('friends9'); this.halt(); this.hold = new P.Callers(this); }); f.setAttribute('aria-label', 'Call a star friend'); f.append(P.friendPic(this.p.W, 'rain')); this.E.append(f); }
      this.iv = setInterval(() => this.tick(), 120);
    }
    row() { const { el, btn } = GC; this.set = SETS[this.si]; this.did = new Set(); if (this.R) this.R.remove(); this.R = el('div', 'pl-mgr'); this.bs = this.set.map(w => { const b = btn('', 'pl-mgw', () => { this.p.touch(); this.tap(w); }); b.dataset.w = w; b.append(el('b', '', w), pic(w)); this.R.append(b); return b; }); this.E.prepend(this.R); this.arm = ''; this.on = 0; }
    // Lines one after the other; the phone only listens when the game is quiet.
    talk(ids, then) { ids = ids.filter(id => P.LINES[id]); clearTimeout(this.tt); if (this.ear) this.ear.hush(); this.on = 0; let i = 0; const go = () => { if (this.dead) return; if (i >= ids.length) { this.free = performance.now() + 60; if (then) then(); return; } const id = ids[i++]; this.free = 1e15; this.p.speak(id); this.tt = setTimeout(go, P.len(id) * 1000 + 90); }; go(); }
    but(w) { return this.bs.find(b => b.dataset.w === w); }
    tap(w) {
      this.idle = performance.now(); if (this.ear && this.arm !== w && !this.did.has(w)) { this.arm = w; this.bs.forEach(b => b.classList.toggle('lit', b.dataset.w === w)); this.p.snd.play('pop'); return this.talk([P.wid(w)]); }
      this.act(w);
    }
    act(w, heard) {
      this.idle = performance.now(); this.arm = ''; const p = this.p, b = this.but(w), n = this.said[w] = (this.said[w] || 0) + 1, u = used(); u[w] = (u[w] || 0) + 1; store().set('puddlemagic', u); this.did.add(w); if (heard && P.SIGHT.some(S => S.includes(w))) P.Know.mark(w, 1); this.bs.forEach(x => x.classList.remove('lit', 'yes')); if (b) { void b.offsetWidth; b.classList.add('yes', 'z-had'); }
      this.move(w); const all = this.set.every(x => this.did.has(x)), id = P.wid(w); this.talk(n === 1 && P.MEAN[w] ? [id, 'e' + id] : [id], () => { if (!all || this.set !== SETS[this.si]) return; p.snd.play('star'); this.si = (this.si + 1) % SETS.length; this.row(); this.R.classList.add('new'); });
    }
    // What a word does. Everybody else sees it too, because it moves her the same way her thumb would.
    move(w) {
      const p = this.p, f = p.W && p.W.f[p.me]; if (!f || !p.may()) return; const go = (d, t, q = 1) => { p.way = []; p.goal = null; this.dir = [d[0] * q, d[1] * q]; this.till = performance.now() + t; }, fw = [-Math.sin(p.a), -Math.cos(p.a)];
      if (w === 'go') go(fw, 4200, .8); else if (w === 'walk') go(fw, 2600, .5); else if (w === 'run') go(fw, 3000); else if (DIR[w]) go(DIR[w], 1500, .8); else if (w === 'stop') { this.halt(); p.way = []; p.goal = null; f.do('cheer', 1); } else if (w === 'jump') p.leap(); else if (w === 'spin') p.spin();
      else if (w === 'fly') { p.leap(); setTimeout(() => { if (this.dead || !p.may()) return; f.jv = 6.4; f.gl = 1; p.snd.play('whoosh', .7); }, 160); } else if (w === 'sing') { f.do('dance', 2.4); [0, 2, 4, 2, 4, 7].forEach((n, i) => setTimeout(() => p.snd.play('note' + n), i * 230)); }
    }
    halt() { if (this.dir) { this.dir = null; this.p.joy = [0, 0]; } }
    tick() {
      const p = this.p, n = performance.now(); if (!p.may() || p.dead) { this.no = (this.no || 0) + 1; if (this.no > 5) p.magic9(0); return; } this.no = 0; p.idle = 0; p.nag = 0; if (n - this.idle > 75e3) return p.magic9(0);
      if (this.dir) { if (p.joyE.classList.contains('dn')) this.dir = null; else if (n > this.till) this.halt(); else p.joy = this.dir; }
      if (this.ear && !this.hold && this.ear.ready && !this.on && n > this.free) { this.on = 1; const S = this.set, far = P.SIGHT.flat().filter((w, i, L) => !S.includes(w) && L.indexOf(w) === i && !S.some(q => P.twin(q, w) || q.length < 4 && near1(q, w))).slice(0, 110); this.ear.hear(S, far, k => { this.on = 0; if (this.dead || this.set !== S) return; if (k) { this.miss = 0; this.act(S[k - 1], 1); } else { this.free = performance.now() + 200; this.miss = (this.miss || 0) + 1; if (this.arm && this.miss > 2) { this.miss = 0; return this.act(this.arm); } const w = this.set.find(w => !this.did.has(w)); if (this.miss % 2 === 0 && w) { this.idle = n; this.arm = w; this.bs.forEach(b => b.classList.toggle('lit', b.dataset.w === w)); this.talk([P.wid(w)]); } } }, 1); }
    }
    close() { this.dead = 1; clearInterval(this.iv); clearTimeout(this.tt); this.halt(); if (this.e9) this.e9.stop(); this.E.remove(); this.p.box.classList.remove('magic', 'friends9'); }
  };
})();
