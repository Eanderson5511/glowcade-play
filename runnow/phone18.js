// Mile 307, on the phone: the group chat before the trip, who is who, and a chapter title for the morning.
'use strict';
(() => {
  const R = globalThis.RN, C = R.C, { el, btn, store } = GC, pr = R.Phone.prototype, warm0 = pr.warm;
  pr.warm = function (n = '') { warm0.call(this, n); if (!this.w18 && this.s) { this.w18 = 1; this.snd.need([...new Set(this.s.cast.map(c => c.voice)), 'ra', 'teller'].map(w => w + 18)); } };
  // who is who: what they're good at, and their weak spot
  R.trait18 = (o, i) => { const k = o.v && o.v.k8 ? o.v.k8[i] : undefined, c = o.s.cast[i] || {}, t = R.TRAIT[k ?? R.TWHO[c.who || c.voice] ?? 0] || R.TRAIT[0]; return `${t.n}. Weak spot: ${t.w.toLowerCase()}`; };
  // a message in the group chat: it slides in at the top, like on a real phone
  pr.chat18 = function (i, t) {
    const c = this.s.cast[i]; if (!c) return; if (!this.gc18) { this.gc18 = el('div', 'rn-gc', el('small', '', 'Lake trip')); this.box.append(this.gc18); } const b = el('div', '', el('b', '', c.n), el('span', '', t)); b.style.setProperty('--c', GC.COLORS[c.i % 8].c); this.gc18.append(b); this.gc18.classList.add('on'); while (this.gc18.children.length > 3) this.gc18.children[1].remove(); setTimeout(() => { b.classList.add('bye'); setTimeout(() => b.remove(), 420); }, 5200); this.snd.play('ding', [.35, 0]); this.P.buzz(14); clearTimeout(this.gt18); this.gt18 = setTimeout(() => this.gc18 && this.gc18.classList.remove('on'), 5300);
  };
  const ev0 = pr.ev5; pr.ev5 = function (e, mine) {
    switch (e.k) {
      case 'gchat': { const c = this.s.cast[e.i], L = c && R.CHAT18[c.who || c.voice]; if (L) this.chat18(e.i, L[e.l] || L[0]); return 1; }
      case 'knock': this.snd.play('knock', [.8, 0]); this.P.buzz([12, 90, 12]); return 1;
      case 'sign9': this.snd.play('rustle', mine ? [.8, 0] : this.near(e.i)); if (mine) this.P.buzz(20); return 1;
    } return ev0.call(this, e, mine);
  };
  // how the morning sounds: birds outside, your own song from the little radio, no dark music. The drive starts bright, too
  const calm = o => { const S = o.snd; if (!S || S.w18) return; S.w18 = 1; const t0 = S.tick; let nx = 0; S.tick = function (dt, s) { const ph = o.s && o.s.ph; if (ph === 'dorm') { const d = Math.hypot(o.x - R.DORM[0] - R.DM.radio[0], o.z - R.DORM[1] - R.DM.radio[2]), n = performance.now(); if (n > nx && S.on && !S.o.quiet) { nx = n + 3500 + Math.random() * 7000; const f = 2300 + Math.random() * 1500, p = [.25, Math.random() * 1.6 - .8]; for (let i = 0; i < 2 + Math.random() * 3; i++) setTimeout(() => { if (!o.dead) S.tone(f * (1 + (i % 2) * .16), .11, { v: .018, a: .02, to: f * 1.25, t: 'sine', p }); }, i * 150); } return t0.call(S, dt, { ...s, music: 0, fear: 0, static: 0, lamps: 0, crickets: 0, inside: 1, tune: o.s.done.a_music ? .42 / (1 + d / 5) : 0 }); } if (ph === 'open') return t0.call(S, dt, { ...s, fear: 0, music: (s.music || 0) * C(((o.v && o.v.T) - 13) / 9, 0, 1) }); return t0.call(S, dt, s); }; };
  const tick0 = pr.tick8; pr.tick8 = function (dt, s, v, w, c, U) {
    calm(this); tick0.call(this, dt, s, v, w, c, U); const dm = s.ph === 'dorm', cn = v.cn; if (!dm && !this.dm18) return; this.dm18 = dm || s.ph === 'mess' || s.ph === 'lot';
    if (dm) { U.tape.value = Math.min(U.tape.value, .18); if (v.T < 1.6) U.dark.value = Math.max(U.dark.value, 1 - Math.max(0, v.T - .3) / 1.2); this.on = 0; if (v.T > .8 && v.T < 4.6 && !cn) this.mid('Chapter one', 'Room 207, Saturday morning'); else if (this.mt && String(this.mt).startsWith('Chapter one')) this.mid(''); }
    const day = dm || s.ph === 'mess' || s.ph === 'lot'; if (day && !this.sk18 && this.cap && store.get('runnowdorm', 0)) { this.sk18 = btn('Skip the morning', 'rn-skip s18', () => this.P.send({ k: 'skip18' })); this.box.append(this.sk18); } if (!day && this.sk18) { this.sk18.remove(); this.sk18 = null; } if (!day && s.ph !== 'crew' && !this.sn18) { this.sn18 = 1; store.set('runnowdorm', 1); }
    if (!dm && this.gc18) { this.gc18.remove(); this.gc18 = null; }
  };
})();
