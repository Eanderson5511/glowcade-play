// Reads a cartridge file: system, board, sizes, checksums. Works in Node and in the browser.
let T; export function crc32(b) { if (!T) { T = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[i] = c >>> 0; } } let c = ~0; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; }
export async function sha256(b) { const d = await globalThis.crypto.subtle.digest("SHA-256", b); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, "0")).join(""); }
const BOARDS = { 0: "NROM", 1: "MMC1", 2: "UxROM", 3: "CNROM", 4: "MMC3", 5: "MMC5", 7: "AxROM", 9: "MMC2", 11: "Color Dreams", 66: "GxROM", 71: "Camerica" };
export function readCart(b) {
  if (!(b[0] === 0x4e && b[1] === 0x45 && b[2] === 0x53 && b[3] === 0x1a)) throw new Error("This is not an NES game file (.nes).");
  if (b[6] & 4) throw new Error("This file has a 512-byte trainer, which the mod engine does not support yet.");
  const prg = b[4] * 16384, chr = b[5] * 8192, mapper = (b[6] >> 4) | (b[7] & 0xf0);
  if (b.length < 16 + prg + chr) throw new Error("This game file is cut short.");
  return { system: "NES", cpu: "MOS 6502 (Ricoh 2A03)", mapper, board: BOARDS[mapper] || "mapper " + mapper, prg, chr, chrRam: chr === 0, battery: !!(b[6] & 2), size: b.length, crc32: crc32(b).toString(16).padStart(8, "0") };
}
