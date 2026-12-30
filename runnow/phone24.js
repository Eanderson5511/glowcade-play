// Mile 307, on the phone: the pieces of later parts are made ready while nothing much moves.
'use strict';
(() => {
  const R = globalThis.RN, now = () => performance.now(), pr = R.Phone.prototype, load0 = pr.load, EASY = { crew: 2, dorm: 1, mess: 1, lot: 1, car: 1, open: 1, walk: 1, gas: 1, take: 1 };
  pr.load = async function (light) {
    const r = await load0.call(this, light), w = this.W; if (!w || light || !w.warm24 || this.tm24 === w) return r; this.tm24 = w; let f = 0, last = 0, rest = 0;
    const go = t => { const gap = t - last; last = t; if (gap > 45) rest = Math.max(rest, Math.min(40, gap / 12)); rest--; if (this.dead || this.W !== w) return; const s = this.s, n = s && !(this.v && this.v.cn) ? EASY[s.ph] : 0; f++; if (n && !document.hidden && !this.cst && rest <= 0 && f % (n > 1 ? 2 : 3) === 0) w.warm24(n); if (!(w.ah15 > 40 && !(w.q24 || []).length)) requestAnimationFrame(go); }; requestAnimationFrame(go);
    // the friends are put together in the crew room as well, one after the other, once nobody has changed them for a moment
    const same = []; const make = () => {
      if (this.dead || this.W !== w) return; const s = this.s; let nap = 500; if (s && s.ph !== 'crew' && w.P.length) return void setTimeout(make, 3000);
      if (s && s.ph === 'crew' && !this.cst && !document.hidden && s.cast && s.cast.length) {
        const n = now(), key = c => JSON.stringify([c.who, c.spec]), me = this.v ? this.v.me : 0; s.cast.forEach((c, i) => { const k = key(c); if (!same[i] || same[i][0] !== k) same[i] = [k, n]; });
        const ready = i => w.P[i] && w.P[i].key9 === same[i][0], calm = i => n - same[i][1] > (i === me ? 2500 : 900); let i = -1; for (let q = 0; q < s.cast.length; q++) if (w.P[q] && !ready(q) && calm(q)) { i = q; break; } if (i < 0 && w.P.length < s.cast.length && calm(w.P.length)) i = w.P.length;
        if (i >= 0) { const c = R.specOf(s.cast[i]), old = w.P[i], t0 = performance.now(); if (old) old.build(c); else { w.P[i] = new R.Person(w.S, w.li, c); w.P[i].t = i * 7.3; } const p = w.P[i]; p.key9 = same[i][0]; p.who = s.cast[i].who; p.g.visible = false; nap = Math.max(500, Math.min(5000, (performance.now() - t0) * 4)); }
      }
      setTimeout(make, nap);
    }; setTimeout(make, 900); return r;
  };
})();
