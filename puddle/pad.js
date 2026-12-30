// A real game controller for a game drawn on one page. No other file is needed, so another game can use it too.
//   const pad = new PadPlay({ root, busy(), stick(x, y), press(name, down), spot, first, layers, back, on(yes) }); pad.end();
// busy() false: the player is moving about, and the stick and the buttons go to the game. busy() true: something with buttons is open, so
// the stick moves a bright ring from button to button. The bottom button presses it, the right one goes back.
// spot(x, y, press): for a page without buttons, where the stick moves a star instead. It answers true if it took the move.
'use strict';
(() => {
  const NAME = ['down', 'right', 'left', 'up', 'l1', 'r1', 'l2', 'r2', 'select', 'start', 'l3', 'r3', 'u', 'd', 'l', 'r'], dead = v => { v = +v || 0; const a = Math.abs(v); return a < .24 ? 0 : Math.sign(v) * Math.min(1, (a - .24) / .66); };
  globalThis.PadPlay = class {
    constructor(o) {
      this.o = o; this.was = {}; this.cur = null; this.live = 0; this.rep = 0; this.dir = ''; this.sx = this.sy = 0; this.last = performance.now(); this.touched = e => { if (e.isTrusted) this.off(); }; addEventListener('pointerdown', this.touched, true);
      const go = () => { if (this.dead) return; requestAnimationFrame(go); try { this.poll(); } catch (e) { if (!this.err) console.warn('pad', e); this.err = 1; } }; requestAnimationFrame(go);
    }
    end() { this.dead = 1; removeEventListener('pointerdown', this.touched, true); this.ring(null); }
    off() { if (!this.live) return; this.live = 0; this.ring(null); if (this.o.on) this.o.on(0); }
    static pads() { try { return navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected !== false) : []; } catch (e) { return []; } }
    poll() {
      const n = performance.now(), dt = Math.min(.1, (n - this.last) / 1000), o = this.o; this.last = n; let x = 0, y = 0; const hit = [], up = []; if (document.hidden) return;
      for (const p of PadPlay.pads()) { const w = this.was[p.index] = this.was[p.index] || []; let a = dead(p.axes[0]), b = dead(p.axes[1]); p.buttons.forEach((q, i) => { const on = !!(q.pressed || q.value > .5), k = NAME[i]; if (!k) return; if (on && !w[i]) hit.push(k); if (!on && w[i]) up.push(k); w[i] = on; }); if (w[12]) b = -1; if (w[13]) b = 1; if (w[14]) a = -1; if (w[15]) a = 1; if (Math.hypot(a, b) > Math.hypot(x, y)) { x = a; y = b; } }
      if ((hit.length || x || y) && !this.live) { this.live = 1; if (o.on) o.on(1); } if (!this.live) return; if ((hit.length || x || y) && o.used) o.used(); const busy = o.busy(), mv = x || y;
      if (!busy) { this.ring(null); this.dir = ''; if (mv || this.sx || this.sy) o.stick(x, y); this.sx = x; this.sy = y; for (const k of hit) o.press(k, 1); for (const k of up) o.press(k, 0); return; }
      if (this.sx || this.sy) { o.stick(0, 0); this.sx = this.sy = 0; } if (o.spot && o.spot(x, y, hit, dt)) { this.ring(null); return; }
      // the ring
      if (n - (this.ck || 0) > 200 || hit.length) { this.ck = n; const L = this.all(); if (!L.includes(this.cur)) { this.ring(null); if (!o.shy || !o.shy()) this.ring(this.start(L)); } }
      const d = Math.hypot(x, y) < .45 ? '' : Math.abs(x) > Math.abs(y) ? x > 0 ? 'r' : 'l' : y > 0 ? 'd' : 'u'; if (d !== this.dir) { this.dir = d; this.rep = n + 420; if (d) this.move(d); } else if (d && n > this.rep) { this.rep = n + 190; this.move(d); }
      for (const k of hit) { if (k === 'down') { const c = this.cur; if (!c) { this.ring(this.start(this.all())); if (!this.cur && o.other) o.other(k); } else if (c.tagName === 'INPUT' && c.type !== 'range') c.focus(); else { if (o.tick) o.tick(c); c.click(); this.ck = 0; } } else if (k === 'right') { const b = this.all().find(e => e.matches(o.back)); if (b) { b.click(); this.ck = 0; } else if (o.other) o.other(k); } else if (o.other && !'udlr'.includes(k)) o.other(k); }
    }
    // Every button that can be reached now: nothing lies on top of it, or it is further down a list that scrolls.
    all() {
      const L = [...this.o.root.querySelectorAll('button,input,a[href]')].filter(e => !e.disabled && !e.matches('.pz9') && e.offsetWidth > 4 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).pointerEvents !== 'none'), W = innerWidth, H = innerHeight, top = L.filter(e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > W || y > H) return false; const h = document.elementFromPoint(x, y); return h && (e === h || e.contains(h)); });
      const Y = new Set(top.map(e => e.closest(this.o.layers)).filter(Boolean)); return L.filter(e => top.includes(e) || Y.has(e.closest(this.o.layers)) && this.scr(e));
    }
    scr(e) { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 4 || p.scrollWidth > p.clientWidth + 4)) return true; } return false; }
    start(L) { for (const q of this.o.first || []) { const e = L.find(e => e.matches(q)); if (e) return e; } return L.find(e => !e.matches(this.o.last || '#_')) || null; }
    ring(e) { if (e === this.cur && (!e || e.classList.contains('padring'))) return; if (this.cur) this.cur.classList.remove('padring'); this.cur = e; if (e) { e.classList.add('padring'); const r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth || this.scr(e)) e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } }
    move(d) {
      const L = this.all(), c = this.cur; if (!c || !L.includes(c)) { this.ring(this.start(L)); return; } if (c.type === 'range' && (d === 'l' || d === 'r')) { c.value = +c.value + (d === 'r' ? .1 : -.1); c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); return; }
      const m = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2]; }, [x, y] = m(c), h = d === 'l' || d === 'r', s = d === 'l' || d === 'u' ? -1 : 1; let b = null, q9 = 1e9; for (const e of L) { if (e === c) continue; const [a, f, w, t] = m(e), al = (h ? a - x : f - y) * s, ac = Math.max(0, Math.abs(h ? f - y : a - x) - (h ? t : w) * .6); if (al < 6 || ac > al * 2.2 + 30) continue; const q = al + ac * 2.4; if (q < q9) { q9 = q; b = e; } } if (b) { this.ring(b); if (this.o.step) this.o.step(b); }
    }
  };
})();
