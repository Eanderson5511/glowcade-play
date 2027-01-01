// The connection for the plain web page, where no program of ours runs a server. The big screen is the hub; each phone
// connects to it straight from browser to browser (WebRTC). A free public service (PeerJS) introduces the two. When a
// network blocks the straight way, the page also tries PeerJS's free relay, which cannot read the messages. No game
// file is ever sent. It speaks the same frames as the relay (see README), so the rest
// of the console does not know the difference. Pads on the same device (Play here, No big screen) skip the network.
'use strict';
(() => {
  const { setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance, Date } = GC.raw;
  const root = document.documentElement; GC.page = root.dataset.page != null; GC.CODE = GC.page ? 5 : 4;
  GC.link = c => (GC.page ? location.origin + location.pathname.replace(/[^/]*$/, '') : 'http://' + ((GC.host && GC.host.addr) || location.host) + '/') + (c ? '?c=' + c : '');
  if (!GC.page) { GC.socket = () => new WebSocket(GC.wsUrl()); return; }

  const LET = 'BCDFGHJKLMNPRSTVWXZ', rand = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), v => LET[v % LET.length]).join(''), GOOD = /^[BCDFGHJKLMNPRSTVWXZ]{5}$/;
  const SERVICE = () => window.GC_SIGNAL || 'wss://0.peerjs.com/peerjs?key=peerjs', ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:us-0.turn.peerjs.com:3478', 'turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478?transport=tcp'], username: 'peerjs', credential: 'peerjsp' }] }, name = c => 'glowcade-room-' + c;

  // The newest steps of connecting, for the check page. Only kinds of steps, never addresses.
  const T0 = performance.now(), note = GC.netlog = []; const log = (who, t) => { note.push(((performance.now() - T0) / 1000).toFixed(1) + ' ' + who + ' ' + t); if (note.length > 60) note.shift(); };

  // ---------- the introduction service ----------
  class Signal {
    constructor(id, token, on, keep) { Object.assign(this, { id, token, on, keep, up: false, want: true, tries: 0 }); this.open(); }
    open() {
      let w; try { w = this.ws = new WebSocket(`${SERVICE()}&id=${this.id}&token=${this.token}&version=1.5.5`); } catch (e) { return this.lost(); }
      w.onmessage = e => { if (w !== this.ws) return; let m; try { m = JSON.parse(e.data); } catch (x) { return log('service', 'unreadable'); } log('service', m.type + (m.type === 'ERROR' && m.payload ? ' ' + String(m.payload.msg).slice(0, 80) : '')); if (m.type === 'OPEN') { this.up = true; this.tries = 0; } if (m.type === 'ID-TAKEN') { this.stop(); } this.on(m.type, m.src, m.payload); };
      w.onopen = () => log('service', 'reached'); w.onclose = w.onerror = e => { log('service', e.type + (e.code ? ' ' + e.code + ' ' + String(e.reason || '').slice(0, 60) : '')); if (w === this.ws) this.lost(); }; clearInterval(this.beat); this.beat = setInterval(() => w.readyState === 1 && w.send('{"type":"HEARTBEAT"}'), 5000);
    }
    lost() { this.ws = null; const was = this.up; this.up = false; clearInterval(this.beat); if (!this.want) return; this.on('DOWN', was); if (this.keep) { clearTimeout(this.tm); this.tm = setTimeout(() => this.want && this.open(), Math.min(15000, 1000 * 2 ** this.tries++)); } }
    // The service hangs up on messages that are not shaped like the PeerJS library's own: every one needs type and connectionId.
    send(type, dst, payload) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ type, dst, payload: { ...payload, type: 'data', ...(type === 'OFFER' ? { label: payload.connectionId, reliable: true, serialization: 'raw' } : {}) } })); }
    stop() { this.want = false; clearTimeout(this.tm); clearInterval(this.beat); const w = this.ws; this.ws = null; if (w) try { w.close(); } catch (e) { } }
  }

  // ---------- one line between a phone and the big screen ----------
  const PART = 14000;
  // A second lane beside the sure one: nothing sent on it waits for a lost piece of something older, and a lost piece is only sent again while it is still worth it. Thumbs and pictures of the race go there.
  // The other side says it has the lane too ('F' on the sure one) before anything uses it.
  const lane = pc => { try { return pc.createDataChannel('f', { negotiated: true, id: 9, ordered: false, maxPacketLifeTime: 70 }); } catch (e) { return null; } };
  class Line { // over WebRTC
    constructor(pc, dc, fc) {
      this.pc = pc; this.dc = dc; this.fc = fc; this.buf = ''; this.on = () => { }; this.end = () => { }; this.fn = 0; this.got = 0; this.past = []; this.st = { rtt: 0, all: [], sent: 0, back: 0, skip: 0, bytes: 0 }; if (fc) { try { dc.send('F'); } catch (e) { } fc.onmessage = e => this.quickIn(String(e.data)); } dc.onmessage = e => { const t = String(e.data); if (t[0] === '+') { this.buf += t.slice(1); if (this.buf.length > 4e6) this.close(); return; } if (t[0] === '=') { const all = this.buf + t.slice(1); this.buf = ''; return this.take(all); } this.take(t); }; dc.onclose = () => this.close(); pc.onconnectionstatechange = () => { log('line', pc.connectionState); if (/failed|closed/.test(pc.connectionState)) this.close(); };
      this.pt = setInterval(() => this.ping(), 500);
    }
    get busy() { return this.dc.bufferedAmount; } get fast() { return !!(this.far9 && this.fc && this.fc.readyState === 'open'); }
    // Kinds that stay between the two lines: F the lane is there, Q and q how long there and back takes, R a new sound stream.
    take(t) { const k = t[0]; if (k === 'F') { this.far9 = 1; return; } if (k === 'Q') { const r = 'q' + t.slice(1) + '|' + (GC.pulse ? GC.pulse() : ''); return this.send(r); } if (k === 'q') return this.pong(t.slice(1)); if (k === 'R') return void this.sdp(t.slice(1)).catch(e => console.warn('sound', e)); this.on(t); }
    ping() { if (this.dead) return clearInterval(this.pt); const n = Math.round(performance.now()); if (this.fast) { this.st.sent++; try { this.fc.send('Q' + n); } catch (e) { } } else this.send('Q' + n); }
    pong(b) { const i = b.indexOf('|'), d = performance.now() - +b.slice(0, i), s = this.st; s.back++; s.all.push([performance.now(), d]); if (s.all.length > 40) s.all.shift(); s.rtt = s.rtt ? s.rtt * .7 + d * .3 : d; if (b.length > i + 1) try { s.far = JSON.parse(b.slice(i + 1)); } catch (e) { } }
    // Thumbs: every message also carries the three before it, and the last one is said again, so a lost packet costs nothing.
    quick(t) { if (!this.fast) return this.send(t); this.past.push([++this.fn, t]); if (this.past.length > 4) this.past.shift(); const go = () => { if (this.fast && this.fc.bufferedAmount < 20000) try { this.fc.send('!' + JSON.stringify(this.past)); } catch (e) { } }; go(); clearTimeout(this.r1); clearTimeout(this.r2); this.r1 = setTimeout(go, 35); this.r2 = setTimeout(go, 110); }
    // A picture of the race: only the newest one counts. When the line is still busy with the last one, this one is dropped, never queued.
    fresh(t) { if (!this.fast || t.length > 15000) { if (this.dc.bufferedAmount > Math.min(16000, 2000 + t.length)) { this.st.skip++; return; } this.st.bytes += t.length; return this.send(t); } if (this.fc.bufferedAmount > 1500 || this.dc.bufferedAmount > 16000) { this.st.skip++; return; } this.st.bytes += t.length; try { this.fc.send('~' + (++this.fn) + '|' + t); } catch (e) { } }
    quickIn(t) { const k = t[0]; if (k === 'Q') { try { this.fc.send('q' + t.slice(1) + '|' + (GC.pulse ? GC.pulse() : '')); } catch (e) { } return; } if (k === 'q') return this.pong(t.slice(1)); if (k === '!') { let L; try { L = JSON.parse(t.slice(1)); } catch (e) { return; } for (const [n, x] of L) if (n > this.got) { this.got = n; this.on(x); } return; } if (k === '~') { const i = t.indexOf('|'), n = +t.slice(1, i); if (n > this.got) { this.got = n; this.on(t.slice(i + 1)); } } }
    // The big screen's sound for this phone. The big screen offers it over the line that is already there.
    async sound(stream) { for (const s of this.pc.getSenders()) if (s.track && s.track.kind === 'audio') this.pc.removeTrack(s); if (stream) for (const t of stream.getAudioTracks()) this.pc.addTrack(t, stream); await this.pc.setLocalDescription(await this.pc.createOffer()); this.send('R' + JSON.stringify(this.pc.localDescription)); }
    async sdp(b) { const d = JSON.parse(b), pc = this.pc; if (d.type === 'offer') { pc.ontrack = e => { try { e.receiver.jitterBufferTarget = 40; } catch (x) { } if (GC.onSound) GC.onSound(e.streams[0] || new MediaStream([e.track])); }; await pc.setRemoteDescription(d); await pc.setLocalDescription(await pc.createAnswer()); this.send('R' + JSON.stringify({ type: 'answer', sdp: pc.localDescription.sdp.replace(/(a=fmtp:\d+ [^\r\n]*useinbandfec=1)/g, '$1;stereo=1;maxaveragebitrate=128000') })); } else await pc.setRemoteDescription(d); }
    send(t) { if (this.dc.readyState !== 'open') return; try { while (t.length > PART) { this.dc.send('+' + t.slice(0, PART)); t = t.slice(PART); this.mid = 1; } this.dc.send(this.mid ? '=' + t : t); this.mid = 0; } catch (e) { this.mid = 0; this.close(); } }
    close() { if (this.dead) return; this.dead = 1; clearInterval(this.pt); clearTimeout(this.r1); clearTimeout(this.r2); try { this.dc.close(); } catch (e) { } setTimeout(() => { try { this.pc.close(); } catch (e) { } }, 200); this.end(); }
  }
  class Near { // on the same device: straight calls
    static pair() { const a = new Near(), b = new Near(); a.o = b; b.o = a; return [a, b]; }
    constructor() { this.on = () => { }; this.end = () => { }; } get busy() { return 0; } quick(t) { this.send(t); } fresh(t) { this.send(t); }
    send(t) { const o = this.o; Promise.resolve().then(() => { if (!o.dead) o.on(t); }); } close() { if (this.dead) return; this.dead = 1; this.end(); const o = this.o; setTimeout(() => { if (!o.dead) { o.dead = 1; o.end(); } }, 0); }
  }

  // ---------- the hub, on the big screen ----------
  const hub = GC.hub = { code: '', key: '', pads: new Map(), n: 0, sock: null, sig: null, pcs: new Map(), up: null,
    say(t) { if (this.sock) this.sock.emit(t); }, hello() { this.say('O' + JSON.stringify({ code: this.code, key: this.key, addr: GC.link().replace(/^https?:\/\//, '').replace(/\/$/, ''), ai: false })); },
    open(sock, b) { let o = {}; try { o = JSON.parse(b); } catch (e) { } if (!this.code) { const g = GOOD.test(o.code || ''); this.code = g ? o.code : rand(5); this.key = g && /^[A-Z]{16}$/.test(o.key || '') ? o.key : rand(16); } this.sock = sock; this.hello(); if (this.up !== null) this.say('S' + (this.up ? 1 : 0)); for (const p of this.pads.values()) if (p.hello) this.say('J' + p.cid + '|' + p.hello); if (!this.sig) this.call(); },
    state(on) { if (this.up === on) return; this.up = on; this.say('S' + (on ? 1 : 0)); },
    call() { if (window.__GC_ULTRA) { this.state(false); return; } this.sig = new Signal(name(this.code), this.key, (t, src, m) => { if (t === 'OPEN') this.state(true); else if (t === 'DOWN') this.state(false); else if (t === 'ID-TAKEN') { this.code = rand(5); this.key = rand(16); this.hello(); this.call(); } else if (t === 'OFFER') this.answer(src, m).catch(e => console.warn('join', e)); else if (t === 'CANDIDATE') { const q = this.pcs.get(src); if (q && m && m.candidate) q.ready ? q.pc.addIceCandidate(m.candidate).catch(() => { }) : q.wait.push(m.candidate); } }, true); },
    async answer(src, m) {
      const connectionId = m && m.connectionId; if (!m || !m.sdp || this.pads.size > 23 || this.pcs.size > 23) return; const old = this.pcs.get(src); if (old) old.pc.close(); const pc = new RTCPeerConnection(ICE), q = { pc, wait: [], ready: 0, fc: lane(pc) }; this.pcs.set(src, q); const drop = setTimeout(() => { if (this.pcs.get(src) === q) this.pcs.delete(src); if (!q.on) pc.close(); }, 30000);
      pc.onicecandidate = e => e.candidate && this.sig.send('CANDIDATE', src, { connectionId, candidate: e.candidate.toJSON() }); pc.ondatachannel = e => { const go = () => { if (q.on) return; q.on = 1; clearTimeout(drop); this.pcs.delete(src); this.add(new Line(pc, e.channel, q.fc)); }; if (e.channel.readyState === 'open') go(); else { e.channel.onopen = go; } };
      await pc.setRemoteDescription(m.sdp); q.ready = 1; q.wait.splice(0).forEach(c => pc.addIceCandidate(c).catch(() => { })); await pc.setLocalDescription(await pc.createAnswer()); this.sig.send('ANSWER', src, { connectionId, sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
    },
    add(line) { const p = { cid: String(++this.n), line, hello: '', seen: Date.now() }; this.pads.set(p.cid, p); line.on = t => { p.seen = Date.now(); const k = t[0], b = t.slice(1); if (k === 'P') line.send('P'); else if (k === 'J') { p.hello = b; line.send('O{}'); if (this.sock) this.say('J' + p.cid + '|' + b); else line.send('W'); } else if (k === 'D' && p.hello) this.say('D' + p.cid + '|' + b); }; line.end = () => { if (this.pads.delete(p.cid) && p.hello) this.say('G' + p.cid); }; },
    route(k, b) { if (k === 'X') { const p = this.pads.get(b); if (p) p.line.close(); return; } const i = b.indexOf('|'), to = b.slice(0, i), x = 'D' + b.slice(i + 1); for (const id of to === '*' ? [...this.pads.keys()] : to.split(',')) { const p = this.pads.get(id); if (p && !(k === '~' && p.line.busy > 40000)) k === '!' ? p.line.fresh(x) : p.line.send(x); } }
  };
  // Silent for 7 seconds: away. If this page itself stood still, as while a level is built, that time does not count: what the phones said meanwhile is still waiting to be read.
  let tick = Date.now(); setInterval(() => { const t = Date.now(), late = t - tick - 1000; tick = t; for (const p of [...hub.pads.values()]) { if (late > 400) p.seen += late; if (t - p.seen > 7000) p.line.close(); } }, 1000);

  // ---------- looks like a WebSocket to core.js ----------
  const known = new Set(), FAR = new URLSearchParams(location.search).has('far'), near = c => { if (FAR) return null; for (const w of [window, parent, ...Array.from({ length: parent.length }, (_, i) => parent[i])]) try { if ((w !== window || window.__GC_ULTRA) && w.GC && w.GC.hub && w.GC.hub.code === c && w.GC.hub.sock) return w.GC.hub; } catch (e) { } return null; };
  class Sock {
    constructor() { this.readyState = 0; setTimeout(() => { if (this.readyState) return; this.readyState = 1; this.onopen && this.onopen(); }, 0); }
    get bufferedAmount() { return this.line ? this.line.busy : 0; }
    emit(t) { if (this.readyState === 1) setTimeout(() => this.readyState === 1 && this.onmessage && this.onmessage({ data: t }), 0); }
    addEventListener(k, f) { if (k === 'message') { const o = this.onmessage; f._o = o; this.onmessage = e => { f(e); o && o(e); }; } } removeEventListener(k, f) { if (k === 'message') this.onmessage = f._o; }
    send(t) { const k = t[0], b = t.slice(1); if (this === hub.sock || k === 'H') { if (k === 'P') return this.emit('P'); return k === 'H' ? hub.open(this, b) : hub.route(k, b); } if (k === 'J') return void this.dial(b); if (this.line) return /^D\{"(k":"race"|i"|r")/.test(t) ? this.line.quick(t) : this.line.send(t); if (k === 'P') this.emit('P'); }
    use(line, hello) { this.line = line; line.on = t => { if (this.readyState === 1 && this.onmessage) this.onmessage({ data: t }); }; line.end = () => this.close(); line.send('J' + hello); known.add(this.code); }
    fail(why) { log('join', 'stopped: ' + why); if (this.line || this.readyState > 1) return; this.quit(); if (known.has(this.code)) { this.tm = setTimeout(() => this.close(), 1500); return; } this.emit('E' + why); }
    quit() { clearTimeout(this.tm); if (this.sig) this.sig.stop(); this.sig = null; }
    async dial(hello) {
      let o = {}; try { o = JSON.parse(hello); } catch (e) { } const c = this.code = String(o.code || '').toUpperCase(), h = near(c); if (h) { const [a, z] = Near.pair(); h.add(z); return this.use(a, hello); } if (!window.RTCPeerConnection) return this.fail('old'); if (!GOOD.test(c)) return this.fail('code');
      const pc = this.pc = new RTCPeerConnection(ICE); pc.oniceconnectionstatechange = () => log('line', pc.iceConnectionState); pc.onicecandidateerror = e => log('finder', e.errorCode + ' ' + String(e.errorText || '').slice(0, 60)); const dc = pc.createDataChannel('g'), fc = lane(pc), wait = [], to = name(c), connectionId = 'dc_' + rand(12).toLowerCase(); let ready = 0, met = 0; const after = (ms, why) => { clearTimeout(this.tm); this.tm = setTimeout(() => { this.fail(why); }, ms); }; after(9000, 'net');
      dc.onopen = () => { if (this.readyState > 1) return pc.close(); clearTimeout(this.tm); const s = this.sig; this.sig = null; setTimeout(() => s && s.stop(), 1500); this.use(new Line(pc, dc, fc), hello); }; pc.onicecandidate = e => { if (e.candidate) log('finder', 'found ' + e.candidate.type); return e.candidate && this.sig && this.sig.send('CANDIDATE', to, { connectionId, candidate: e.candidate.toJSON() }); };
      this.sig = new Signal('glowcade-pad-' + rand(12), rand(12), async (t, src, m) => { try {
        if (t === 'OPEN') { await pc.setLocalDescription(await pc.createOffer()); if (!this.sig) return; this.sig.send('OFFER', to, { connectionId, sdp: { type: 'offer', sdp: pc.localDescription.sdp } }); after(9000, 'code'); } else if (t === 'ANSWER' && src === to && !met) { met = 1; after(15000, 'wall'); await pc.setRemoteDescription(m.sdp); ready = 1; wait.splice(0).forEach(c => pc.addIceCandidate(c).catch(() => { })); }
        else if (t === 'CANDIDATE' && src === to && m && m.candidate) ready ? pc.addIceCandidate(m.candidate).catch(() => { }) : wait.push(m.candidate); else if (t === 'EXPIRE' && !met) this.fail('code'); else if (t === 'DOWN' && !met) this.fail('net');
      } catch (e) { console.warn('dial', e); this.fail('wall'); } });
    }
    close() { if (this.readyState > 1) return; this.readyState = 3; this.quit(); if (hub.sock === this) { hub.sock = null; for (const p of hub.pads.values()) p.line.send('W'); } if (this.line) this.line.close(); else if (this.pc) try { this.pc.close(); } catch (e) { } setTimeout(() => this.onclose && this.onclose(), 0); }
  }
  GC.socket = () => new Sock();
})();
