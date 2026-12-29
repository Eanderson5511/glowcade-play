// Mile 307, on the phone: your strength and weak spot, the backpack, helping a friend, the night camera and the jump.
'use strict';
(() => {
  const R = globalThis.RN, { el } = GC, C = R.C, now = () => performance.now(), pr = R.Phone.prototype, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); };
  const ART = { choc: '<rect x="5" y="9" width="30" height="22" rx="2" fill="#6b3a20"/><path d="M5 9h13v22H5z" fill="#d9d4c8"/><path d="M18 16h17M18 23h17M26 9v22" stroke="#4a2613" stroke-width="2"/>', inh: '<path d="M12 5h12v18H12z" fill="#dfe6ee"/><path d="M9 19h18v9h8v8H9z" fill="#3f8fd6"/>', wrap: '<rect x="8" y="9" width="24" height="22" rx="8" fill="#d8b48c"/><path d="M8 16h24M8 23h24" stroke="#a57f58" stroke-width="2.4"/>', kit: '<rect x="5" y="11" width="30" height="21" rx="4" fill="#d63a26"/><path d="M15 11V7h10v4" fill="none" stroke="#d63a26" stroke-width="3"/><path d="M20 15v13M13.5 21.5h13" stroke="#fff" stroke-width="4.5"/>', glass: '<circle cx="12" cy="21" r="7" fill="none" stroke="#ece6d4" stroke-width="3"/><circle cx="28" cy="21" r="7" fill="none" stroke="#ece6d4" stroke-width="3"/>' };
  const pic = k => { const b = el('span', 'rn-it'); b.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true">${ART[k]}</svg>`; return b; }, NEED = ['wrap', 'inh', 'choc', '', '', 'glass'], FREE = { walk: 1, gas: 1, maze: 1, manor: 1, bank: 1 };
  const a1 = new THREE.Vector3(), nm = (P, i) => P.s.cast[i] ? P.s.cast[i].n : 'A friend';
  const hud0 = pr.hudUp; pr.hudUp = function () { hud0.call(this); this.bag8 = el('div', 'rn-bag'); this.mk8 = el('div', 'rn-mk sick', el('i'), el('span')); this.bCam = el('button', 'rn-b cam', 'Night camera'); this.bCam.type = 'button'; this.bCam.onclick = () => this.cam8(); this.hud.append(this.bag8, this.mk8, this.bCam); };
  pr.cam8 = function () { this.nc8 = this.nc8 ? 0 : 1; this.bCam.classList.toggle('on', !!this.nc8); this.snd.play('click'); this.P.buzz(12); if (this.nc8 && this.tor) this.light(); };
  const light0 = pr.light; pr.light = function () { light0.call(this); if (this.tor && this.nc8) { this.nc8 = 0; this.bCam.classList.remove('on'); } };
  // slower while the weak spot lasts
  const slow = (v, k, s) => s === 2 ? 0 : s === 1 ? [.46, .5, .42, .62, .75, .8][k] : .85;
  const move0 = pr.move; pr.move = function (dt, s) {
    const h = this.hop8; if (h) { h.t += dt; const u = Math.min(1, h.t / .85); this.x = h.x + (h.X - h.x) * u; this.z = h.z + (h.Z - h.z) * u; this.jy8 = Math.sin(u * Math.PI) * 1.05; this.a += wrap(-Math.PI / 2 - this.a) * Math.min(1, dt * 9); if (u >= 1) { this.hop8 = null; this.jy8 = 0; this.shake = .25; this.snd.play('thud'); this.P.buzz(50); } return; }
    const q = this.v.sk, x = this.x, z = this.z; move0.call(this, dt, s); if (q && q[0] === this.v.me) { const k = slow(this.v, q[1], q[2]); this.x = x + (this.x - x) * k; this.z = z + (this.z - z) * k; }
  };
  // what the button offers: helping comes first
  pr.aid8 = function (s) {
    const v = this.v, q = v.sk, B = v.bag || []; if (!q || !this.free) return null; const me = q[0] === v.me, k = q[2] === 2 ? 'kit' : NEED[q[1]]; if (!k || !B.includes(k) || me && q[2] === 2) return null; const p = this.W && this.W.P[q[0]]; if (!me && (!p || p.lx === undefined || Math.hypot(p.lx - this.x, p.lz - this.z) > 2.3)) return null;
    return this.ad8 = { id: 'aid', label: me ? { choc: 'Eat the chocolate', inh: 'Use the inhaler', wrap: 'Put on the knee wrap' }[k] : q[2] === 2 ? `Rescue ${nm(this, q[0])}` : `Give ${nm(this, q[0])} the ${R.ITEM[k]}`, hold: q[2] === 2 ? 1.6 : .5, x: this.x, z: this.z, r: 9, btn: 1 };
  };
  // every picture, after the camera is set
  pr.tick8 = function (dt, s, v, w, c, U) {
    const ph = s.ph, n = now(), me = v.me, free = this.free && FREE[ph], q = v.sk, mine = q && q[0] === me, t = v.k8 ? v.k8[me] : -1; this.box.classList.toggle('cam8', t === 2 && !!free);
    if (free) { (v.it || []).forEach((i, j) => { if (i[3] || Math.hypot(i[1] - this.x, i[2] - this.z) > 1.0 || (this.pk8 || {})[ph + j] > n) return; if (i[0] !== 'glass' && (v.bag || []).length >= 4) { if (!(this.fu8 > n)) { this.fu8 = n + 9000; this.hint('Your backpack is full.', 3); } return; } this.pk8 = this.pk8 || {}; this.pk8[ph + j] = n + 900; this.P.send({ k: 'pick', i: j }); }); }
    const B = free ? v.bag || [] : [], g = B.join(); if (g !== this.bg8) { this.bg8 = g; this.bag8.textContent = ''; B.forEach(k => { const b = pic(k); b.title = R.ITEM[k]; this.bag8.append(b); }); this.bag8.classList.toggle('on', !!B.length); }
    // the one who feels it
    const k9 = mine ? q[2] === 2 ? 1 : q[2] === 1 ? .62 : .22 : 0; this.sk9 = (this.sk9 || 0) + (k9 - (this.sk9 || 0)) * Math.min(1, dt * 1.6); this.ot8 = (this.ot8 || 0) + ((mine && q[2] === 2 ? 1 : 0) - (this.ot8 || 0)) * Math.min(1, dt * 2.2);
    if (this.jy8) c.position.y += this.jy8; if (this.ot8 > .01) { const o = sm(this.ot8); c.position.y -= 1.15 * o; c.rotation.z += .62 * o; c.rotation.x += .22 * o; w.eyeAt = c.position.clone(); }
    if (this.sk9 > .01 && free) { const calm = this.set.calm ? .35 : 1, z = this.sk9 * calm; U.dizzy.value = Math.max(U.dizzy.value, q && q[1] === 5 ? z * 1.25 : z * .6); U.dark.value = Math.max(U.dark.value, this.ot8 * (.55 + .25 * Math.sin(n / 500)), mine && q[1] === 3 ? z * .3 : 0); if (!this.set.calm) c.rotation.z += Math.sin(n / 620) * .035 * z; this.fear = Math.max(this.fear, mine ? .35 : 0); }
    // the night camera: green, and it needs no battery
    const nc = this.nc8 && free && t === 2 ? 1 : 0; this.nk8 = (this.nk8 || 0) + (nc - (this.nk8 || 0)) * Math.min(1, dt * 9); U.night.value = this.nk8 * .92; this.ex8 = this.ex8 || U.ex.value; if (this.nk8 > .01 || this.nl8) { this.nl8 = this.nk8 > .01; U.ex.value = this.ex8 * (1 + this.nk8 * 1.3); if (!this.nl8) this.ex8 = 0; } else this.ex8 = 0; if (this.nk8 > .02) w.lens8(this.nk8);
    // where the friend is who needs you
    const E = this.mk8, p = q && !mine && free ? w.P[q[0]] : null; if (!p || p.lx === undefined || this.over.classList.contains('on')) E.style.display = 'none'; else { const W9 = this.box.clientWidth, H9 = this.box.clientHeight, V = a1.set(p.lx, (this.y9 || 0) + (q[2] === 2 ? 1.0 : 2.0), p.lz); c.updateMatrixWorld(); V.applyMatrix4(c.matrixWorldInverse.copy(c.matrixWorld).invert()); const back = V.z > -.1; V.applyMatrix4(c.projectionMatrix); let px = (V.x * .5 + .5) * W9, py = (.5 - V.y * .5) * H9; if (back || px < 24 || px > W9 - 24) { px = wrap(Math.atan2(-(p.lx - this.x), -(p.lz - this.z)) - this.a) > 0 ? 24 : W9 - 24; py = H9 * .38; } py = C(py, 90, H9 - 190); const k = q[2] === 2 ? 'kit' : NEED[q[1]], d = Math.round(Math.hypot(p.lx - this.x, p.lz - this.z) * 3.28), tx = `${nm(this, q[0])} needs ${k ? { choc: 'chocolate', inh: 'an inhaler', wrap: 'a knee wrap', kit: 'the rescue kit', glass: 'their glasses' }[k] : 'a friend'}, ${d} ft`; E.style.display = 'block'; E.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`; if (E.t9 !== tx) { E.t9 = tx; E.lastChild.textContent = tx; } E.classList.toggle('rgt', px > W9 * .55); }
    if (!this.tl8 && t >= 0 && ph === 'car' && v.T > 21) { this.tl8 = 1; const q = R.TRAIT[t]; this.hint(`You: ${q.n.toLowerCase()}. ${q.d[0].toUpperCase() + q.d.slice(1)}. Weak spot: ${q.w.toLowerCase()}.`, 7); }
  };
  const ev0 = pr.ev5; pr.ev5 = function (e, mine) {
    const S = this.snd, w = this.W, f = e.i >= 0 && !mine ? this.near(e.i) : [1, 0], N = nm(this, e.i), T = R.TRAIT[e.t] || {}, me = this.v.me; switch (e.k) {
      case 'got8': S.play('case', f); if (mine) { this.P.buzz([15, 25, 30]); this.hint(`You found a ${R.ITEM[e.t]}. It’s in your backpack.`, 3.4); } return 1;
      case 'sick8': S.play('swell', f); this.P.buzz(mine ? [60, 60, 60, 60, 120] : 40); this.hint(mine ? R.SICK[e.t][0] : `${N} ${R.SICK[e.t][1]}.`, 6); return 1;
      case 'bad8': if (mine) { S.play('breath'); this.P.buzz([90, 60, 90]); } return 1;
      case 'out8': S.play('thud', f); S.play('hit', f); this.P.buzz([120, 60, 120]); this.hint(mine ? 'You passed out. A friend has to bring the rescue kit.' : `${N} passed out! Bring the rescue kit, not food. Chocolate comes after.`, 7); return 1;
      case 'wake8': S.play('done', f); this.hint(mine ? 'You’re awake. Now you need something sweet.' : `${N} is awake. Now the chocolate.`, 5); return 1;
      case 'heal8': S.play('done', f); this.P.buzz([20, 40, 60]); this.hint(mine ? e.b >= 0 && e.b !== me ? `${nm(this, e.b)} helped you. You feel better.` : 'You feel better.' : e.b === me ? `You saved ${N}.` : `${N} feels better.`, 4); return 1;
      case 'no8': if (!mine) { S.play('thud', f); return 1; } S.play('thud'); this.P.buzz([50, 30, 50]); this.shake = .2; this.hint(e.t === 3 ? `Too far for you. ${nm(this, e.h)} can make that jump.` : e.t === 4 ? `You don’t fit. ${nm(this, e.h)} does.` : `It won’t move. ${nm(this, e.h)} is strong enough, or do it with two.`, 4); return 1;
      case 'lock8': S.play('clunk', f); S.play('thud', f); this.hint('Locked. There’s a small broken window next to it.', 4); return 1;
      case 'crawl8': S.play('rustle', f); setTimeout(() => S.play('thud', f), 900); setTimeout(() => S.play('clunk'), 2000); if (mine) { this.fear = .5; this.cr8 = now() + 2300; } return 1;
      case 'hop8': S.play('whoosh', f); if (mine) { this.hop8 = { t: 0, x: this.x, z: this.z, X: R.GAP8.x + 1.75, Z: R.GAP8.z }; } return 1;
      case 'rope8': S.play('whoosh', f); return 1; case 'bridge8': S.play('skid', [.4, 0]); setTimeout(() => { S.play('thud'); S.play('boom', [.5, 0]); this.P.buzz([80, 40, 60]); this.shake = .4; }, 780); return 1;
    } return ev0.call(this, e, mine);
  };
  // the choice in the lobby: six strengths, one each
  pr.pick8 = function () { const v = this.v, tw = v.tw || [], me = tw[v.me]; return el('div', 'rn-tr', el('h4', '', 'What you’re good at'), el('div', '', R.TRAIT.map((t, i) => { const o = this.s.cast.find((c, j) => j !== v.me && !c.bot && tw[j] === i), b = el('button', me === i ? 'on' : '', el('b', '', t.n), el('span', '', t.d), el('i', '', `${t.w}: ${t.x}`)); b.type = 'button'; if (o) b.append(el('em', '', `${o.n} has this too. First come, first served.`)); b.onclick = () => { this.P.send({ k: 'tr', i }); this.P.buzz(12); }; return b; }))); };
})();
