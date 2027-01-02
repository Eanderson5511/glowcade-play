// Glowcade front page v159. Light on purpose: still picture + CSS glow +
// a few canvas confetti pieces. No boot video, no game code. Picture buttons
// hyperlink to each game's own repo, carrying mode / join code / controller
// settings in the query so the game page can pick them up.
'use strict';
(() => {
  const VERSION = 159;
  const GAMES = {
    princess: 'https://eanderson5511.github.io/glowcade-princess/',
    racing: 'https://eanderson5511.github.io/glowcade-racing/',
    mile307: 'https://eanderson5511.github.io/glowcade-mile307/',
    rom: 'https://eanderson5511.github.io/glowcade-rom/'
  };
  const THEMES = ['neon', 'gc', 'ps', 'n64'];           // same ids as js/smartpad.js
  const SIZES = { small: 0.85, normal: 1, big: 1.15 }; // scale = gc.smartSet.scale range
  const NOTES = {
    solo: 'Pick a game. It opens right here.',
    tv: 'Pick a game. It opens ready for the big screen, phones join with the code it shows.',
    friends: 'Pick a game. It opens ready for friends to join from their phones.'
  };
  const params = new URLSearchParams(location.search);
  const phone = matchMedia('(pointer: coarse)').matches;
  const inApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  let mode = store.get('gc.holderMode', 'solo');
  if (!NOTES[mode]) mode = 'solo';
  if (params.has('tv')) mode = 'tv';                    // an old link for the big screen
  // Version 157 of the games kept this word with quotes around it, so the picked theme was lost here.
  const plain = s => String(s).replace(/"/g, '');
  let theme = plain(store.get('gc.smartTheme', 'neon'));
  if (!THEMES.includes(theme)) theme = 'neon';
  let size = store.get('gc.holderSize', 'normal');
  if (!SIZES[size]) size = 'normal';

  const codeInput = document.getElementById('joinCode');
  const cleanCode = () => (codeInput.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

  function gameUrl(game, join) {
    const q = new URLSearchParams();
    q.set('from', 'holder');
    q.set('v', VERSION);
    if (join) { q.set('join', '1'); q.set('c', join); }
    else if (mode === 'tv') { q.set('mode', 'tv'); q.set('tv', '1'); }
    else if (mode === 'friends') { q.set('mode', 'friends'); }
    else q.set('solo', '1');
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
      code.length >= 3 ? 'Code ' + code + ' ready. Tap a game to join it.' : NOTES[mode];
    document.getElementById('joinNote').hidden = code.length < 3;
    document.querySelectorAll('[data-mode]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    document.querySelectorAll('[data-theme]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.theme === theme)));
    document.querySelectorAll('[data-size]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.size === size)));
  }

  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode; store.set('gc.holderMode', mode); refresh();
  }));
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
  if (!phone) document.getElementById('soloBtn').textContent = '💻 Computer';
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
  const panel = document.getElementById('appPanel'), appBtn = document.getElementById('appBtn'), appText = document.getElementById('appText');
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (!inApp) {
    let ask = null;
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; panel.hidden = appBtn.hidden = false; });
    addEventListener('appinstalled', () => { panel.hidden = true; });
    appBtn.addEventListener('click', async () => { if (!ask) return; const a = ask; ask = null; a.prompt(); const r = await a.userChoice.catch(() => null); if (r && r.outcome === 'accepted') panel.hidden = true; else appBtn.hidden = true, appText.textContent = 'You can add it any time: open your browser\'s menu and pick Install app or Add to Home screen.'; });
    if (apple) { panel.hidden = false; appText.textContent = 'On iPhone and iPad: tap the Share button, then Add to Home Screen. Glowcade then opens full screen, like an app.'; }
    else if (/Android/.test(navigator.userAgent)) { panel.hidden = false; appText.textContent = 'Open your browser\'s menu and tap Install app or Add to Home screen. Glowcade then opens full screen, and it\'s free.'; }
  }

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
