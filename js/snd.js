// All sound is made here with the browser's own synth: no recordings.
'use strict';
(() => {
  let ac = null, master, musicBus, on = true, music = true, timer = 0, step = 0, mood = null, next = 0, pc = null;
  const S = GC.snd = {
    start() { if (ac) { if (ac.state !== 'running') ac.resume().catch(() => { }); return; } const O = GC.audio; if (!O || !O.ctx()) return; ac = O.ctx(); if (ac.state !== 'running') ac.resume().catch(() => { }); const comp = ac.createDynamicsCompressor(); comp.connect(O.out); master = ac.createGain(); master.gain.value = on ? .8 : 0; master.connect(comp); musicBus = ac.createGain(); musicBus.gain.value = .34; musicBus.connect(master); timer = setInterval(tick, 60); },
    get on() { return on; }, set on(v) { on = v; if (master) master.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .02); },
    get music() { return music; }, set music(v) { music = v; },
    mood(m) { if (m !== mood) { mood = m; step = 0; if (ac) next = ac.currentTime + .08; } },
    tone(f, d, o = {}) { if (!ac || ac.state !== 'running') return; const t = (o.at || ac.currentTime) + (o.w || 0), os = ac.createOscillator(), g = ac.createGain(); os.type = o.t || 'triangle'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.a || .006)); g.gain.exponentialRampToValueAtTime(.0008, t + d); os.connect(g); g.connect(o.bus || master); os.start(t); os.stop(t + d + .03); },
    noise(d, o = {}) { if (!ac || ac.state !== 'running') return; const t = o.at || ac.currentTime, n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = o.t || 'lowpass'; f.frequency.value = o.f || 900; g.gain.value = o.v || .3; s.buffer = b; s.connect(f); f.connect(g); g.connect(o.bus || master); s.start(t); },
    // Sound samples straight from an old game: a short line of waiting samples, read at a slightly bent speed so it never runs dry.
    pcm(a, rate) { if (!ac || ac.state !== 'running') return; if (!pc) { const N = 32768; pc = { b: new Float32Array(N), w: 0, r: 0, rate, n: ac.createScriptProcessor(1024, 0, 1), last: 0 }; pc.n.onaudioprocess = e => { const o = e.outputBuffer.getChannelData(0), have = pc.w - pc.r, want = pc.rate * .06; if (have < 64) { for (let i = 0; i < o.length; i++) { pc.last *= .97; o[i] = pc.last; } return; } const st = pc.rate / ac.sampleRate * GC.clamp(1 + (have - want) / want * .02, .97, 1.03); for (let i = 0; i < o.length; i++) { if (pc.r + 1 < pc.w) { const k = Math.floor(pc.r), f = pc.r - k, x = pc.b[k & N - 1], y = pc.b[k + 1 & N - 1]; pc.last = x + (y - x) * f; pc.r += st; } else pc.last *= .97; o[i] = pc.last; } }; pc.n.connect(master); } pc.rate = rate; for (let i = 0; i < a.length; i++) pc.b[pc.w++ & 32767] = a[i]; if (pc.w - pc.r > rate * .2) pc.r = pc.w - rate * .06; },
    get lag() { return pc ? (pc.w - pc.r) / pc.rate * 1000 : 0; },
    play(n) {
      switch (n) {
        case 'tap': S.tone(520, .07, { v: .12 }); break;
        case 'move': S.tone(392, .06, { v: .1, t: 'sine' }); break;
        case 'join': [523, 659, 784].forEach((f, i) => S.tone(f, .22, { w: i * .07, v: .18 })); break;
        case 'leave': [523, 392].forEach((f, i) => S.tone(f, .2, { w: i * .09, v: .12 })); break;
        case 'coin': S.tone(988, .07, { v: .13, t: 'square' }); S.tone(1319, .2, { w: .06, v: .11, t: 'square' }); break;
        case 'jump': S.tone(300, .16, { to: 640, v: .13, t: 'sine' }); break;
        case 'dash': S.noise(.2, { f: 1500, v: .22 }); S.tone(220, .18, { to: 520, v: .08, t: 'sawtooth' }); break;
        case 'bump': S.tone(150, .16, { to: 60, v: .4, t: 'sine' }); S.noise(.07, { f: 1200, v: .22 }); break;
        case 'boom': S.noise(.5, { f: 520, v: .55 }); S.tone(110, .45, { to: 36, v: .5, t: 'sine' }); break;
        case 'shoot': S.tone(880, .1, { to: 260, v: .08, t: 'square' }); break;
        case 'hurt': S.tone(330, .28, { to: 90, v: .2, t: 'sawtooth' }); break;
        case 'good': [660, 880].forEach((f, i) => S.tone(f, .16, { w: i * .08, v: .17 })); break;
        case 'bad': [233, 196].forEach((f, i) => S.tone(f, .2, { w: i * .1, v: .13, t: 'square' })); break;
        case 'power': [440, 554, 659, 880].forEach((f, i) => S.tone(f, .15, { w: i * .05, v: .14 })); break;
        case 'tick': S.tone(1200, .03, { v: .07, t: 'square' }); break;
        case 'count': S.tone(440, .16, { v: .22 }); break; case 'go': S.tone(880, .42, { v: .25 }); S.tone(1320, .42, { v: .12 }); break;
        case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => S.tone(f, .3, { w: i * .12, v: .2 })); break;
      }
    }
  };
  // A light generative groove; each game picks a scale and speed.
  const MOODS = { lobby: { bpm: 96, root: 196, sc: [0, 2, 4, 7, 9], bass: [0, 0, 5, 7], soft: 1 }, action: { bpm: 132, root: 174.6, sc: [0, 3, 5, 7, 10], bass: [0, 0, 3, 5] }, bright: { bpm: 120, root: 220, sc: [0, 2, 4, 7, 9, 11], bass: [0, 9, 5, 7] }, think: { bpm: 88, root: 207.7, sc: [0, 2, 3, 7, 8], bass: [0, 0, 8, 7], soft: 1 } };
  function tick() {
    if (!ac || ac.state !== 'running' || !music || !mood || mood === 'none') { if (ac) next = ac.currentTime + .1; return; } const m = MOODS[mood] || MOODS.lobby, sp = 60 / m.bpm / 4;
    while (next < ac.currentTime + .22) {
      const bar = Math.floor(step / 16) % 4, i = step % 16, st = n => m.root * Math.pow(2, n / 12), r = GC.seed(step % 64 + bar * 7 + mood.length * 99)();
      if (i % 4 === 0 && !m.soft || i % 8 === 0) S.tone(120, .16, { to: 42, v: m.soft ? .3 : .55, t: 'sine', at: next, bus: musicBus });
      if (i % 8 === 4) S.noise(.1, { f: 2600, t: 'highpass', v: m.soft ? .09 : .2, at: next, bus: musicBus });
      if (i % 2 === 0 && !m.soft) S.noise(.03, { f: 7000, t: 'highpass', v: .08, at: next, bus: musicBus });
      if ([0, 3, 6, 10, 12].includes(i)) S.tone(st(m.bass[bar]) / 2, .2, { v: .32, t: 'triangle', at: next, bus: musicBus });
      if (r > (m.soft ? .62 : .5)) S.tone(st(m.sc[Math.floor(r * 97) % m.sc.length] + (r > .85 ? 12 : 0)) * 2, m.soft ? .5 : .2, { v: .12, t: m.soft ? 'sine' : 'square', at: next, bus: musicBus });
      step++; next += sp;
    }
  }
})();
