// Glowcade front page v165. Light on purpose: still picture + CSS glow +
// a few canvas confetti pieces. No boot video, no game code. Picture buttons
// hyperlink to each game's own repo, carrying mode / join code / controller
// settings in the query so the game page can pick them up.
'use strict';
(() => {
  const VERSION = 165;
  const GAMES = {
    princess: 'https://eanderson5511.github.io/glowcade-princess/',
    racing: 'https://eanderson5511.github.io/glowcade-racing/',
    life: 'https://eanderson5511.github.io/glowcade-play/life/',
    mile307: 'https://eanderson5511.github.io/glowcade-mile307/',
    rom: 'https://eanderson5511.github.io/glowcade-rom/'
  };
  const THEMES = ['neon', 'gc', 'ps', 'n64'];           // same ids as js/smartpad.js
  const SIZES = { small: 0.85, normal: 1, big: 1.15 }; // scale = gc.smartSet.scale range
  const NOTES = {
    solo: 'Pick a game. It opens right here.',
    friends: 'Pick a game. It gives you a code, and each friend plays on their own phone.',
    tv: 'Pick a game. It opens full screen with a code, and phones become the remotes.',
    cast: 'Share this phone\'s screen with the TV, then pick a game.',
    remote: 'The game stays on the TV or computer. Your whole phone is the controller.'
  };
  const params = new URLSearchParams(location.search);
  const phone = matchMedia('(pointer: coarse)').matches;
  const inApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // The three ways to play (js/way.js, the same in every game). On a computer or TV: this screen alone, or phones as remotes.
  const Way = window.GlowWay;
  let who = store.get('gc.holderMode', 'solo') === 'friends' ? 'friends' : 'solo', cast = phone && Way.project.on; // cast = the Desktop version
  let big = params.has('tv') || store.get('gc.holderScreen', '') === 'remote' || !phone && store.get('gc.holderMode', '') === 'tv';
  if (phone && params.has('tv')) { who = 'friends'; cast = true; setTimeout(() => Way.project.start(), 0); }           // an old link for the big screen, opened on a phone
  const onTv = () => phone ? cast : big, asRemote = () => phone && !cast && Way.get().way === 'remote';
  // Version 157 of the games kept this word with quotes around it, so the picked theme was lost here.
  const plain = s => String(s).replace(/"/g, '');
  let theme = plain(store.get('gc.smartTheme', 'neon'));
  if (!THEMES.includes(theme)) theme = 'neon';
  let size = store.get('gc.holderSize', 'normal');
  if (!SIZES[size]) size = 'normal';

  Way.project.sideways = () => false;   // this page is fine upright, the games ask to turn the phone
  const wideBtn = document.getElementById('wideBtn');
  const codeInput = document.getElementById('joinCode');
  const cleanCode = () => (codeInput.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

  function gameUrl(game, join) {
    const q = new URLSearchParams();
    q.set('from', 'holder');
    q.set('v', VERSION);
    if (join) { q.set('join', '1'); q.set('c', join); }
    else if (onTv() && !(phone && who === 'solo')) { q.set('mode', 'tv'); q.set('tv', '1'); }
    else if (who === 'friends') { q.set('mode', 'friends'); }
    else q.set('solo', '1');
    const w = Way.get(); q.set('way', join || onTv() && !(phone && who === 'solo') ? 'remote' : phone && cast ? 'sides' : phone ? (w.way === 'remote' ? 'handheld' : w.way) : 'sides'); q.set('look', w.look);
    if (onTv()) q.set('screen', w.screen);
    if (phone) q.set('wide', cast ? '1' : '0');
    q.set('theme', theme);
    q.set('size', size);
    q.set('scale', SIZES[size]);
    return GAMES[game] + '?' + q.toString();
  }

  function refresh() {
    const code = cleanCode();
    document.querySelectorAll('.card[data-game]').forEach(a => {
      a.href = gameUrl(a.dataset.game, code.length >= 3 ? code : '');
    });
    document.getElementById('modeNote').textContent =
      code.length >= 3 ? 'Code ' + code + ' ready. Tap a game to join it.' : NOTES[onTv() ? (phone ? 'cast' : 'tv') : asRemote() ? 'remote' : who];
    document.getElementById('joinNote').hidden = code.length < 3;
    const w = Way.get(), now = phone ? (cast ? 'remote' : w.way) : big ? 'remote' : 'here', press = (k, v) => document.querySelectorAll('[data-' + k + ']').forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k] === v)));
    press('way', now); press('who', who); press('look', w.look); press('screen', w.screen);
    document.getElementById('whoSeg').hidden = onTv() && !phone || asRemote(); document.getElementById('screenSeg').hidden = !onTv() || phone && who === 'solo'; wideBtn.setAttribute('aria-pressed', String(phone && cast));
    // The code box stands right under the choice while the phone is a remote, and in its own place otherwise.
    const rem = asRemote(), row = document.getElementById('joinRow'), jp = document.getElementById('joinPanel'), err = document.getElementById('joinErr'); document.getElementById('remotePanel').hidden = !rem; jp.hidden = rem;
    if (rem !== document.getElementById('joinHere').contains(row)) { if (rem) document.getElementById('joinHere').append(row, err); else jp.querySelector('p').after(row, err); }
    document.querySelectorAll('[data-theme]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.theme === theme)));
    document.querySelectorAll('[data-size]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.size === size)));
  }

  for (const [k, t, art] of phone ? [['handheld'], ['sides'], ['touch'], ['remote']] : [['here', 'This screen', Way.ART.screen], ['remote', 'TV and remotes', Way.ART.remote]]) {
    const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.dataset.way = k; b.innerHTML = art || Way.ART[k]; s.textContent = t || Way.TEXT[k][0]; b.append(s); document.getElementById('ways').append(b);
    b.addEventListener('click', () => { Way.project.stop(); cast = false; if (phone) Way.set({ way: k }); else { big = k === 'remote'; store.set('gc.holderScreen', k); if (store.get('gc.holderMode', '') === 'tv') store.set('gc.holderMode', 'solo'); } refresh(); if (phone && k === 'remote') document.getElementById('joinCode').focus({ preventScroll: true }); });
  }
  document.querySelectorAll('[data-who]').forEach(b => b.addEventListener('click', () => { who = b.dataset.who; store.set('gc.holderMode', who); refresh(); }));
  document.querySelectorAll('[data-look]').forEach(b => b.addEventListener('click', () => { Way.set({ look: b.dataset.look }); refresh(); }));
  document.querySelectorAll('[data-screen]').forEach(b => b.addEventListener('click', () => { Way.set({ screen: b.dataset.screen }); refresh(); }));
  document.getElementById('sizer').append(Way.sizer());
  document.getElementById('castBtn').addEventListener('click', () => { who = 'friends'; if (Way.project.on) { refresh(); return; } Way.project.start(); });
  wideBtn.hidden = !phone; wideBtn.addEventListener('click', () => { if (Way.project.on) Way.project.stop(); else Way.project.start(); });
  addEventListener('glowwide', e => { cast = e.detail; refresh(); });
  document.getElementById('tvRow').append(Way.project.buttons());
  document.querySelectorAll('[data-theme]').forEach(b => b.addEventListener('click', () => {
    theme = b.dataset.theme;
    store.set('gc.smartTheme', theme);                       // key the games already read
    if (theme !== 'neon') store.set('gc.theme307', theme);  // Mile 307's key
    refresh();
  }));
  document.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', () => {
    size = b.dataset.size; store.set('gc.holderSize', size);
    let set = {}; try { set = JSON.parse(store.get('gc.smartSet', '{}')) || {}; } catch (e) {}
    set.scale = SIZES[size]; store.set('gc.smartSet', JSON.stringify(set));
    refresh();
  }));

  // The card says at once that it heard the tap, and the join box starts with the game played last.
  document.querySelectorAll('.card[data-game]').forEach(a => a.addEventListener('click', e => {
    store.set('gc.holderLast', a.dataset.game);
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    a.classList.add('going'); const s = a.querySelector('.card-s'); a.dataset.s = a.dataset.s || s.textContent; s.textContent = 'Opening...';
    setTimeout(calm, 8000);
  }));
  function calm() { document.querySelectorAll('.card.going').forEach(a => { a.classList.remove('going'); a.querySelector('.card-s').textContent = a.dataset.s; }); }
  addEventListener('pageshow', calm);
  const last = store.get('gc.holderLast', ''); if (GAMES[last]) document.getElementById('joinGame').value = last;

  codeInput.addEventListener('input', () => {
    codeInput.value = cleanCode();
    document.getElementById('joinErr').hidden = true;
    refresh();
  });
  document.getElementById('joinClear').addEventListener('click', () => {
    codeInput.value = ''; refresh(); codeInput.focus();
  });
  document.getElementById('joinBtn').addEventListener('click', () => {
    const code = cleanCode(), game = document.getElementById('joinGame').value; store.set('gc.holderLast', game);
    if (code.length < 3) {
      document.getElementById('joinErr').hidden = false; codeInput.focus(); return;
    }
    location.href = gameUrl(game, code);
  });
  codeInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('joinBtn').click();
  });

  // A ?c=CODE / ?join link landing here pre-fills the box instead of auto-joining.
  const incoming = params.get('c') || params.get('pad');
  if (incoming) codeInput.value = incoming.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  refresh();
  // Coming back from a game with the phone's back button shows this page as it was: read the theme and size again.
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    const t = plain(store.get('gc.smartTheme', theme)); if (THEMES.includes(t)) theme = t;
    refresh(); newer();
  });

  // ---- the start movie: silent in the top picture once per visit, whole and with sound on a tap ----
  const upright = () => matchMedia('(max-height: 500px)').matches ? 'boot/up.mp4' : 'boot/wide.mp4';
  const net = navigator.connection || {}, slow = net.saveData || /2g|3g/.test(net.effectiveType || '');
  const film = (src, sound) => {
    const v = document.createElement('video');
    v.playsInline = true; v.setAttribute('playsinline', ''); v.muted = !sound; if (!sound) v.setAttribute('muted', '');
    v.src = src; return v;
  };
  let seen = '1'; try { seen = sessionStorage.getItem('gc.filmSeen'); sessionStorage.setItem('gc.filmSeen', '1'); } catch (e) {}
  if (!seen && !slow && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    addEventListener('load', () => setTimeout(() => {
      const v = film(upright(), false), end = () => { v.style.opacity = 0; setTimeout(() => { v.removeAttribute('src'); v.load(); v.remove(); }, 600); };
      v.style.opacity = 0; v.onplaying = () => { v.style.opacity = 1; }; v.onended = v.onerror = end;
      document.querySelector('#hero picture').after(v);
      const p = v.play(); if (p) p.catch(end);
    }, 300));
  }
  document.getElementById('film').addEventListener('click', () => {
    const box = document.createElement('div'), x = document.createElement('button'), v = film(innerHeight > innerWidth ? 'boot/up.mp4' : 'boot/wide.mp4', true);
    box.className = 'big-film'; x.type = 'button'; x.textContent = 'Close';
    const end = () => { v.pause(); v.removeAttribute('src'); v.load(); box.remove(); removeEventListener('keydown', key); document.getElementById('film').focus(); };
    const key = e => { if (e.key === 'Escape') end(); };
    x.onclick = end; v.onended = v.onerror = end; addEventListener('keydown', key);
    box.append(v, x); document.body.append(box); x.focus();
    const p = v.play(); if (p) p.catch(() => { v.muted = true; v.play().catch(end); });
  });

  // ---- the app: one tap where the browser can add it, a short how-to on iPhone ----
  const appBtn = document.getElementById('appBtn'), apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (inApp) document.getElementById('appPanel').hidden = document.getElementById('getApp').hidden = true;
  else {
    if (!phone) document.getElementById('getApp').hidden = true;
    let ask = null; const steps = on => { document.getElementById('stepsI').hidden = !apple && phone; document.getElementById('stepsA').hidden = on || apple; }; steps(false);
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; appBtn.hidden = false; steps(true); });
    addEventListener('appinstalled', () => { document.getElementById('appPanel').hidden = document.getElementById('getApp').hidden = true; });
    appBtn.addEventListener('click', async () => { if (!ask) return; const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => null); appBtn.hidden = true; steps(false); });
    document.getElementById('getApp').addEventListener('click', () => { if (ask) return appBtn.click(); document.getElementById('appPanel').scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  }

  // An iPhone closes a page that uses too much memory, and it may keep this one behind the game: so the film, the confetti and the big picture go before a game opens.
  // Coming back then opens this page fresh. Everywhere else the next game's page is fetched a little ahead.
  if (apple) { let bye = 0; addEventListener('pagehide', () => { bye = 1; document.querySelectorAll('video').forEach(v => { v.removeAttribute('src'); v.load(); v.remove(); }); document.querySelectorAll('#hero picture,.card img').forEach(p => p.remove()); const c = document.getElementById('confetti'); if (c) c.width = c.height = 0; }); addEventListener('pageshow', e => { if (e.persisted && bye) location.reload(); }); }
  else { const r = document.createElement('script'); r.type = 'speculationrules'; r.textContent = '{"prefetch":[{"where":{"href_matches":"/glowcade-*"},"eagerness":"moderate"}]}'; document.head.append(r); }

  // ---- always the newest front page ----
  // Looks at version.json when the page opens and when it comes back into sight, and opens the page again once for each newer version.
  let looked = 0;
  function newer() {
    if (document.hidden || Date.now() - looked < 30000) return; looked = Date.now();
    fetch('version.json?x=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(v => {
      if (!(v.version > VERSION) || document.querySelector('.big-film') || codeInput.value) return;
      let did = ''; try { did = sessionStorage.getItem('gc.to'); sessionStorage.setItem('gc.to', String(v.version)); } catch (e) { return; }
      if (did !== String(v.version)) location.reload();
    }).catch(() => {});
  }
  newer(); document.addEventListener('visibilitychange', newer);
  // Keeps this page opening without internet, and takes phones off the Glowcade of before January 2027, which stayed on them.
  if (navigator.serviceWorker && isSecureContext) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});

  // ---- light confetti: ~36 pieces, pauses when hidden or scrolled away ----
  const cv = document.getElementById('confetti'), hero = document.getElementById('hero');
  if (cv && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = cv.getContext('2d');
    const COLS = ['#ffb52e', '#00e5cc', '#ff4d8d', '#8c5aff'];
    let W = 0, H = 0, raf = 0, onScreen = true;
    const bits = Array.from({ length: 36 }, (_, i) => ({
      x: Math.random(), y: Math.random(), s: 4 + Math.random() * 7,
      v: 0.008 + Math.random() * 0.02, sway: Math.random() * 6.28,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03, c: COLS[i % 4]
    }));
    const resize = () => {
      const r = hero.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, Math.sqrt(2.6e6 / Math.max(1, r.width * r.height)));   // the screen's own pixels, up to what a TV can clear quickly
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const frame = () => {
      raf = 0;
      if (document.hidden || !onScreen) return;   // paused: no rAF chain kept alive
      ctx.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.y += b.v / 60; b.sway += 0.02; b.rot += b.vr;
        if (b.y > 1.05) { b.y = -0.05; b.x = Math.random(); }
        const x = (b.x + Math.sin(b.sway) * 0.012) * W, y = b.y * H;
        ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot);
        ctx.globalAlpha = 0.75; ctx.fillStyle = b.c;
        ctx.beginPath(); ctx.moveTo(-b.s / 2, b.s / 2); ctx.lineTo(b.s / 2, b.s / 2);
        ctx.lineTo(0, -b.s / 2); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && !document.hidden && onScreen) raf = requestAnimationFrame(frame); };
    resize(); addEventListener('resize', resize);
    document.addEventListener('visibilitychange', kick);
    if (window.IntersectionObserver)
      new IntersectionObserver(es => { onScreen = es[0].isIntersecting; kick(); }).observe(hero);
    kick();
    window.__holderConfetti = () => ({ running: !!raf, bits: bits.length });
  }
})();
