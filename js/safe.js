// Ultra safe mode (v149): Android default. One screen, no iframes, no PeerJS, no voice/chat/audio.
// Stubs for the systems the boot loader skipped, so host/pad run solo without them.
'use strict';
(() => {
  const ultra = !!window.__GC_ULTRA;
  window.__GC_HEARTBEAT = Date.now();
  setInterval(() => { window.__GC_HEARTBEAT = Date.now(); }, 1000);
  if (!ultra) return;
  const noop = () => {};
  GC.audio = GC.audio || { on: false, running: false, quiet: noop, stream: () => null, unlock: noop, test: noop, ctx: () => null };
  GC.snd = GC.snd || { start: noop, play: noop, mood: noop, music: false };
  GC.soundGate = null;
  GC.lagPanel = GC.lagPanel || (() => false);
  GC.lagSheet = GC.lagSheet || noop;
  GC.meter = GC.meter || { mark: noop, done: noop };
  const talkStub = () => ({ b: document.createElement('span'), shut: noop, open: noop, get: noop, turn: noop, kid: noop });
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
  GC.ultra = true;
})();
