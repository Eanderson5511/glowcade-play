// BPS and IPS patches. BPS carries the checksum of the exact original, so it refuses any other file.
import { crc32 } from "./cart.js";
export function makeBps(a, b, meta = "") {
  const o = [66, 80, 83, 49], num = n => { for (;;) { const x = n & 127; n = Math.floor(n / 128); if (!n) { o.push(x | 128); return; } o.push(x); n--; } };
  const md = new TextEncoder().encode(meta); num(a.length); num(b.length); num(md.length); o.push(...md);
  let i = 0; while (i < b.length) { let j = i; if (i < a.length && a[i] === b[i]) { while (j < b.length && j < a.length && a[j] === b[j]) j++; num((j - i - 1) * 4); } else { let same = 0; while (j < b.length) { if (j < a.length && a[j] === b[j]) { if (++same > 4) { j -= 4; break; } } else same = 0; j++; } num((j - i - 1) * 4 + 1); for (let k = i; k < j; k++) o.push(b[k]); } i = j; }
  const u32 = v => o.push(v & 255, v >>> 8 & 255, v >>> 16 & 255, v >>> 24 & 255); u32(crc32(a)); u32(crc32(b)); u32(crc32(Uint8Array.from(o))); return Uint8Array.from(o);
}
export function applyBps(a, p) {
  if (String.fromCharCode(...p.subarray(0, 4)) !== "BPS1") throw new Error("This is not a BPS patch.");
  const rd = i => (p[i] | p[i + 1] << 8 | p[i + 2] << 16 | p[i + 3] << 24) >>> 0, e = p.length - 12; let i = 4;
  if (crc32(p.subarray(0, p.length - 4)) !== rd(p.length - 4)) throw new Error("This patch is damaged.");
  if (crc32(a) !== rd(e)) throw new Error("This patch was made for a different game file.");
  const num = () => { let d = 0, s = 1; for (;;) { const x = p[i++]; d += (x & 127) * s; if (x & 128) return d; s *= 128; d += s; } };
  num(); const n = num(), ml = num(); i += ml; const out = new Uint8Array(n); let q = 0, sr = 0, tr = 0;
  while (i < e) { const x = num(), c = x & 3; let len = (x >> 2) + 1; if (c === 0) while (len--) { out[q] = a[q]; q++; } else if (c === 1) while (len--) out[q++] = p[i++]; else { const v = num(), d = v & 1 ? -(v >> 1) : v >> 1; if (c === 2) { sr += d; while (len--) out[q++] = a[sr++]; } else { tr += d; while (len--) out[q++] = out[tr++]; } } }
  if (crc32(out) !== rd(e + 4)) throw new Error("The patched game does not match its checksum."); return out;
}
export function makeIps(a, b) { const o = [80, 65, 84, 67, 72]; for (let i = 0; i < b.length;) { if (a[i] === b[i]) { i++; continue; } let j = i; while (j < b.length && j - i < 0xffff && a[j] !== b[j]) j++; if (i === 0x454f46) i--; o.push(i >> 16, i >> 8 & 255, i & 255, j - i >> 8, j - i & 255, ...b.subarray(i, j)); i = j; } o.push(69, 79, 70); return Uint8Array.from(o); }
