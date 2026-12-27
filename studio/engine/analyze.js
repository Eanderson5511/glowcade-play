// Learns how a platform game moves its hero, from the game file alone, by pressing buttons and watching.
import { Lab } from "./lab.js";
import { readCart } from "./cart.js";
const s8 = v => v << 24 >> 24, s16 = v => v << 16 >> 16, hex = (v, n = 4) => "$" + v.toString(16).toUpperCase().padStart(n, "0");
const SZ = new Uint8Array(256); { // instruction lengths
  for (let o = 0; o < 256; o++) { const lo = o & 0x1f; SZ[o] = [1,2,0,2,2,2,2,2,1,2,1,2,3,3,3,3,2,2,0,2,2,2,2,2,1,3,1,3,3,3,3,3][lo] || 1; } SZ[0x20] = 3; SZ[0x40] = SZ[0x60] = SZ[0x00] = 1; for (const o of [0xa0,0xa2,0xc0,0xe0,0x80]) SZ[o] = 2; }
const STORES = { 0x85: "z", 0x86: "z", 0x84: "z", 0x95: "zx", 0x94: "zx", 0x96: "zy", 0x8d: "a", 0x8e: "a", 0x8c: "a", 0x9d: "ax", 0x99: "ay", 0xe6: "z", 0xc6: "z", 0xf6: "zx", 0xd6: "zx", 0xee: "a", 0xce: "a", 0xfe: "ax", 0xde: "ax", 0x46: "z", 0x06: "z", 0x66: "z", 0x26: "z", 0x4e: "a", 0x0e: "a", 0x6e: "a", 0x2e: "a", 0x91: "iy", 0x81: "ix" };
function storeAddr(pc, c) { const m = c.mem, k = STORES[m[pc]]; if (!k) return -1; const z = m[pc + 1], a = z | m[pc + 2] << 8; switch (k) { case "z": return z; case "zx": return z + c.REG_X & 255; case "zy": return z + c.REG_Y & 255; case "a": return a; case "ax": return a + c.REG_X & 0xffff; case "ay": return a + c.REG_Y & 0xffff; case "iy": return (m[z] | m[z + 1 & 255] << 8) + c.REG_Y & 0xffff; default: return -1; } }

export function analyze(rom, startScript, onSave = () => {}) {
  const cart = readCart(rom), lab = new Lab(rom);
  // Start either from a list of button presses, or from a saved moment where the hero stands still on flat ground.
  if (Array.isArray(startScript)) { for (const [btn, n] of startScript) lab.run(n, btn ? btn.split("+") : []); } else lab.load(startScript);
  lab.run(30); const S = lab.save();
  const series = script => { lab.load(S); const out = [lab.ram()]; for (const [btn, n] of script) for (let i = 0; i < n; i++) { lab.frame(btn ? btn.split("+") : []); out.push(lab.ram()); } return out; };
  const idle = series([["", 60]]), right = series([["RIGHT", 40]]), left = series([["LEFT", 12]]), jump = series([["A", 20], ["", 60]]), hold = series([["A", 80]]);
  const still = a => { for (let t = 1; t < idle.length; t++) if (idle[t][a] !== idle[0][a]) return false; return true; };
  // In some games gravity keeps pulling a standing hero, who is put back each time: the numbers then circle through a few values.
  const calm = a => { const v = new Set(); for (const r of idle) { v.add(r[a]); if (v.size > 5) return false; } return true; };
  const moves = (ser, a) => ser.some(r => r[a] !== ser[0][a]);
  const cand = ser => { const o = []; for (let a = 0; a < 0x800; a++) if ((a < 0x100 || a >= 0x200) && calm(a) && moves(ser, a)) o.push(a); return o; };
  // A position is a 16-bit number whose change every frame equals another 16-bit number, the speed.
  const findMotion = (ser, sign, from, to) => {
    const c = cand(ser), pairs = []; for (const lo of c) for (const hi of [lo - 1, lo + 1]) if (hi >= 0 && calm(hi)) pairs.push([lo, hi]);
    const val = (r, [lo, hi]) => r[lo] | r[hi] << 8, res = [];
    for (const p of pairs) { const d = []; for (let t = from; t < to; t++) d.push(s16(val(ser[t + 1], p) - val(ser[t], p))); const total = d.reduce((x, y) => x + y, 0); if (Math.sign(total) !== sign || new Set(d).size < 3) continue;
      for (const q of pairs) { if (q[0] === p[0] || q[1] === p[0] || q[0] === p[1]) continue; let hit = 0, late = 0, nz = 0; for (let i = 0; i < d.length; i++) if (d[i]) { nz++; if (s16(val(ser[from + i + 1], q)) === d[i]) hit++; if (s16(val(ser[from + i], q)) === d[i]) late++; } hit = Math.max(hit, late); if (nz > 6 && hit / nz > .85) res.push({ pos: p, vel: q, score: hit / nz, total }); } }
    res.sort((a, b) => b.score - a.score || Math.abs(b.total) - Math.abs(a.total));
    // Cause, not coincidence: halve the suspected speed by hand and see whether the hero really moves half as far.
    const btns = sign > 0 ? ["RIGHT"] : ["A"], w16 = q => lab.mem[q[0]] | lab.mem[q[1]] << 8; return res.filter(c => [0, 1, 2].some(late => { const go = poke => { lab.load(S); for (let i = 0; i < (sign > 0 ? 14 : 5) + late; i++) lab.frame(btns); const v = s16(w16(c.vel)), a = w16(c.pos); if (poke) { const n = v >> 1; lab.mem[c.vel[0]] = n & 255; lab.mem[c.vel[1]] = n >> 8 & 255; } lab.frame(btns); return [s16(w16(c.pos) - a), v]; }; const [d0, v] = go(false), [d1] = go(true); return d0 !== 0 && Math.abs((d0 - d1) - (v - (v >> 1))) <= Math.max(2, Math.abs(v) / 8); })); };
  const X = findMotion(right, 1, 0, 30)[0], Y = findMotion(hold, -1, 0, 18)[0];
  if (!X || !Y) throw new Error("Could not find how the hero moves in this game.");
  const V = (r, q) => s16(r[q[0]] | r[q[1]] << 8);
  // Buttons: one byte is "held" (set the whole time), one is "just pressed" (set for one frame).
  const btn = { held: [], fresh: [] };
  const press = { A: series([["A", 6]]), RIGHT: series([["RIGHT", 6]]), LEFT: series([["LEFT", 6]]), B: series([["B", 6]]), UP: series([["UP", 6]]), DOWN: series([["DOWN", 6]]), SELECT: series([["SELECT", 6]]) };
  const bits = {};
  for (let a = 0; a < 0x800; a++) { if (idle.some(r => r[a])) continue; const m = {}; let H = true, F = true;
    for (const k in press) { const s = press[k].slice(1), v = s.find(r => r[a]); const b = v ? v[a] : 0; if (!b || b & (b - 1) || Object.values(m).includes(b)) { H = F = false; break; } m[k] = b; const on = s.filter(r => r[a] === b).length; if (on < 5) H = false; if (on !== 1) F = false; }
    if (H) { btn.held.push(a); bits[a] = m; } if (F) { btn.fresh.push(a); bits[a] = m; } }
  // Jump launch: code that runs when A is pressed on the ground and not otherwise.
  const trace = (list, n = 1) => { const f = []; for (let i = 0; i < n; i++) { const e = []; lab.frame(list, (pc, c) => { const w = storeAddr(pc, c); e.push([pc, c.REG_SP, w, lab.off(pc)]); }); f.push(e); } return f; };
  lab.load(S); lab.run(3); const ground = trace([], 3); lab.load(S); let launchFrame = null, before; for (let i = 0; i < 6; i++) { before = lab.ram(); const f = trace(["A"])[0]; if (V(lab.ram(), Y.vel) < 0 && V(before, Y.vel) >= 0) { launchFrame = f; break; } }
  const launchV = V(lab.ram(), Y.vel), seen = new Set(ground.flat().map(e => e[0]));
  const wi = launchFrame.findIndex(e => (e[2] === Y.vel[0] || e[2] === Y.vel[1]) && !seen.has(e[0]));
  // Best: the game has its own "start a jump" routine, called only when jumping. Otherwise: a run of jump-only code that ends in a return.
  let i0 = -1, i1; for (let i = wi; i > 0; i--) { const c = launchFrame[i - 1], d = launchFrame[i]; if (rom[c[3]] === 0x20 && d[1] === (c[1] - 2 & 255) && !seen.has(d[0]) && !launchFrame.slice(i, wi).some(e => rom[e[3]] === 0x60 && e[1] === d[1])) i0 = i; }
  const how = i0 >= 0 ? "routine" : "block"; if (i0 < 0) { i0 = wi; while (!seen.has(launchFrame[i0 - 1][0])) i0--; }
  const entry = launchFrame[i0], sp0 = entry[1]; i1 = i0; while (i1 < launchFrame.length && !(launchFrame[i1][1] === sp0 && rom[launchFrame[i1][3]] === 0x60)) i1++;
  if (i1 >= launchFrame.length || (how === "block" && launchFrame.slice(i0, i1).some(e => e[1] === sp0 && seen.has(e[0])))) i1 = -1; // the jump is woven into the rest: an air jump then gives a plain push up instead of running the game's own code
  const launchWrites = i1 < 0 ? [] : [...new Set(launchFrame.slice(i0, i1).filter(e => e[1] === sp0 && e[2] >= 0).map(e => e[2]))];
  // Gravity and top falling speed.
  const vy = hold.map(r => V(r, Y.vel)), diffs = {}; for (const ser of [vy, jump.map(r => V(r, Y.vel))]) for (let t = 2; t < 60 && t + 1 < ser.length; t++) { const d = ser[t + 1] - ser[t]; if (ser[t] && ser[t + 1] && d > 0) diffs[d] = (diffs[d] || 0) + 1; }
  const gravities = Object.entries(diffs).filter(e => e[1] >= 5 && +e[0] < 256).sort((a, b) => b[1] - a[1]).map(e => +e[0]).slice(0, 3), gravity = Math.max(...gravities);
  if (!gravities.length) throw new Error("This game's fall does not speed up like gravity, so these power blocks do not fit it yet.");
  // How many units make one pixel: match the picture's sprites to the position.
  let unit = 0; { const p0 = hold.slice(1, 30), pos = r => r[Y.pos[0]] | r[Y.pos[1]] << 8; let top = -1; for (const k of [0, 3, 4, 5, 6, 7, 8]) for (let o = 0x200; o < 0x300; o += 4) { const e = p0.map(r => r[o] - (pos(r) >> k)); if (new Set(p0.map(r => r[o])).size < 8) continue; const n = Math.max(...e.map(v => e.filter(q => Math.abs(q - v) <= 1).length)); if (n > top) { top = n; unit = 1 << k; } } if (top < 20) unit = 16; }
  // Hook: a JSR that runs exactly once in every play frame, after the last write to the vertical speed.
  const kinds = { stand: [[], S] }; const frames = [];
  for (const b of [[], ["RIGHT"], ["LEFT"], ["A"], ["RIGHT", "A"], ["B"], ["DOWN"]]) { lab.load(S); lab.run(4, b); frames.push(...trace(b, 6)); lab.run(12, b); frames.push(...trace(b, 6)); }
  // Some games sit out every sixth frame. A frame counts as played when the hero's numbers are written; the hook must run once in each of those and never in the others.
  const nums = new Set([...Y.vel, ...Y.pos]), played = frames.filter(f => f.some(e => nums.has(e[2]))), out = new Set(frames.filter(f => !played.includes(f)).flatMap(f => f.map(e => e[0]))); if (played.length < frames.length * .6) throw new Error("Found the hero's movement, but not a steady rhythm in the game's code.");
  const count = new Map(); for (const f of played) { const last = f.map(e => e[2]).reduce((p, w, i) => (w === Y.vel[0] || w === Y.vel[1] || w === Y.pos[0] || w === Y.pos[1]) ? i : p, -1); const c = {}; f.forEach((e, i) => { if (lab.nes && e[3] >= 0) { const k = e[0]; c[k] = c[k] || { n: 0, after: true, off: e[3], sp: e[1], i }; c[k].n++; if (i < last) c[k].after = false; } }); for (const k in c) { const q = count.get(k) || { ok: 0, off: c[k].off, i: 0, sp: c[k].sp }; if (c[k].n === 1 && c[k].after && c[k].off === q.off) q.ok++; q.i += c[k].i; count.set(k, q); } }
  const hooks = [...count].filter(([k, q]) => q.ok === played.length && !out.has(k) && rom[q.off] === 0x20).map(([k, q]) => ({ pc: +k, off: q.off, target: rom[q.off + 1] | rom[q.off + 2] << 8, order: q.i / played.length, sp: q.sp })).sort((a, b) => a.order - b.order);
  // The jump code must be mapped at the hook, and nothing may jump into the middle of the hook.
  const same = h => i1 < 0 || cart.prg <= 0x8000 || entry[0] >= 0xc000 || ((h.off - 16 >> 14) === (entry[3] - 16 >> 14) && h.pc < 0xc000);
  const hook = hooks.find(same) || hooks[0];
  if (!hook) throw new Error("Found the hero's movement, but no safe place to add code.");
  // Standing flag: one value whenever the hero stands or walks, another in every frame of a jump and fall. Read at the hook itself.
  const atHook = script => { lab.load(S); const o = []; for (const [b, n] of script) for (let i = 0; i < n; i++) lab.frame(b ? b.split("+") : [], pc => { if (pc === hook.pc) o.push(lab.ram()); }); return o; };
  const rest = atHook([["", 24]]), restV = new Set(rest.map(r => V(r, Y.vel))), restP = new Set(rest.map(r => V(r, Y.pos))), gs = [...atHook([["", 10], ["RIGHT", 20], ["", 5], ["LEFT", 20], ["", 5]])].filter(r => restV.has(V(r, Y.vel)) && restP.has(V(r, Y.pos))), js = [...atHook([["A", 24], ["", 40]]), ...atHook([["A", 8], ["", 40]])]; const airs = js.filter(r => !restV.has(V(r, Y.vel)) && V(r, Y.vel) !== launchV), up = js.filter(r => V(r, Y.vel) < 0 && V(r, Y.vel) !== launchV);
  const stand = []; for (let a = 0; a < 0x800; a++) { if (a >= 0x100 && a < 0x300) continue; const g = gs[0][a], v = airs[0][a]; if (g !== v && gs.every(r => r[a] === g) && airs.every(r => r[a] === v)) stand.push({ addr: a, value: g, air: v }); }
  // A real flag also comes back on landing with A still held; a mere jump picture does not.
  const landed = atHook([["A", 110]]).slice(-24).filter(r => restV.has(V(r, Y.vel)) && restP.has(V(r, Y.pos))); if (landed.length > 8) for (let i = stand.length - 1; i >= 0; i--) if (!landed.every(r => r[stand[i].addr] === stand[i].value)) stand.splice(i, 1);
  // No flag: the power works it out itself. Standing means the falling speed stays as small as it is at rest for four frames in a row.
  const restMax = Math.max(...restV), own = !stand.length; if (own && (restMax >= 256 || Math.min(...restV) < 0)) throw new Error("Could not tell standing from being in the air in this game.");
  stand.sort((a, b) => (a.air !== 0) - (b.air !== 0) || a.value - b.value);
  // Free space: filler at the end of the always-visible bank, never run or read.
  const base = 16 + cart.prg - 0x4000; let best = [0, 0]; for (let i = 0; i < 0x3ff0;) { const v = rom[base + i]; if (v !== 0 && v !== 255) { i++; continue; } let j = i; while (j < 0x3ff0 && rom[base + j] === v) j++; if (j - i > best[1]) best = [i, j - i]; i = j + 1; }
  // Free memory: bytes that long random play never touches (whole-memory clears at power-on do not count) and no instruction names.
  const used = new Uint8Array(0x800), rnd = (s => () => (s = Math.imul(s, 1103515245) + 12345 >>> 0) >>> 16)(7);
  lab.load(S); const c = lab.nes.cpu, R = c.read.bind(c), W = c.write.bind(c), LD = c.load.bind(c); const mark = a => { if (a < 0x2000) used[a & 0x7ff] = 1; };
  let lb = []; c.idle = 0; c.read = a => { mark(a); return R(a); }; c.write = (a, v) => { mark(a); return W(a, v); }; c.load = a => { mark(a); return LD(a); };
  for (let i = 0; i < 3000; i++) { if (i % 12 === 0) { const r = rnd(); lb = [["RIGHT"], ["RIGHT", "A"], ["LEFT"], ["A"], ["B"], ["UP"], ["DOWN"], ["RIGHT", "B"], ["START"]][r % 9]; } lab.frame(lb, () => {}); }
  delete c.read; delete c.write; delete c.load;
  // Take the middle of the longest untouched run; the test suite then watches that the game never touches these bytes.
  let run = 0, bestRun = [0, 0]; for (let a = 0x300; a < 0x800; a++) { if (!used[a] && idle[0][a] === 0) { if (++run > bestRun[1]) bestRun = [a, run]; } else run = 0; }
  const need = own ? 18 : 16, ram = bestRun[1] >= need ? Array.from({ length: need }, (_, i) => bestRun[0] - (bestRun[1] >> 1) - (need >> 1) + i) : [];
  if (!ram.length) throw new Error("No free memory found for a power.");
  const held = btn.held[0], fresh = btn.fresh[0];
  onSave(S);
  return { format: "gcm-profile-1", cart, startScript: Array.isArray(startScript) ? startScript : null, found: {
      x: { posLo: X.pos[0], posHi: X.pos[1], velLo: X.vel[0], velHi: X.vel[1], match: +X.score.toFixed(2) }, y: { posLo: Y.pos[0], posHi: Y.pos[1], velLo: Y.vel[0], velHi: Y.vel[1], match: +Y.score.toFixed(2) },
      topWalk: Math.max(...right.map(r => V(r, X.vel))), launchSpeed: launchV, riseSpeed: Math.min(...vy), gravity, gravities, unit, maxFall: Math.max(...vy),
      heldButtons: held, freshButtons: fresh, bits: bits[held], freshBits: bits[fresh],
      standing: own ? { own: true, addr: ram[17], value: 1, restMax } : stand[0], standingChoices: stand.length,
      jump: i1 < 0 ? null : { how, entry: entry[0], off: entry[3], ends: launchFrame[i1][0], writes: launchWrites }, jumpHeight: Math.max(...hold.map(r => s16((hold[0][Y.pos[0]] | hold[0][Y.pos[1]] << 8) - (r[Y.pos[0]] | r[Y.pos[1]] << 8)))), hook: { pc: hook.pc, off: hook.off, target: hook.target }, hookChoices: hooks.length,
      freeCode: { cpu: 0xc000 + best[0] + 16, size: best[1] - 16 }, freeRam: ram, freeRamRun: bestRun[1] } };
}
export { hex };
