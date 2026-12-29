// Mile 307, on the phone: the radio button, a bag you really dig in, and a body that feels like the friend you play.
'use strict';
(() => {
  const R = globalThis.RN, { el, btn } = GC, now = () => performance.now(), pr = R.Phone.prototype, PI = Math.PI;
  // bob of the steps, sway from side to side, breaths a minute, how hard fear hits
  R.FEEL = { dez: [1.25, .7, 13, .8], june: [.8, .8, 15, 1], theo: [1.5, 1.6, 17, 1.05], carmen: [.7, 1.8, 14, .9], micah: [1.1, 1.2, 22, 1.3], wren: [.35, .5, 8, .6], ruth: [.8, 2.4, 16, .95], hank: [1.3, 2.0, 12, .75], finn: [1.6, 1.3, 18, 1.1], sage: [.6, 2.2, 9, .7], andre: [1.7, .6, 14, .85] };
  const hud0 = pr.hudUp; pr.hudUp = function () { hud0.call(this); const b = this.bRad = el('button', 'rn-b rad'); b.type = 'button'; b.append(el('i', 'rn-note'), el('span', '', 'Radio')); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.P.send({ k: 'rad' }); this.P.buzz(12); this.snd.play('click', [.8, 0]); }); this.hud.append(b); this.dg = 0; };
  // Eat: open it, reach in, two bites, and then your fingers
  const STEP = ['Open the bag', 'Reach in', 'Bite', 'Finish it', 'Lick fingers'];
  pr.eat = function () {
    if (this.eT > now()) return; const S = this.snd, n = this.dg || 0, w = this.W, me = w && w.P[this.v.me], fx = (k, v, ms = 0) => setTimeout(() => { if (!this.dead) S.play(k, [v, 0]); }, ms); this.eT = now() + [500, 750, 900, 900, 700][n];
    if (n === 0) { fx('rustle', .9); fx('rustle', .6, 260); this.P.buzz([12, 30, 12]); this.dg = 1; }
    else if (n === 1) { fx('rustle', .8); fx('rustle', .5, 320); this.P.buzz([8, 40, 8, 40, 14]); this.P.send({ k: 'dig' }); this.dg = 2; if (me) { me.give('R', 'chip'); this.up12 = 1; } }
    else if (n === 2 || n === 3) { this.P.send({ k: 'eat' }); fx('crunch', .95, 420); this.P.buzz([0, 380, 22]); this.crumbs(420); this.up12 = 0; if (n === 3) this.ate = (this.ate || 0) + 1; this.dg = n + 1; }
    else { fx('gulp', .5); this.dg = 1; }
    this.word12();
  };
  pr.word12 = function () { const b = this.bEat, t = STEP[this.dg || 0]; if (b && b.t9 !== t) { b.t9 = t; (b.lastChild || b).textContent = t; } };
  pr.crumbs = function (ms) { setTimeout(() => { const w = this.W; if (this.dead || !w || !w.eyeAt) return; const c = w.cam.position, a = w.car.g.rotation.y; for (let i = 0; i < 9; i++) w.bits.push({ x: c.x - Math.sin(a) * .22 + (Math.random() - .5) * .08, y: c.y - .12, z: c.z - Math.cos(a) * .22 + (Math.random() - .5) * .08, vx: (Math.random() - .5) * .5, vy: .25 + Math.random() * .3, vz: (Math.random() - .5) * .5, s: .006 + Math.random() * .007, a: i, l: 1.1 }); }, ms); };
  const tick0 = pr.tick8; pr.tick8 = function (dt, s, v, w, c, U) {
    tick0.call(this, dt, s, v, w, c, U); const ph = s.ph, car = ph === 'car' || ph === 'pop', rd = v.rd; this.bRad.style.display = car && !v.mo ? 'block' : 'none'; if (ph !== this.ph12) { this.ph12 = ph; this.dg = 0; this.up12 = 0; this.word12(); }
    if (rd && rd[0] !== this.snd.sg) this.snd.song(rd[0]); this.snd.bend = rd && rd[1] ? .62 : 1;
    const me = w.P[v.me]; if (this.up12 && me && me.bite == null && ph === 'car') me.lap = ['hold', 'up'];
    // your own body
    const F = R.FEEL[(s.cast[v.me] || {}).voice] || [1, 1, 14, 1]; this.fl12 = F; if (!this.set.calm && !R.scenes[ph] && ['walk', 'gas', 'maze', 'manor', 'bank'].includes(ph)) { const f = Math.max(this.fear || 0, 0) * F[3], r = F[2] / 60 * (1 + f * 1.2); this.br12 = (this.br12 || 0) + dt * r; c.position.y += Math.sin(this.br12 * 2 * PI) * (.0045 + .010 * f); c.rotation.z += Math.sin(this.step * PI * .5) * .004 * (F[1] - 1); if (f > .55 && Math.floor(this.br12) !== this.bk12) { this.bk12 = Math.floor(this.br12); this.snd.play('breath', [.35 * f, 0]); } c.updateMatrixWorld(); }
  };
  const ev0 = pr.ev5; pr.ev5 = function (e, mine) {
    if (e.k === 'song') { this.snd.play('crackle', [.7, 0]); this.hint(`${mine ? 'You' : this.s.cast[e.i].n} changed the song: ${R.SONGS[+e.s]}`, 3); return 1; }
    if (e.k === 'wrongsong') { this.snd.play('crackle'); this.fear = .5; this.P.buzz([60, 60, 60]); return 1; }
    if (e.k === 'dig') { if (mine) { const q = R.BAG12[+e.s]; this.hint((q[1] ? 'That’s not a snack. It’s ' : 'You found ') + q[0] + '.', q[1] ? 5 : 2.2); if (q[1]) { this.snd.play('swell', [.5, 0]); this.fear = Math.max(this.fear, .45); this.P.buzz([40, 60, 90]); this.dg = 1; this.up12 = 0; this.word12(); } } else this.snd.play('rustle', this.near(e.i)); return 1; }
    return ev0.call(this, e, mine);
  };
})();
