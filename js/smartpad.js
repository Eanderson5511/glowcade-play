// Smart Game Controller. Button labels adapt to your game. Touch lights up.
'use strict';
(() => {
  const PRESETS = {
    adventure: { tab: 'ADVENTURE', aim: 'AIM', item: 'USE ITEM', map: 'MAP', acts: ['RUN', 'USE', 'LIGHT', 'LOOK BACK'], move: 'MOVE', look: 'LOOK' },
    racing: { tab: 'RACING', aim: 'SHOOT', item: 'USE ITEM', map: 'HELP', acts: ['GAS', 'BOOST', 'DRIFT', 'JUMP'], move: 'STEER', look: 'LOOK' },
    princess: { tab: 'ADVENTURE', aim: 'MAGIC WORDS', item: 'BAG', map: 'MAP', acts: ['JUMP', 'TALK', 'SPIN', 'PICK UP'], move: 'MOVE', look: 'LOOK' },
    arcade: { tab: 'ACTION', aim: 'AIM', item: 'USE', map: 'HELP', acts: ['USE', 'JUMP', 'DODGE', 'TALK'], move: 'MOVE', look: 'LOOK' }
  };
  const THEMES = [['neon', 'Neon'], ['gc', 'GameCube'], ['ps', 'PS1'], ['n64', 'N64']];
  let theme = 'neon'; try { theme = localStorage.getItem('gc.smartTheme') || localStorage.getItem('gc.theme307') || 'neon'; if (theme === 'gc' || theme === 'ps' || theme === 'n64') {} else theme = 'neon'; } catch (e) {}
  let choice = 'smart'; try { choice = localStorage.getItem('gc.smartChoice') || 'smart'; if (!['smart', 'gameboy', 'classic', 'hidden'].includes(choice)) choice = 'smart'; } catch (e) {}
  const gb = () => choice === 'gameboy';
  const fireResize = () => { try { dispatchEvent(new Event('resize')); } catch (e) {} setTimeout(() => { try { dispatchEvent(new Event('resize')); } catch (e) {} }, 380); };
  const applyTheme = () => { document.body.dataset.smartTheme = theme; document.querySelectorAll('.smart-theme').forEach(b => b.textContent = 'Theme: ' + (THEMES.find(t => t[0] === theme) || THEMES[0])[1]); };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const lit = (e, on) => e.classList.toggle('smart-lit', !!on);
  const pressable = (e, down, up) => {
    const pts = new Set();
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) {} pts.add(ev.pointerId); lit(e, 1); if (down) down(ev); });
    const end = ev => { if (!pts.delete(ev.pointerId)) return; if (!pts.size) { lit(e, 0); if (up) up(ev); } };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, end);
    e.addEventListener('contextmenu', ev => ev.preventDefault()); return e;
  };
  const clicker = (label, cls, fn) => pressable(el('button', cls, label), () => { if (fn) fn(); }, null);
  const holder = (label, cls, down, up) => pressable(el('button', cls, label), down, up);
  const SET0 = { scale: 1, stick: 1, gap: 1, glow: 1, flip: 0 };
  let set = { ...SET0 }; try { set = { ...SET0, ...JSON.parse(localStorage.getItem('gc.smartSet') || '{}') }; } catch (e) {}
  const applySet = () => { const cl=(v,a,b)=>Math.max(a,Math.min(b,+v||1)); set.scale=cl(set.scale,.75,1.15); set.stick=cl(set.stick,.75,1.1); set.gap=cl(set.gap,.6,1.25); set.glow=cl(set.glow,.3,2); const r = document.documentElement.style; r.setProperty('--smart-scale', set.scale); r.setProperty('--smart-stick', set.stick); r.setProperty('--smart-gap', set.gap); r.setProperty('--smart-glow', set.glow); document.body.classList.toggle('smart-flip', !!set.flip); try { localStorage.setItem('gc.smartSet', JSON.stringify(set)); } catch (e) {} };
  function settings() {
    document.querySelectorAll('.smart-set').forEach(e => e.remove());
    const wrap = el('div', 'smart-set'), card = el('div', 'smart-set-card'); card.append(el('h2', '', 'Controller settings'), el('div', 'smart-note', 'It adjusts to your phone. You can adjust it too.'));
    const slider = (label, key, min, max) => { const l = el('label', '', label), i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = .05; i.value = set[key]; i.setAttribute('aria-label', label); i.oninput = () => { set[key] = +i.value; applySet(); }; card.append(l, i); };
    slider('Button size', 'scale', .75, 1.15); slider('Stick size', 'stick', .75, 1.1); slider('Spacing', 'gap', .6, 1.25); slider('Glow brightness', 'glow', .3, 2);
    const row = el('div', 'smart-set-row');
    row.append(clicker(set.flip ? 'Left hand: on' : 'Left hand: off', 'smart-pill', e => { set.flip = set.flip ? 0 : 1; applySet(); settings(); }),
      clicker('Reset to auto', 'smart-pill', () => { set = { ...SET0 }; applySet(); settings(); }),
      clicker('Done', 'smart-pill start', () => wrap.remove()));
    card.append(row); wrap.append(card); wrap.addEventListener('pointerdown', e => { if (e.target === wrap) wrap.remove(); }); document.body.append(wrap);
  }
  const pause = () => { if (window.GC && GC.pad && GC.pad.pause) GC.pad.pause(); };
  const resume = () => { if (window.GC && GC.pad && GC.pad.send) GC.pad.send({ k: 'h9', d: 'go' }); };
  const help = () => { if (window.GC && GC.howto && GC.howto.open) GC.howto.open(); };
  function head(mode, o = {}) {
    const p = PRESETS[mode] || PRESETS.arcade, h = el('div', 'smart-head' + (gb() ? ' gb-head' : ''));
    h.append(el('div', 'smart-title', gb() ? 'GAME BOY' : 'SMART GAME CONTROLLER'));
    const tabs = el('div', 'smart-tabs');
    for (const [k, label] of [['adventure', '▲ ADVENTURE'], ['racing', '⚑ RACING'], ['arcade', '⚔ ACTION']]) {
      const on = (mode === 'princess' ? 'adventure' : mode) === k;
      tabs.append(clicker(label, 'smart-tab' + (on ? ' on' : ''), () => { if (!on && window.GC && GC.pad && GC.pad.toast) GC.pad.toast('Labels match this game: ' + p.tab); }));
    }
    const trigs = el('div', 'smart-trigs');
    trigs.append(holder('◎ ' + (o.aimLabel || p.aim), 'smart-trig l', o.aimDown, o.aimUp), holder('⚗ ' + (o.itemLabel || p.item), 'smart-trig r', o.itemDown, o.itemUp));
    const small = el('div', 'smart-small');
    small.append(clicker(gb() ? 'SELECT ' + (o.mapLabel || p.map) : '▦ ' + (o.mapLabel || p.map), 'smart-pill map', o.map || help), clicker('❚❚ PAUSE', 'smart-pill pause', o.pause || pause), clicker('▶ START', 'smart-pill start', o.start || resume));
    const th = clicker('', 'smart-theme', () => { const i = THEMES.findIndex(t => t[0] === theme); theme = THEMES[(i + 1) % THEMES.length][0]; try { localStorage.setItem('gc.smartTheme', theme); if (theme !== 'neon') localStorage.setItem('gc.theme307', theme); } catch (e) {} applyTheme(); document.querySelectorAll('.rn').forEach(r => { r.classList.remove('theme-gc', 'theme-ps', 'theme-n64'); if (theme !== 'neon') r.classList.add('theme-' + theme); }); });
    small.append(th, clicker('⚙ Settings', 'smart-pill set', settings)); h.append(tabs, trigs, small); applyTheme(); return h;
  }
  function stick(label, icon, onMove) {
    const s = el('div', 'smart-stick'); const nub0 = el('i'); nub0.append(el('span', '', icon), el('b', '', label)); s.append(nub0); const nub = s.firstChild; let id = null, cx = 0, cy = 0;
    const move = ev => { const r = s.getBoundingClientRect(), dx = ev.clientX - cx, dy = ev.clientY - cy, m = r.width * .32, d = Math.hypot(dx, dy) || 1, k = Math.min(1, m / d); nub.style.transform = `translate(${dx * k}px,${dy * k}px)`; if (onMove) onMove(Math.max(-1, Math.min(1, dx / m)), Math.max(-1, Math.min(1, dy / m)), ev); };
    s.addEventListener('pointerdown', ev => { ev.preventDefault(); id = ev.pointerId; try { s.setPointerCapture(id); } catch (x) {} const r = s.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; s.classList.add('dn'); lit(s, 1); move(ev); });
    s.addEventListener('pointermove', ev => { if (ev.pointerId === id) move(ev); });
    const end = ev => { if (ev.pointerId !== id) return; id = null; s.classList.remove('dn'); lit(s, 0); nub.style.transform = ''; if (onMove) onMove(0, 0, ev, 1); };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) s.addEventListener(n, end); return s;
  }
  const proxyDown = target => ev => { if (!target) return; target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: ev.pointerId, clientX: ev.clientX, clientY: ev.clientY, pointerType: ev.pointerType || 'touch' })); };
  const proxyUp = target => ev => { if (!target) return; target.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: ev.pointerId, clientX: ev.clientX, clientY: ev.clientY, pointerType: ev.pointerType || 'touch' })); };
  const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true }));

  function decorateGeneric(body) {
    if (body.dataset.smart) return; body.dataset.smart = '1';
    const a = body.querySelector('.ab.a'), b = body.querySelector('.ab.b'), huge = body.querySelector('.huge');
    const mode = 'arcade';
    body.prepend(head(mode, {
      aimDown: proxyDown(b || huge), aimUp: proxyUp(b || huge), itemDown: proxyDown(a || huge), itemUp: proxyUp(a || huge)
    }));
    body.append(el('div', 'smart-note', 'Button labels adapt to your game'));
  }
  function decorateRace(body) {
    const box = body.querySelector('.fpad'); if (!box || box.dataset.smart) return; box.dataset.smart = '1';
    const tip = box.querySelector('.fz span'); if (tip) tip.textContent = 'STEER';
    const labels = { boost: 'BOOST', fire: 'SHOOT', jump: 'JUMP', drift: 'DRIFT', sec: 'WEAPON 2', mine: 'MINE', zap: 'SPECIAL', item: 'ITEM', taunt: 'TAUNT', gas: 'GAS' };
    for (const k in labels) { const t = box.querySelector('.f-' + k + ' b'); if (t) t.textContent = labels[k]; }
    box.append(head('racing', {
      aimDown: () => key('KeyF', 1), aimUp: () => key('KeyF', 0),
      itemDown: () => key('KeyE', 1), itemUp: () => key('KeyE', 0),
      start: () => { const r = document.querySelector('.fgo'); if (r) r.click(); else resume(); }
    }));
  }
  function decorateRunnow(rn) {
    // TV big-screen view gets no controller. Everywhere else the smart
    // controller shows: full screen in TV split pad mode, and as a
    // translucent dock over the game in solo phone play.
    if (rn.classList.contains('tv')) { const old = rn.querySelector('.smart-rn'); if (old) old.remove(); const sh = rn.querySelector('.smart-show'); if (sh) sh.remove(); rn.dataset.smart = ''; rn.classList.remove('smart-solo-on'); return; }
    const mode = rn.classList.contains('controller9') ? 'tvpad' : 'solo';
    if (rn.dataset.smart === mode && rn.querySelector('.smart-rn')) return;
    rn.dataset.smart = mode;
    rn.querySelectorAll('.smart-rn,.smart-show').forEach(e => e.remove());
    const touch = rn.querySelector('.rn-touch');
    const sendTouch = (side, x, y, ev, end) => {
      if (!touch) return; const r = touch.getBoundingClientRect(), cx = r.left + r.width * (side === 'move' ? .22 : .78), cy = r.top + r.height * .62;
      const type = end ? 'pointerup' : (sendTouch[side] ? 'pointermove' : 'pointerdown'); sendTouch[side] = !end;
      touch.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: side === 'move' ? 9101 : 9102, clientX: cx + x * 70, clientY: cy + y * 70, pointerType: 'touch' }));
    };
    const btnBy = cls => rn.querySelector('.rn-b.' + cls);
    const use = btnBy('use'), run = btnBy('run'), light = btnBy('light'), back = btnBy('back');
    const solo = mode === 'solo';
    const wrap = el('div', 'smart-rn' + (solo ? ' smart-solo' : '') + (gb() ? ' gb' : ''));
    if (gb() && !solo) wrap.append(el('div', 'gb-screen', 'GAME BOY · Look at the TV'));
    wrap.append(head('adventure', {
      aimLabel: 'L LIGHT', itemLabel: 'R RUN + USE',
      aimDown: () => light && light.click(), itemDown: ev => { proxyDown(run)(ev); proxyDown(use)(ev); }, itemUp: ev => { proxyUp(run)(ev); proxyUp(use)(ev); },
      map: () => { const g = rn.querySelector('.rn-goal'); if (g) g.classList.toggle('on'); },
      start: () => { const s = rn.querySelector('.rn-cbtn.start'); if (s) s.click(); else resume(); }
    }));
    const mid = el('div', 'smart-mid');
    const sticks = el('div', 'smart-sticks');
    sticks.append(stick('MOVE', '🏃', (x, y, ev, end) => sendTouch('move', x, y, ev, end)), stick('LOOK', '👁', (x, y, ev, end) => sendTouch('look', x, y, ev, end)));
    const acts = el('div', 'smart-acts');
    const defs = [['RUN', run], ['USE', use], ['LIGHT', light], ['LOOK BACK', back]];
    defs.forEach(([label, target], i) => acts.append(holder(label, 'smart-act c' + i, label === 'LIGHT' ? () => target && target.click() : proxyDown(target), proxyUp(target))));
    mid.append(sticks, acts); wrap.append(mid, el('div', 'smart-note', 'Button labels adapt to your game')); rn.append(wrap);
    if (solo && gb()) { rn.classList.add('smart-solo-on'); }
    else if (solo) {
      let hidden = false; try { hidden = localStorage.getItem('gc.smartSoloHide') === '1'; } catch (e) {}
      const show = clicker('🎮 Controller', 'smart-show', () => setHidden(false));
      const setHidden = h => { hidden = h; wrap.style.display = h ? 'none' : ''; show.style.display = h ? '' : 'none'; rn.classList.toggle('smart-solo-on', !h); try { localStorage.setItem('gc.smartSoloHide', h ? '1' : '0'); } catch (e) {} };
      const small = wrap.querySelector('.smart-small');
      if (small) small.append(clicker('Hide', 'smart-pill hide', () => setHidden(true)));
      rn.append(show); setHidden(hidden);
    } else rn.classList.remove('smart-solo-on');
  }
  function decoratePrincess() {
    const pl = document.querySelector('.plw'); if (!pl || pl.dataset.smart) return; pl.dataset.smart = '1';
    const click = sel => () => { const b = pl.querySelector(sel); if (b) b.click(); };
    const wrap = el('div', 'smart-pl' + (gb() ? ' gb' : ''));
    wrap.append(head('princess', { aimLabel: 'L MAGIC WORDS', itemLabel: 'R BAG', aimDown: click('.pl-b.mag'), itemDown: click('.pl-b.bag'), map: click('.pl-b.kmp'), start: () => { const g = pl.querySelector('.pl-go'); if (g) g.click(); else resume(); } }));
    if (gb()) {
      const held = new Set();
      const moveKeys = (x, y, ev, end) => { const want = new Set(); if (!end) { if (x < -.35) want.add('a'); if (x > .35) want.add('d'); if (y < -.35) want.add('w'); if (y > .35) want.add('s'); }
        for (const k of [...held]) if (!want.has(k)) { held.delete(k); document.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true })); }
        for (const k of want) if (!held.has(k)) { held.add(k); document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); } };
      const mid = el('div', 'smart-mid'), sticks = el('div', 'smart-sticks'), acts = el('div', 'smart-acts');
      sticks.append(stick('MOVE', '✿', moveKeys), stick('LOOK', '👁', moveKeys));
      [['JUMP', '.pl-b.jump'], ['TALK', '.pl-b.talk'], ['ACTION', '.pl-b.act'], ['WARDROBE', '.pl-b.ward']].forEach(([label, sel], i) => {
        const t = () => pl.querySelector(sel);
        acts.append(holder(label, 'smart-act c' + i, ev => { const b = t(); if (b) proxyDown(b)(ev); }, ev => { const b = t(); if (b) proxyUp(b)(ev); }));
      });
      mid.append(sticks, acts); wrap.append(mid);
    }
    pl.append(wrap);
  }
  function setChoice(c) {
    choice = c;
    try { localStorage.setItem('gc.smartChoice', c); if (c === 'smart') localStorage.setItem('gc.smartSoloHide', '0'); } catch (e) {}
    document.body.dataset.smartChoice = c; document.body.classList.toggle('gb-on', gb());
    document.querySelectorAll('.smart-rn,.smart-show,.smart-pl').forEach(e => e.remove());
    document.querySelectorAll('.pbody .smart-head,.pbody .smart-note,.fpad .smart-head').forEach(e => e.remove());
    document.querySelectorAll('[data-smart]').forEach(e => { e.dataset.smart = ''; });
    document.querySelectorAll('.rn').forEach(r => r.classList.remove('smart-solo-on'));
    document.querySelectorAll('.smart-choice-block').forEach(e => e.remove());
    scan(); fireResize();
  }
  // Controller choice inside the in-game pause Settings screen.
  function decorateSettings() {
    document.querySelectorAll('.h9c.wide .h9s').forEach(box => {
      if (box.querySelector('.smart-choice-block')) return;
      const seg = (label, opts, cur, fn) => {
        const row = el('div', 'smart-choice-row'); row.append(el('b', '', label));
        const g = el('div', 'smart-choice-seg');
        for (const [k, t] of opts) { const b = clicker(t, 'smart-choice-btn' + (k === cur ? ' on' : ''), () => fn(k)); b.setAttribute('aria-pressed', k === cur); g.append(b); }
        row.append(g); return row;
      };
      const block = el('div', 'smart-choice-block');
      block.append(
        seg('Controller', [['smart', 'Smart'], ['gameboy', 'Game Boy'], ['classic', 'Classic'], ['hidden', 'Hidden']], choice, setChoice),
        seg('Controller theme', THEMES, theme, k => { theme = k; try { localStorage.setItem('gc.smartTheme', theme); if (theme !== 'neon') localStorage.setItem('gc.theme307', theme); } catch (e) {} applyTheme(); document.querySelectorAll('.rn').forEach(r => { r.classList.remove('theme-gc', 'theme-ps', 'theme-n64'); if (theme !== 'neon') r.classList.add('theme-' + theme); }); document.querySelectorAll('.smart-choice-block').forEach(e => e.remove()); scan(); }),
        clicker('⚙ Controller size settings', 'smart-pill set', settings)
      );
      box.append(block);
    });
  }
  function scanInner() {
    try { const stored = localStorage.getItem('gc.smartChoice'); if (stored && stored !== choice && ['smart', 'gameboy', 'classic', 'hidden'].includes(stored)) { choice = stored; document.querySelectorAll('.smart-rn,.smart-show,.smart-pl').forEach(e => e.remove()); document.querySelectorAll('.pbody .smart-head,.pbody .smart-note,.fpad .smart-head').forEach(e => e.remove()); document.querySelectorAll('[data-smart]').forEach(e => { e.dataset.smart = ''; }); document.querySelectorAll('.smart-choice-block').forEach(e => e.remove()); fireResize(); } } catch (e) {}
    applyTheme(); document.body.dataset.smartChoice = choice; document.body.classList.toggle('gb-on', gb());
    decorateSettings();
    if (choice === 'classic') return;
    if (choice === 'hidden') {
      // No controller on screen. A small pill brings Smart back.
      document.querySelectorAll('.rn:not(.tv)').forEach(rn => {
        if (rn.querySelector('.smart-show')) return;
        rn.append(clicker('🎮 Controller', 'smart-show', () => setChoice('smart')));
      });
      return;
    }
    document.querySelectorAll('.pbody.v-stick,.pbody.v-one').forEach(decorateGeneric);
    document.querySelectorAll('.pbody.v-race').forEach(decorateRace);
    document.querySelectorAll('.rn').forEach(decorateRunnow);
    decoratePrincess();
  }
  // v152: scan() mutates the DOM it observes. Without a guard the observer
  // re-triggered scan forever and froze every game on Play (stack captured in
  // headless Chromium: scan -> MutationObserver -> scan). Disconnect while
  // scanning, coalesce bursts, never re-enter.
  let scanning = false, scanQueued = false, observer = null;
  function scan() {
    if (scanning) { scanQueued = true; return; }
    scanning = true;
    if (observer) observer.disconnect();
    try { scanInner(); } finally {
      scanning = false;
      if (observer) observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      if (scanQueued) { scanQueued = false; setTimeout(scan, 50); }
    }
  }
  window.GC = window.GC || {}; GC.smartPresets = PRESETS; GC.smartSettings = settings; GC.smartChoice = () => choice; GC.setSmartChoice = setChoice; applySet(); GC.smartScan = scan;
  addEventListener('storage', scan); addEventListener('orientationchange', fireResize);
  let scanTimer = 0; observer = new MutationObserver(() => { if (!scanning && !scanTimer) scanTimer = setTimeout(() => { scanTimer = 0; scan(); }, 150); });
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  scan();
})();
