// Shared by the big screen and the phones: the game list, the score strip and the connection.
'use strict';
GC.VERSION = '0.6.0'; GC.games = []; GC.only = document.documentElement.hasAttribute('data-only'); // a page with a few chosen games on it: no game maker, and made games wait in this browser
(() => {
  const { setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance, Date } = GC.raw;
  const A = GC.art, H = GC.hud = {};
  H.chip = (g, t, hot) => { if (H.off) return; g.save(); A.text(g, t, -999, -999, 27); const w = Math.max(120, g.measureText(t).width + 44); g.fillStyle = hot ? '#ff5a4e' : 'rgba(10,14,24,.72)'; A.rr(g, 24, 16, w, 56, 28); g.fill(); A.text(g, t, 24 + w / 2, 46, 27); H.cw = w; g.restore(); };
  H.scores = (g, ps, val, sub) => { if (H.off) return; const n = ps.length, x0 = 390, W = 1190, w = Math.min(260, W / n), top = Math.max(...ps.map(p => parseFloat(val(p)) || 0)); g.save(); ps.forEach((p, k) => { const x = x0 + (W - w * n) + k * w, lead = top > 0 && (parseFloat(val(p)) || 0) === top, s = sub && sub(p); g.fillStyle = lead ? 'rgba(255,181,46,.95)' : 'rgba(10,14,24,.72)'; A.rr(g, x + 4, 14, w - 8, 60, 30); g.fill(); A.glim(g, x + 36, 46, 19, p.i, { glow: 0 }); const c = lead ? '#22160a' : '#fff6e3', wide = w > 200; A.text(g, String(val(p)), s ? x + 64 : x + w / 2 + 22, s ? 34 : 46, s ? 24 : 28, { c, al: s ? 'left' : 'center', max: w - 80 }); if (s) A.text(g, s, x + 64, 58, wide ? 18 : 16, { c, al: 'left', body: 1, w: 700, max: w - 78 }); }); g.restore(); };
  H.banner = (g, t, k = 1) => { if (H.off) return; k = GC.clamp(k, 0, 1); g.save(); g.translate(800, 470); g.scale(.7 + .3 * k, .7 + .3 * k); g.globalAlpha = k; g.fillStyle = 'rgba(10,14,24,.82)'; A.rr(g, -640, -84, 1280, 168, 84); g.fill(); A.text(g, t, 0, 4, 62, { max: 1160, c: '#ffd98a' }); g.restore(); };
  // Fit the 1600x900 picture into any canvas, letting backgrounds run past the edges.
  GC.fit = (cv, cap = 1920) => { const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, cap / Math.max(1, Math.max(r.width, r.height * 16 / 9))), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const z = Math.min(w / 1600, h / 900); return { z, x: (w - 1600 * z) / 2, y: (h - 900 * z) / 2, w, h }; };
  GC.paint = (cv, game, s, fx, cap) => { const g = cv.getContext('2d'), f = GC.fit(cv, cap), sh = fx.shake * 13; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0a1018'; g.fillRect(0, 0, f.w, f.h); g.setTransform(f.z, 0, 0, f.z, f.x + Math.sin(fx.t * 91) * sh * f.z, f.y + Math.cos(fx.t * 77) * sh * f.z); game.draw(g, s, fx); fx.draw(g); g.setTransform(1, 0, 0, 1, 0, 0); };

  // Connection to the console's relay. Text frames: a letter, then the payload (see README).
  class Net {
    constructor() { this.on = {}; this.want = true; this.tries = 0; this.up = false; this.rtt = 0; }
    open() {
      if (!this.want) return; let w; try { w = this.ws = GC.socket(); } catch (e) { return this.again(); } const self = this; this.last = Date.now();
      w.onopen = () => { self.tries = 0; self.up = true; self.on.open && self.on.open(); clearInterval(self.beat); let tick = Date.now(); self.beat = setInterval(() => { const n = Date.now(), late = n - tick - 2000; tick = n; if (late > 400) self.last += late; /* this page stood still itself */ if (n - self.last > 9000) { try { w.close(); } catch (e) { } self.lost(w); return; } self.t0 = performance.now(); self.raw('P'); }, 2000); };
      w.onmessage = e => { self.last = Date.now(); const k = e.data[0], b = e.data.slice(1); if (k === 'P') { self.rtt = Math.round(performance.now() - self.t0); return; } self.on.frame && self.on.frame(k, b); };
      w.onclose = w.onerror = () => self.lost(w);
    }
    lost(w) { if (w !== this.ws) return; this.ws = null; clearInterval(this.beat); if (this.up) { this.up = false; this.on.down && this.on.down(); } this.again(); }
    again() { if (!this.want) return; clearTimeout(this.tm); this.tm = setTimeout(() => this.open(), Math.min(3000, 250 * 2 ** this.tries++)); }
    wake() { if (this.want && (!this.ws || this.ws.readyState > 1 || Date.now() - this.last > 5000)) { const o = this.ws; this.ws = null; this.up = false; if (o) try { o.close(); } catch (e) { } this.tries = 0; clearTimeout(this.tm); this.open(); } }
    raw(t) { if (this.ws && this.ws.readyState === 1) { this.ws.send(t); return true; } return false; }
    get busy() { return this.ws ? this.ws.bufferedAmount : 0; }
    stop() { this.want = false; this.on = {}; clearTimeout(this.tm); clearInterval(this.beat); if (this.ws) try { this.ws.close(); } catch (e) { } }
  }
  GC.Net = Net; GC.wsUrl = () => (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
  GC.store = { get(k, d) { try { const v = localStorage.getItem('gc.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('gc.' + k, JSON.stringify(v)); } catch (e) { } } };
  GC.el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids.flat()) if (k != null && k !== false) e.append(k); return e; };
  // Ask for all files of a game at once. They still run one after another, in their order, but nobody waits for each trip to the page and back.
  const asked = {}; GC.ahead = urls => { const t = document.createElement('link'); if (!t.relList || !t.relList.supports || !t.relList.supports('preload')) return; for (const u of urls) if (!asked[u]) { asked[u] = 1; const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = u; document.head.append(l); } };
  GC.btn = (t, cls, fn) => { const b = GC.el('button', cls, t); b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); fn(e); }); return b; };
  GC.face = (i, px, o = {}) => { const c = document.createElement('canvas'), d = Math.min(3, window.devicePixelRatio || 1); c.width = c.height = px * d; c.style.width = c.style.height = px + 'px'; c.className = 'face'; const g = c.getContext('2d'); g.scale(d, d); A.glim(g, px / 2, px * .6, px * .3, i, { glow: 0, t: 1, ...o }); return c; };
})();
