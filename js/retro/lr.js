// Runs one emulator core (a separate GPL or similar program, see cores/README.md) inside its own hidden frame, so closing
// the frame frees everything. This file is Glowcade's own small starter for it. The big screen draws LR.canvas itself.
'use strict';
(() => {
  // How hard this device works: time spent on each frame.
  const raf = window.requestAnimationFrame.bind(window); let ms = 0; window.requestAnimationFrame = f => raf(t => { const a = performance.now(); f(t); const d = performance.now() - a; ms = ms ? ms * .97 + d * .03 : d; });
  const cv = document.getElementById('canvas'), LR = window.LR = { canvas: cv, log: [], get ms() { return ms; } }; let M = null, fn = null;
  try { Object.defineProperty(navigator, 'wakeLock', { value: undefined }); } catch (e) { } // the console keeps the screen on itself
  // The picture is read by the big screen after each frame, so it has to stay in place.
  const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { if (/webgl/.test(t)) o = { ...o, preserveDrawingBuffer: true, antialias: false, alpha: false }; return gc.call(this, t, o); };
  // Big disc files are read piece by piece, never loaded whole: 1 MB pieces, the newest 24 kept.
  const lazy = (dir, name, blob) => {
    const P = 1048576, keep = new Map(), piece = k => { let b = keep.get(k); if (b) { keep.delete(k); keep.set(k, b); return b; } const u = URL.createObjectURL(blob.slice(k * P, (k + 1) * P)), x = new XMLHttpRequest(); x.open('GET', u, false); x.overrideMimeType('text/plain; charset=x-user-defined'); x.send(); URL.revokeObjectURL(u); const s = x.responseText, n = s.length; b = new Uint8Array(n); for (let i = 0; i < n; i++) b[i] = s.charCodeAt(i); keep.set(k, b); if (keep.size > 24) keep.delete(keep.keys().next().value); return b; };
    const F = M.FS, node = F.createFile(dir, name, {}, true, false); node.contents = new Uint8Array(0); Object.defineProperty(node, 'usedBytes', { get: () => blob.size, set() { } });
    const ops = { ...node.stream_ops }; ops.read = (st, buf, off, len, pos) => { if (pos >= blob.size) return 0; len = Math.min(len, blob.size - pos); let d = 0; while (d < len) { const k = Math.floor((pos + d) / P), b = piece(k), a = pos + d - k * P, n = Math.min(len - d, b.length - a); if (n <= 0) break; buf.set(b.subarray(a, a + n), off + d); d += n; } return d; }; ops.mmap = undefined; node.stream_ops = ops;
  };
  const dirs = p => { let c = ''; for (const s of p.split('/').slice(1, -1)) { c += '/' + s; try { M.FS.mkdir(c); } catch (e) { } } }, put = (p, d) => { dirs(p); M.FS.writeFile(p, d); };
  // On the plain web page nothing unpacks the cores on the way, so it happens here.
  const packed = window !== parent && parent.GC && parent.GC.page, core1 = async (f, type) => { const p = `js/retro/cores/${f}`; if (!packed) return p; if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old for these games. Try Chrome or a newer Safari.'); const r = await fetch(p + '.pk'); if (!r.ok) throw new Error('That system could not be loaded. Check the internet, then try again.'); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return URL.createObjectURL(new Blob([b], { type })); };
  LR.start = async ({ core, files, main, opts = {}, sram, cfg = '', system = {} }) => {
    const [js, wasm] = await Promise.all([core1(core + '.js', 'text/javascript'), core1(core + '.wasm', 'application/wasm')]); await new Promise((ok, no) => { const s = document.createElement('script'); s.src = js; s.onload = ok; s.onerror = () => no(new Error('That system is missing here')); document.head.append(s); });
    const say = t => { LR.log.push(String(t)); if (LR.log.length > 400) LR.log.shift(); };
    M = LR.M = await window.EJS_Runtime({ noInitialRun: true, arguments: [], preRun: [], postRun: [], canvas: cv, callbacks: { setupCoreSettingFile: p => put(p, Object.entries(opts).map(([k, v]) => `${k} = "${v}"\n`).join('')) }, parent: document.body, print: say, printErr: say, totalDependencies: 0, locateFile: f => f.endsWith('.wasm') ? wasm : `js/retro/cores/${f}`, getSavExt: () => '.srm' });
    const w = (n, r, a) => { try { return M.cwrap(n, r, a); } catch (e) { return () => { }; } };
    fn = LR.fn = { restart: w('system_restart', '', []), info: w('save_state_info', 'string', []), load: w('load_state', 'number', ['string', 'number']), input: w('simulate_input', 'null', ['number', 'number', 'number']), loop: w('toggleMainLoop', 'null', ['number']), disks: w('get_disk_count', 'number', []), disk: w('get_current_disk', 'number', []), setDisk: w('set_current_disk', 'null', ['number']), sramPath: w('save_file_path', 'string', []), flush: w('cmd_savefiles', '', []), refresh: w('refresh_save_files', 'null', []), frames: w('get_current_frame_count', 'number', ['']), size: w('get_video_dimensions', 'number', ['string']), keys: w('ejs_set_keyboard_enabled', 'null', ['number']), option: w('ejs_set_variable', 'null', ['string', 'string']) };
    put('/home/web_user/.config/retroarch/retroarch.cfg', `autosave_interval = 0\nblock_sram_overwrite = false\naudio_latency = 64\nvideo_vsync = true\nvideo_smooth = false\nvideo_scale_integer = false\nmenu_enable_widgets = false\nvideo_font_enable = false\nsavefile_directory = "/data/saves"\nsystem_directory = "/system"\n${cfg}`);
    dirs('/data/saves/x'); dirs('/system/x'); dirs('/game/x'); for (const k in system) put('/system/' + k, system[k]);
    for (const f of files) { if (f.blob.size > 24e6) lazy('/game', f.name, f.blob); else put('/game/' + f.name, new Uint8Array(await f.blob.arrayBuffer())); }
    const base = main.replace(/\.[^.]*$/, ''); if (sram) put('/data/saves/' + base + '.srm', sram); LR.base = base;
    M.callMain(['-v', '/game/' + main]); try { M.resumeMainLoop(); } catch (e) { } fn.keys(0);
  };
  LR.input = (p, k, v) => fn.input(p, k, v);
  LR.save = () => { const s = fn.info().split('|'); if (s[2] !== '1') throw new Error(s[0]); const n = +s[0], a = +s[1]; return M.HEAPU8.slice(a, a + n); };
  LR.load = b => { M.FS.writeFile('/game.state', b); fn.load('game.state', 0); };
  LR.sram = () => { try { fn.flush(); const p = fn.sramPath(); return p && M.FS.analyzePath(p).exists ? M.FS.readFile(p) : null; } catch (e) { return null; } };
  LR.sound = on => { try { M.AL.currentCtx.sources.forEach(s => s.gain.context[on ? 'resume' : 'suspend']()); } catch (e) { } };
})();
