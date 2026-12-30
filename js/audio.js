// One sound outlet for everything this page plays. Browsers keep a page silent until somebody taps or clicks it, so the big
// screen shows a large button until sound really runs. If a screen has no speaker, one phone can play its sound instead.
'use strict';
(() => {
  const { setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance, Date } = GC.raw;
  const { el, btn } = GC, C = window.AudioContext || window.webkitAudioContext; let ac = null, bus = null, local = null, tap = null, ear = null, on = true; const need = new Set();
  const A = GC.audio = {
    ok: !!C, ctx() { if (!ac && C) { ac = new C({ latencyHint: 'interactive' }); bus = ac.createGain(); local = ac.createGain(); bus.connect(local); local.connect(ac.destination); ear = ac.createAnalyser(); ear.fftSize = 1024; bus.connect(ear); } return ac; },
    get out() { A.ctx(); return bus; }, get running() { return !!ac && ac.state === 'running'; }, get on() { return on; }, set on(v) { on = !!v; if (A.ctx()) bus.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .02); },
    // Has to be called from a tap, a click or a key.
    unlock() { if (!A.ctx()) return; if (ac.state !== 'running') ac.resume().catch(() => { }); if (GC.snd) GC.snd.start(); const f = GC.fastUI && GC.fastUI.sound; if (f) f.unlock(); },
    test() { const s = GC.snd; if (!s || !A.running) return; [523, 659, 784, 1047].forEach((f, i) => s.tone(f, .34, { w: .05 + i * .16, v: .32 })); s.tone(131, .7, { w: .05, v: .3, t: 'sine' }); },
    // How loud it is right now, from 0 to 1. Used to check that sound is really being made.
    get level() { if (!ear) return 0; const b = new Uint8Array(1024); ear.getByteTimeDomainData(b); let m = 0; for (const v of b) m = Math.max(m, Math.abs(v - 128)); return m / 128; },
    // For a phone that plays this screen's sound: the same sound as a stream, while this screen itself stays quiet.
    stream() { if (!A.ctx()) return null; if (!tap) { tap = ac.createMediaStreamDestination(); bus.connect(tap); } return tap.stream; }, quiet(q) { if (A.ctx()) local.gain.setTargetAtTime(q ? 0 : 1, ac.currentTime, .05); }
  };
  for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => { if (need.size || ac && ac.state !== 'running') A.unlock(); }, true);

  // The button on the big screen. o.phone(): asks a phone to play the sound; o.who(): the name of the phone that does.
  GC.soundGate = (root, o = {}) => {
    if (!C) { const n = el('div', 'sndask', el('b', '', 'This browser cannot play sound'), el('p', '', 'Everything else works. For music and sounds, use a laptop, or cast a phone to this screen.'), el('div', 'acts', btn('OK', 'go', () => n.remove()))); root.append(n); return { check() { }, ask() { } }; } need.add(root); let asked = 0, box = null; const gate = el('button', 'sndgate', el('b', '', 'Tap for sound'), el('span', '', 'Click here, or press OK on the remote')); gate.type = 'button';
    const aim = () => { const g = box.querySelector('.go') || box.querySelector('button'); g.focus({ preventScroll: true }); }; const shut = () => { if (box) box.remove(); box = null; }, ask = () => {
      shut(); let t = setTimeout(shut, 14000); const no = () => { clearTimeout(t); shut(); box = el('div', 'sndask', el('b', '', 'Turn this screen up'), el('p', '', 'Check the volume here, on the projector and on any speaker. Or let a phone play the sound.'), el('div', 'acts', btn('Try again', 'ghost', () => { A.unlock(); A.test(); }), o.phone ? btn('Use a phone', 'go', () => { shut(); o.phone(); }) : null, btn('Close', 'ghost', shut))); root.append(box); aim(); };
      box = el('div', 'sndask', el('b', '', 'Do you hear the chime?'), el('div', 'acts', btn('Yes', 'go', () => { clearTimeout(t); shut(); }), btn('No', 'ghost', no))); root.append(box); aim();
    };
    const check = () => { if (GC.clock.quiet) return; const on = A.running; if (on && gate.isConnected) { gate.remove(); if (!asked) { asked = 1; if (!A.film) { A.test(); ask(); } /* the opening film is proof enough */ } } if (!on && !gate.isConnected && document.visibilityState !== 'hidden') { root.append(gate); } if (gate.isConnected && document.activeElement === document.body) gate.focus({ preventScroll: true }); };
    gate.addEventListener('click', e => { e.stopPropagation(); A.unlock(); setTimeout(check, 120); const d = document.documentElement; if (o.full && d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen({ navigationUI: 'hide' }).catch(() => { }); setTimeout(() => { if (gate.isConnected) { gate.lastChild.textContent = 'This screen stays silent. Join with a phone, then tap TV sound there.'; } }, 1500); }); setInterval(check, 500); setTimeout(check, 50); return { check, ask: () => { A.unlock(); A.test(); ask(); } };
  };
})();
