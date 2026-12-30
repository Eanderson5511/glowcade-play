// Voice messages for the chat: hold, talk, let go. The sound is made small on the phone itself (4 bits a sample, so every phone and TV can play it) and only ever goes to the other phones in this game.
'use strict';
(() => {
  const { setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance, Date } = GC.raw;
  const RATE = 11025, MAX = 15, STEP = []; { let s = 7; for (let i = 0; i < 89; i++) { STEP.push(Math.min(32767, Math.round(s))); s *= 1.1; } } const MOVE = [-1, -1, -1, -1, 2, 4, 6, 8];
  const turn = (st, c) => { const s = STEP[st.i]; let d = s >> 3; if (c & 4) d += s; if (c & 2) d += s >> 1; if (c & 1) d += s >> 2; st.v = Math.max(-32768, Math.min(32767, st.v + (c & 8 ? -d : d))); st.i = Math.max(0, Math.min(88, st.i + MOVE[c & 7])); return st.v; };
  const V = GC.Voice = {
    MAX, get can() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && (window.AudioContext || window.webkitAudioContext)); },
    pack(f) { const st = { v: 0, i: 0 }, o = new Uint8Array(f.length + 1 >> 1); for (let n = 0; n < f.length; n++) { const s = STEP[st.i]; let d = Math.round(f[n] * 32767) - st.v, c = 0; if (d < 0) { c = 8; d = -d; } if (d >= s) { c |= 4; d -= s; } if (d >= s >> 1) { c |= 2; d -= s >> 1; } if (d >= s >> 2) c |= 1; turn(st, c); o[n >> 1] |= n & 1 ? c << 4 : c; } let t = ''; for (let k = 0; k < o.length; k += 8192) t += String.fromCharCode.apply(null, o.subarray(k, k + 8192)); return btoa(t); },
    // What came over the line becomes a plain WAV file, which any browser plays.
    wav(b) { const t = atob(b), n = t.length * 2, a = new DataView(new ArrayBuffer(44 + n * 2)), w = (p, s) => { for (let k = 0; k < s.length; k++) a.setUint8(p + k, s.charCodeAt(k)); }, st = { v: 0, i: 0 }; w(0, 'RIFF'); a.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); a.setUint32(16, 16, true); a.setUint16(20, 1, true); a.setUint16(22, 1, true); a.setUint32(24, RATE, true); a.setUint32(28, RATE * 2, true); a.setUint16(32, 2, true); a.setUint16(34, 16, true); w(36, 'data'); a.setUint32(40, n * 2, true); for (let k = 0; k < n; k++) { const c = t.charCodeAt(k >> 1); a.setInt16(44 + k * 2, turn(st, k & 1 ? c >> 4 : c & 15), true); } return new Blob([a.buffer], { type: 'audio/wav' }); },
    // One recording. go() starts it, and its answer comes with done() or by itself after MAX seconds.
    async rec(on) {
      const st = await navigator.mediaDevices.getUserMedia({ video: false, audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }), off = () => st.getTracks().forEach(t => t.stop()); let r; try { r = new MediaRecorder(st); } catch (e) { off(); throw e; }
      const L = [], t0 = performance.now(); let gone = 0, ok; const end = new Promise(f => ok = f), stop = () => { clearTimeout(top); if (r.state !== 'inactive') r.stop(); }, top = setTimeout(() => { on && on(); stop(); }, MAX * 1000);
      r.ondataavailable = e => { if (e.data && e.data.size) L.push(e.data); }; r.onerror = stop; r.onstop = () => { off(); clearTimeout(top); ok(); }; r.start();
      return { get s() { return (performance.now() - t0) / 1000; }, drop() { gone = 1; stop(); }, async done() { stop(); await end; if (gone || !L.length) return null; return V.small(await new Blob(L, { type: r.mimeType }).arrayBuffer()); } };
    },
    async small(ab) {
      const AC = window.AudioContext || window.webkitAudioContext, own = GC.audio && GC.audio.ctx && GC.audio.ctx(), ac = own || new AC(), b = await new Promise((ok, no) => { const p = ac.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); }); if (!own) ac.close();
      const s = b.getChannelData(0), k = b.sampleRate / RATE, n = Math.min(Math.floor(s.length / k), RATE * MAX), f = new Float32Array(n); let top = 0; for (let i = 0; i < n; i++) { const a = Math.floor(i * k), z = Math.max(a + 1, Math.min(s.length, Math.floor((i + 1) * k))); let v = 0; for (let j = a; j < z; j++) v += s[j]; f[i] = v / (z - a); const q = Math.abs(f[i]); if (q > top) top = q; }
      if (top < .004) return { s: n / RATE, d: '', still: 1 }; const g = Math.min(12, .9 / top); for (let i = 0; i < n; i++) f[i] *= g; return { s: Math.max(1, Math.round(n / RATE)), d: V.pack(f) };
    },
    // One player for all of them, woken inside the tap, because phones only let a tap start a sound.
    a: null, now: null, wake() { if (!V.a) { V.a = new Audio(); V.a.setAttribute('playsinline', ''); } V.hush(); V.a.src = V.nil = V.nil || URL.createObjectURL(V.wav(btoa('\0\0\0\0'))); V.a.play().catch(() => { }); },
    play(b, cb) { V.hush(); const a = V.a, u = URL.createObjectURL(V.wav(b)), me = V.now = { end() { if (V.now !== me) return; V.now = null; a.onended = a.onerror = null; a.pause(); URL.revokeObjectURL(u); cb && cb(); } }; a.onended = a.onerror = me.end; a.src = u; return a.play().catch(e => { me.end(); throw e; }); },
    hush() { if (V.now) V.now.end(); }
  };
})();
