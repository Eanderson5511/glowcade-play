// Headless emulator bench: scripted buttons, snapshots, pictures, instruction tracing.
import { NES, Controller } from "./jsnes.js";
export const B = { A: Controller.BUTTON_A, B: Controller.BUTTON_B, SELECT: Controller.BUTTON_SELECT, START: Controller.BUTTON_START, UP: Controller.BUTTON_UP, DOWN: Controller.BUTTON_DOWN, LEFT: Controller.BUTTON_LEFT, RIGHT: Controller.BUTTON_RIGHT };
export class Lab {
  constructor(rom, sound = null) {
    this.rom = rom; this.fb = null; this.frameNo = 0; this.saves = 0;
    this.nes = new NES({ emulateSound: !!sound, onAudioSample: sound, onFrame: f => { this.fb = f; }, onBatteryRamWrite: () => { this.saves++; } });
    this.nes.loadROM(rom); this.held = {}; this._hookBanks();
  }
  // Remember which part of the file is visible in each 8 KB window, so an address can be traced to a file offset.
  _hookBanks() {
    const m = this.nes.mmap, self = this; this.slots = this.slots || [0, 0, 0, 0];
    const n = this.nes.rom.romCount;
    const l16 = m.loadRomBank.bind(m), l8 = m.load8kRomBank ? m.load8kRomBank.bind(m) : null;
    m.loadRomBank = (b, a) => { b %= n; const s = (a - 0x8000) >> 13; self.slots[s] = b * 2; self.slots[s + 1] = b * 2 + 1; return l16(b, a); };
    if (l8) m.load8kRomBank = (b, a) => { self.slots[(a - 0x8000) >> 13] = b % (n * 2); return l8(b, a); };
    if (this.nes.cpu.REG_PC !== undefined && !this._first) { this._first = 1; m.loadROM(); }
  }
  off(a) { return a < 0x8000 ? -1 : 16 + this.slots[(a - 0x8000) >> 13] * 0x2000 + (a & 0x1fff); }
  get mem() { return this.nes.cpu.mem; }
  buttons(list) {
    for (const k of Object.keys(B)) { const want = list.includes(k); if (!!this.held[k] !== want) { (want ? this.nes.buttonDown : this.nes.buttonUp)(1, B[k]); this.held[k] = want; } }
  }
  frame(list = [], trace) {
    this.buttons(list); this.frameNo++;
    if (!trace) { this.nes.frame(); return; }
    const n = this.nes, c = n.cpu, p = n.ppu; n.controllers[1].clock(); n.controllers[2].clock(); p.startFrame();
    while (!p.frameEnded) { trace(c.REG_PC, c); c.emulate(false); }
    p.frameEnded = false;
  }
  run(n, list = [], each) { for (let i = 0; i < n; i++) { this.frame(list); if (each) each(i); } }
  save() { return { s: JSON.stringify(this.nes.toJSON()), slots: [...this.slots], held: { ...this.held }, f: this.frameNo }; }
  // Swap in another cartridge file without disturbing the moment being played.
  refit() { for (let i = 0; i < 4; i++) { const at = 16 + this.slots[i] * 0x2000; for (let k = 0; k < 0x2000; k++) this.mem[0x8000 + i * 0x2000 + k] = this.rom[at + k]; } }
  load(x) { this.nes.fromJSON(JSON.parse(x.s)); this.held = { ...x.held }; this.frameNo = x.f; this._hookBanks(); this.slots = [...x.slots]; }
  ram() { return Uint8Array.from(this.mem.slice(0, 0x800)); }
  rgb() { const o = Buffer.alloc(256 * 240 * 3); for (let i = 0; i < 61440; i++) { const c = this.fb[i]; o[i * 3] = c & 255; o[i * 3 + 1] = c >> 8 & 255; o[i * 3 + 2] = c >> 16 & 255; } return o; }
}
