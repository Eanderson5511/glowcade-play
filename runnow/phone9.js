// Mile 307, on the phone: something is on the car.
'use strict';
(() => {
  const R = globalThis.RN, { el } = GC, now = () => performance.now(), pr = R.Phone.prototype, tick0 = pr.tick8, ev0 = pr.ev5, hud0 = pr.hudUp;
  pr.hudUp = function () { hud0.call(this); this.mr9 = el('div', 'rn-mir', el('i')); this.hud.append(this.mr9); };
  pr.tick8 = function (dt, s, v, w, c, U) {
    tick0.call(this, dt, s, v, w, c, U); const m = s.ph === 'pop' ? v.mo : null, on = m && m[0] === 'back', B = this.bUse, r = w.rc9, E = this.mr9; if (r) { E.style.cssText = `display:block;left:${r[0] * 100}%;top:${r[1] * 100}%;width:${r[2] * 100}%;height:${r[3] * 100}%`; E.firstChild.style.width = (on ? 100 - m[2] * 100 : 0) + '%'; } else if (E.style.display !== 'none') E.style.display = 'none';
    this.box.classList.toggle('thing', !!on); if (on && this.seat !== 0) { if (this.uk !== 'bang') { this.uk = 'bang'; B.classList.add('on', 'now'); B.lastChild.textContent = 'Hit the glass'; this.press = 0; } if (this.press && !this.pb9 && now() - (this.pn9 || 0) > 130) { this.pn9 = now(); this.P.send({ k: 'bang' }); this.snd.play('thud', [.9, 0]); this.P.buzz(18); this.shake = Math.max(this.shake || 0, .12); } this.pb9 = this.press; } else if (this.uk === 'bang') { this.uk = ''; this.press = 0; B.classList.remove('on', 'now'); }
    if (m && m[0] === 'roof' && !this.set.calm && Math.random() < dt * 2) this.shake = Math.max(this.shake || 0, .16);
  };
  pr.ev5 = function (e, mine) {
    const S = this.snd; switch (e.k) {
      case 'moroof': S.play('thud'); S.play('hit', [.7, 0]); this.P.buzz([140, 60, 60]); this.shake = .8; this.fear = .6; this.mute5 = 1; for (const [t, k] of [[900, .7], [1350, .8], [1750, .9], [2100, 1]]) setTimeout(() => { if (!this.dead) { S.play('thud', [k * .6, 0]); this.P.buzz(20); } }, t); return 1;
      case 'moback': S.play('claws'); this.hint(this.seat === 0 ? 'It’s on the back! Swerve left and right to shake it off.' : 'It’s on the back! Look in the mirror and hit the glass.', 5); this.fear = .8; return 1;
      case 'mohit': if (!mine) S.play(e.b ? 'skid' : 'thud', [.35, 0]); else if (e.b) { S.play('skid', [.5, 0]); this.P.buzz(25); } return 1;
      case 'mooff': S.play('thud'); S.play('done', [.5, 0]); this.P.buzz([80, 40, 120]); this.fear = .3; this.hint('It let go! Watch the mirror.', 3.5); return 1;
      case 'moface': { const soft = !this.jump || this.set.calm; this.all9 = now(); S.play(soft ? 'swell' : 'sting'); if (!soft) { S.play('hit'); S.play('claws'); this.P.buzz([200, 50, 260]); this.shake = .8; } this.fear = 1; if (this.F.lk == null && !this.set.calm) { const c = this.W && this.W.cam, g = this.W && this.W.car.g; if (c) { const q = g.worldToLocal(c.position.clone()); this.a = Math.atan2(q.x + .05, q.z + 1.02); this.p = Math.atan2(1.16 - q.y, Math.hypot(q.x, q.z + 1.02)); } } return 1; }
    } return ev0.call(this, e, mine);
  };
})();
