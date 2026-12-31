// Princess Adventure: a clear screen. Only the next place of the story stands on the picture; every other place is on her map, and her things wait in her bag.
'use strict';
(() => {
  const P = globalThis.PL, S = P.Screen.prototype, { el } = GC, store = () => GC.store, PI = Math.PI;
  // Places she can always play again come after the new ones, then the ways to other lands, then the way out.
  const AGAIN = ['baker', 'garden', 'mail', 'gleam', 'arch', 'mirror', 'bed', 'pray'], late = k => k === 'door' ? 4 : /^to_/.test(k) && !/^to_(arcade|den)$/.test(k) ? 3 : AGAIN.includes(k) ? 2 : 0;
  Object.assign(S, {
    been() { return this.bn9 = this.bn9 || store().get('puddlebeen', {}); },
    zone9() { const s = this.s; return s.room || (/^roam/.test(s.ph) ? s.ph : 'story'); },
    // Remember that she has been somewhere, so that something new comes next.
    went(k, z) { if (k === 'mys' || !this.s) return; z = z || this.zone9(); if (z === 'story') return; const B = this.been(), i = z + ':' + k; B[i] = Math.min(99, (B[i] || 0) + 1); store().set('puddlebeen', B); this.rv9 = (this.rv9 || 0) + 1; this.nx9 = ''; },
    // The one place that is next: the mystery first, then what is new and close by.
    up9(L) {
      const s = this.s, z = this.zone9(); if (this.zn9 !== z) { this.zn9 = z; this.nx9 = ''; this.rv9 = 0; if (s.room && P.MAP9[s.room] && !this.been()['at:' + s.room]) { this.been()['at:' + s.room] = 1; store().set('puddlebeen', this.been()); } } if (!L.length) return L; const m = L.find(q => q[0] === 'mys'); if (m) { this.nx9 = 'mys'; return [m]; }
      const B = this.been(), full = s.room && !/^roam/.test(s.ph) && this.rv9 > 1, val = k => z === 'story' ? 0 : full && k === 'door' ? -1 : (B[z + ':' + k] || 0) * 5 + late(k) + (z !== 'metro' ? 0 : P.MET9D.includes(k) ? ((s.ky & 63) === 63 ? 0 : 90) : s.ky >> P.MET9K.indexOf(k) & 1 ? 5 : 0); /* the keys first, then the buildings */ let v = 1e9; for (const q of L) v = Math.min(v, val(q[0])); let n = L.find(q => q[0] === this.nx9 && val(q[0]) === v);
      if (!n) { let d9 = 1e9; for (const q of L) if (val(q[0]) === v) { const d = Math.hypot(q[1] - (this.x || 0), q[2] - (this.z || 0)); if (d < d9) { d9 = d; n = q; } } this.nx9 = n[0]; } return [n];
    },
    // The same place on the big map of the kingdom.
    star9() { const s = this.s, m = s.pts.some(q => q[0] === 'mys') || this.nx9 === 'mys' ? (P.MYS[s.q2] || {}).at : ''; if (m) return { lane: '', plot: 'plot' }[m] ?? m; const k = this.nx9 || ''; return P.MAP9[k] ? k : k.startsWith('to_') && P.MAP9[k.slice(3)] ? k.slice(3) : ''; },
    // Her bag: dress up, the ride, the magic words and "say it again".
    bag9(on) { on = !!on; if (on === !!this.bg9) return; this.bg9 = on; this.box.classList.toggle('bagon', on); this.bBag.setAttribute('aria-expanded', on); clearTimeout(this.bt9); if (on) this.bt9 = setTimeout(() => this.bag9(0), 9000); },
    // The caption is just as wide as its words.
    fit9() { const w = this.words, sp = w.lastElementChild; if (this.o.tv || !sp || sp.tagName !== 'SPAN') return; sp.style.width = ''; if (!w.offsetWidth) return; const g = document.createRange(); g.selectNodeContents(sp); const n = Math.ceil(g.getBoundingClientRect().width) + 3; if (n > 20 && n < sp.offsetWidth - 6) sp.style.width = n + 'px'; },
    // Hearts and sparkles come for a moment when they change.
    peek9(E) { E.classList.add('see'); clearTimeout(E.t9); E.t9 = setTimeout(() => E.classList.remove('see'), 4200); }
  });
  P.bagPic = () => P.pic(128, 128, g => {
    g.translate(64, 66); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#8b3f86'; g.lineWidth = 9; g.beginPath(); g.arc(0, -34, 15, PI, 0); g.stroke(); const R = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }; R(-50, 2, 100, 38, 16, '#c1589f'); R(-38, -36, 76, 88, [32, 32, 20, 20], '#ff8fbf'); R(-38, -36, 76, 42, [32, 32, 14, 14], '#e86aa6'); R(-27, 14, 54, 30, 11, '#ffb7d6'); R(-6, -4, 12, 18, 5, '#ffd45e'); g.fillStyle = '#ffd45e'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? 4.5 : 10; g.lineTo(Math.cos(a) * r, 29 + Math.sin(a) * r); } g.fill();
  });
  P.mapPic = () => P.pic(128, 128, g => {
    g.translate(64, 64); g.lineJoin = g.lineCap = 'round'; const F = [[-50, -34], [-17, -44], [17, -34], [50, -44]], C = ['#bfe8a8', '#a5dc95', '#bfe8a8']; g.shadowColor = 'rgba(60,40,110,.3)'; g.shadowBlur = 7; g.shadowOffsetY = 4; for (let i = 0; i < 3; i++) { const [a, b] = F[i], [c, d] = F[i + 1]; g.fillStyle = C[i]; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(c, d + 78); g.lineTo(a, b + 78); g.closePath(); g.fill(); } g.shadowColor = 'transparent';
    g.strokeStyle = '#fffaf0'; g.lineWidth = 6; g.beginPath(); F.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); [...F].reverse().forEach(([x, y]) => g.lineTo(x, y + 78)); g.closePath(); g.stroke(); g.strokeStyle = '#7dc4ee'; g.lineWidth = 8; g.beginPath(); g.moveTo(-44, 18); g.quadraticCurveTo(-24, 6, -16, 22); g.stroke();
    g.strokeStyle = '#8a5fd0'; g.lineWidth = 6; g.setLineDash([1, 11]); g.beginPath(); g.moveTo(-34, -12); g.quadraticCurveTo(-10, -26, 0, 2); g.quadraticCurveTo(6, 20, 22, 4); g.stroke(); g.setLineDash([]); g.fillStyle = '#e8407f'; g.beginPath(); g.moveTo(25, 4); g.bezierCurveTo(4, -18, 10, -36, 25, -36); g.bezierCurveTo(40, -36, 46, -18, 25, 4); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(25, -22, 6, 0, 7); g.fill();
  });
})();
