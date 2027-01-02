// Glowcade holder console v156. Light on purpose: still picture + CSS glow +
// a few canvas confetti pieces. No boot video, no game code. Picture buttons
// hyperlink to each game's own repo, carrying mode / join code / controller
// settings in the query so the game page can pick them up.
'use strict';
(() => {
  const VERSION = 156;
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
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  let mode = store.get('gc.holderMode', 'solo');
  if (!NOTES[mode]) mode = 'solo';
  let theme = store.get('gc.smartTheme', 'neon');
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

  codeInput.addEventListener('input', () => {
    codeInput.value = cleanCode();
    document.getElementById('joinErr').hidden = true;
    refresh();
  });
  document.getElementById('joinClear').addEventListener('click', () => {
    codeInput.value = ''; refresh(); codeInput.focus();
  });
  document.getElementById('joinBtn').addEventListener('click', () => {
    const code = cleanCode(), game = document.getElementById('joinGame').value;
    if (code.length < 3) {
      document.getElementById('joinErr').hidden = false; codeInput.focus(); return;
    }
    location.href = gameUrl(game, code);
  });
  codeInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('joinBtn').click();
  });

  // A ?c=CODE / ?join link landing here pre-fills the box instead of auto-joining.
  const incoming = new URLSearchParams(location.search).get('c');
  if (incoming) codeInput.value = incoming.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  refresh();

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
      const r = hero.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5);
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

// v156 instant update: check version no-store, reload once if newer
try{fetch('version.json?x='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(v=>{if(v.version>VERSION&&!sessionStorage.gc156){sessionStorage.gc156=1;location.reload()}}).catch(()=>{})}catch(e){}
