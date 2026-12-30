// Mile 307, on the phone: the secret. Only the one who carries it knows.
'use strict';
(() => {
  const R = globalThis.RN, pr = R.Phone.prototype, G = R.GIFT23, ev0 = pr.ev5, tick0 = pr.tick8, words0 = pr.words5, warm0 = pr.warm;
  pr.words5 = function (id) { return id === 'g_horn' && this.v && this.v.gn === this.v.me ? G.job : words0.call(this, id); };
  pr.ev5 = function (e, mine) {
    const w = this.W; if (e.k === 'gift23') { this.bk23 = {}; if (w) { w.gf23 = { i: e.i, t: w.t }; w.act21 && w.act21(e.i, 'gift23', 0); } const n = (this.s.cast[e.i] || {}).n; if (mine) { this.ev({ k: 'say', w: 'keep', l: 'keep-n1', i: -1 }); this.snd.play('rustle', [.8, 0]); setTimeout(() => !this.dead && this.hint(G.note, 7), 5600); } else setTimeout(() => !this.dead && this.s.ph === 'mess' && this.hint(G.sus(n), 5), 6000); return 1; }
    if (e.k === 'shot23') { this.snd.play('growl', mine ? [1, 0] : [.5, 0]); if (!w || !w.wolf23) this.hint(G.done, 4.5); if (w) { w.wolf23 && w.wolf23(e.i); w.act21 && w.act21(e.i, 'g_shot', 0); } return 1; }
    if (e.k === 'job' && e.s === 'g_horn' && this.gn23 === e.i) return 1; return ev0.call(this, e, mine);
  };
  pr.tick8 = function (dt, s, v, w, c, U) { tick0.call(this, dt, s, v, w, c, U); if (v.gn !== undefined) this.gn23 = v.gn; else if (s.ph === 'dorm') this.gn23 = undefined; const Q = w.sw23; if (Q) { const mine = Q.i === v.me; if (mine) { this.bk9 = Q.t < 1.9 ? 1 : 0; this.lk23 = 1; } if (Q.hit && !Q.snd) { Q.snd = 1; this.snd.play('shot', mine ? [1, 0] : [.7, 0]); this.P.buzz(120); this.hint(G.done, 4.5); } } else if (this.lk23) { this.lk23 = 0; this.bk9 = 0; } if (v.gn !== v.me || v.cn || s.vote || this.tv || this.over.classList.contains('on')) return; const B = this.bk23 = this.bk23 || {}; for (const [ph, T, t] of G.back) if (s.ph === ph && !B[ph] && v.T > T && v.T < T + 25) { B[ph] = 1; this.hint(t, 6); return; } };
  pr.warm = function (n = '') { warm0.call(this, n); const k = n || 1; if (this.s && (k === 1 || k === 4) && !(this.w23 = this.w23 || {})[k]) { this.w23[k] = 1; this.snd.need(k === 1 ? ['keep23'] : [...new Set(this.s.cast.map(c => c.voice + 23))]); } };
})();
