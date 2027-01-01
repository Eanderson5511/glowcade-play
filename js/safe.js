// Ultra safe mode (v149): Android default. One screen, no iframes, no PeerJS, no voice/chat/audio.
// Stubs for the systems the boot loader skipped, so host/pad run solo without them.
'use strict';
(() => {
  const ultra = !!window.__GC_ULTRA;
  window.__GC_HEARTBEAT = Date.now();
  setInterval(() => { window.__GC_HEARTBEAT = Date.now(); }, 1000);
  if (!ultra) return;
  const noop = () => {};
  GC.audio = GC.audio || (() => { let ac = null; const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }; return { on: false, running: false, quiet: noop, stream: () => null, unlock: () => ctx(), test: noop, ctx, get out() { const a = ctx(); return a ? a.destination : null; } }; })();
  GC.snd = GC.snd || { start: noop, play: noop, mood: noop, music: false };
  GC.soundGate = null;
  GC.lagPanel = GC.lagPanel || (() => false);
  GC.lagSheet = GC.lagSheet || noop;
  GC.meter = GC.meter || { mark: noop, done: noop };
  const talkStub = () => ({ b: document.createElement('span'), shut: noop, open: noop, get: noop, turn: noop, kid: noop, hello: noop, hear: noop });
  GC.talkHost = GC.talkHost || talkStub;
  GC.talkPad = GC.talkPad || talkStub;
  GC.retro = GC.retro || { files: [], SYS: {}, list: async () => [], pick: async () => null, addFiles: async () => [], remove: async () => {}, get: async () => null, game: () => ({ cover: noop }) };
  GC.maker = GC.maker || { game: r => r, fix: r => r, fixAsk: r => r, make: async () => { throw new Error('Game maker is off in Safe mode'); } };
  GC.dream = GC.dream || (() => null);
  GC.modStudio = GC.modStudio || { open: async () => {}, free: async () => {} };
  GC.howto = GC.howto || { open: noop, close: noop, button: () => document.createElement('span') };
  GC.seats = null;
  if (!window.qrcode) window.qrcode = () => ({ addData: noop, make: noop, getModuleCount: () => 0, isDark: () => false });
  // Canvas 2D fallback note: gfx potato tier already caps WebGL; if WebGL context creation
  // stalls, host paint (canvas 2D) still draws and the error overlay offers reload.
  // v152: maker.js is skipped in ultra but defines GC.clean, which host join uses
  // for every player name. Without it solo Joining threw and froze (found by
  // actually playing in headless Chromium, 10x test rule).
  GC.clean = GC.clean || ((t, n = 60) => String(t == null ? '' : t).replace(/[<>`\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/https?:\S+|www\.\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, n).trim());
  GC.pulse = GC.pulse || (() => '');
  GC.lagBusy = GC.lagBusy || (() => false);
  GC.lagLast = GC.lagLast || (() => null);
  GC.QUICK = GC.QUICK || [];
  GC.chat = GC.chat || { open: noop, shut: noop, get: noop };
  GC.title = GC.title || { run: (root, cb) => cb && cb(), nav: noop, key: noop, mine: () => false, opt: { snd: 1, mus: 1, film: 0 } };
  // Clean shell: 3D engine loads only when a game actually starts, not at boot.
  let threeP = null;
  GC.ensure3D = () => {
    if (window.THREE && GC.gfx) return Promise.resolve();
    if (threeP) return threeP;
    const load = f => new Promise((ok, bad) => { const sc = document.createElement('script'); sc.src = f + '?v=' + document.documentElement.dataset.v + '&fresh=1'; sc.onload = ok; sc.onerror = () => bad(new Error('A file did not load: ' + f)); document.head.appendChild(sc); });
    threeP = load('js/three.js').then(() => load('js/gfx.js')).catch(e => { threeP = null; throw e; });
    return threeP;
  };
  GC.ultra = true;
  GC.iosLight = !!window.__GC_IOS_LIGHT;
  // v153 iOS memory watchdog: Safari kills the tab ("problem repeatedly occurred")
  // when GPU memory spikes. On pressure signals, drop graphics to potato and
  // shrink every live canvas backing store; games' own size() refits next frame.
  if (GC.iosLight) {
    const shed = () => { try { if (GC.gfx && GC.gfx.smooth) GC.gfx.smooth(); } catch (e) { }
      document.querySelectorAll('canvas').forEach(c => { if (c.width > 900 || c.height > 1400) { c.width = Math.min(c.width, 900); c.height = Math.min(c.height, 1400); } }); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) shed(); });
    window.addEventListener('pagehide', shed);
    if (performance && performance.memory) setInterval(() => { const m = performance.memory; if (m.usedJSHeapSize > .8 * m.jsHeapSizeLimit) shed(); }, 5000);
  }
})();
