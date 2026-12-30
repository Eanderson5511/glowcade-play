// Mile 307, on the phone: what you did this morning comes back to you, as a text or a thought.
'use strict';
(() => {
  const R = globalThis.RN, pr = R.Phone.prototype, ev0 = pr.ev5, tick0 = pr.tick8, warm0 = pr.warm;
  const show = (o, from, t) => from ? o.text20(from, t) : o.hint(t, 5.5);
  pr.ev5 = function (e, mine) {
    const D = this.did22 = this.did22 || {}; if (e.k === 'job' && mine) D[e.s] = 1; const r = ev0.call(this, e, mine);
    if (e.k === 'job' && e.s === 'photo') { if (D.m_friend || mine) this.pic22 = this.v.T + 7; } if (e.k === 'mooff' && D.d_wear) setTimeout(() => !this.dead && this.hint('It took the tent with it.', 4), 3600);
    if (e.k === 'job' && e.s === 'dial' && D.a_music) setTimeout(() => !this.dead && this.hint('It’s your song from this morning. Then the radio talks over it.', 5), 1500); return r;
  };
  pr.tick8 = function (dt, s, v, w, c, U) {
    tick0.call(this, dt, s, v, w, c, U); const D = this.did22; if (!D || this.tv || v.cn || s.vote || this.over.classList.contains('on')) return; if (s.ph === 'dorm' && v.T < 2 && this.done22) { this.done22 = null; this.did22 = {}; return; } const B = this.done22 = this.done22 || {};
    if (s.ph === 'car' && this.pic22 && v.T > this.pic22) { this.pic22 = 0; if (!B.pic) { B.pic = 1; show(this, 'A friend', R.PIC22); } }
    for (const id in D) for (const q of R.BACK22[id] || []) { const k = id + q[0]; if (B[k] || s.ph !== q[0] || v.T < q[1] || v.T > q[1] + 30) continue; if (q[0] === 'home' && s.live && !s.live[v.me]) continue; B[k] = 1; show(this, q[2], q[3]); return; }
  };
  // the new lines are fetched early
  const W = { 1: ['ra', 'radio', 'clerk'], 2: ['cop'], 3: ['clerk'], 4: ['pilot'] }; pr.warm = function (n = '') { warm0.call(this, n); const k = n || 1; if (W[k] && !(this.w22 = this.w22 || {})[k] && this.s) { this.w22[k] = 1; this.snd.need(W[k].map(w => w + 22)); } };
})();
