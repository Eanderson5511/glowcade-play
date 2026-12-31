// Mile 307: the feeling of every part. Its colours like in a film, its own sky with clouds, stars and a moon, the air in between, and what the weather does to the ground.
'use strict';
(() => {
  const R = globalThis.RN, T = globalThis.THREE; if (!T || !R.World) return; const C = R.C, MZ = R.MANOR[1] + .6, sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); }, V = (x, y, z) => new T.Vector3(x, y, z);
  // ---------- surfaces: how dirty, how mossy, how wet they can get, and how big the pattern is ----------
  R.SURF = { road: [.55, 0, 1, .085], asphalt: [.55, 0, 1, .085], concrete: [.55, .15, .6, .13], gravel: [.5, .2, .4, .10], grass: [.6, .2, .1, .07], leaves: [.7, .55, .2, .07], forest: [.7, .6, .2, .07], dirt: [.7, .25, .5, .08], bark: [.5, .95, .1, .42], rock: [.55, .75, .35, .15], stone: [.55, .5, .25, .19], brick: [.5, .3, .15, .2], block: [.6, .2, .3, .2], wallpaper: [.85, 0, 0, .30], siding: [.6, .25, .1, .22], shingle: [.5, .7, .3, .2], roof: [.5, .6, .3, .2], wood: [.45, .12, .1, .38], oak: [.35, 0, 0, .3], carpet: [.5, 0, 0, .25], tile: [.4, 0, .15, .22], rust: [.6, 0, .1, .5] };
  // ---------- the sky: one picture behind everything ----------
  const H = 'float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p+19.19);return fract(p.x*p.y);}';
  R.skyQuad = quad => quad(`precision highp float;varying vec2 u;uniform sampler2D nz;uniform vec3 X,Y,F,fogc,zen,band,cl,cd,cv,mc,sund,sunc;uniform vec4 mn;uniform float st,t,wind;${H}
void main(){vec2 q=u*2.-1.;vec3 d=normalize(F+q.x*X+q.y*Y);float y=max(d.y,0.),s=max(dot(d,sund),0.),lo=smoothstep(0.,.10,y);
vec3 c=mix(fogc,zen,smoothstep(0.,.46,pow(y,.85)));c+=band*exp(-y*5.5)*(.4+.6*s)*lo;c+=sunc*pow(s,8.);c+=sunc*1.5*pow(s,60.)*lo;
if(st>0.){vec2 p=d.xz/(y+.35)*34.,i=floor(p);float r=h(i);if(r>.90){vec2 f=fract(p)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.55;c+=vec3(.8,.9,1.)*st*smoothstep(.20,.02,length(f))*(.25+(r-.9)*9.)*(.75+.25*sin(t*1.7+r*900.))*smoothstep(.03,.25,y);}}
float e=dot(d,mn.xyz);if(mn.w>0.&&e>0.){vec3 o=d-mn.xyz*e;float a=length(o)/mn.w;vec3 k=mc*(.72+.5*texture2D(nz,o.xy*2.2/mn.w*.05+.2).r);c=mix(c,k,smoothstep(1.06,.94,a));c+=mc*(.10*exp(-a*.55)+.03*exp(-a*.12))*smoothstep(.8,1.05,a);}
if(cv.x>0.&&y>.004){vec2 p=d.xz/(y+.11)*cv.z,w=vec2(t*.005,t*.0033333)*wind;float a=texture2D(nz,p*.10+w).r,b=texture2D(nz,p*.27+w*2.+.37).g,n=a*.66+b*.34,g=texture2D(nz,p*.10+w+sund.xz*.025).r,l=clamp(.5+(a-g)*4.5,0.,1.),k=smoothstep(1.-cv.x-cv.y*.5,1.-cv.x+cv.y*.5,n)*smoothstep(.005,.15,y);
vec3 x=mix(cd,cl,l);x+=sunc*(pow(s,5.)*.9)*(1.1-k)+(mn.w>0.?mc*.16*pow(max(e,0.),40.)*(1.2-k):vec3(0.));c=mix(c,x,k*.94);}
gl_FragColor=vec4(max(c,0.),1.);}`, { nz: { value: null }, X: { value: V() }, Y: { value: V() }, F: { value: V() }, fogc: { value: null }, zen: { value: null }, band: { value: new T.Color(0, 0, 0) }, cl: { value: new T.Color(0, 0, 0) }, cd: { value: new T.Color(0, 0, 0) }, cv: { value: V(0, .3, 1) }, mc: { value: new T.Color(0, 0, 0) }, sund: { value: null }, sunc: { value: null }, mn: { value: new T.Vector4(0, 1, 0, 0) }, st: { value: 0 }, t: { value: 0 }, wind: { value: 1 } });
  R.skyOn = (li, cam, q) => { if (!li.sky9) return false; const u = q.u, l = li.u, e = cam.matrixWorld.elements, k = Math.tan(cam.fov * Math.PI / 360), a = k * cam.aspect; u.nz.value = l.nz.value; u.fogc.value = l.fogc.value; u.zen.value = l.zen.value; u.sund.value = l.sund.value; u.sunc.value = l.sunc.value; u.t.value = l.t.value; u.X.value.set(e[0] * a, e[1] * a, e[2] * a); u.Y.value.set(e[4] * k, e[5] * k, e[6] * k); u.F.value.set(-e[8], -e[9], -e[10]); const s = li.sky9; for (const n of ['band', 'cl', 'cd', 'mc']) u[n].value.setRGB(...s[n]); u.cv.value.set(...s.cv); u.mn.value.set(...s.mn); u.st.value = s.st; u.wind.value = 1; return true; };
  // where in the sky: turn (0 is straight on along -z, plus goes left) and height, in degrees
  const at = (yaw, up) => { const a = yaw * Math.PI / 180, b = up * Math.PI / 180; return [-Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)]; }, O = [0, 0, 0];
  const K = (zen, band, cl, cd, cv, st, moon, mc, sun, sunc, fog, mist) => ({ zen, band, cl, cd, cv, st, mn: moon ? [...at(moon[0], moon[1]), moon[2] * .01745] : [0, 1, 0, 0], mc: mc || O, sd: sun ? at(...sun) : moon ? at(moon[0], moon[1]) : [0, 1, 0], sc: sunc || O, fog: fog || null, mist: mist || [0, 0] });
  // top, glow near the ground, clouds lit, clouds in shadow, [how many, how soft, how small], stars, moon [turn, height, size], its colour, sun [turn, height], its glow in the fog, colour of the fog, mist near the ground
  const SKY = R.SKIES = {
    lot: K([.035, .135, .43], [.03, .03, .01], [.98, .95, .90], [.42, .50, .64], [.43, .20, 1.25], 0, 0, 0, [120, 40], [.10, .08, .04], [.24, .43, .64]),
    morn: K([.07, .17, .42], [.12, .07, .02], [1.0, .84, .70], [.34, .36, .46], [.56, .34, 1.0], 0, 0, 0, [-60, 22], [.22, .14, .06]),
    gold: K([.10, .16, .28], [.20, .10, .01], [1.05, .62, .28], [.30, .20, .19], [.60, .36, .9], 0, 0, 0, [12, 16], [.34, .18, .05]),
    odd: K([.09, .06, .19], [.34, .07, .05], [.90, .22, .13], [.14, .05, .11], [.64, .38, .9], 0, 0, 0, [8, 5], [.42, .11, .03]),
    dusk: K([.022, .024, .070], [.14, .040, .070], [.16, .060, .095], [.020, .016, .036], [.55, .38, .9], .10, 0, 0, [8, 1], [.11, .030, .035]),
    car: K([.007, .013, .040], [.030, .016, .042], [.034, .038, .064], [.006, .008, .017], [.44, .34, .9], .34, [-24, 26, 2.6], [.62, .70, .92], 0, [.012, .015, .024]),
    cop: K([.006, .009, .026], [.018, .014, .034], [.026, .030, .050], [.004, .006, .012], [.62, .36, .9], .14, 0, 0, 0, O),
    walk: K([.006, .017, .036], [.012, .034, .044], [.050, .066, .088], [.006, .011, .019], [.50, .36, .85], .42, [14, 24, 3.4], [.74, .84, .96], 0, [.020, .028, .036], null, [.7, 0]),
    gas: K([.008, .013, .016], [.052, .040, .012], [.062, .054, .026], [.010, .012, .010], [.74, .44, .8], .05, 0, 0, [150, 4], [.016, .012, .003], [.012, .018, .024], [.4, 0]),
    woods: K([.022, .007, .022], [.075, .012, .016], [.120, .030, .034], [.014, .008, .018], [.52, .36, .9], .16, [10, 20, 5.2], [1.25, .30, .20], 0, [.060, .012, .010], [.034, .028, .046], [.9, 0]),
    cave: K([.012, .020, .046], [.020, .030, .060], [.060, .070, .100], [.010, .014, .026], [.46, .36, .9], .3, [172, 26, 3], [.8, .9, 1.1], 0, [.02, .026, .04]),
    manor: K([.014, .007, .040], [.050, .016, .062], [.095, .042, .120], [.014, .008, .030], [.58, .36, .9], .24, [-28, 34, 4.2], [1.05, .92, 1.12], 0, [.024, .014, .038], null, [.6, 0]),
    out: K([.010, .012, .028], [.150, .052, .016], [.130, .070, .050], [.012, .012, .022], [.70, .42, .8], .05, 0, 0, [0, 2], [.050, .018, .006]),
    bank: K([.006, .022, .046], [.014, .052, .060], [.050, .078, .100], [.008, .015, .026], [.38, .36, 1], .62, 0, 0, [180, 25], [.014, .022, .032], null, [.8, 0]),
    race: K([.014, .012, .056], [.030, .050, .100], [.070, .080, .140], [.012, .014, .034], [.46, .30, .8], .44, 0, 0, 0, O),
    leap: K([.010, .020, .062], [.340, .130, .050], [.260, .120, .110], [.018, .022, .050], [.50, .36, .9], .34, 0, 0, [-10, -2], [.110, .040, .016]),
    home: K([.07, .10, .26], [.38, .13, .04], [1.10, .46, .26], [.24, .12, .18], [.60, .38, 1], 0, 0, 0, [-26, 12], [.46, .19, .06]),
    grave: K([.20, .23, .29], [.04, .04, .05], [.42, .43, .47], [.17, .185, .22], [.90, .70, .7], 0, 0, 0, 0, O, null, [.5, 0]),
    late: K([.010, .014, .034], [.030, .024, .050], [.070, .076, .110], [.010, .013, .024], [.50, .38, .9], .3, [150, 30, 3], [.8, .86, 1], 0, [.02, .024, .034], null, [.7, 0])
  };
  const DAY = [[0, 'morn'], [7, 'gold'], [13, 'gold'], [16, 'odd'], [19, 'dusk'], [23.5, 'car']], NUM = ['band', 'cl', 'cd', 'cv', 'mn', 'mc'], ln = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  const mixed = (a, b, k) => { const o = { st: a.st + (b.st - a.st) * k, fog: null, mist: ln(a.mist, b.mist, k) }; for (const n of [...NUM, 'zen', 'sd', 'sc']) o[n] = ln(a[n], b[n], k); return o; };
  // ---------- which sky, which feeling, how strong and how fast it comes ----------
  R.skyOf = (ph, t, w) => { if (ph === 'open') { let i = 0; while (i < DAY.length - 2 && t > DAY[i + 1][0]) i++; return mixed(SKY[DAY[i][1]], SKY[DAY[i + 1][1]], sm((t - DAY[i][0]) / (DAY[i + 1][0] - DAY[i][0]))); }
    if (ph === 'manor' && w.cam.position.z < MZ) return null; return SKY[{ lot: 'lot', crew: 'car', car: 'car', crash: 'car', cop: 'cop', pop: 'cop', walk: 'walk', gas: 'gas', take: 'gas', done: 'gas', woods: 'woods', cave: 'cave', manor: 'manor', out: 'out', bank: 'bank', race: 'race', leap: 'leap', home: 'home', grave: w.on17 ? 'late' : 'grave', done4: w.on17 ? 'late' : 'grave' }[ph]] || null; };
  R.moodOf = (ph, t, s, w) => {
    const f = s.f || {}, af = w.L.u.fear.value, creep = (a, b, x, y) => { const k = sm((t - x) / (y - x)); return k < .5 ? [a[0], a[1] * (1 - .55 * k * 2), 3] : [b[0], b[1] * (.45 + .55 * (k * 2 - 1)), 3]; };
    switch (ph) {
      case 'dorm': return ['cozy', .35, 2]; case 'mess': return ['joy', .42, 2]; case 'lot': return ['joy', .50, 2];
      case 'open': return t < 6 ? ['joy', .45, 2] : t < 13.5 ? ['cozy', .62, 3] : t < 19 ? ['unease', .45, 3] : ['night', .55, 3];
      case 'car': return creep(['night', .55], ['unease', .72], 45, 85);
      case 'crash': return t < 13 ? ['panic', .85, .1] : ['sadness', .7, 1.5];
      case 'cop': return creep(['unease', .60], ['dread', .62], 20, 60);
      case 'pop': return t < 8 && s.pb ? ['panic', .85, .1] : ['unease', .6, 3];
      case 'walk': return creep(['lonely', .62], ['unease', .70], 60, 120);
      case 'gas': return f.power ? ['unease', .65, 3] : ['dread', .62, 1.2];
      case 'take': case 'done': return ['dread', .58, 2]; case 'ask': return creep(['unease', .62], ['dread', .75], 40, 90);
      case 'wake': return ['lonely', .75, 1]; case 'maze': return f.alarm ? ['panic', .75, .3] : af > .55 ? ['panic', .7, .5] : ['dread', .66, 3];
      case 'woods': return ['panic', .62, .6]; case 'cave': return ['night', .72, 3]; case 'fall': case 'done2': return ['wonder', .5, 1];
      case 'cart': return ['triumph', .60, 1.5]; case 'manor': return w.cam.position.z > MZ ? ['wonder', .5, 2] : af > .55 ? ['panic', .7, .5] : creep(['cozy', .70], ['unease', .62], 70, 140);
      case 'pie': return f.teeth || s.done && s.done.teeth ? ['panic', .78, .25] : creep(['cozy', .75], ['unease', .72], 25, 60);
      case 'smash': case 'done3': return ['panic', .80, .1]; case 'out': return t > 20.6 ? ['panic', .72, .1] : ['night', .60, 2];
      case 'bank': return ['lonely', .60, 3]; case 'race': return t < 27 ? ['panic', .60, 1] : ['triumph', .60, 4];
      case 'leap': return ['wonder', .62, 1.5]; case 'home': return ['triumph', .55, 2]; case 'grave': return ['sadness', .80, 2]; case 'done4': return ['memory', .60, 4]; default: return ['night', .4, 1];
    }
  };
  // dirt, moss and rain in every part. The morning is clean and dry
  const WX = { dorm: [.25, 0, 0], mess: [.25, 0, 0], lot: [.35, .2, 0], open: [.6, .3, 0], crew: [.8, .4, .5], car: [.8, .5, .55], crash: [.8, .5, .7], cop: [.8, .5, .7], pop: [.8, .5, .7], walk: [1, .8, .85], gas: [1, .7, .8], take: [1, .7, .8], done: [1, .7, .8], ask: [1, .3, .4], wake: [1.1, .5, .6], maze: [1.1, .5, .6], woods: [1, 1, .5], cave: [1, .9, .8], fall: [1, 1, 1], done2: [1, 1, 1], cart: [1, .4, .5], manor: [1, .7, .6], pie: [1, 0, 0], smash: [1, 0, 0], done3: [1, 0, 0], out: [1, .8, .5], bank: [1, 1, .9], race: [1, 1, .5], leap: [1, 1, .6], home: [.8, .6, 0], grave: [.9, .9, .8], done4: [.9, .9, .8] };
  const ROAD = { crew: 1, open: 1, car: 1, crash: 1, cop: 1, pop: 1, walk: 1, gas: 1, take: 1, done: 1 }, pr = R.World.prototype;
  pr.air25 = function (ph, t, dt) {
    const u = this.li.u, s = this.s || {}, q = R.skyOf(ph, t, this), was = this.ph25, cut = was !== ph && !(ROAD[was] && ROAD[ph]) || !this.li.sky9 !== !q; if (was !== ph) this.ph25 = ph;
    if (ph !== 'crew') { const m = R.moodOf(ph, t, s, this); this.L.mood(m[0], Math.round(m[1] * 50) / 50, m[2]); }
    if (ph !== 'open' && this.road && this.road.back !== 26) this.road.back = 26;
    const wx = WX[ph] || [1, 0, 0], k = cut ? 1 : Math.min(1, dt * (ph === 'open' ? 6 : .9)); u.wx.value.x += (wx[0] - u.wx.value.x) * k; u.wx.value.y += (wx[1] - u.wx.value.y) * k; u.wx.value.z += (wx[2] - u.wx.value.z) * k;
    if (!q) { this.li.sky9 = null; u.sunc.value.setRGB(0, 0, 0); u.mist.value.set(0, 0); u.zen.value.setRGB(...(ph === 'dorm' || ph === 'mess' ? [.5, .5, .5] : [.02, .02, .02])); this.a25 = null; return; }
    const a = this.a25 = cut || !this.a25 ? mixed(q, q, 0) : mixed(this.a25, q, k); this.li.sky9 = a; u.zen.value.setRGB(...a.zen); u.sund.value.set(...a.sd).normalize(); u.sunc.value.setRGB(...a.sc); u.mist.value.set(a.mist[0], ph === 'bank' ? R.POOL[2] : 0);
  };
  // running side by side: a friend who would run right through your eyes is moved a step aside, on your screen only
  const N1 = V(), N2 = V(); pr.room25 = function () { const e = this.cam.position, me = this.me9; if (!(me >= 0)) return;
    // when you stumble your eyes drop below your own shoulders: leave your own body out for that moment
    { const p = this.P[me]; if (p && p.m && p.at) { const n = p.at('neck', N1).applyMatrix4(p.g.matrixWorld), h = p.at('hips', N2).applyMatrix4(p.g.matrixWorld), k = C((e.y - h.y) / Math.max(.05, n.y - h.y), 0, 1), d = Math.hypot(e.x - h.x - (n.x - h.x) * k, e.y - h.y - (n.y - h.y) * k, e.z - h.z - (n.z - h.z) * k); p.m.visible = !(d < .24 || d < .5 && n.y - e.y > .04); } }
    this.P.forEach((p, i) => { if (i === me || !p.g.visible) return; const g = p.g.position, x = g.x - e.x, z = g.z - e.z, d = Math.hypot(x, z), w = .85; if (d >= w || Math.abs(g.y + .9 - e.y) > 1.6) return; const m = this.cam.matrixWorld.elements, sd = x * m[0] + z * m[2] < 0 ? -1 : 1, k = Math.sqrt(w * w - d * d * .5) - Math.abs(x * m[0] + z * m[2]); if (k > 0) { g.x += m[0] * sd * k; g.z += m[2] * sd * k; } p.g.updateMatrixWorld(true); }); };
  const sky0 = pr.sky; pr.sky = function (a, g, f, d) { const ph = this.s && this.s.ph || 'crew', t = this.v && this.v.T || 0, q = SKY[{ lot: 'lot', walk: 'walk', gas: 'gas', take: 'gas', woods: 'woods' }[ph]]; if (q && q.fog && !(ph === 'gas' && this.shop)) f = q.fog; sky0.call(this, a, g, f, d); if (ph === 'open' && t < 17) this.li.u.fogc.value.multiplyScalar(.66 + .34 * sm((t - 12) / 5)); this.air25(ph, t, this.dt || .05); };
  const draw0 = pr.draw; pr.draw = function (dt) { if (this.s && this.s.ph === 'woods' && !(this.v && this.v.cn)) this.room25(); else if (this.ph24 === 'woods') this.P.forEach(p => { if (p.m) p.m.visible = true; }); this.ph24 = this.s && this.s.ph; draw0.call(this, dt); };
})();
