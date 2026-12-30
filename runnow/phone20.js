// Mile 307, on the phone: whoever said goodbye to you writes to you along the way. The signal comes and goes. Only you see yours.
'use strict';
(() => {
  const R = globalThis.RN, { el } = GC, pr = R.Phone.prototype;
  const SAY = { girl: ['Miss you already. Text me when you get there?', 'You’re HOME? I’m coming over. Don’t move.'], boy: ['The bed’s way too big. Text me when you’re there, okay?', 'You’re back! Stay right there, I’m on my way.'], part: ['Thinking of you. Text me when you get there!', 'You’re home! I’m running, I’m literally running.'], pal: ['Send pictures!! I want ALL the lake pictures', 'You’re back?! Tell me EVERYTHING. Coming over now.'], mom: ['Drive carefully. Did you eat? Text me when you get there.', 'Oh thank goodness. Soup is on the stove. Come here.'], dad: ['How’s the car running? Text your mother when you get there.', 'Porch light’s on, kid. Take your time.'] };
  // phase, seconds in, whose side it's on, what it says (0 or 1: theirs, a text: yours that didn't go out)
  const WHEN = [['car', 26, 0], ['walk', 34, 'Flat tire. We’re okay, just walking to a gas station'], ['maze', 20, 'If you get this, call somebody. Please'], ['home', 5, 1], ['home', 12.5, 'ra']];
  pr.text20 = function (from, t, bad) {
    if (!this.tx20) { this.tx20 = el('div', 'rn-gc tx20'); this.box.append(this.tx20); } const E = this.tx20, b = el('div', bad ? 'mine' : '', el('b', '', from), el('span', '', t), bad ? el('i', '', 'Not sent. No signal') : null); b.style.setProperty('--c', bad ? '#8a97a8' : '#ff9ac0'); E.textContent = ''; E.append(el('small', '', 'Messages'), b); E.classList.add('on'); this.snd.play('ding', [bad ? .16 : .35, 0]); this.P.buzz(bad ? [10, 40, 10] : 16); clearTimeout(this.tt20); this.tt20 = setTimeout(() => E.classList.remove('on'), 6500);
  };
  const tick0 = pr.tick8; pr.tick8 = function (dt, s, v, w, c, U) {
    tick0.call(this, dt, s, v, w, c, U); const who = v.lo; if (this.tv) return; const D = this.dn20 = this.dn20 || {}; if (s.ph === "dorm" && D.n) { this.dn20 = {}; return; }
    WHEN.forEach(([ph, T, t], i) => { if (D[i] || t !== 'ra' && !SAY[who] || s.ph !== ph || v.T < T || v.T > T + 25 || v.cn || this.over.classList.contains('on') || s.vote) return; D[i] = D.n = 1; if (ph === 'home' && s.live && !s.live[v.me]) return; if (t === 'ra') return this.text20('The RA', 'Hey two oh seven! You said you’d text when you got there. Did everybody make it?'); const from = 'Your ' + (R.BYE.find(q => q[1] === who)[0]).slice(3); if (typeof t === 'number') this.text20(from, SAY[who][t]); else this.text20('To ' + from.toLowerCase(), t, 1); });
  };
})();
// their last lines to each other are fetched before they are needed
(() => { const R = globalThis.RN, pr = R.Phone.prototype, warm0 = pr.warm; pr.warm = function (n = '') { warm0.call(this, n); if (n === 4 && !this.w20 && this.s) { this.w20 = 1; const W = new Set(R.PAIR20.flat()); this.snd.need([...new Set(this.s.cast.map(c => c.voice))].filter(w => W.has(w)).map(w => w + 20)); } }; })();
