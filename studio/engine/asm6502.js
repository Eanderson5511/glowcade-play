// A small 6502 assembler: enough for the power blocks. Text in, bytes out.
const M = { // imp/acc, imm, zp, zpx, zpy, abs, absx, absy, indx, indy, rel
  LDA: { imm: 0xa9, zp: 0xa5, zpx: 0xb5, abs: 0xad, absx: 0xbd, absy: 0xb9, indy: 0xb1 }, LDX: { imm: 0xa2, zp: 0xa6, abs: 0xae }, LDY: { imm: 0xa0, zp: 0xa4, abs: 0xac },
  STA: { zp: 0x85, zpx: 0x95, abs: 0x8d, absx: 0x9d, absy: 0x99, indy: 0x91 }, STX: { zp: 0x86, abs: 0x8e }, STY: { zp: 0x84, abs: 0x8c },
  ADC: { imm: 0x69, zp: 0x65, abs: 0x6d }, SBC: { imm: 0xe9, zp: 0xe5, abs: 0xed }, AND: { imm: 0x29, zp: 0x25, abs: 0x2d }, ORA: { imm: 0x09, zp: 0x05, abs: 0x0d }, EOR: { imm: 0x49, zp: 0x45, abs: 0x4d },
  CMP: { imm: 0xc9, zp: 0xc5, abs: 0xcd }, CPX: { imm: 0xe0 }, CPY: { imm: 0xc0 }, INC: { zp: 0xe6, abs: 0xee }, DEC: { zp: 0xc6, abs: 0xce },
  JMP: { abs: 0x4c }, JSR: { abs: 0x20 }, BPL: { rel: 0x10 }, BMI: { rel: 0x30 }, BVC: { rel: 0x50 }, BVS: { rel: 0x70 }, BCC: { rel: 0x90 }, BCS: { rel: 0xb0 }, BNE: { rel: 0xd0 }, BEQ: { rel: 0xf0 },
  RTS: { imp: 0x60 }, PHA: { imp: 0x48 }, PLA: { imp: 0x68 }, PHP: { imp: 0x08 }, PLP: { imp: 0x28 }, CLC: { imp: 0x18 }, SEC: { imp: 0x38 }, CLD: { imp: 0xd8 }, TAX: { imp: 0xaa }, TAY: { imp: 0xa8 }, TXA: { imp: 0x8a }, TYA: { imp: 0x98 }, NOP: { imp: 0xea }, LSR: { imp: 0x4a }, ASL: { imp: 0x0a } };
export function assemble(text, org, sym = {}) {
  const S = { ...sym }, lines = text.split("\n").map(l => l.replace(/;.*/, "").trim()).filter(Boolean), prog = [];
  const val = (e, final) => { let lohi = ""; if (/^[<>]/.test(e)) { lohi = e[0]; e = e.slice(1); } let t = 0; for (const p of e.split("+")) { const q = p.trim(); const v = q[0] === "$" ? parseInt(q.slice(1), 16) : /^-?\d+$/.test(q) ? +q : S[q]; if (v === undefined) { if (final) throw new Error("Unknown name " + q); return null; } t += v; } return lohi === "<" ? t & 255 : lohi === ">" ? t >> 8 & 255 : t; };
  let pc = org; for (const l of lines) { const m = l.match(/^(\w+):$/); if (m) { if (m[1] in S) throw new Error("Name used twice: " + m[1]); S[m[1]] = pc; continue; }
    const [, op, arg = ""] = l.match(/^(\w{3})\s*(.*)$/); const T = M[op]; if (!T) throw new Error("Bad instruction " + l); let mode, e = arg;
    if (!arg) mode = "imp"; else if (T.rel !== undefined) mode = "rel"; else if (arg[0] === "#") { mode = "imm"; e = arg.slice(1); }
    else { const ix = arg.match(/^(.*),([XY])$/); e = ix ? ix[1] : arg; const v = val(e), z = v !== null && v < 256, sfx = ix ? ix[2].toLowerCase() : ""; mode = z && T["zp" + sfx] !== undefined ? "zp" + sfx : "abs" + sfx; }
    if (T[mode] === undefined) throw new Error("Bad operand " + l); const n = mode === "imp" ? 1 : mode.startsWith("abs") ? 3 : 2; prog.push({ pc, op: T[mode], mode, e, n, l }); pc += n; }
  const out = []; for (const i of prog) { out.push(i.op); if (i.n === 1) continue; const v = val(i.e, true); if (i.mode === "rel") { const d = v - i.pc - 2; if (d < -128 || d > 127) throw new Error("Branch too far: " + i.l); out.push(d & 255); } else if (i.n === 2) { if (v < -128 || v > 255) throw new Error("Too big: " + i.l); out.push(v & 255); } else out.push(v & 255, v >> 8 & 255); }
  return { bytes: Uint8Array.from(out), symbols: S };
}
