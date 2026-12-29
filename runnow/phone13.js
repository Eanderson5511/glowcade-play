// Mile 307, on the phone: what you hear when she moves.
'use strict';
(() => {
  const R = globalThis.RN, pr = R.Phone.prototype, tick0 = pr.tick8, ev0 = pr.ev5;
  pr.tick8 = function (dt, s, v, w, c, U) { tick0.call(this, dt, s, v, w, c, U); const h = s.ph === 'manor' ? v.hg : null; if (!h) return; const d = Math.hypot(this.x - h[0], this.z - h[1]); if (h[3] && (this.dr13 = (this.dr13 || 0) - dt) < 0) { this.dr13 = .75 + Math.random() * .5; this.snd.play('claws', this.at(h[0], h[1], 12).map((x, i) => i ? x : x * .4)); } if (d < 3.5) this.fear = Math.max(this.fear, .75 - d * .1); };
  pr.ev5 = function (e, mine) {
    if (e.k === 'grey1') { this.snd.play('swell', [.6, 0]); this.hint('Somebody else is in the library. She only moves when nobody looks at her.', 6); return 1; }
    if (e.k === 'grey2') { const S = this.snd, soft = !this.jump || this.set.calm; if (mine) { if (this.W) this.W.scare3(soft); S.play(soft ? 'swell' : 'sting'); if (!soft) { S.play('hit'); this.P.buzz([200, 50, 260]); this.shake = .6; } this.fear = 1; } else S.play(this.jump ? 'claws' : 'swell', this.near(e.i)); return 1; }
    return ev0.call(this, e, mine);
  };
})();
