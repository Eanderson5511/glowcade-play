// The big screen: it looks through one player's eyes at a time, plays the music and the voices, and shows every film.
'use strict';
(() => {
  const R = globalThis.RN, { el } = GC, C = R.C, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), now = () => R.vt ?? performance.now(), KEEP = 13000;
  R.TV = class extends R.Phone {
    constructor(st, base) { super({ ...R.view(st, st.p[0].id, 0), own: 1 }, { send() { }, buzz() { }, opt: {} }, base); this.st9 = st; this.box.classList.add('tv'); this.who9 = el('div', 'rn-who'); this.box.append(this.who9); this.set = { ...this.set, gate: 1, calm: 0 }; this.cut9 = 0; }
    input() { this.F = { mv: null, lk: null, mx: 0, my: 0 }; this.keys = new Set(); }
    tell() { } save() { } drawAsk() { this.card.classList.remove('on'); } leaning(dt, s, v, w) { const q = v.ps[v.me]; w.lean9 = 0; } catch9() { } drive() { } uses(dt) { this.a = .3 * Math.sin(this.t9 || 0); this.t9 = (this.t9 || 0) + dt * .4; }
    // whose eyes: people first, somebody new every little while, and never in the middle of a scare
    pick() {
      const st = this.st9, L = st.p.map((p, i) => i).filter(i => !st.p[i].bot && !st.p[i].gone), all = L.length ? L : st.p.map((p, i) => i), n = now(); if (this.only !== undefined && all.includes(this.only)) { if (this.me9 !== this.only) { this.me9 = this.only; this.snap = 1; } return this.me9; }
      if (this.me9 === undefined || !all.includes(this.me9) || n > this.cut9 && !(this.fear > .3)) { const k = all.indexOf(this.me9); this.me9 = all[(k + 1) % all.length]; this.cut9 = n + KEEP; this.snap = 1; } return this.me9;
    }
    // called by the host about ten times a second
    drawGoal() {
      const s = this.s, J = s.jb; if (!J || R.FILM9[s.ph] && s.ph !== 'grave') return super.drawGoal(); const t = J.k + JSON.stringify(J.L); if (t === this.gg) return; this.gg = t; const E = this.goal; E.textContent = ''; E.append(el('small', '', J.k === 'secret' ? 'Everybody has a secret job' : 'Everybody has a job'), el('b', '', R.JOB[J.k][0]), el('div', 'rn-jl', J.L.map(j => { const c = s.cast[j[1]] || { n: '', i: 0 }, d = el('p', j[2] ? 'on' : '', el('i'), el('em', '', c.n), J.k === 'secret' && !j[2] ? 'is up to something' : this.words5(j[0])[0]); d.style.setProperty('--c', GC.COLORS[c.i % 8].c); return d; }))); E.classList.add('on', 'jb'); this.h5 = 1;
    }
    jobTick() { } see() { if (this.dead) return; if (this.W && this.W.L.test) this.W.L.test.nodraw = !!this.full9 || !!(window.RN_TEST && RN_TEST.nodraw); const i = this.pick(), p = this.st9.p[i]; if (!p) return; const u = R.view(this.st9, p.id, 0), was = this.s; u.own = 1; u.put = null; this.up(u); if (this.who8 !== p.n + i) { this.who8 = p.n + i; this.who9.textContent = ''; this.who9.append(el('small', '', 'You are looking through the eyes of'), el('b', '', p.n)); this.who9.style.setProperty('--c', GC.COLORS[p.i % 8].c); } if (was && was.ph !== this.s.ph) { this.cut9 = Math.max(this.cut9, now() + 7000); this.snap = 1; } }
    // your eyes are over there: follow them
    follow(dt) { const q = this.v.ps[this.v.me]; if (!q) return; const far = Math.hypot(q[0] - this.x, q[1] - this.z) > 5 || this.snap, k = far ? 1 : Math.min(1, dt * 7), x0 = this.x, z0 = this.z; this.snap = 0; this.x += (q[0] - x0) * k; this.z += (q[1] - z0) * k; this.a = far ? q[2] : wrap(this.a + wrap(q[2] - this.a) * Math.min(1, dt * 6)); this.p += ((q[3] || 0) - this.p) * (far ? 1 : Math.min(1, dt * 6)); this.tor = q[4]; const d = far ? 0 : Math.hypot(this.x - x0, this.z - z0); this.sp += ((far ? 0 : d / Math.max(.001, dt)) - (this.sp || 0)) * Math.min(1, dt * 6) || 0; this.step += Math.min(.4, d * 1.1); return d; }
    move(dt, s) { this.sp = this.sp || 0; const b = this.step; this.follow(dt); if (Math.floor(b) !== Math.floor(this.step)) this.snd.step(s.ph === 'maze' || s.ph === 'manor' || R.inShop(R.st9, this.x, this.z) ? 'in' : 'road', [.6, 0], .75); }
    along(dt, W9) { this.sp = this.sp || 0; const o0 = this.ro, d = this.follow(dt); [this.rs, this.ro] = W9.of(this.x, this.z); this.a = W9.a(this.rs); this.vs = (this.vs || 0) + (d / Math.max(.001, dt) - (this.vs || 0)) * Math.min(1, dt * 3); const v = o0 === undefined || Math.abs(this.ro - o0) > 2 ? 0 : C((this.ro - o0) / Math.max(.001, dt) / 5, -1, 1); this.rv9 = (this.rv9 || 0) + (v - (this.rv9 || 0)) * Math.min(1, dt * 4); this.jy = 0; this.dn = 0; this.back = 0; }
    sprint(dt) { this.along(dt, R.wood); } ride(dt) { this.along(dt, R.trail); }
    gate() { } lobby() { const L = this.lob; if (this.s.ph !== 'crew' || !this.W) return; L.classList.remove('gone'); this.pg = 'tv'; L.textContent = ''; L.dataset.p = 'tv'; this.lg = ''; this.crew9 = el('div', 'rn-crew'); L.append(el('div', 'rn-tvl', el('small', '', 'Scary game, for grown-ups'), el('h1', '', R.TITLE), el('p', '', 'Pick your person on your phone, then get in the car.'), this.crew9)); this.lobSync(); }
    lobSync() { if (!this.crew9) return; const P = this.s.cast, g = JSON.stringify(P.map(c => [c.n, c.ok, c.bot])); if (g === this.lg) return; this.lg = g; this.crew9.textContent = ''; for (const c of P) if (!c.bot) { const b = el('span', c.ok ? 'on' : '', el('b', '', c.n), el('i', '', c.ok ? 'in the car' : 'packing')); b.style.setProperty('--c', GC.COLORS[c.i % 8].c); this.crew9.append(b); } const k = P.filter(c => c.bot).length; if (k) this.crew9.append(el('span', 'bots', k === 1 ? 'and one friend played by the game' : `and ${k} friends played by the game`)); }
    hint() { } menu() { } push() { } preview() { }
  };
})();
