// Chat for the people in one game. It goes over the line every phone already has to the big screen, and lives only in memory: when the game closes, it is gone.
'use strict';
(() => {
  const { el, btn, store } = GC, QUICK = GC.QUICK = ['Good race!', 'Ready?', 'Ha ha!', 'Catch me!', 'Nice one!', 'Oh no!', 'One more!', 'Wait for me'], KEEP = 30, LONG = 120;
  // The big screen, or the phone that started the game: it hands every line on, and shows it.
  GC.talkHost = (S, o) => {
    const L = [], box = el('div', 'talktv'); let on = 1, id = 0; box.setAttribute('aria-live', 'polite'); if (!o.phones) o.root.append(box); const all = m => S.players.forEach(p => { if (p.cid) o.say(p, { talk: m }); });
    const show = (p, m) => { if (o.phones || S.phase === 'boot') return; const race = ['play', 'count', 'intro'].includes(S.phase) && !o.free(); if (race && !m.q) return; /* while people race only the quick ones show */ const c = GC.COLORS[p.i] || GC.COLORS[0], e = el('div', 'tl', GC.face(p.i, 40), el('b', '', m.n), el('span', '', m.t)); e.style.setProperty('--c', c.c); box.append(e); while (box.children.length > (race ? 2 : 4)) box.firstChild.remove(); box.classList.toggle('race', race); setTimeout(() => e.remove(), race ? 3500 : 9000); };
    return {
      hello: p => o.say(p, { talk: { all: 1, on, l: L } }),
      hear(p, m) {
        if (m.k === 'talkset') { if (o.cap() !== p) return; on = m.on ? 1 : 0; if (!on) { L.length = 0; box.textContent = ''; } all({ all: 1, on, l: L }); return; }
        if (!on) return; const q = Number.isInteger(m.q) && QUICK[m.q] ? 1 : 0, t = q ? QUICK[m.q] : GC.clean(typeof m.t === 'string' ? m.t.slice(0, 600) : '', LONG); if (!t) return; const n = Date.now(); p.talks = (p.talks || []).filter(x => n - x < 6000); if (p.talks.length >= 5) return o.say(p, { toast: 'That is a lot of messages. Wait a moment.' }); p.talks.push(n);
        const x = { id: ++id, p: p.id, i: p.i, n: p.name, t, q }; L.push(x); if (L.length > KEEP) L.shift(); all({ l: [x], on }); show(p, x);
      } };
  };
  // A phone: a button with the number of new lines, and the chat behind it. In a race it holds quick taps only.
  GC.talkPad = (P, o) => {
    let on = 0, L = [], fresh = 0, hide = store.get('talkhide', 0) ? 1 : 0, box = null, list = null, quickOnly = 0, mode = ''; const b = btn('Chat', 'mini talkb', () => box ? shut() : open()), pop = el('div', 'talkpop'); pop.setAttribute('aria-live', 'polite'); o.root.append(pop);
    const racing = () => { const u = P.ui || {}; return !(['menu', 'results', 'wait'].includes(u.k) || u.k === 'race' && (u.menu || !u.go)); }, mark = () => { b.textContent = fresh && !hide && on ? 'Chat ' + Math.min(fresh, 99) : 'Chat'; b.classList.toggle('lit', !!fresh && !hide && !!on); };
    const line = m => { const e = el('div', 'tl' + (m.p === o.me.id ? ' mine' : ''), GC.face(m.i, 26), el('b', '', m.n), el('span', '', m.t)); e.style.setProperty('--c', (GC.COLORS[m.i] || GC.COLORS[0]).c); return e; }, fill = () => { if (!list) return; list.textContent = ''; if (!on) list.append(el('p', 'fine', 'Chat is off. The person who runs the game can turn it on.')); else if (hide) list.append(el('p', 'fine', 'You hid the chat on this phone.')); else if (!L.length) list.append(el('p', 'fine', 'Say hi! Only people in this game see it, and it is gone when the game closes.')); else L.forEach(m => list.append(line(m))); list.scrollTop = 1e6; };
    const shut = () => { if (!box) return; box.remove(); box = list = null; removeEventListener('resize', fit); if (window.visualViewport) visualViewport.removeEventListener('resize', fit); }, fit = () => { if (box) box.style.setProperty('--vh', Math.round(window.visualViewport ? visualViewport.height : innerHeight) + 'px'); }; // above the keyboard
    const what = () => [on, hide, racing() ? 1 : 0, P.cap ? 1 : 0].join(), open = () => {
      shut(); quickOnly = racing() ? 1 : 0; mode = what(); fresh = 0; mark(); const quick = el('div', 'tq', QUICK.map((t, k) => btn(t, 'mini', () => { o.send({ k: 'talk', q: k }); o.buzz(8); if (quickOnly) shut(); }))), card = el('div', 'card'), top = el('div', 'tt', el('h2', '', 'Chat'), btn('Close', 'mini', shut)); box = el('div', 'talkp' + (quickOnly ? ' small' : ''), card); box.addEventListener('pointerdown', e => { if (e.target === box) shut(); });
      if (quickOnly) card.append(on && !hide ? quick : el('p', 'fine', on ? 'You hid the chat on this phone.' : 'Chat is off.')); else {
        list = el('div', 'tlist'); card.append(top, list); if (on && !hide) { const i = el('input', 'namein'); i.maxLength = LONG; i.placeholder = 'Write something'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Write something'); const f = el('form', 'tf', i, el('button', 'go', 'Send')); f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (t) o.send({ k: 'talk', t }); i.value = ''; }; card.append(quick, f); }
        card.append(el('div', 'acts', btn('Share the link', 'mini', () => { shut(); o.invite(); }), on ? btn(hide ? 'Show chat here' : 'Hide chat here', 'mini', () => { hide = hide ? 0 : 1; store.set('talkhide', hide); fresh = 0; mark(); open(); }) : null, P.cap ? btn(on ? 'Turn chat off for all' : 'Turn chat on for all', 'mini', () => o.send({ k: 'talkset', on: on ? 0 : 1 })) : null)); fill();
      } o.root.append(box); if (quickOnly) { const me = box; setTimeout(() => box === me && shut(), 5000); } fit(); if (window.visualViewport) visualViewport.addEventListener('resize', fit); addEventListener('resize', fit);
    };
    return { b, shut, open, turn() { if (!box) return; if (racing() && !quickOnly) return shut(); if (what() !== mode && !(document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.value)) open(); }, get(m) { const was = on; on = m.on ? 1 : 0; if (m.all) L = m.l.slice(); else for (const x of m.l) { L.push(x); if (L.length > KEEP) L.shift(); if (x.p === o.me.id) continue; if (!list) fresh++; if (!hide && !list) { const r = racing(); if (!r || x.q) { const e = line(x); pop.classList.toggle('race', r); pop.append(e); while (pop.children.length > 2) pop.firstChild.remove(); setTimeout(() => e.remove(), r ? 2600 : 5000); } } } if (!on) { fresh = 0; pop.textContent = ''; } mark(); if (box && was !== on) open(); else fill(); } };
  };
})();
