// Mile 307: signs, buttons and lines as big as the screen needs them. A phone in the hand, a tablet, a monitor, or a 100 inch television across the room.
'use strict';
(() => {
  const C = (x, a, b) => Math.max(a, Math.min(b, x)), R = globalThis.RN || (globalThis.RN = {});
  // w, h in CSS pixels; tv: the big screen that everybody looks at together
  const z = R.zoom26 = (w, h, tv) => { if (tv) return C(Math.min(h / 800, w / 1300), .5, 5); if (w <= h) { const k = Math.min(w / 384, h / 690); return k < 1 ? Math.max(.8, k) : C(Math.min(1 + (k - 1) * .75, w / 420), 1, 4); } if (h < 500) return C(Math.min(w / 700, h / 370), .78, 1.15); return C(Math.min(h / 675, w / 860), 1, 5); };
  const set = () => { const v = globalThis.visualViewport, w = innerWidth, h = v && v.scale < 1.02 ? v.height : innerHeight, tv = !!document.querySelector('.rn.tv'); document.documentElement.style.setProperty('--z', z(w, h, tv).toFixed(3)); };
  R.fit26 = set; set(); addEventListener('resize', set); if (globalThis.visualViewport) visualViewport.addEventListener('resize', set); setInterval(set, 1500);
})();
