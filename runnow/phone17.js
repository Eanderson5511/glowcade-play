// Mile 307, on the phone: you find a photo, and everybody gets to look at it.
'use strict';
(() => {
  const R = globalThis.RN, { el } = GC, now = () => performance.now(), pr = R.Phone.prototype;
  const warm0 = pr.warm; pr.warm = function (n = '') { warm0.call(this, n); if (!this.w17) { this.w17 = 1; this.snd.need([...new Set(this.s.cast.map(c => c.voice))].map(w => w + 17)); } };
  pr.card17 = function (i, who, mine) {
    const q = R.SNAPS[i], n = this.v.sn ? new Set([...this.v.sn[0], i]).size : 1, c = el('canvas'); if (!q) return; c.width = c.height = 320; R.snapArt(c.getContext('2d'), 320, 320, i); this.shut17(); const E = this.sn17 = el('button', 'rn-sn', c, el('b', '', q.y), el('span', '', q.t), el('small', '', `${mine ? 'You' : who} found it. Old photos: ${n} of 6`)); E.type = 'button'; E.setAttribute('aria-label', 'Old photo. Tap to put it away'); E.onclick = e => { e.stopPropagation(); this.shut17(); }; E.addEventListener('pointerdown', e => e.stopPropagation()); this.hud.append(E); this.st17 = now() + (n === 6 ? 11000 : 8500); if (n === 6) setTimeout(() => { if (!this.dead) this.hint('That’s all six. Somebody will want to meet you. Stay until the very end.', 7); }, 2600);
  };
  pr.shut17 = function () { if (this.sn17) this.sn17.remove(); this.sn17 = null; };
  const ev0 = pr.ev5; pr.ev5 = function (e, mine) { if (e.k !== 'snap') return ev0.call(this, e, mine); this.snd.play('case', mine ? [1, 0] : [.5, 0]); this.snd.play('swell', [.35, 0]); if (mine) this.P.buzz([20, 40, 60]); this.card17(+e.s, (this.s.cast[e.i] || {}).n || 'A friend', mine); return 1; };
  const tick0 = pr.tick8; pr.tick8 = function (dt, s, v, w, c, U) {
    tick0.call(this, dt, s, v, w, c, U); const q = v.sn && v.sn[1], n = now(); if (!!w.on17 !== !!this.bx17) { this.bx17 = !!w.on17; this.box.classList.toggle('s17', this.bx17); } if (this.sn17 && (n > this.st17 || v.cn || R.scenes[s.ph])) this.shut17();
    if (q && s.ph === 'walk' && !this.hi17 && v.T > 14) { this.hi17 = 1; this.hint('Keep your eyes open. People who came before you left old photos.', 6); }
    if (q && this.free && !v.cn && Math.hypot(q[0] - this.x, q[1] - this.z) < 1.15 && n - (this.tk17 || 0) > 900) { this.tk17 = n; this.P.send({ k: 'snap' }); }
    if (v.sn && v.sn[0].length === 6 && !this.mv17 && ['race', 'leap', 'home', 'grave'].includes(s.ph)) { this.mv17 = 1; this.snd.need(['mara17']); }
  };
  const E0 = R.ENDS.done4; R.ENDS.done4 = (s, me) => { const c = E0(s, me), n = s.sn17 || 0; c[2].push(n === 6 ? 'You found all six old photos. Mara got out, and so did others.' : n ? `You found ${n} of 6 old photos. Find all six for one more scene.` : 'There are six old photos hidden along the way. Find them all for one more scene.'); return c; };
  const end0 = pr.end9; pr.end9 = function () { this.s.sn17 = this.v.sn ? this.v.sn[0].length : 0; return end0.call(this); };
})();
