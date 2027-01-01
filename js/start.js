// Decides what this page is: the big screen, a phone controller, or the console app's own first page.
'use strict';
(() => {
  const { setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance, Date } = GC.raw;
  const q = new URLSearchParams(location.search), p = location.pathname.replace(/\/+$/, ''), { el, btn } = GC, app = window.GlowApp; let desk = '';
  // v151: ultra safe solo never waits on a stale join code, explicit typed join only.
  if (window.__GC_ULTRA && (q.get('c') || q.has('join')) && !q.has('tv') && !q.has('inner') && !q.has('pad')) { try { sessionStorage.removeItem('gc.in'); sessionStorage.removeItem('gc.joinTyped'); sessionStorage.setItem('gc.soloLock', '1'); history.replaceState(null, '', './?games&solo=1'); } catch (e) { } q.delete('c'); q.delete('join'); }
  if (GC.page && q.has('tv') && !q.has('phones')) { addToHome(); awake(); }
  if (p === '/tv' || q.has('tv')) return void GC.startHost({ phones: q.has('phones') });
  if (p === '/pad' || q.has('pad') || q.has('inner')) return void GC.startPad({ inner: q.has('inner'), key: q.has('key'), code: q.get('c') || '', auto: q.has('auto'), tok: q.get('tok') || '' });
  if (p === '/console' || q.has('console')) return void home();
  if (GC.page && !q.get('c')) { addToHome(); return void begin(); } // somebody who only joins keeps nothing, which saves mobile data
  GC.startPad({ code: q.get('c') || '' });

  // The page's own screens, one after the other: the title, the games, the game on phones. The phone's own Back goes through them as well.
  function begin() {
    const root = document.getElementById('app'), at = () => history.state && history.state.v || (window.__GC_ULTRA || /[?&](games|go=)/.test(location.search) ? 'games' : 'title'), show = v => { if (v === 'games') home(); else GC.title.run(root, () => go('games')); }; let now = '';
    const go = v => { history.pushState({ v, in: 1 }, '', v === 'title' ? './' : './?games'); if (v !== 'phones') { now = v; show(v); } else now = v; };
    GC.title.again = () => { now = 'title'; GC.title.run(root, () => go('games')); };
    // The phone's Back is one step back inside the game as well: it closes a page, pauses, and only leaves the room from its first screen.
    begin.phones = () => go('phones'); begin.back = () => { if (history.state && history.state.in) history.back(); else if (now === 'games') { history.replaceState({ v: 'title' }, '', './'); now = 'title'; show('title'); } else location.replace('./?games'); };
    addEventListener('popstate', () => { const v = at(); if (now === 'phones') { const f = [...document.querySelectorAll('iframe')].map(f => { try { return f.contentWindow; } catch (e) { return null; } }), h = f.map(w => w && w.GC && w.GC.host).find(Boolean), p = f.map(w => w && w.GC && w.GC.pad).find(Boolean); if (h && p && p.back && !begin.out) { history.pushState({ v: 'phones', in: 1 }, '', './?games'); p.back(); return; } return void location.reload(); } if (v !== now) { now = v; show(v); } });
    const v = at(); now = v === 'phones' ? 'games' : v; if (v === 'phones') history.replaceState({ v: 'games', in: history.state.in }, '', './?games'); show(now);
  }

  // First page inside the console app (phone or computer).
  function home() {
    if (q.has('desk')) hello();
    document.body.className = 'home'; const root = document.getElementById('app'); root.textContent = ''; let addr = ''; try { addr = app ? app.address() : desk || location.host; } catch (e) { }
    const card = (t, d, fn, c) => { const b = btn('', 'hc ' + c, fn); b.append(el('b', '', t), el('span', '', d)); return b; };
    const faces = el('div', 'hf', [0, 1, 4, 6, 3].map(i => GC.face(i, 64)));
    const ad = el('p', 'had', addr ? '' : 'Join Wi-Fi first, or turn on your hotspot, so the other phones can find you.'); if (addr) ad.append('Everyone needs the same Wi-Fi. This console is at ', el('b', '', addr));
    if (q.has('desk')) { root.append(el('div', 'hm', el('h1', 'brand', 'Glowcade'), faces, el('h2', '', 'Ready to play?'), card('Play on this screen', 'Alone with the keyboard, or with phones that join by code.', () => location.href = './?tv', 'c1'), card('Play on another screen', 'Open the address on a TV or another computer.', () => tv(addr), 'c2'), el('div', 'h2t', card('Make a game', 'Say your idea and it gets built.', idea, 'c4'), card('Add a game file', 'Play old games you own.', shelf, 'c5')), el('p', 'had', 'Everyone needs the same Wi-Fi. If Windows asks about the network, choose Allow, or the phones cannot join.'))); return; }
    if (GC.page) {
      const phone = small(), code = el('input', 'codein'); code.placeholder = 'CODE'; code.maxLength = GC.CODE; code.autocomplete = 'off'; code.spellcheck = false; code.autocapitalize = 'characters'; code.setAttribute('aria-label', 'Code on the big screen'); code.oninput = () => code.value = code.value.toUpperCase().replace(/[^A-Z]/g, '');
      const join = el('form', 'hj', code, el('button', 'go', 'Join')); join.onsubmit = e => { e.preventDefault(); if (code.value.length === GC.CODE) { try { sessionStorage.removeItem('gc.soloLock'); sessionStorage.removeItem('gc.loop'); sessionStorage.setItem('gc.joinTyped', JSON.stringify({ c: code.value, t: Date.now() })); } catch (x) { } location.href = './?join=1&c=' + code.value; } else code.focus(); };
      const big = card(phone ? 'Use a TV or projector' : 'Play on this screen', phone ? 'Cast this phone to it. Other phones are the controllers.' : 'Phones join with a code. Gamepads and the keyboard work too.', () => location.href = './?tv', phone ? 'c3' : 'c1'), solo = card('Play on our phones', 'No TV needed. Send friends a link and everyone sees the game on their own phone. Works alone too.', () => phones(), 'c1'), own = el('div', GC.only ? '' : 'h2t', card('Add a game', 'Play old games you own.', shelf, 'c5'), GC.only ? null : card('Make a game', 'Say your idea and it gets built.', idea, 'c4'));
      // The games themselves: one tap opens the console with that game picked.
      const pick = GC.only ? el('div', 'h2t hgs', GC.games.filter(g => !g.hidden && !(g.grown && GC.store.get('kid', 0))).map(g => { const b = btn('', 'hc hg', () => { GC.store.set('sel', g.id); if (phone) phones(); else location.href = './?tv'; }); const i = el('i'); i.style.background = `linear-gradient(140deg, ${g.c1}, ${g.c2})`; if (g.poster) i.style.background = `50% 100%/cover url(${g.poster})`; b.append(i, el('b', '', g.name, g.grown ? el('em', '', 'For grown-ups') : null)); return b; })) : null;
      root.append(el('div', 'hm games', el('div', 'htop', btn('Back', 'mini hback', () => begin.back()), el('h1', 'brand', 'Glowcade')), el('h2', '', pick ? 'What will you play?' : 'Ready to play?'), pick, ...(phone ? [solo, big, el('p', 'hl', 'Join with a code'), join, own] : [big, own, el('p', 'hl', 'Or use this device as a controller'), join]), el('p', 'had', 'Your games stay on this device. Phones that join only send button presses, so no game file goes to them.'), GC.fresh.line())); GC.title.nav(root.firstChild, () => begin.back()); if (!phone) (root.querySelector('.hg') || big).focus({ preventScroll: true }); const g0 = q.get('go'); if (g0) { q.delete('go'); if (g0 === 'phones') phones(); if (g0 === 'shelf') shelf(); } return;
    }
    root.append(el('div', 'hm', el('h1', 'brand', 'Glowcade'), faces, el('h2', '', 'Where is the big screen?'),
      card('A TV or computer', 'Open the address on it. This phone becomes a controller.', () => tv(addr), 'c1'), card('This phone, shown on the TV', app ? 'Cast it. The TV gets the game and you keep a controller.' : 'Use AirPlay or screen mirroring.', () => cast(addr), 'c2'), card('No big screen', 'The game shows on every phone. Good for playing alone too.', () => phones(), 'c3'), el('h2', 'hor', 'Or start with a game'), el('div', 'h2t', card('Make a game', 'Say your idea and it gets built.', idea, 'c4'), card('Add a game file', 'Play old games you own.', shelf, 'c5')), ad, app ? btn('Free AI game maker', 'ghost', ai) : ''));
    const g0 = q.get('go'); if (g0) { q.delete('go'); if (g0 === 'phones') phones(); if (g0 === 'shelf') shelf(); }
  }
  // Say an idea first, then choose where to play. The console makes it as soon as it is on.
  function idea() { const root = document.getElementById('app'); root.textContent = ''; const t = el('textarea', 'idea'); t.maxLength = 140; t.rows = 3; t.placeholder = 'Penguins stealing pizza from a giant shark'; const n = el('p', 'fine', 'It will be ready on the console when the screen opens.'); root.append(el('div', 'hm', back(), el('h2', '', 'Describe your game'), t, n, btn('Next', 'go', () => { const v = t.value.trim() || t.placeholder; GC.store.set('idea', v); home(); document.querySelector('.hm h2').textContent = 'Great idea. Where will you play it?'; }))); t.focus(); }
  // Game files the person owns, kept in this browser only.
  async function shelf() {
    const R = GC.retro, root = document.getElementById('app'); root.textContent = ''; const l = el('div', 'shl'), msg = el('p', 'err'), free = btn('Add a free game to try powers on', 'ghost', async () => { msg.textContent = ''; try { await GC.modStudio.free(); draw(); } catch (e) { msg.textContent = 'That did not work. Try again.'; } }), box = el('div', 'hm', back(), el('h2', '', 'My games'), el('p', '', 'Add game files from games you own. They stay on this device and are never sent anywhere. For a disc game, pick all its files together, or its zip.'), l, msg, btn('Add a game', 'go', async () => { msg.textContent = ''; try { const p = await R.pick(); if (!p) return; msg.textContent = 'Adding. Big games take a minute.'; const l = await R.addFiles(p, t => msg.textContent = t); msg.textContent = l.every(f => f.system) ? 'Your PlayStation startup file is in.' : ''; draw(); } catch (e) { msg.textContent = String(e.message || e); } }), free); root.append(box);
    const draw = async () => { const fs = await R.list(); l.textContent = ''; free.style.display = GC.page || fs.some(f => f.free) ? 'none' : ''; if (!fs.length) l.append(el('p', 'fine', 'Nothing here yet.')); fs.forEach(f => { const c = document.createElement('canvas'); c.width = 160; c.height = 90; const g = c.getContext('2d'); g.scale(.1, .1); R.game(f).cover(g, 1600, 900); l.append(el('div', 'shi', c, el('span', '', el('b', '', f.name), R.SYS[f.sys].name + (f.saved ? ', saved' : '') + (f.mods.some(m => m.on) ? ', with ' + f.mods.filter(m => m.on).map(m => m.name).join(', ').toLowerCase() : '')), GC.page || q.has('desk') ? btn('Play', 'mini pl', () => { GC.store.set('sel', 'retro:' + f.id); if (GC.page && small()) phones(); else location.href = './?tv'; }) : null, f.sys === 'nes' ? btn('Powers', 'mini', () => GC.modStudio.open(f.id).then(draw)) : null, btn('Remove', 'mini', e => { if (e.target.dataset.s) R.remove(f.id).then(draw); else { e.target.dataset.s = 1; e.target.textContent = 'Sure?'; } }))); }); if (fs.length && !GC.page) l.append(el('p', 'fine', app ? 'To play, go back and choose This phone, shown on the TV, or No big screen. Your games are in the list there.' : 'To play, open the big screen on this device. Your games are in the list there.')); }; draw();
  }
  // Keeps the page usable without internet, and lets it sit on the home screen like an app.
  function addToHome() { if (window.__GC_ULTRA) return; try { if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => { }); } catch (e) { } }
  // The screen that runs the game must not go to sleep.
  function awake() { const w = () => { try { if (!document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { } }; w(); document.addEventListener('visibilitychange', w); addEventListener('pointerdown', w, { once: true }); }
  function small() { return matchMedia('(pointer:coarse)').matches && (Math.min(screen.width, screen.height) < 700 || /* a tablet is held in the hand too, a TV is not */ navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 1100); }
  const room = () => { try { return app ? app.room() : ''; } catch (e) { return ''; } };
  const explicitJoin = c => { try { sessionStorage.removeItem('gc.soloLock'); sessionStorage.removeItem('gc.loop'); sessionStorage.setItem('gc.joinTyped', JSON.stringify({ c, t: Date.now() })); } catch (e) { } location.href = './?join=1&c=' + c; };
  // The computer program closes itself once none of its windows are open, so an open window says hello now and then.
  function hello() { if (hello.on) return; hello.on = 1; const hi = () => fetch('/api/alive').then(r => r.json()).then(j => { if (j.addr) { const o = desk; desk = j.addr; if (!o && document.querySelector('.home .hc')) home(); } }).catch(() => { }); hi(); setInterval(hi, 20000); }
  function back(root) { return btn('Back', 'mini', () => { try { app && app.stopTv(); } catch (e) { } home(); }); }
  function tv(addr) { const root = document.getElementById('app'); root.textContent = ''; root.append(el('div', 'hm', back(), el('h2', '', 'On the TV or computer, open a browser and type'), el('div', 'hbig', addr + '/tv'), el('p', '', 'A code shows up there. Then join here:'), btn('Join on this phone', 'go', () => { if (room()) explicitJoin(room()); else location.href = './?pad'; }), el('p', 'fine', 'On an iPhone, iPad or Mac you can open that address in Safari and turn on Screen Mirroring to an Apple TV or AirPlay TV.'))); }
  function cast(addr) {
    const root = document.getElementById('app'); root.textContent = ''; if (!app) { root.append(el('div', 'hm', back(), el('h2', '', 'Put this screen on the TV'), el('p', '', 'Turn on Screen Mirroring (AirPlay) or Cast, then open the big screen here. Use a second phone as the controller.'), btn('Open the big screen', 'go', () => location.href = './?tv'))); return; }
    const st = el('p', '', 'Pick your TV in the list Android opens. Glowcade puts the game on the TV by itself.'), m = el('div', 'hm', back(), el('h2', '', 'Put the game on the TV'), btn('Choose the TV', 'go', () => { app.wantTv(true); app.cast(); }), st, btn('My TV just shows a copy of this phone', 'ghost', () => location.href = './?tv&phones=0')); root.append(m); const t = setInterval(() => { if (!m.isConnected) return clearInterval(t); if (app.tvOn() && room()) { clearInterval(t); explicitJoin(room()); } }, 700);
  }
  // Ultra safe solo (v149): host + pad in THIS page, local Near link, no iframes, no PeerJS.
  function solo() {
    try { sessionStorage.removeItem('gc.in'); sessionStorage.removeItem('gc.joinTyped'); sessionStorage.setItem('gc.soloLock', '1'); } catch (e) { }
    if (begin.phones) begin.phones();
    const root = document.getElementById('app'); root.textContent = ''; awake(); document.body.className = 'pad inner solo';
    const hostRoot = el('div', 'solohost'); hostRoot.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;z-index:-1';
    const padRoot = el('div', 'solopad'); padRoot.style.cssText = 'position:fixed;inset:0';
    root.append(hostRoot, padRoot);
    const rb = document.createElement('button'); rb.textContent = 'Back to games';
    rb.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:9999;background:#14202c;color:#fff6e3;border:2px solid #ffb52e;border-radius:99px;padding:10px 14px;font:700 14px system-ui;opacity:.92';
    rb.onclick = () => location.replace('./?games'); setTimeout(() => document.body.append(rb), 6000);
    const host = GC.startHost({ phones: true, solo: true, root: hostRoot });
    const wait = setInterval(() => {
      if (host && host.code) { clearInterval(wait);
        if (!GC.store.get('name', '')) GC.store.set('name', 'Ezra');
        if (GC.store.get('i', -1) < 0) GC.store.set('i', 0);
        GC.startPad({ inner: true, auto: true, solo: true, tok: 'thisphone', code: host.code, root: padRoot });
      }
    }, 100);
    setTimeout(() => clearInterval(wait), 10000);
  }
  function phones() { if (window.__GC_ULTRA) return solo(); try { const rb = document.createElement('button'); rb.textContent = 'Back to games'; rb.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:9999;background:#14202c;color:#fff6e3;border:2px solid #ffb52e;border-radius:99px;padding:10px 14px;font:700 14px system-ui;opacity:.92'; rb.onclick = () => location.replace('./?games'); setTimeout(() => document.body.append(rb), 6000); } catch(e){} if (begin.phones) begin.phones(); const root = document.getElementById('app'); root.textContent = ''; awake(); document.body.className = 'split boot'; const a = el('iframe'), b = el('iframe'); a.src = './?tv&phones'; let code = ''; root.append(a, b); addEventListener('message', e => { if (e.source === b.contentWindow && e.data && e.data.back && b.isConnected) { begin.out = 1; return begin.back ? begin.back() : location.reload(); } if (e.source === b.contentWindow && e.data && e.data.own != null) document.body.classList.toggle('own', !!e.data.own); /* the code comes again each time the line to the internet comes back: only a new code opens the controller again, or a race here would start over */ if (e.source === a.contentWindow && e.data && e.data.room && e.data.room !== code) document.body.className = 'split own', b.src = './?inner&auto&tok=thisphone&c=' + (code = e.data.room); }); }
  function ai() {
    const root = document.getElementById('app'); root.textContent = ''; const box = el('div', 'hm', back(), el('h2', '', 'Free AI game maker')); root.append(box); const info = el('div', 'aib'); box.append(el('p', '', 'Making games already works without this. The AI understands stranger ideas. It is Gemma 4, a free open model from Google that runs on this phone, so nothing you type leaves it.'), info);
    const draw = () => { if (!box.isConnected) return; let s = {}; try { s = JSON.parse(app.aiStatus()); } catch (e) { } info.textContent = ''; const m = (s.models || [])[0]; if (!s.supported || !m) info.append(el('p', '', 'This device cannot run it.')); else if (m.state === 'ready') info.append(el('p', 'ok', s.on === false ? 'It stopped twice, so it is resting.' : 'The AI is ready.'), s.on === false ? btn('Try again', 'go', () => { app.aiTry(); draw(); }) : btn('Remove it and free 2.6 GB', 'ghost', () => { app.aiDelete(m.id); draw(); })); else if (m.state === 'downloading') info.append(el('p', '', m.wifi ? 'Waiting for Wi-Fi' : 'Downloading: ' + m.percent + '%'), btn('Stop', 'ghost', () => { app.aiDelete(m.id); draw(); })); else info.append(m.state === 'failed' ? el('p', 'err', m.why) : '', s.ramGb < 6.4 ? el('p', 'err', 'This phone has ' + s.ramGb + ' GB of memory. The AI may be too big for it.') : '', btn('Download it once, 2.6 GB on Wi-Fi', 'go', () => { const e = app.aiGet(m.id); if (e) info.append(el('p', 'err', e)); else draw(); })); clearTimeout(draw.t); draw.t = setTimeout(draw, 2500); }; draw();
  }
})();
if (window.parent !== window) GC.onRoom = c => parent.postMessage({ room: c }, location.origin);
