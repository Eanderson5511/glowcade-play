// Opens the Mod Studio over whatever is on the screen. The studio itself is in web/studio/ and runs as its own page inside a frame.
'use strict';
(() => {
  const M = GC.modStudio = {};
  // On a phone with no big screen the console is two frames; the studio covers both.
  const over = () => { try { if (top.document && top.location.origin === location.origin) return top; } catch (e) { } return window; };
  M.open = id => new Promise(ok => {
    const w = over(), f = w.document.createElement('iframe'); f.title = 'Mod Studio'; f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99;background:#101a28'; f.src = 'studio/studio.html?game=' + encodeURIComponent(id);
    f.done = async () => { f.remove(); await GC.retro.list(); if (GC.host) GC.host.shelf(id); else if (GC.pad && GC.pad.send && GC.pad.ui) GC.pad.send({ k: 'shelf', sel: id }); ok(); }; w.document.body.append(f); f.onload = () => { try { f.contentWindow.focus(); } catch (e) { } };
  });
  // The free game that comes along, for trying powers without a game file of your own.
  M.free = async () => { const r = await fetch('studio/free/cheril-perils.nes'); if (!r.ok) throw new Error('missing'); const f = await GC.retro.add(new Uint8Array(await r.arrayBuffer()), 'Cheril Perils Classic.nes'); f.free = 1; await GC.retro.put(f); await GC.retro.list(); return f; };
})();
