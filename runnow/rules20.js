// Mile 307: friends who move like people. They speed up instead of jumping to full speed, see each other coming, pass on one side, and step out of your way.
'use strict';
(() => {
  const R = globalThis.RN, { human } = R.H9, C = R.C, ON = { dorm: 'pl7', mess: 'pl8', lot: 'pl9', walk: 'st9', gas: 'st9', maze: 'pl2', manor: 'pl4', bank: 'pl6' }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  // each friend has their own pace and their own patience
  const PACE = [1, 1.04, .97, 1.02, .95, 1.03], ACC = 7.5;
  const step0 = R.step; R.step = (st, dt) => {
    const on = ON[st.ph] && !st.cn && !st.over, ph = st.ph, was = on ? st.p.map(p => [p.x, p.z, p.put, p.a]) : null; step0(st, dt); if (!on || st.ph !== ph || st.cn || !(dt > 0)) { for (const p of st.p) p.ux20 = p.uz20 = 0; return; }
    const P = R[ON[ph]], n = st.p.length; if (!P) return;
    const e = st.sk8 && st.er8; for (let i = 0; i < n; i++) {
      const p = st.p[i], o = was[i]; if (!o || human(p) || p.fly8) { p.ux20 = p.uz20 = 0; continue; } let dx = p.x - o[0], dz = p.z - o[1], l = Math.hypot(dx, dz); if (p.put !== o[2] || l > 1.1) { p.ux20 = p.uz20 = 0; continue; }
      let ux = dx / dt, uz = dz / dt, s = l / dt; if (s > 5.8) { ux *= 5.8 / s; uz *= 5.8 / s; s = 5.8; } const pace = PACE[i % 6]; if (s > .3 && s < 4) { ux *= pace; uz *= pace; }
      // somebody in front, or somebody coming: a step to the side, early
      let ax = 0, az = 0, slow = 1; const rush = p.rs20 > st.t; for (let j = 0; j < n; j++) { if (j === i || e && (i === e.b && j === st.sk8.i || j === e.b && i === st.sk8.i)) continue; const q = st.p[j], x = q.x - o[0], z = q.z - o[1], d = Math.hypot(x, z) || .01; if (d > 1.7) continue; const h = human(q), qv = h ? [((was[j] ? q.x - was[j][0] : 0)) / dt, ((was[j] ? q.z - was[j][1] : 0)) / dt] : [q.ux20 || 0, q.uz20 || 0], rx = ux - qv[0], rz = uz - qv[1], close = (rx * x + rz * z) / d;
        if (close > .35 && !rush) { const base = s > .3 ? [ux / s, uz / s] : [-x / d, -z / d], cr = s > .3 ? base[0] * z - base[1] * x : qv[0] * z - qv[1] * x, sd = Math.abs(cr) < .05 ? (i < j ? 1 : -1) : Math.sign(cr), k = (1.7 - d) / 1.2 * (h ? 1.5 : 1); if (s > .3) { const f = (base[0] * x + base[1] * z) / d; if (f > .3) { ax += base[1] * sd * k * 1.5; az += -base[0] * sd * k * 1.5; if (d < .85) slow = Math.min(slow, .55); } } else if (d < 1.25) { const v = Math.hypot(qv[0], qv[1]) || 1; ax += qv[1] / v * -sd * 1.7 * -1; az += -qv[0] / v * -sd * 1.7 * -1; } }
        if (d < .66 && d > .02) { const k = (.66 - d) / .66 * 3.2; ax -= x / d * k; az -= z / d * k; } }
      // stuck behind somebody for a moment: squeeze past
      if (s > 1 && Math.hypot(p.ux20 || 0, p.uz20 || 0) < .5) { if ((p.st20 = (p.st20 || 0) + dt) > .7) { p.rs20 = st.t + 1.2; p.st20 = 0; } } else p.st20 = 0; if (rush) { ax *= .25; az *= .25; }
      ux = ux * slow + ax; uz = uz * slow + az;
      // no jump to full speed. Stopping is quicker than starting
      const vx = p.ux20 || 0, vz = p.uz20 || 0, wx = ux - vx, wz = uz - vz, w = Math.hypot(wx, wz), up = Math.hypot(ux, uz) > Math.hypot(vx, vz), mx = (up ? ACC : ACC * 2.4) * dt; if (w > mx) { ux = vx + wx / w * mx; uz = vz + wz / w * mx; }
      let x = o[0] + ux * dt, z = o[1] + uz * dt; [x, z] = P.push(x, z, .22); p.ux20 = (x - o[0]) / dt; p.uz20 = (z - o[1]) / dt; p.x = x; p.z = z; const v = Math.hypot(p.ux20, p.uz20); if (v > .25 && p.mv < .2) p.mv = v; else if (p.mv > .2) p.mv = Math.min(p.mv, Math.max(v, .01));
      // the body turns no faster than a person can
      const t = wrap(p.a - o[3]), mt = (v > .4 ? 6.5 : 3.6) * dt; if (Math.abs(t) > mt) p.a = o[3] + Math.sign(t) * mt; if ((ph === 'walk' || ph === 'gas') && p.d !== undefined && Math.hypot(x - o[0] - dx, z - o[1] - dz) > .03) p.d = R.chain9.of(x, z);
    }
  };
})();
