// Keeps a device on the newest version of the page: looks when the page opens, wakes up or stays open, switches by itself when nobody is playing,
// and shows the version with a button that gets the newest one right now. Saves and added games are never touched: only copies of the page's own files are.
'use strict';
(() => {
  const H = document.documentElement.dataset, { el, btn } = GC, top9 = window.parent === window, SW = navigator.serviceWorker; if (!GC.page) { GC.fresh = { line: () => '' }; return; }
  const F = GC.fresh = {}; let next = null, bar = null, at = 0, going = 0;
  // People are playing here: a big screen with a game or guests on it, or a phone that is past the lobby.
  const near = () => [window, ...[...document.querySelectorAll('iframe')].map(f => f.contentWindow)], busy = F.busy = () => { try { const W = near(), h = W.map(w => w.GC && w.GC.host).find(Boolean); if (h) return h.phase !== 'lobby' || h.players.filter(p => p.on && !p.bot).length > (document.body.classList.contains('split') ? 1 : 0); const u = GC.pad && GC.pad.ui; return !!(u && u.k !== 'menu') || !!document.querySelector('iframe[title="Mod Studio"]') || !!(document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.value); } catch (e) { return false; } };
  const ask = async () => { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('no version'); return r.json(); };
  const once = v => { try { if (sessionStorage.getItem('fresh') === v) return false; sessionStorage.setItem('fresh', v); return true; } catch (e) { return false; } };
  const show = (t, b) => { if (!t) { if (bar) bar.remove(); bar = null; return; } if (!bar) document.body.append(bar = el('div', 'newbar')); bar.textContent = ''; bar.append(el('span', '', t), b || ''); };
  // Open the page again from the internet, past every copy of the old one.
  const jump = async () => { if (going) return; going = 1; const r = await fetch('./', { cache: 'reload' }).catch(() => null); if (!r || !r.ok) { going = 0; throw new Error('offline'); } if (SW) for (const g of await SW.getRegistrations()) if (g.scope.startsWith(new URL('./', location.href).href)) await g.unregister(); if (window.caches) for (const k of await caches.keys()) if (/^glowcade-[0-9a-f]{10}$/.test(k)) await caches.delete(k); location.reload(); };
  // The button: one tap, and it says plainly what happened.
  F.get = async (say = () => { }) => { say('Looking...'); let j; try { j = await ask(); } catch (e) { return say('No internet. Try again.'); } if (j.v === H.v) return say('You have the newest version'); say('Getting version ' + j.n + '...'); try { await jump(); } catch (e) { say('No internet. Try again.'); } };
  // A small line with the version number and the button. In the garage it works for the whole page around it.
  F.line = () => { const a = () => { try { return parent !== window && parent.GC && parent.GC.fresh || F; } catch (e) { return F; } }, b = btn('Get the newest version', 'fget', () => a().get(t => { b.textContent = t; if (!/\.\.\.$/.test(t)) setTimeout(() => b.textContent = 'Get the newest version', 4000); })); return el('div', 'fver', el('span', '', 'Version ' + (H.n || '?') + (H.d ? ', ' + H.d : '')), b); };
  if (!top9) return;
  const working = async () => { const g = SW && await SW.getRegistration().catch(() => null); return !!(g && (g.installing || g.waiting)); }; let began = 0;
  const turn = async () => { if (!next || going) return; if (busy()) return show(''); if (Date.now() - began < 240000 && await working()) { show('Getting version ' + next.n + '...'); return void setTimeout(turn, 3000); } const v = next.v; if (window.caches && await caches.has('glowcade-' + v).catch(() => 0) && !await working()) { if (once(v)) return location.reload(); } if (once(v + '!')) jump().catch(() => { }); else show('Version ' + next.n + ' is ready.', btn('Get it', 'fget', () => F.get(t => show(t)))); };
  const look = async () => { if (Date.now() - at < 4000 || document.hidden) return; at = Date.now(); let j; try { j = await ask(); } catch (e) { return; } if (j.v === H.v) { next = null; return show(''); } const had = next && next.v === j.v; next = j; if (busy()) return; const g = SW && await SW.getRegistration().catch(() => null); if (!g || !SW.controller) return turn();
    // The helper fetches the new files while the old page stays usable, then opens the page again. If that has not worked after a while, go and get them directly.
    if (!had) { show('Getting version ' + j.n + '...'); began = Date.now(); await g.update().catch(() => { }); setTimeout(turn, 3000); } else turn(); };
  if (SW) SW.addEventListener('message', e => { if (e.data === 'busy?' && e.ports[0]) e.ports[0].postMessage({ busy: busy(), v: H.v }); });
  addEventListener('pageshow', () => look()); addEventListener('focus', () => look()); addEventListener('online', () => look()); document.addEventListener('visibilitychange', () => look()); setInterval(look, 180000); setInterval(() => { if (next && !going && !busy() && !document.hidden && !bar) turn(); }, 5000); setTimeout(look, 300);
})();
