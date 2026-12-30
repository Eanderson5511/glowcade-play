// Mile 307, on the phone: who came to say goodbye, a cafeteria you can hear, and a calm parking lot.
'use strict';
(() => {
  const R = globalThis.RN, C = R.C, { el, btn } = GC, pr = R.Phone.prototype, warm0 = pr.warm;
  pr.warm = function (n = '') { warm0.call(this, n); if (!this.w19 && this.s) { this.w19 = 1; this.snd.need([...new Set(this.s.cast.map(c => c.voice)), 'cook', 'stu', 'lou', 'gw', 'gm', 'mom', 'dad'].map(w => w + 19)); } };
  const ev0 = pr.ev5; pr.ev5 = function (e, mine) { if (e.k === 'bag19') { this.snd.play('thud', e.i === this.v.me ? [.5, 0] : this.near(e.i)); if (e.i === this.v.me) this.P.buzz(24); return 1; } return ev0.call(this, e, mine); };
  // pick who came for you, then how you say goodbye. Everybody picks alone, and "Nobody today" is as good as any
  pr.bye19 = function (on) {
    if (!on) { if (this.by19) { this.by19.remove(); this.by19 = null; } return; } if (this.by19) return; const B = this.by19 = el('div', 'rn-ask rn-bye on'), send = (w, h) => { B.done = 1; this.P.send({ k: 'bye', w, h }); this.P.buzz(15); B.textContent = ''; B.append(el('p', '', R.BYE[w][1] ? 'They’re on their way over.' : 'Alright. More room for snacks.')); };
    const how = w => { const kin = ['pal', 'mom', 'dad'].includes(R.BYE[w][1]); B.textContent = ''; B.append(el('small', '', R.BYE[w][0]), el('p', '', 'How do you say goodbye?'), el('div', 'rn-op', R.BYEHOW.map(([t, k], i) => kin && k === 'kiss' ? null : btn(t, '', () => send(w, i))).filter(Boolean))); };
    B.append(el('small', '', 'Before you go'), el('p', '', 'Somebody came to say goodbye. Who is it?'), el('div', 'rn-op two', R.BYE.map(([t, k], i) => btn(t, '', () => k ? how(i) : send(i, 2))))); this.box.append(B);
  };
  // breakfast sounds: plates and cups here and there. Outside: birds and nothing else
  const calm = o => { const S = o.snd; if (!S || S.w19) return; S.w19 = 1; const t0 = S.tick; let nx = 0; S.tick = function (dt, s) { const ph = o.s && o.s.ph; if (ph !== 'mess' && ph !== 'lot') return t0.call(S, dt, s); const n = performance.now(); if (n > nx && S.on && !S.o.quiet) { const p = [.3, Math.random() * 1.6 - .8]; if (ph === 'mess') { nx = n + 500 + Math.random() * 1500; const f = 1900 + Math.random() * 2400; S.tone(f, .09, { v: .012, a: .002, t: 'triangle', p }); if (Math.random() < .4) setTimeout(() => { if (!o.dead) S.tone(f * 1.19, .07, { v: .009, a: .002, t: 'triangle', p }); }, 90); } else { nx = n + 2200 + Math.random() * 4500; const f = 2300 + Math.random() * 1500; for (let i = 0; i < 2 + Math.random() * 4; i++) setTimeout(() => { if (!o.dead) S.tone(f * (1 + (i % 2) * .16), .11, { v: .02, a: .02, to: f * 1.25, t: 'sine', p }); }, i * 150); } } const cn = o.v && o.v.cn, gone = cn && cn[0] === 'leave'; return t0.call(S, dt, { ...s, music: gone ? .5 : 0, fear: 0, static: 0, lamps: 0, crickets: 0, water: 0, heli: 0, inside: ph === 'mess' ? 1 : 0, tune: ph === 'mess' ? .10 : gone ? .2 : 0, car: gone ? .5 : 0, sp: gone ? C((cn[1] - 1.6) * 2, 0, 9) : 0 }); }; };
  const tick0 = pr.tick8; pr.tick8 = function (dt, s, v, w, c, U) {
    tick0.call(this, dt, s, v, w, c, U); calm(this); const me = s.ph === 'mess', lt = s.ph === 'lot', cn = v.cn, day = me || lt; if (!day && !this.dy19) return; this.dy19 = day; this.box.classList.toggle('day19', day);
    if (day) { U.tape.value = Math.min(U.tape.value, .18); if (v.T < 1.2) U.dark.value = Math.max(U.dark.value, 1 - Math.max(0, v.T - .2)); this.on = 0; const t = me ? 'Breakfast, downstairs' : 'The parking lot, 9:40'; if (v.T > .8 && v.T < 3.8 && !cn) this.mid('Chapter one', t); else if (this.mt && String(this.mt).startsWith('Chapter one')) this.mid(''); if (cn && cn[0] === 'leave') U.dark.value = Math.max(U.dark.value, C((cn[1] - 10.6) / 1.2, 0, 1)); }
    const b = lt && v.by9; this.bye19(!!(b && b[0] === 1 && !b[1][v.me] && !cn && !this.tv));
  };
})();
