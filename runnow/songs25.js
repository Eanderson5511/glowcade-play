// Mile 307: a song for every part of the story, very light in the background. They stay under the voices, and a scare pushes them away.
'use strict';
(() => {
  const R = globalThis.RN, S = R.Sound && R.Sound.prototype; if (!S) return;
  // part of the story: which song (music/…), and how loud beside the others
  const FOR = R.SONGS = { crew: 'theme', dorm: 'dorm', mess: 'mess', lot: 'trip', open: 'trip', car: 'trip', cop: 'forest', pop: 'forest', walk: 'forest', gas: 'theme', take: 'theme', done: 'theme', ask: 'buzz', wake: 'buzz', maze: 'follow', woods: 'chase1', cave: 'wolf', fall: 'wolf', done2: 'wolf', cart: 'chase2', manor: 'library', pie: 'dinner', smash: 'hills', done3: 'hills', out: 'hills', bank: 'forest', race: 'dream', leap: 'life', home: 'life' };
  const AFTER = { crew: 'dorm', dorm: 'mess', mess: 'trip', lot: 'forest', open: 'forest', car: 'forest', cop: 'theme', pop: 'theme', walk: 'theme', gas: 'buzz', take: 'buzz', done: 'buzz', ask: 'follow', wake: 'follow', maze: 'chase1', woods: 'wolf', cave: 'chase2', fall: 'chase2', done2: 'chase2', cart: 'library', manor: 'dinner', pie: 'hills', smash: 'forest', done3: 'forest', out: 'forest', bank: 'chase3', race: 'life' };
  // how long each song is, in seconds, so it goes round without a gap
  const LEN = { dorm: 69.9, mess: 61.066054, trip: 106.878186, forest: 57.012653, theme: 61.565488, buzz: 34.658209, follow: 56.276848, wolf: 117.018617, chase1: 94.354059, chase2: 89.39644, chase3: 56.640295, dinner: 137.319796, hills: 80.191701, dream: 119.993855, life: 110.557438, library: 110.354943 };
  const LOW = R.SONGVOL = .16, EDGE = .12;
  const LOUD = { car: 1, cart: 1, out: 1, race: 1, leap: 1 }; // engines and wind: there the song may be a little stronger
  // T: seconds into this part. The wolves are close at the start of the race, then it turns into the long run
  R.songOf = (ph, T) => ph === 'race' && T < 27 ? 'chase3' : FOR[ph] || '';
  // the file itself: at most this song's sound and the next one's bytes are kept
  S.get25 = function (k) { const B = this.by25 = this.by25 || {}; return B[k] = B[k] || fetch(this.o.base + 'music/' + k + '.mp3').then(r => { if (!r.ok) throw new Error('no song'); return r.arrayBuffer(); }).catch(() => { setTimeout(() => { delete B[k]; }, 20000); return null; }); };
  S.off25 = function (q, tau) { if (!q || q.gone) return; q.gone = 1; if (!q.G) return; try { q.G.gain.cancelScheduledValues(0); q.G.gain.setTargetAtTime(0, q.ac.currentTime, tau); } catch (e) { } setTimeout(() => { try { q.s.stop(); q.s.disconnect(); q.G.disconnect(); } catch (e) { } q.s = q.G = null; }, tau * 6000); };
  S.songs25 = function (dt) {
    const p = this.at25; if (!p || !this.live || this.o.quiet) return; const ac = this.ac, n = ac.currentTime; if (n < (this.nx25 || 0) && n > (this.nx25 || 0) - 1) return; this.nx25 = n + .1;
    const k = R.songOf(p.ph, p.T); let q = this.sn25; if (q && q.ac !== ac) q = this.sn25 = null;
    if (!q || q.k !== k) {
      this.off25(q, 1.1); q = this.sn25 = k ? { k, ac, v: 0 } : null;
      if (q) { const q9 = q; this.get25(k).then(b => b && !q9.gone && !this.gone ? ac.decodeAudioData(b.slice(0)) : null).then(b => { if (!b || q9.gone || this.gone || this.ac !== ac) return; const s = q9.s = ac.createBufferSource(), G = q9.G = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = EDGE; s.loopEnd = Math.min(b.duration, EDGE + (LEN[k] || 60)); G.gain.value = 0; s.connect(G); G.connect(this.mus); s.start(0, EDGE); }).catch(() => { }); for (const o in this.by25) if (o !== k && o !== AFTER[p.ph]) delete this.by25[o]; }
    }
    if (!q || !q.G) return; if (!q.t0) q.t0 = n; if (n - q.t0 > 6 && AFTER[p.ph] && AFTER[p.ph] !== k && !q.nx) { q.nx = 1; this.get25(AFTER[p.ph]); }
    let v = LOW * p.k; const say = n < (this.sy25 || 0), hush = n < (this.hu25 || 0); if (say) v *= .5; if (hush) v *= .1; if (Math.abs(v - q.v) > .002 || !v && q.v) { const up = v > q.v; q.v = v; q.G.gain.setTargetAtTime(v, n, hush ? .05 : up ? 1.4 : .35); }
  };
  const tick0 = S.tick; S.tick = function (dt, s) { tick0.call(this, dt, s); this.songs25(dt); };
  const speak0 = S.speak; S.speak = async function (...a) { const d = await speak0.apply(this, a); if (d && this.ac) this.sy25 = Math.max(this.sy25 || 0, this.ac.currentTime + d + .3); return d; };
  const PUSH = { sting: 4, hit: 2.5, roar: 2.5, swell: 4.5, boom: 3, crash: 3, gun: 1.5, shot: 2.5 }, play0 = S.play; S.play = function (k, p) { if (PUSH[k] && this.live) this.hu25 = Math.max(this.hu25 || 0, this.ac.currentTime + PUSH[k]); return play0.call(this, k, p); };
  const end0 = S.end; S.end = function () { this.off25(this.sn25, .1); this.by25 = {}; return end0.call(this); };
  // what the player hears depends on where the story is; in the car the radio decides
  const P = R.Phone && R.Phone.prototype; if (!P) return; const frame0 = P.frame; P.frame = function (...a) {
    const s = this.s, v = this.v, S9 = this.snd; if (this.W) this.W.L.soft9 = this.set.tone ?? 1; if (!s || !S9) return frame0.apply(this, a); const ph = s.ph; let k = 1;
    if (ph === 'dorm' && s.done && s.done.a_music) { const D = R.DORM, q = R.DM.radio; k = 1 + .8 / (1 + Math.hypot(this.x - D[0] - q[0], this.z - D[1] - q[2]) / 3); }
    if (ph === 'car' || ph === 'open') { if (S9.sg) k = 0; if (ph === 'car' && this.mute5) k = 0; } if (ph === 'cave') k = .7; else if (LOUD[ph]) k *= 1.5;
    S9.at25 = { ph, T: v && v.T || 0, k }; return frame0.apply(this, a);
  };
})();
