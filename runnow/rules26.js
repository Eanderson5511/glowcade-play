// Mile 307: a line is said once, in the moment it belongs to, or not at all. And what happens has a reason.
'use strict';
(() => {
  const R = globalThis.RN, C = R.C, { say, next, later: S, goal, go, EV, people, human, r2 } = R.H9, IN = R.IN9, SC = R.SCRIPT, KEYS = new Set(Object.keys(R.VOICES).filter(v => R.LINES[v + '-m1']));
  const make0 = R.make; R.make = ps => {
    const st = make0(ps), push0 = st.ev.push, said = st.sd26 = {}; st.ev.push = function (e) {
      if (e.k !== 'say') { if (e.k === 'gchat' && e.l) return this.length; return push0.call(this, e); } let l = e.l; if (l === 'radio-j2') l = 'clerk-x1'; const i = l.indexOf('-'), w = l.slice(0, i), k = l.slice(i + 1), T = SC[st.ph] || {};
      if (KEYS.has(w)) { // two friends who tease each other in the morning: one pair, and the same two finish it at the end
        if (/^d[tu]\d$/.test(k) && T.pair) { if (st.pr26 === undefined) st.pr26 = +k[2]; if (+k[2] !== st.pr26 || said[k]) return this.length; said[k] = 1; return push0.call(this, e); }
        let v = T[k]; if (Array.isArray(v)) v = v.find(q => !said[q]); if (!v) return this.length; const q = v === 1 ? k : v, id = q === 'sk8' || q === 'who' ? w + q : q; if (said[id] || !R.LINES[w + '-' + q]) return this.length; said[id] = 1; return push0.call(this, { ...e, l: w + '-' + q }); }
      if (!T[l] || said[l] || !R.LINES[l]) return this.length; said[l] = 1; return push0.call(this, { ...e, w: l === 'clerk-x1' ? 'clerk' : e.w, l });
    }; return st;
  };
  // starting again at a chapter, or after the car went into the river: those words may come again
  const go0 = R.go; const crash0 = IN.crash; IN.crash = st => { if (st.sd26) for (const k of ['hit', 'rv', 'teller-t2', 'teller-t3']) delete st.sd26[k]; return crash0(st); };
  // ---------- what stands on the roof has nothing to do with the story ----------
  const pop0 = IN.pop; IN.pop = st => { st.mo8 = 1; return pop0(st); }; const msg0 = R.msg; R.msg = (st, id, m, cap) => { if (m && m.k === 'bang') return; return msg0(st, id, m, cap); };
  // ---------- the end: they count, like everybody has counted them all night ----------
  const home0 = IN.home; IN.home = st => { home0(st); const L = st.p.filter((p, i) => st.live[i]); S(st, 1.4, () => say(st, L[0], L.length === st.p.length ? 'o7' : 'o8')); };
  // awake, wet, and the penny drops
  const wake0 = IN.wake; IN.wake = st => { wake0(st); S(st, 11.6, () => say(st, next(st), 'salt')); };
  // short scenes stay short now that nobody has to fill them
  Object.assign(R.CINE, { car: 6, cop: 5, tire: 6.4, shop: 6, dark: 5.4, hide: 0, ride26: 9.6, look: 5, up: 5, jail: 6, cover: 5, clue: 5.4, secret: 5, radio: 6 });
})();
