// Glowcade drawing kit: the Glims (player characters), glow, particles and shared shapes. Everything is drawn in code.
'use strict';
const GC = window.GC = window.GC || {};
GC.W = 1600; GC.H = 900; GC.TAU = Math.PI * 2;
GC.COLORS = [
  { n: 'Ember', c: '#ff5a4e', d: '#b3222b', l: '#ffc2a8' }, { n: 'Honey', c: '#ffb52e', d: '#c26a00', l: '#ffedb0' },
  { n: 'Lime', c: '#93e043', d: '#3f8f1c', l: '#e6ffb8' }, { n: 'Lagoon', c: '#22dcb4', d: '#0b8574', l: '#bffff0' },
  { n: 'Sky', c: '#3db4ff', d: '#1463b8', l: '#c4ebff' }, { n: 'Berry', c: '#9d7bff', d: '#5232b8', l: '#e0d4ff' },
  { n: 'Candy', c: '#ff74c4', d: '#b52a80', l: '#ffd6ee' }, { n: 'Cloud', c: '#f4ead6', d: '#a08d70', l: '#ffffff' }];
GC.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
GC.lerp = (a, b, t) => a + (b - a) * t;
GC.rnd = (a, b) => a + Math.random() * (b - a);
GC.pick = a => a[Math.floor(Math.random() * a.length)];
GC.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
GC.r1 = v => Math.round(v * 10) / 10;
GC.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
GC.FONT = '"Unbounded", "Trebuchet MS", sans-serif'; GC.BODY = '"Figtree", "Segoe UI", sans-serif';
// A small repeatable random, so scenery looks the same on every screen.
GC.seed = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const A = GC.art = {};
const sprites = {};
A.sprite = (key, w, h, fn) => { let s = sprites[key]; if (!s) { const ks = Object.keys(sprites).filter(k => k.startsWith('bgdream')); if (ks.length > 4 && key.startsWith('bgdream')) delete sprites[ks[0]]; s = sprites[key] = document.createElement('canvas'); s.width = w; s.height = h; fn(s.getContext('2d'), w, h); } return s; };
// Scenery that never changes is drawn once and reused. It covers extra room around the 1600x900 picture for wide and tall screens.
A.bg = (g, key, fn, z = .62) => { const s = A.sprite('bg' + key, Math.round(2800 * z), Math.round(1700 * z), c => { c.scale(z, z); c.translate(600, 400); fn(c); }); g.drawImage(s, -600, -400, 2800, 1700); };
A.rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
A.mix = (h1, h2, t) => { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), m = s => Math.round(GC.lerp(a >> s & 255, b >> s & 255, t)); return '#' + (1 << 24 | m(16) << 16 | m(8) << 8 | m(0)).toString(16).slice(1); };
A.glow = (g, x, y, r, color, a = 1) => {
  const s = A.sprite('glow' + color, 128, 128, (c) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, A.rgba(color, .85)); q.addColorStop(.35, A.rgba(color, .32)); q.addColorStop(1, A.rgba(color, 0)); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.restore();
};
A.shadow = (g, x, y, rx, ry, a = .35) => {
  const s = A.sprite('shadow', 64, 64, c => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.6, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
  g.save(); g.globalAlpha *= a; g.drawImage(s, x - rx, y - ry, rx * 2, ry * 2); g.restore();
};
A.rr = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
A.text = (g, s, x, y, size, o = {}) => {
  g.font = `${o.w || 800} ${size}px ${o.body ? GC.BODY : GC.FONT}`; g.textAlign = o.al || 'center'; g.textBaseline = o.base || 'middle';
  if (o.max) { const w = g.measureText(s).width; if (w > o.max) { size *= o.max / w; g.font = `${o.w || 800} ${size}px ${o.body ? GC.BODY : GC.FONT}`; } }
  if (o.edge) { g.lineJoin = 'round'; g.lineWidth = size * (o.ew || .22); g.strokeStyle = o.edge; g.strokeText(s, x, y); }
  g.fillStyle = o.c || '#fff6e3'; g.fillText(s, x, y); return size;
};
A.wrap = (g, s, x, y, size, maxW, lh, o = {}) => {
  g.font = `${o.w || 800} ${size}px ${o.body ? GC.BODY : GC.FONT}`; const lines = []; let line = '';
  for (const w of String(s).split(/\s+/)) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; } lines.push(line);
  if (o.lines && lines.length > o.lines && size > 18) return A.wrap(g, s, x, y, size * .88, maxW, lh * .88, o);
  const y0 = y - (lines.length - 1) * lh / 2; lines.forEach((l, i) => A.text(g, l, x, y0 + i * lh, size, { max: maxW, ...o })); return lines.length * lh;
};
A.emoji = (g, e, x, y, size, rot = 0, a = 1) => {
  const k = 'e' + e, s = A.sprite(k, 160, 160, c => { c.font = '118px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(e, 80, 88); });
  const w = size * 1.34; g.save(); g.globalAlpha *= a; g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(s, -w / 2, -w / 2, w, w); g.restore();
};

// A Glim: a little lantern creature. idx picks the colour and the shape on its head, so players can be told apart without colour too.
A.glim = (g, x, y, r, idx, o = {}) => {
  const C = GC.COLORS[idx % 8], t = o.t || 0, sq = o.sq || 0, lx = GC.clamp(o.lx || 0, -1, 1), ly = GC.clamp(o.ly || 0, -1, 1);
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.a != null) g.globalAlpha *= o.a;
  if (o.glow !== 0) A.glow(g, 0, 0, r * (o.glow || 2.3), C.c, .55);
  g.scale(1 + sq * .22, 1 - sq * .22);
  // head shape
  g.fillStyle = C.c; g.strokeStyle = C.d; g.lineWidth = Math.max(1.5, r * .07); g.lineJoin = 'round'; const top = -r * .92; g.beginPath();
  switch (idx % 8) {
    case 0: g.moveTo(-r * .3, top + r * .22); g.quadraticCurveTo(-r * .28, top - r * .4, 0, top - r * .62); g.quadraticCurveTo(-r * .02, top - r * .25, r * .14, top - r * .32); g.quadraticCurveTo(r * .36, top - r * .05, r * .28, top + r * .22); break; // flame
    case 1: for (const s of [-1, 1]) { g.moveTo(s * r * .2, top + r * .25); g.lineTo(s * r * .34, top - r * .3); g.moveTo(s * r * .34 + r * .13, top - r * .36); g.arc(s * r * .34, top - r * .36, r * .13, 0, GC.TAU); } break; // feelers
    case 2: g.moveTo(0, top + r * .2); g.quadraticCurveTo(-r * .55, top - r * .1, -r * .5, top - r * .5); g.quadraticCurveTo(-r * .05, top - r * .45, 0, top); g.quadraticCurveTo(r * .05, top - r * .6, r * .55, top - r * .62); g.quadraticCurveTo(r * .6, top - r * .1, 0, top + r * .2); break; // leaves
    case 3: g.moveTo(-r * .5, top + r * .3); g.quadraticCurveTo(-r * .2, top - r * .5, r * .35, top - r * .45); g.quadraticCurveTo(r * .1, top - r * .15, r * .42, top + r * .25); break; // fin
    case 4: g.moveTo(-r * .16, top + r * .2); g.lineTo(-r * .3, top - r * .18); g.lineTo(-r * .02, top - r * .16); g.lineTo(-r * .08, top - r * .6); g.lineTo(r * .34, top - r * .02); g.lineTo(r * .08, top - r * .02); g.lineTo(r * .2, top + r * .2); break; // bolt
    case 5: for (const s of [-1, 1]) { g.moveTo(s * r * .72, top + r * .55); g.lineTo(s * r * .66, top - r * .22); g.lineTo(s * r * .16, top + r * .12); g.closePath(); } break; // ears
    case 6: for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * GC.TAU / 5; g.moveTo(Math.cos(a) * r * .22 + r * .17, top - r * .16 + Math.sin(a) * r * .22); g.arc(Math.cos(a) * r * .22, top - r * .16 + Math.sin(a) * r * .22, r * .17, 0, GC.TAU); } break; // flower
    case 7: for (const [a, b, c] of [[-.3, 0, .24], [.05, -.2, .3], [.36, 0, .22]]) { g.moveTo(a * r + c * r, top + b * r); g.arc(a * r, top + b * r, c * r, 0, GC.TAU); } break; // puff
  }
  g.stroke(); g.fill();
  // body
  g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * .72, -r, r * 1.02, -r * .42, r, r * .2); g.bezierCurveTo(r * .98, r * .82, r * .55, r, 0, r); g.bezierCurveTo(-r * .55, r, -r * .98, r * .82, -r, r * .2); g.bezierCurveTo(-r * 1.02, -r * .42, -r * .72, -r, 0, -r); g.closePath();
  const q = g.createRadialGradient(-r * .15, r * .2, r * .1, 0, 0, r * 1.15); q.addColorStop(0, C.l); q.addColorStop(.55, C.c); q.addColorStop(1, C.d); g.fillStyle = q; g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.42)'; g.beginPath(); g.ellipse(-r * .42, -r * .55, r * .24, r * .13, -.6, 0, GC.TAU); g.fill();
  // face
  const blink = ((t * 1000 + idx * 777) % 3600) < 130 || o.mood === 'out', ex = lx * r * .16, ey = ly * r * .12 - r * .08;
  g.fillStyle = '#1c1420'; g.strokeStyle = '#1c1420'; g.lineWidth = r * .09; g.lineCap = 'round';
  for (const s of [-1, 1]) {
    if (blink) { g.beginPath(); g.moveTo(s * r * .34 + ex - r * .11, ey); g.lineTo(s * r * .34 + ex + r * .11, ey); g.stroke(); }
    else { g.beginPath(); g.ellipse(s * r * .34 + ex, ey, r * .13, r * .19, 0, 0, GC.TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * r * .34 + ex - r * .04, ey - r * .07, r * .055, 0, GC.TAU); g.fill(); g.fillStyle = '#1c1420'; }
  }
  g.lineWidth = r * .08; g.beginPath(); const my = ey + r * .34;
  if (o.mood === 'wow') { g.ellipse(ex, my + r * .04, r * .1, r * .14, 0, 0, GC.TAU); g.fill(); } else if (o.mood === 'out') { g.arc(ex, my + r * .16, r * .14, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } else { g.arc(ex, my - r * .06, r * .17, .25, Math.PI - .25); g.stroke(); }
  g.restore();
  if (o.name) A.text(g, o.name, x, y + r * 1.0 + 24, o.ns || 24, { body: 1, w: 800, edge: 'rgba(10,14,22,.78)', max: 190 });
};

// Particles live only on the screen that draws them; games just report events.
class FX {
  constructor() { this.p = []; this.shake = 0; this.t = 0; this.pops = []; }
  burst(x, y, color, n = 16, sp = 340, size = 9) { if (this.p.length > 420) n = 4; for (let i = 0; i < n; i++) { const a = GC.rnd(0, GC.TAU), v = GC.rnd(.25, 1) * sp; this.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: GC.rnd(.35, .85), m: .85, c: color, s: GC.rnd(.4, 1) * size, g: 0 }); } }
  confetti(n = 60) { for (let i = 0; i < n; i++) this.p.push({ x: GC.rnd(0, 1600), y: GC.rnd(-300, -20), vx: GC.rnd(-60, 60), vy: GC.rnd(160, 340), l: 4, m: 4, c: GC.pick(GC.COLORS).c, s: GC.rnd(9, 17), g: 40, k: 1, r: GC.rnd(0, 6), w: GC.rnd(-6, 6) }); }
  ring(x, y, color, r = 120) { this.p.push({ x, y, vx: 0, vy: 0, l: .45, m: .45, c: color, s: r, g: 0, k: 2 }); }
  pop(x, y, text, color, size = 40) { this.pops.push({ x, y, text, color, size, l: 1 }); if (this.pops.length > 24) this.pops.shift(); }
  step(dt) {
    this.t += dt; this.shake = Math.max(0, this.shake - dt * 2.6);
    for (const p of this.p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (!p.k) { p.vx *= 1 - 2.4 * dt; p.vy *= 1 - 2.4 * dt; } if (p.w) p.r += p.w * dt; }
    this.p = this.p.filter(p => p.l > 0); for (const p of this.pops) { p.l -= dt * .95; p.y -= 60 * dt; } this.pops = this.pops.filter(p => p.l > 0);
  }
  draw(g) {
    for (const p of this.p) {
      const a = GC.clamp(p.l / p.m, 0, 1);
      if (p.k === 2) { g.save(); g.globalAlpha = a; g.strokeStyle = p.c; g.lineWidth = 10 * a + 1; g.beginPath(); g.arc(p.x, p.y, p.s * (1 - a * a) + 6, 0, GC.TAU); g.stroke(); g.restore(); }
      else if (p.k === 1) { g.save(); g.globalAlpha = Math.min(1, a * 3); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s * .3 * Math.abs(Math.cos(p.r * 1.7)), p.s, p.s * .6 * Math.abs(Math.cos(p.r * 1.7)) + 1); g.restore(); }
      else A.glow(g, p.x, p.y, p.s * 2.2 * (a * .7 + .3), p.c, a);
    }
    for (const p of this.pops) { g.save(); g.globalAlpha = Math.min(1, p.l * 2); A.text(g, p.text, p.x, p.y, p.size * (1 + Math.max(0, p.l - .85) * 2), { c: p.color, edge: 'rgba(10,14,22,.85)' }); g.restore(); }
  }
  // Shared meaning of game events
  take(ev) {
    for (const e of ev) {
      const c = e.c || '#fff1cf';
      if (e.k === 'boom') { this.burst(e.x, e.y, c, e.n || 22, e.v || 420); this.ring(e.x, e.y, c, e.r || 130); this.shake = Math.min(1, this.shake + (e.s == null ? .4 : e.s)); }
      else if (e.k === 'puff') this.burst(e.x, e.y, c, e.n || 8, e.v || 180, 7);
      else if (e.k === 'ring') this.ring(e.x, e.y, c, e.r || 120);
      else if (e.k === 'confetti') this.confetti(e.n || 90);
      if (e.txt) this.pop(e.x, e.y - 40, e.txt, c, e.z || 40);
    }
  }
}
GC.FX = FX;
