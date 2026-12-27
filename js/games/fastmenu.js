// Gotta Go Fast: what each player owns, and the menu they pick it on. It all lives on the player's own device, in play money.
'use strict';
(() => {
  const { el, clamp, store } = GC, THUMB = ((document.currentScript && document.currentScript.src) || '').replace(/js\/games\/[^/]*$/, '') + 'fast/img/';
  const RIDES = [['comet', 'Comet', 'Fast car'], ['brute', 'Brute', 'Monster truck'], ['hornet', 'Hornet', 'Motorcycle'], ['board', 'Rocket Board', 'Skateboard'], ['swift', 'Swift', 'Jet'], ['whirl', 'Whirl', 'Helicopter'], ['tank', 'Bulldog', 'Tank']];
  const LEVELS = [['ember', 'Ember Isle', 'Volcano island']];
  const PRICE = [400, 800, 1400, 2200], UPS = [['Speed', 'A higher top speed'], ['Armor', 'More health'], ['Boost', 'Boost lasts longer'], ['Guns', 'Hit harder']];
  // Parts: name, what it does, price. The first of each is free. In the same order as in the rules (sim.js).
  const PARTS = [
    ['Engine', [['Stock', 'Good at everything', 0], ['Sprinter', 'Quick to get going', 900], ['Highway', 'Top speed, slow to build', 1500], ['Dynamo', 'Boost refills by itself', 2200]]],
    ['Booster', [['Flame', 'The classic', 0], ['Nitro', 'Short and very strong', 900], ['Ion', 'Gentle and long', 1500], ['Pulse', 'Starts with a kick', 2200]]],
    ['Guns', [['Twin guns', 'Steady', 0], ['Scatter', 'Wide, strong up close', 900], ['Long shot', 'Slow, heavy, far', 1500], ['Frost guns', 'Slows who it hits', 2200]]],
    ['First weapon', [['None', 'Find crates', 0], ['Bananas', 'Every lap', 700], ['Mines', 'Every lap', 1000], ['Shield', 'Every lap', 1600], ['Rockets', 'Every lap', 2400]]]];
  const COLORS = ['#e01f14', '#ff7a0a', '#ffc400', '#8fd61e', '#0fa85a', '#0fb3a0', '#1aa7f0', '#1a4fe0', '#7a46e0', '#f04a98', '#f2ede0', '#17181c'], money = n => '$' + n.toLocaleString('en-US'), obj = k => store.get(k, {}) || {};
  const bank = {
    get cash() { return store.get('fastcash', 0) || 0; }, set cash(v) { store.set('fastcash', Math.max(0, Math.round(v))); },
    get ride() { const r = store.get('fastride', 'comet'); return RIDES.some(x => x[0] === r) ? r : 'comet'; }, set ride(r) { store.set('fastride', r); }, get gas() { return store.get('fastgas', 0) ? 1 : 0; }, set gas(v) { store.set('fastgas', v ? 1 : 0); },
    up(r) { const a = obj('fastups')[r] || []; return [0, 1, 2, 3].map(k => clamp(a[k] | 0, 0, 4)); }, kit(r) { const a = (obj('fastkit')[r] || {}).p || []; return PARTS.map(([, L], k) => a[k] > 0 && a[k] < L.length && bank.owns(k, a[k]) ? a[k] | 0 : 0); }, col(r) { return (obj('fastkit')[r] || {}).col || ''; }, paint(r, c) { const o = obj('fastkit'); (o[r] = o[r] || {}).col = c; store.set('fastkit', o); },
    owns(k, n) { return !n || (obj('fastown')[k] || []).includes(n); }, fit(r, k, n) { if (!bank.owns(k, n)) { const c = PARTS[k][1][n][2]; if (bank.cash < c) return 0; bank.cash -= c; const o = obj('fastown'); (o[k] = o[k] || []).push(n); store.set('fastown', o); } const o = obj('fastkit'), q = o[r] = o[r] || {}, a = bank.kit(r); a[k] = n; q.p = a; store.set('fastkit', o); return 1; },
    buy(r, k) { const a = bank.up(r), c = PRICE[a[k]]; if (c == null || bank.cash < c) return 0; bank.cash -= c; a[k]++; const o = obj('fastups'); o[r] = a; store.set('fastups', o); return 1; }, earn(id, n) { if (!id || store.get('fastlast', '') === id) return; store.set('fastlast', id); bank.cash += n; },
    // Everything the race needs to know about this player's machine.
    all(r) { r = r || bank.ride; return { ride: r, up: bank.up(r), kit: bank.kit(r), col: bank.col(r), gas: bank.gas }; }
  };
  const tick = n => { try { navigator.vibrate && navigator.vibrate(n || 12); } catch (e) { } }, btn = (c, f, ...k) => { const b = el('button', c, ...k); b.type = 'button'; b.addEventListener('click', () => f(b)); return b; }, no = b => { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); };
  // The workshop: tabs for the ride, its upgrades, its parts and its colour. more: extra tabs [name, make(panel)]. changed(): something was picked or bought.
  const shop = (changed = () => { }, o = {}) => {
    const root = el('div', 'fshop'), tabs = el('div', 'ftabs'), cash = el('b', 'fcash'), panel = el('div', 'fpan'); let at = o.at || 'Ride';
    const card = (cls, f, name, what, foot) => btn('fcard ' + cls, f, el('strong', '', name), el('span', '', what), foot || '');
    const T = [['Ride', () => el('div', 'frides', RIDES.map(([r, a, w]) => { const i = el('img'); i.src = THUMB + 'ride-' + r + '.webp'; i.alt = ''; return btn(r === bank.ride ? 'on' : '', () => { bank.ride = r; tick(); paint(); changed(); }, i, el('strong', '', a), el('span', '', w)); }))],
    ['Upgrades', () => { const r = bank.ride, a = bank.up(r); return el('div', 'fcards', UPS.map(([n, w], k) => { const c = PRICE[a[k]]; return card(c == null ? 'full' : bank.cash >= c ? '' : 'far', b => { if (bank.buy(r, k)) { tick(20); paint(); changed(); } else no(b); }, n, w, el('em', '', el('i', '', [0, 1, 2, 3].map(j => el('u', j < a[k] ? 'on' : ''))), c == null ? 'Full' : money(c))); })); }],
    ...PARTS.map(([t, L], k) => [t, () => { const r = bank.ride, now = bank.kit(r)[k]; return el('div', 'fcards', L.map(([n, w, c], j) => { const own = bank.owns(k, j); return card(j === now ? 'on' : own || bank.cash >= c ? '' : 'far', b => { if (bank.fit(r, k, j)) { tick(20); paint(); changed(); } else no(b); }, n, w, el('em', '', j === now ? 'On' : own ? 'Yours' : money(c))); })); }]),
    ['Color', () => { const r = bank.ride, now = bank.col(r), pick = el('input'); pick.type = 'color'; pick.value = now || '#ff8a1f'; pick.setAttribute('aria-label', 'Your own color'); pick.addEventListener('input', () => { bank.paint(r, pick.value); mark(); changed(); }); const own = el('label', 'fany', pick, el('span', '', 'Any color')), bs = COLORS.map(c => { const b = btn('fdot', () => { bank.paint(r, c); tick(); mark(); changed(); }); b.style.background = c; b.dataset.c = c; b.setAttribute('aria-label', c); return b; }), mark = () => { const v = bank.col(r); bs.forEach(b => b.classList.toggle('on', b.dataset.c === v)); own.classList.toggle('on', !!v && !COLORS.includes(v)); own.style.setProperty('--c', v || '#ff8a1f'); }; mark(); return el('div', 'fdots', bs, own); }],
    ...(o.more || [])];
    const paint = () => { cash.textContent = money(bank.cash); const t = T.find(x => x[0] === at) || T[0]; at = t[0]; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === at)); const y = panel.scrollLeft; panel.textContent = ''; panel.append(t[1]()); panel.scrollLeft = y; };
    for (const [t] of T) { const b = btn('', () => { at = t; tick(8); paint(); panel.scrollLeft = 0; b.scrollIntoView && b.scrollIntoView({ block: 'nearest', inline: 'center' }); }, t); b.dataset.t = t; tabs.append(b); } root.append(el('div', 'fbar', tabs, cash), panel); paint(); root.paint = paint; root.go = t => { at = t; paint(); }; return root;
  };
  GC.fastUI = { COLORS, RIDES, LEVELS, PARTS, bank, shop, THUMB, btn, money, tick };
})();
