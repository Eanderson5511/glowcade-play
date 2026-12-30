// Princess Adventure: what the little games in the magical wood have in common: a way out, stars for each step, a friend who asks, questions for later years, and confetti. Each game only brings its own steps and pictures.
'use strict';
(() => {
  const P = globalThis.PL, PI = Math.PI, C = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = n => Math.floor(Math.random() * n), mix = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = rnd(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; }, INK = '#4a2f94', HUE = ['#ff6f9f', '#ffb52e', '#4fb86a', '#3f9fe8', '#a86fe4'];
  const rr = (g, c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, poly = (g, c, ...q) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); g.fill(); }, line = (g, c, w, ...q) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.stroke(); }, arc = (g, c, w, x, y, r, a, b) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  // a pair of big friendly eyes that blink
  const look = (g, x, y, d, r, t, jo) => { for (const e of [-1, 1]) { if (jo) { arc(g, '#33254f', r * .38, x + e * d, y + r * .2, r * .6, PI + .3, -.3); continue; } const b = t % 3.3 < .12 ? .12 : 1; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + e * d, y, r, r * 1.12 * b, 0, 0, 7); g.fill(); g.fillStyle = '#33254f'; g.beginPath(); g.ellipse(x + e * d * .94, y + r * .05, r * .6, r * .72 * b, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + e * d * .94 + r * .2, y - r * .22, r * .2, r * .22 * b, 0, 0, 7); g.fill(); } };
  P.H9 = { C, rnd, mix, rr, poly, line, arc, look, INK, HUE };
  P.Base9 = Paint => class extends Paint {
    // key: its name in the game, p: how its voice lines begin, Q: the questions for later years, [level][number]
    constructor(bx, o, key, p, Q) { super(bx, o, key + '9'); const GC = globalThis.GC; this.key = key; this.p9 = p; this.Q9 = Q || []; this.t = 0; this.fx = []; this.i = 0; this.plan = []; this.mode = 'hi'; this.lv = C(P.levelOf(key), P.levelOf('sky'), P.levelOf('sky') + 1); this.ql = Math.min(12, this.lv); this.seen = GC.store.get('puddle' + key, null) || {}; this.X = GC.btn('', 'pl-kx', () => { this.o.snd.play('tap'); this.finish(); }); this.X.setAttribute('aria-label', 'Close'); this.X.append(P.draw2('feet', 72)); this.E.append(this.X); }
    // the steps of this visit; when she is older, two questions come first
    open(L, n = 2) { const q = this.Q9[this.ql]; this.plan = q ? [...mix(q.map((_, i) => i)).slice(0, 2).map(i => ['q', i]), ...L.slice(0, n)] : L; this.dots(this.plan.length, 0); this.say([this.p9 + (this.seen.n ? 'h' : '0')], () => this.begin()); }
    // the two things she has done least
    least(K, n) { return mix(K).sort((a, b) => (this.seen[a] || 0) - (this.seen[b] || 0)).slice(0, n); }
    did(k) { this.seen[k] = (this.seen[k] || 0) + 1; }
    wide() { return this.w > this.h; }
    get u() { return Math.min(this.w, this.h * .72) / 390; }
    get live9() { return !/^(hi|yes|bye)$/.test(this.mode); }
    begin() { if (this.mode === 'bye') return; const s = this.plan[this.i]; this.kd = s[0]; this.idle = 0; this.miss = 0; this.sh = null; this.dots(this.plan.length, this.i); this.op = this.t; if (this.kd === 'q') { this.q = this.Q9[this.ql][s[1]]; this.an9 = this.q[1]; this.O = mix(this.q.slice(1)); this.mode = 'ask'; } else { this.mode = this.kd; this.set(s); } this.tell(1); }
    tell(first) { this.kd === 'q' ? this.say([`${this.p9}z${this.ql}_${this.plan[this.i][1]}`]) : this.say(this.ask9(first)); }
    qopts() { const w = this.w, h = this.h; return this.wide() ? [0, 1, 2].map(i => [w * (.25 + i * .26), h * .86, w * .245, h * .17]) : [0, 1, 2].map(i => [w / 2, h * (.625 + i * .096), w * .86, h * .082]); }
    // three cards in a row, or on the side when the screen is wide
    three(n = 3) { const w = this.w, h = this.h, s = this.wide() ? Math.min(w * .15, h * .27) : Math.min(w * .3, h * .17); return Array.from({ length: n }, (_, i) => this.wide() ? [w * .885, h * (.21 + i * .295), s * 1.1, s] : [w / 2 + (i - (n - 1) / 2) * s * 1.07, h * .8, s, s]); }
    opts() { return this.kd === 'q' ? this.qopts() : this.three(this.O ? this.O.length : 3); }
    hit(L, x, y, k = 1) { return L.findIndex(q => Math.abs(q[0] - x) < q[2] * .53 * k && Math.abs(q[1] - y) < q[3] * .54 * k); }
    // picking one of the cards: wrong gives a hint and another try, never a buzzer
    pick9(x, y, yes, no) { const L = this.opts(), i = this.hit(L, x, y); if (i < 0) return; if (this.O[i] !== this.an9) { this.miss++; this.sh = [i, this.t]; this.o.snd.play('tap'); this.say(no ? no(this.O[i]) : [this.p9 + 'n']); return; } this.mark9(); this.win(L[i], yes ? yes(this.O[i]) : ['yes' + (1 + rnd(3))]); }
    mark9() { P.markOf(this.key, !this.miss, 3); }
    down(x, y, tap) { this.idle = 0; if (!this.live9) return; if (this.kd === 'q') { if (tap) this.pick9(x, y); return; } this.touch9(x, y, tap); }
    win(q, V) { this.mode = 'yes'; this.party9(q[0], q[1]); this.party(); this.o.snd.play('found'); const t = this.say(V); this.after(t + .45, () => this.go9()); }
    go9() { this.i++; this.dots(this.plan.length, this.i); if (this.i >= this.plan.length) this.bye(); else this.begin(); }
    bye() { this.mode = 'bye'; this.seen.n = (this.seen.n || 0) + 1; GC.store.set('puddle' + this.key, this.seen); this.party(); const t = this.say([this.p9 + '9']); this.after(Math.max(3, t + .4), () => this.finish()); }
    party9(x, y, n = 18) { for (let i = 0; i < n; i++) { const a = i / n * 7; this.fx.push({ x, y, vx: Math.cos(a) * (70 + i % 4 * 45), vy: Math.sin(a) * (70 + i % 3 * 50) - 80, c: HUE[i % 5], t: 0 }); } }
    spot() { if (!this.live9) return null; if (this.kd === 'q' || this.mode === 'ask') return this.opts()[this.O.indexOf(this.an9)].slice(0, 2); return this.spot9(); }
    tick() { const i = this.idle; if (i < 9 || i % 10 > .4 || !this.live9) return; if (i > 18) this.miss = Math.max(this.miss, 2); this.tell(); }
    // --- painting
    txt(g, s, x, y, z, c = INK, max = 9e9) { g.font = `800 ${z}px Figtree,sans-serif`; const w = g.measureText(s).width; if (w > max) g.font = `800 ${z * max / w}px Figtree,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y + z * .05); }
    // a long answer goes on two lines instead of getting tiny
    two(g, s, x, y, z, c, max) { g.font = `800 ${z}px Figtree,sans-serif`; const W = s.split(' '); if (g.measureText(s).width < max * 1.12 || W.length < 3) return this.txt(g, s, x, y, z, c, max); let b = 1, d = 1e9; for (let i = 1; i < W.length; i++) { const q = Math.abs(W.slice(0, i).join(' ').length - W.slice(i).join(' ').length); if (q < d) { d = q; b = i; } } this.txt(g, W.slice(0, b).join(' '), x, y - z * .5, z * .9, c, max); this.txt(g, W.slice(b).join(' '), x, y + z * .52, z * .9, c, max); }
    card(g, x, y, w, h, c, r = 22) { rr(g, 'rgba(40,30,60,.25)', x - w / 2, y - h / 2 + 5, w, h, r); rr(g, c, x - w / 2, y - h / 2, w, h, r); }
    // the cards with what can be picked; f paints one of them in a square of size s round 0, 0
    cards(g, f, bg = '#fffaf0') { if (!this.O) return; const t = this.t, jo = this.mode === 'yes'; this.opts().forEach(([a, b, c, d], i) => { const o = this.O[i], ok = o === this.an9, sh = this.sh && this.sh[0] === i && t - this.sh[1] < .4 ? Math.sin((t - this.sh[1]) * 50) * 6 : 0; if (ok && (jo || this.miss > 1)) this.card(g, a, b, c + 10, d + 10, '#ffcf2e', 26); g.globalAlpha = jo && !ok ? .45 : 1; this.card(g, a + sh, b, c * (this.kd === 'q' ? .98 : 1), d * (this.kd === 'q' ? .98 : 1), this.kd === 'q' ? '#fff' : bg, 22); if (this.kd === 'q') this.two(g, o, a + sh, b, Math.min(d * .4, 25), ['#d8437c', '#2f7fc4', '#3f8f4c'][i], c * .92); else { g.save(); g.translate(a + sh, b + (ok && jo ? Math.sin(t * 9) * 4 : 0)); f(g, o, d * .92); g.restore(); } g.globalAlpha = 1; }); }
    // the question of an older year, with the friend above it
    quiz(g, w, h) { const wide = this.wide(), cy = h * (wide ? .45 : .385), cw = wide ? w * .72 : w * .9; this.who(g, w * .5, wide ? h * .15 : h * .185, (wide ? 88 : 120) * this.u, this.t, this.mode === 'yes'); this.card(g, w / 2, cy, cw, wide ? h * .34 : h * .21, '#fffaf0', 26); const z = wide ? h * .068 : 24; g.font = `800 ${z}px Figtree,sans-serif`; const L = ['']; for (const v of this.q[0].split(' ')) { const p = L[L.length - 1] ? L[L.length - 1] + ' ' + v : v; if (g.measureText(p).width > cw * .88 && L[L.length - 1]) L.push(v); else L[L.length - 1] = p; } L.forEach((q, i) => this.txt(g, q, w / 2, cy + (i - (L.length - 1) / 2) * z * 1.25, z)); this.cards(g); }
    draw(g, dt, w, h) {
      this.t += dt; this.back(g, w, h); if (this.mode === 'hi' || this.mode === 'bye') this.hello(g, w, h, this.mode === 'bye'); else if (this.kd === 'q') this.quiz(g, w, h); else this.paint(g, dt, w, h);
      for (const f of this.fx) { f.t += dt; f.vy += 260 * dt; f.x += f.vx * dt; f.y += f.vy * dt; g.globalAlpha = C(1 - f.t / .9); g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.r || 7, 0, 7); g.fill(); } g.globalAlpha = 1; this.fx = this.fx.filter(f => f.t < .9);
    }
    hello(g, w, h, jo) { this.who(g, w / 2, h * (this.wide() ? .56 : .48), 250 * this.u, this.t, jo); }
  };
})();
