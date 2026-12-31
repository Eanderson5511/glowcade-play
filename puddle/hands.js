// Princess Adventure with a real controller: the stick walks, the bottom button jumps, the left one spins, the right one talks and the top one rides.
'use strict';
(() => {
  const P = globalThis.PL, { el } = GC, S = P.Screen.prototype;
  Object.assign(S, {
    padOn() {
      const star = this.star8 = P.draw2('star', 128); star.className = 'pl-cur'; let cx = 0, cy = 0, on = 0;
      this.pp = new PadPlay({
        root: document.body, layers: '.pl-sheet,.pl-mini,.pl-room,.pl-title,.pl-ask', back: '.pl-shut,.pl-ok,.pl-gno', first: ['.pl-cont', '.pl-mini .pl-go', '.pl-sheet .pl-x,.pl-sheet .pl-spot,.pl-sheet .pl-gn', '.pl-op', '.pl-shr,.pl-it,.pl-num,.pl-tile,.pl-wd,.pl-frd,.pl-pla', '.pl-pick', '.pl-go:not(.dim)', '.pl-b.skip'], last: '.pl-b,.pl-shut',
        on: y => { this.box.classList.toggle('padon', !!y); if (!y) star.remove(); }, used: () => this.touch(), shy: () => !!(this.s && this.s.beat && !this.sheet), busy: () => !!this.sheet || !this.may(), stick: (x, y) => { this.joy = [x, y]; if (x || y) { this.way = []; this.goal = null; } }, step: () => this.snd.play('tap', .4),
        press: (k, dn) => { if (!dn) return; if (k === 'down') this.leap(); else if (k === 'left' || k === 'r2') this.spin(); else if (k === 'right') { if (this.near8) this.talk(); else { const q = this.s.pts.find(q => q[0] === this.nx9) || this.nearest(); if (q) this.toPoint(q[0]); } } else if (k === 'up') { if (this.s.pig || this.near8 && this.near8[0] === 'hug') this.pig(); else this.hopOn(); } else if (k === 'start') this.pause(); else if (k === 'select') this.bWard.click(); else if (k === 'l1' || k === 'r1') this.bEar.click(); },
        other: k => { if (k === 'start') { if (this.sheet) { this.from9 = null; this.shut9(); } else if (this.s.ph === 'dress' || this.ward) { const g = this.pp.all().find(e => e.matches('.pl-go,.pl-cont')); if (g) g.click(); } else if (!this.s.beat && !this.mini) this.pause(); } else if (k === 'l1' || k === 'r1') this.bEar.click(); else if (this.s && this.s.ph === 'party' && !this.mini) this.dance(this.W.w * (.2 + Math.random() * .6), this.W.h * (.45 + Math.random() * .4)); },
        // The games that are one big picture.
        spot: (x, y, hit, dt) => {
          const m = !this.sheet && (this.mini || this.fight || this.ride), A = hit.includes('down'); if (!m || !m.down || !m.c) { if (on) { star.remove(); on = 0; } return false; }
          if (m.G9) { if (hit.some(k => k === 'right' || k === 'up')) m.come(); if (A || hit.includes('left')) { const b = m.balls.filter(b => !b.no && b.X !== undefined), H = m.G9.filter(q => !q.f && q.t > 0).sort((p, q) => (q.x - p.x) * (x || .001)); if (m.star) m.down(m.w / 2, m.h * .3, 1); else if (b.length) m.down(b[0].X, b[0].Y, 1); else if (H.length) m.down(...m.gx(H[Math.abs(x) > .3 ? 0 : H.length > 1 ? Math.random() * H.length | 0 : 0]), 1); } return true; }
          if (m.L || m.steer) { if (A && m.hop) m.hop(); if (x || y) m.down(m.w * (.5 + x * .4), m.h * (.6 + y * .26)); return true; } if (!m.at) { if (A) m.down(m.w / 2, m.h / 2, 1); return true; }
          if (!on) { on = 1; cx = m.w / 2; cy = m.h / 2; } if (star.parentNode !== m.E) m.E.append(star); const v = Math.min(m.w, m.h) * .95 * dt; cx = Math.max(0, Math.min(m.w, cx + x * v)); cy = Math.max(0, Math.min(m.h, cy + y * v)); star.style.transform = `translate(${cx - 32}px,${cy - 32}px)`; if (A || x || y) m.down(cx, cy, A ? 1 : 0); return true;
        }
      });
    },
    padHelp() { return el('p', 'pl-ph', 'Game controller: pair it with this phone or computer, then press any button. The stick walks. The bottom button jumps, the left one spins, the right one talks, the top one rides, and Start opens the menu.'); }
  });
})();
