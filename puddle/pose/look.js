// Princess Adventure: finds where shoulders, hands, knees and feet are in one small picture from the camera. Runs beside the game, on this phone only.
// A picture comes in, 33 points go back, and the picture is thrown away at once. Nothing is kept, and nothing can be sent: every address outside the game is refused here.
'use strict';
(() => {
const here = self.location.href.replace(/[^/]*$/, ''), fetch0 = self.fetch.bind(self);
self.fetch = (u, o) => String(u && u.url || u).startsWith(here) ? fetch0(u, o) : Promise.reject(new Error('not from here')); self.XMLHttpRequest = undefined; self.WebSocket = undefined; self.exports = {}; let P = null, last = 0;
self.onmessage = async e => {
  const m = e.data;
  if (m.k === 'start') {
    try {
      self.importScripts('vision.js'); const V = self.exports, F = { wasmLoaderPath: here + 'vision_wasm_internal.js', wasmBinaryPath: here + 'vision_wasm_internal.wasm' }, r = await fetch0(here + 'pose.task'); if (!r.ok) throw new Error('model ' + r.status);
      P = await V.PoseLandmarker.createFromOptions(F, { baseOptions: { modelAssetBuffer: new Uint8Array(await r.arrayBuffer()), delegate: 'CPU' }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: .45, minPosePresenceConfidence: .45, minTrackingConfidence: .45 }); self.postMessage({ k: 'ready' });
    } catch (x) { self.postMessage({ k: 'no', why: String(x && x.message || x).slice(0, 160) }); }
  } else if (m.k === 'pic') { const t0 = performance.now(); let L = null; try { last = Math.max(last + 1, m.t); const R = P.detectForVideo(m.b, last); L = R.landmarks[0] ? R.landmarks[0].map(q => [q.x, q.y, q.visibility ?? 1]) : null; R.close && R.close(); } catch (x) { } m.b.close && m.b.close(); self.postMessage({ k: 'at', L, ms: performance.now() - t0 }); }
};
})();
