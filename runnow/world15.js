// Mile 307 in 3D: the places and people of later parts are put up early, one small piece at a time, so a new part starts without a stop.
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.paint) return; const pr = R.World.prototype, FIRST = { crew: 1, dorm: 1, mess: 1, open: 1, car: 1, cop: 1, pop: 1, walk: 1, gas: 1, take: 1 };
  const folk = w => [w.cop2, w.wolf, w.clerk, ...(w.lady || []), ...(w.gob || []), ...(w.army || []), ...(w.pack || [])].filter(Boolean);
  // what stands in the scene now stays as it is; whatever is new waits out of sight
  const quiet = (w, f) => { const had = new Set(folk(w)), kids = new Set(w.S.children), st = w.s; f(); for (const p of folk(w)) if (!had.has(p)) p.g.visible = false; for (const o of w.S.children) if (!kids.has(o)) o.visible = false; };
  const place = ph => w => quiet(w, () => { w.need2(ph); w.need2('none'); });
  const LIST = [[0, place('dorm')], ...['s1', 's2', 's3', 's4', 's5', 'cook'].map(k => [0, w => quiet(w, () => w.guy19(k))]), [0, w => quiet(w, () => w.crowd19())], [0, place('mess')], [0, place('lot')], [0, w => quiet(w, () => w.wolf2()), 2], [0, w => quiet(w, () => w.lady3()), 3], [0, w => quiet(w, () => w.clerk3()), 3], [0, w => quiet(w, () => w.gob4()), 4], [0, w => quiet(w, () => w.army4()), 4], [0, place('ask'), 2], [0, place('woods'), 2], [0, place('cave'), 2], [0, place('fall')], [1, place('cart'), 3], [1, place('manor'), 3], [1, place('pie'), 3], [1, place('bank'), 4], [1, place('out'), 4]];
  // one more piece; says when everything stands
  pr.ahead15 = function (s) {
    const n = this.ah15 = this.ah15 || 0; if (this.two || s && !FIRST[s.ph]) return 1; if (s && (s.ph === 'dorm' || s.ph === 'mess') && n > (s.ph === 'dorm' ? 10 : 12)) return 2; const ch = s && s.set && s.set.ch || 1, L9 = this.l15 = this.l15 || LIST.slice(), q = ch > 1 && L9.find(o => o[2] === ch) || L9[0]; /* what the chosen chapter needs comes first */
    if (q) { if (q[0] && (!s || s.ph === 'crew' && !(s.set && s.set.ch > 2))) return 2; /* a story that starts at a late chapter gets its places in the crew room */ if (!this.s && s) this.s = s; this.ah15++; L9.splice(L9.indexOf(q), 1); try { q[1](this); } catch (e) { console.error(e); this.ah15 = 99; } return 0; }
    const G = this.L.R, up = this.up15 = this.up15 || new Set(), t = R.texAll().find(t => !up.has(t) && t.image && t.image.width); if (t && G && G.initTexture) { up.add(t); G.initTexture(t); return 0; } return this.ah15 && ++this.ah15 > 40 ? 1 : 2;
  };
})();
