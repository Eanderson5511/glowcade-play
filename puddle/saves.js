// Princess Adventure: four places to keep a game, so everybody in the family can have an adventure of their own. Kept on the phone or the screen where the game runs, and nowhere else.
// The one in use saves by itself. A game from before there were places is in the first one.
'use strict';
(() => {
  const P = globalThis.PL = globalThis.PL || {}, N = 4, real = d => !!(d && (d.ph || d.wins || d.coins || (d.own || []).length));
  P.SPOTS = N;
  P.Saves = class {
    constructor(store) {
      this.store = store; const q = store.get('puddleslots', null), old = store.get('puddlesave', null), ok = q && Array.isArray(q.L); this.L = Array.from({ length: N }, (_, i) => ok && q.L[i] && q.L[i].d ? q.L[i] : null); this.cur = ok ? Math.max(0, Math.min(N - 1, q.cur | 0)) : 0;
      // An older version of the page knows only one place. If it was used in between, its game is the newer one.
      if (real(old) && JSON.stringify(old) !== JSON.stringify((this.L[this.cur] || {}).d)) this.L[this.cur] = { d: old, t: Date.now() }; this.j = JSON.stringify(this.save);
    }
    get save() { const q = this.L[this.cur]; return q ? q.d : null; }
    write() { this.n = (this.n || 0) + 1; this.store.set('puddleslots', { v: 1, cur: this.cur, L: this.L }); this.store.set('puddlesave', this.save); }
    // Called all the time while somebody plays.
    keep(d) { const j = JSON.stringify(d); if (!d || j === this.j) return; this.j = j; this.L[this.cur] = { d, t: Date.now() }; this.write(); }
    put(i, d) { if (!d) return; this.cur = i; this.j = ''; this.keep(d); }
    use(i) { this.cur = i; this.j = JSON.stringify(this.save); this.write(); }
    clear(i) { this.L[i] = null; }
    free() { return this.L.findIndex(q => !q || !real(q.d)); }
    // For the menu: [in use, how far from 0 to 5, coins, clothes, when], or 0 for an empty place.
    list() { if (this.ln === this.n && this.lq) return this.lq; this.ln = this.n; const end = P.PH.indexOf('party'); return this.lq = this.L.map((q, i) => { if (!q || !real(q.d)) return i === this.cur ? 1 : 0; const d = q.d, f = P.fit(d.fit, d.own), k = d.wins ? 5 : Math.min(5, Math.max(0, Math.floor(P.PH.indexOf(d.ph) / end * 5))); return [i === this.cur ? 1 : 0, k, d.coins | 0, [f.o, f.c, f.h, f.hat, f.back, f.heart, f.scarf, f.pin, f.ride], Math.floor((q.t || 0) / 864e5)]; }); }
  };
})();
