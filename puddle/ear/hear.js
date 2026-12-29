// Princess Adventure: understands a few words that are said out loud. Runs beside the game, on this phone only.
// Sound comes in, the name of a word goes back, and the sound is thrown away at once. Nothing is kept, and nothing can be sent: every address outside the game is refused here.
'use strict';
(() => {
const here = self.location.href.replace(/[^/]*$/, ''), fetch0 = self.fetch.bind(self);
self.fetch = (u, o) => String(u && u.url || u).startsWith(here) ? fetch0(u, o) : Promise.reject(new Error('not from here')); self.XMLHttpRequest = undefined; self.WebSocket = undefined;
// Small voices sound higher than the voices this model learned from, so every word is heard three times, slowed down a little more each time, and two of the three have to agree.
const RATE = 16000, SLOW = [.8, .7, .62], say = (m, t) => self.postMessage(m, t || []); let E = null, words, hear, Q = null;
const load = async () => {
  self.importScripts('ear.js'); const get = async n => { const r = await fetch0(here + n); if (!r.ok) throw new Error(n + ' ' + r.status); return r; };
  const [w, p] = await Promise.all([get('ear.wasm').then(r => r.arrayBuffer()), get('model.pack').then(async r => { const b = new Uint8Array(await r.arrayBuffer()); return b[0] === 0x1f && b[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b.buffer; })]);
  E = await self.EarModule({ wasmBinary: new Uint8Array(w) }); E.FS.mkdir('/m'); const n = new DataView(p).getUint32(0, true), L = JSON.parse(new TextDecoder().decode(new Uint8Array(p, 4, n))); let at = 4 + n; for (const [k, s] of L) { E.FS.writeFile('/m/' + k, new Uint8Array(p, at, s)); at += s; }
  words = E.cwrap('ear_words', 'number', ['string']); hear = E.cwrap('ear_hear', 'string', ['number', 'number']); if (!E._ear_init()) throw new Error('model');
};
const run = (a, q) => { const n = Math.floor(a.length / q), p = E._malloc(n * 2), o = new Int16Array(n); let top = .02; for (const v of a) top = Math.max(top, Math.abs(v)); const g = Math.min(9, .6 / top) * 32767; for (let i = 0; i < n; i++) { const x = i * q, j = x | 0, f = x - j; o[i] = (a[j] * (1 - f) + (a[j + 1] || 0) * f) * g; } E.HEAP16.set(o, p >> 1); const h = hear(p, n); E._free(p); return h; };
// Q: what is listened for now. seq: words in a row (one word is a row of one), or with pick any one of them, which may be a few words like one two three (then its place in the row, from 1, goes back), else9: words it could be mistaken for.
const ask = m => { const nest = i => m.seq[i] + (i + 1 < m.seq.length ? ' [ ' + nest(i + 1) + ' ]' : ''); words('#JSGF V1.0;\ngrammar g;\npublic <g> = ' + [...(m.pick ? m.seq : [nest(0)]), ...m.else9].join(' | ') + ';'); Q = { id: m.id, seq: m.seq, pick: m.pick, sr: m.sr, B: [], n: 0, pre: [], on: 0, quiet: 0, loud: 0, floor: 0, k: 0, end: m.long || m.seq.length > 1 && !m.pick ? .85 : .5, max: m.long || m.seq.length > 1 && !m.pick ? 9 : 3 }; };
const heard = q => {
  const N = q.B.reduce((s, b) => s + b.length, 0), all = new Float32Array(N); let at = 0; for (const b of q.B) { all.set(b, at); at += b.length; } q.B = []; const k = q.sr / RATE, m = Math.floor(N / k), a = new Float32Array(m + 8000); for (let i = 0; i < m; i++) { const x0 = i * k, x1 = x0 + k; let s = 0, c = 0; for (let j = x0 | 0; j < x1 && j < N; j++) { s += all[j]; c++; } a[4000 + i] = c ? s / c : 0; } all.fill(0);
  const t = performance.now(), H = SLOW.map(s => { const h = run(a, s).split(' ').filter(Boolean); if (q.pick) return q.seq.indexOf(h.join(' ')) + 1; let c = 0; while (c < h.length && h[c] === q.seq[c]) c++; return c; }).sort((x, y) => x - y); a.fill(0); if (q.pick) H[1] = H[0] === H[1] || H[1] === H[2] ? H[1] : 0; say({ k: 'heard', id: q.id, n: H[1], ms: Math.round(performance.now() - t) });
};
const take = (q, a) => {
  let e = 0; for (const v of a) e += v * v; e = Math.sqrt(e / a.length); const s = a.length / q.sr; q.k += s; q.floor = q.floor ? e < q.floor ? q.floor + (e - q.floor) * .5 : q.floor * (1 + .25 * s) : Math.min(e, .02); const big = e > Math.max(.008, q.floor * 3.2); say({ k: 'loud', v: Math.min(1, e * 9) });
  if (!q.on) { q.pre.push(a); while (q.pre.length > 8) q.pre.shift(); q.loud = big ? q.loud + s : 0; if (q.loud > .07) { q.on = 1; q.B = q.pre; q.pre = []; q.t = 0; q.v = q.loud; } return; }
  q.B.push(a); q.t += s; if (big) { q.quiet = 0; q.v += s; } else q.quiet += s; if (q.quiet > q.end || q.t > q.max) { if (q.v < .12) { q.on = 0; q.B = []; q.quiet = q.loud = 0; return; } Q = null; say({ k: 'think', id: q.id }); heard(q); }
};
self.onmessage = async e => { const m = e.data; if (m.k === 'start') { try { await load(); say({ k: 'ready' }); } catch (x) { say({ k: 'no', why: String(x && x.message || x).slice(0, 160) }); } } else if (m.k === 'ask') ask(m); else if (m.k === 'off') Q = null; else if (m.k === 'pcm' && Q) take(Q, m.a); };
})();
