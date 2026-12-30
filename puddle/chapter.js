// Princess Adventure: the chapters of The Ten Lights, one on each island. They are read like the books in her library, by Mom or out loud by herself, and then there are a few questions with the page to look back at.
'use strict';
(() => {
  const P = globalThis.PL, rnd = n => Math.floor(Math.random() * n), mix = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = rnd(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  P.TaleGame = Library => class extends Library {
    shelf() { this.n = Math.max(0, this.o.isle); this.Q = P.IS9[this.n]; this.E.classList.add('tale9'); this.mode = 'shelf'; this.open(this.Q.book); }
    end9() { const h = this.had, b = this.b; if (this.me) { h[b.id] = (h[b.id] || 0) + 1; GC.store.set('puddlebooks', h); } this.r = 0; this.ask(1); }
    ask(first) {
      const { el, btn } = GC, [t, O, pg, y] = this.Q.q[this.r]; this.ws = null; this.miss = 0; this.idle = 0; this.stage.textContent = ''; this.stage.className = 'pl-lst asks'; this.dots(this.Q.q.length, this.r); const p = this.look = el('div', 'pl-look' + (this.b.p[pg][0].length > 210 ? ' lng' : ''), P.scene9(this.o.W, this.b.p[pg][1]), el('p', '', this.b.p[pg][0])); this.stage.append(p, el('p', 'pl-rq9', t)); const w = el('div', 'pl-rl long'); this.stage.append(w); this.low9 = w; mix(O).forEach(v => { const b = btn(v, 'pl-ro', () => { if (this.mode !== 'ask') return; this.idle = 0; if (v !== O[0]) { this.miss++; this.snd('tap'); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); p.classList.add('on'); if (this.miss > 1) this.good.classList.add('glow'); return this.say(['ig8']); } P.markOf('isn' + this.n, !this.miss, 3); this.mode = 'why'; this.party(); this.snd('found'); w.textContent = ''; w.className = 'pl-rl why'; this.T9 = 2.4 + y.split(' ').length * .42; const nx = this.good = btn('', 'pl-nxt on', () => { if (this.mode !== 'why') return; this.mode = ''; this.r++; if (this.r < this.Q.q.length) this.ask(); else { this.dots(this.Q.q.length, this.r); this.party(); this.finish({}); } }); nx.append(P.draw2('star', 90)); nx.setAttribute('aria-label', 'Go on'); w.append(el('p', 'pl-ry', y), nx); this.say([`iq${this.n}_${this.r}y`]); }); if (v === O[0]) this.good = b; w.append(b); }); this.mode = 'ask'; this.say([...(first ? ['ig7'] : []), `iq${this.n}_${this.r}`]);
    }
    spot() { return this.mode === 'ask' || this.mode === 'why' ? [0, 0, this.good] : super.spot(); }
    tick() { const i = this.idle; if (this.mode === 'why') { if (i > this.T9) this.good.click(); return; } if (this.mode === 'ask') { if (i > 14 && i % 14 < .5) this.say([`iq${this.n}_${this.r}`]); if (i > 20) { this.look.classList.add('on'); this.good.classList.add('glow'); } if (i > 48) { this.idle = 30; this.good.click(); } return; } super.tick(); }
  };
})();
