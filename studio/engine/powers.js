// The power blocks. Each is real 6502 code that joins the game's own movement and buttons.
import { assemble } from "./asm6502.js";
export const ENGINE = "0.2.0";
// Settings a person can change, with the range each block is allowed. Speeds inside a game are in its own units; the analyzer finds how many make a pixel.
// "how" is what the player presses; "show" is the word next to the slider.
export const BLOCKS = {
  double_jump: { name: "Double jump", how: "Press A again in the air.", settings: {
    jumps: { label: "Extra jumps in the air", show: "Extra jumps in the air", min: 1, max: 5, def: 1 }, height: { label: "Air jump height, % of a normal jump", show: "Height of the air jump", as: "%", min: 40, max: 130, def: 100 } } },
  high_jump: { name: "Higher jump", how: "Just jump.", settings: { height: { label: "Jump height, % of a normal jump", show: "Jump height", as: "%", min: 110, max: 200, def: 150 } } },
  wall_jump: { name: "Wall jump", how: "Hold toward a wall in the air and press A.", settings: { push: { label: "Push away from the wall, % of top walking speed", show: "Push away from the wall", as: "%", min: 70, max: 200, def: 100 } } },
  dash: { name: "Dash", how: "Tap left or right twice, quickly.", settings: {
    speed: { label: "Speed, % of top walking speed", show: "Dash speed", as: "x", min: 150, max: 300, def: 250 }, time: { label: "Length, in 60ths of a second", show: "Dash length", as: "s", min: 4, max: 30, def: 12 }, cooldown: { label: "Rest before the next dash, in 60ths of a second", show: "Rest between dashes", as: "s", min: 0, max: 240, def: 30 }, hover: { label: "Hold height during an air dash (1 yes, 0 no)", show: "Stay level in the air", as: "yes", min: 0, max: 1, def: 1 } } },
  super_speed: { name: "Super speed", how: "Hold B while you walk.", settings: { speed: { label: "Speed, % of top walking speed", show: "Running speed", as: "x", min: 130, max: 300, def: 200 } } },
  flight: { name: "Flight", how: "Jump, then hold Up to fly.", settings: { time: { label: "Flying time before landing, in 60ths of a second", show: "Time in the air", as: "s", min: 20, max: 240, def: 90 }, rise: { label: "Climbing speed, % of the jump's starting speed", show: "Climbing speed", as: "%", min: 20, max: 80, def: 45 } } },
  glide: { name: "Glide", how: "Hold A while falling.", settings: { fall: { label: "Falling speed while gliding, % of the fastest fall", show: "Falling speed", as: "%", min: 10, max: 80, def: 25 } } } };
export function checkSettings(powers) { return powers.map(p => { const b = BLOCKS[p.id]; if (!b) throw new Error("No tested block for: " + p.id); const s = {}; for (const k in b.settings) { const r = b.settings[k]; let v = p.settings && p.settings[k] !== undefined ? Math.round(+p.settings[k]) : r.def; if (!Number.isFinite(v)) v = r.def; s[k] = Math.max(r.min, Math.min(r.max, v)); } return { id: p.id, settings: s }; }); }

export function buildCode(profile, powers) {
  const f = profile.found, R = f.freeRam, org = f.freeCode.cpu, get = id => (powers.find(p => p.id === id) || {}).settings;
  const dj = get("double_jump"), da = get("dash"), gl = get("glide"), hj = get("high_jump"), wj = get("wall_jump"), ss = get("super_speed"), fl = get("flight"), w16 = v => v & 0xffff;
  const sym = { VXL: f.x.velLo, VXH: f.x.velHi, VYL: f.y.velLo, VYH: f.y.velHi, HELD: f.heldButtons, GAMEJUMP: f.jump ? f.jump.entry : 0, OLDCALL: f.hook.target,
    FALLING: R[0], JUMPS: R[1], PVL: R[2], PVH: R[3], DTIME: R[4], DDIR: R[5], DREST: R[6], TAPT: R[7], TAPD: R[8], DL: R[9], WASHELD: R[10], EDGE: R[13], STILL: R[11], EXACT: R[12], STAND: f.standing.addr, FUEL: R[14], RUN: R[15], CALM: R[16] };
  if (fl && !f.bits.UP) throw new Error("Flight needs the Up button, and this game does not read it.");
  if (ss && !f.bits.B) throw new Error("Super speed needs the B button, and this game does not read it.");
  const launch = w16(f.launchSpeed), g = f.gravity, U = f.unit, fastFall = Math.round(-f.launchSpeed * .75);
  // Without a jump routine of the game's own to call: the push that would reach the same height under plain gravity, held to 4.5 pixels a frame.
  const push = h => w16(-Math.min(4.5 * U, Math.round(Math.sqrt(2 * f.gravity * Math.max(U, f.jumpHeight || 0) * h / 100)))), leap = h => f.jump ? " JSR GAMEJUMP" : ` LDA #${push(h) & 255}\n STA VYL\n LDA #${push(h) >> 8}\n STA VYH`;
  const L = [`
entry:
 PHP
 PHA
 TXA
 PHA
 TYA
 PHA
 CLD
 LDA WASHELD     ; buttons newly pressed since this code last ran (a button held across a screen change is not a new press)
 EOR #255
 AND HELD
 STA EDGE
 LDA HELD
 STA WASHELD
; How did the vertical speed change since the last frame? Only ordinary gravity counts as being in the air.
 SEC
 LDA VYL
 SBC PVL
 STA DL
 LDA VYH
 SBC PVH
 BNE notgrav
 LDA DL
${f.gravities.map(v => ` CMP #${v}\n BEQ inair\n`).join("")} CMP #0
 BNE notgrav
 LDA VYH         ; same speed as before: in the air only if falling at top speed
 BMI notgrav
 CMP #${fastFall >> 8}
 BCC notgrav
 BNE inair
 LDA VYL
 CMP #${fastFall & 255}
 BCC notgrav
inair:
 LDA #4
 STA FALLING
 LDA #1
 STA EXACT
 LDA #0
 STA STILL
 BEQ ground
notgrav:
 LDA #0
 STA EXACT
 INC STILL
 BNE still2
 DEC STILL
still2:
 LDA FALLING
 BEQ ground
 DEC FALLING
ground:
${f.standing.own ? `${da ? " LDA DTIME\n BNE moving\n" : ""} LDA VYH         ; standing, worked out: a small falling speed for four frames in a row
 BNE moving
 LDA VYL
 CMP #${f.standing.restMax + 1}
 BCS moving
 LDA CALM
 CMP #4
 BCS calm
 INC CALM
 JMP notyet
calm:
 LDA #1
 STA STAND
 BNE stood
moving:
 LDA #0
 STA CALM
notyet:
 LDA #0
 STA STAND
stood:` : ""}
 LDA STAND
 CMP #${f.standing.value}
 BEQ rest
 LDA STILL       ; a ladder or water: not falling for a good while
 CMP #24
 BCC known
rest:            ; give the air jumps back
 LDA #${dj ? dj.jumps : 0}
 STA JUMPS
${fl ? ` LDA #${fl.time}\n STA FUEL\n` : ""}known:`];
  if (dj || hj) { const h = hj ? w16(Math.round(f.launchSpeed * Math.sqrt(hj.height / 100))) : 0;
    L.push(`
 LDA VYL         ; did the game itself just start a jump?
 CMP #${launch & 255}
 BNE notgame
 LDA VYH
 CMP #${launch >> 8}
 BNE notgame
${dj ? ` LDA #${dj.jumps}\n STA JUMPS` : ""}
${hj ? ` LDA #${h & 255}\n STA VYL\n LDA #${h >> 8}\n STA VYH` : ""}
 JMP jumpdone
notgame:`); }
  // Pushing against a wall in the air keeps the sideways speed at zero although a direction is held.
  if (wj) { const v = Math.min(6 * U, Math.round(f.topWalk * wj.push / 100)), n = w16(-v);
    L.push(`
 LDA EXACT
 BEQ nowall
 LDA STAND
 CMP #${f.standing.value}
 BEQ nowall
 LDA EDGE
 AND #${f.bits.A}
 BEQ nowall
 LDA VXL
 ORA VXH
 BNE nowall
 LDA HELD
 AND #${f.bits.LEFT | f.bits.RIGHT}
 BEQ nowall
 PHA
 ${leap(100)}
 PLA
 AND #${f.bits.LEFT}
 BNE offright
 LDA #${n & 255}
 STA VXL
 LDA #${n >> 8}
 STA VXH
 JMP jumpdone
offright:
 LDA #${v & 255}
 STA VXL
 LDA #${v >> 8}
 STA VXH
 JMP jumpdone
nowall:`); }
  if (dj) { const h = Math.round(f.launchSpeed * Math.sqrt(dj.height / 100));
    L.push(`
 LDA FALLING
 BEQ jumpdone
 LDA STAND
 CMP #${f.standing.value}
 BEQ jumpdone
 LDA EXACT       ; speed forced to zero in the air means a ceiling: no jump there
 BNE clear
 LDA VYL
 ORA VYH
 BEQ jumpdone
clear:
 LDA EDGE
 AND #${f.bits.A}
 BEQ jumpdone
 LDA JUMPS
 BEQ jumpdone
 DEC JUMPS
${leap(dj.height)}
${!f.jump || dj.height === 100 ? "" : ` LDA #${h & 255}\n STA VYL\n LDA #${h >> 8 & 255}\n STA VYH`}`); }
  L.push("jumpdone:");
  // Flying up is a steady climb. Fuel comes back on landing. Never while touching a ceiling.
  if (fl) { const v = w16(-Math.max(g + 1, Math.round(-(f.riseSpeed || f.launchSpeed) * fl.rise / 100)));
    L.push(`
 LDA EXACT
 BEQ noflight
 LDA STAND
 CMP #${f.standing.value}
 BEQ noflight
 LDA HELD
 AND #${f.bits.UP}
 BEQ noflight
 LDA FUEL
 BEQ noflight
 LDA VYH         ; already rising faster than this (the start of a jump): leave it
 BPL climb
 LDA VYL
 CMP #${v & 255}
 LDA VYH
 SBC #${v >> 8}
 BCC noflight
climb:
 DEC FUEL
 LDA #${v & 255}
 STA VYL
 LDA #${v >> 8}
 STA VYH
noflight:`); }
  if (gl) { const cap = Math.max(g + 1, (f.standing.restMax || 0) + 1, Math.round(f.maxFall * gl.fall / 100));
    L.push(`
 LDA FALLING
 BEQ glidedone
 LDA HELD
 AND #${f.bits.A}
 BEQ glidedone
 LDA VYH
 BMI glidedone
 CMP #${cap >> 8}
 BCC glidedone
 BNE slow
 LDA VYL
 CMP #${cap & 255}
 BCC glidedone
slow:
 LDA #${cap & 255}
 STA VYL
 LDA #${cap >> 8}
 STA VYH
glidedone:`); }
  if (da) { const sp = Math.min(6 * U, Math.round(f.topWalk * da.speed / 100)), n = w16(-sp);
    L.push(`
 LDA DREST
 BEQ nd0
 DEC DREST
nd0:
 LDA TAPT
 BEQ nd1
 DEC TAPT
nd1:
 LDA STAND       ; a dash runs only on the ground or in free air, never while touching a ceiling
 CMP #${f.standing.value}
 BEQ mayDash
 LDA EXACT
 BNE mayDash
 LDA DTIME
 BNE stopdash
 JMP dashdone
mayDash:
 LDA DTIME
 BEQ taps
 LDA VXL         ; the game stopped the hero (a wall): the dash ends
 ORA VXH
 BEQ stopdash
 DEC DTIME
 BNE pushdash
 LDX #${f.topWalk & 255}          ; hand back at normal top speed
 LDY #${f.topWalk >> 8}
 LDA DDIR
 BEQ endspeed
 LDX #${w16(-f.topWalk) & 255}
 LDY #${w16(-f.topWalk) >> 8}
endspeed:
 STX VXL
 STY VXH
stopdash:
 LDA #0
 STA DTIME
 LDA #${da.cooldown}
 STA DREST
 JMP dashdone
taps:
 LDA EDGE
 AND #${f.bits.LEFT | f.bits.RIGHT}
 BEQ dashdone
 TAX
 CMP TAPD
 BNE firsttap
 LDA TAPT
 BEQ firsttap
 LDA DREST
 BNE firsttap
 TXA
 AND #${f.bits.LEFT}
 BEQ faceright
 LDA #1
 BNE setdir
faceright:
 LDA #0
setdir:
 STA DDIR
 LDA #${da.time}
 STA DTIME
 LDA #0
 STA TAPT
 BEQ pushdash
firsttap:
 STX TAPD
 LDA #14
 STA TAPT
 JMP dashdone
pushdash:
 LDX #${sp & 255}
 LDY #${sp >> 8}
 LDA DDIR
 BEQ setspeed
 LDX #${n & 255}
 LDY #${n >> 8}
setspeed:
 STX VXL
 STY VXH
${da.hover ? ` LDA STAND
 CMP #${f.standing.value}
 BEQ dashdone
 LDA #0          ; hold height: only one frame of gravity is ever added
 STA VYL
 STA VYH` : ""}
dashdone:`); }
  // In the air a run is held to 3.5 pixels a frame: faster than that, together with rising, the hero can cut into the corner of a wall.
  // Running: B held with a direction. The game's own speed must already point that way, so a wall stops it at once.
  if (ss) { const v = Math.min(6 * U, Math.round(f.topWalk * ss.speed / 100)), n = w16(-v), va = Math.min(v, Math.max(f.topWalk, 3.5 * U)), na = w16(-va), pick = (g, a, l) => g === a ? ` LDX #${g & 255}\n LDY #${g >> 8}` : ` LDX #${g & 255}\n LDY #${g >> 8}\n LDA STAND\n CMP #${f.standing.value}\n BEQ ${l}\n LDX #${a & 255}\n LDY #${a >> 8}\n${l}:`;
    L.push(`
${da ? " LDA DTIME\n BNE rundone" : ""}
 LDA STAND
 CMP #${f.standing.value}
 BEQ mayRun
 LDA EXACT
 BEQ rundone
mayRun:
 LDA VXL
 ORA VXH
 BEQ runoff
 LDA HELD
 AND #${f.bits.B}
 BEQ slowdown
 LDA HELD
 AND #${f.bits.RIGHT}
 BEQ runleft
 LDA VXH
 BMI slowdown
${pick(v, va, "groundR")}
 JMP running
runleft:
 LDA HELD
 AND #${f.bits.LEFT}
 BEQ slowdown
 LDA VXH
 BPL slowdown
${pick(n, na, "groundL")}
running:
 STX VXL
 STY VXH
 LDA #1
 STA RUN
 BNE rundone
slowdown:        ; hand back at normal top speed, once
 LDA RUN
 BEQ rundone
 LDA VXH
 BMI slowleft
 LDA #${f.topWalk & 255}
 STA VXL
 LDA #${f.topWalk >> 8}
 STA VXH
 JMP runoff
slowleft:
 LDA #${w16(-f.topWalk) & 255}
 STA VXL
 LDA #${w16(-f.topWalk) >> 8}
 STA VXH
runoff:
 LDA #0
 STA RUN
rundone:`); }
  L.push(`
 LDA VYL
 STA PVL
 LDA VYH
 STA PVH
 PLA
 TAY
 PLA
 TAX
 PLA
 PLP
 JMP OLDCALL`);
  const text = L.join("\n"), r = assemble(text, org, sym);
  if (r.bytes.length > f.freeCode.size) throw new Error("These powers need more room than this game has.");
  return { ...r, text, org };
}
// Original file in, new file out. The original array is never changed.
export function applyPowers(rom, profile, powers) {
  const ps = checkSettings(powers), out = Uint8Array.from(rom), f = profile.found; if (!ps.length) return { rom: out, powers: ps, code: null };
  const code = buildCode(profile, ps), h = f.hook.off, at = 16 + profile.cart.prg - 0x4000 + (code.org - 0xc000);
  if (out[h] !== 0x20 || (out[h + 1] | out[h + 2] << 8) !== f.hook.target) throw new Error("This file does not match the studied game.");
  for (let i = 0; i < code.bytes.length; i++) if (out[at + i] !== 0 && out[at + i] !== 255) throw new Error("The free space in this file is in use.");
  out.set(code.bytes, at); out[h + 1] = code.org & 255; out[h + 2] = code.org >> 8;
  return { rom: out, powers: ps, code };
}
