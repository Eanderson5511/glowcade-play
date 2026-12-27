// Heavy work off the screen thread: studying a game and checking a build. Nothing leaves this device.
import { analyze } from "./engine/analyze.js"; import { quickChecks } from "./engine/quick.js";
globalThis.onmessage = ({ data: d }) => { try { if (d.cmd === "study") { let S; const profile = analyze(d.rom, d.start, x => { S = x; }); postMessage({ id: d.id, profile, S }); } else postMessage({ id: d.id, ...quickChecks(d.rom, d.profile, d.powers, d.S) }); } catch (e) { postMessage({ id: d.id, error: e.message }); } };
