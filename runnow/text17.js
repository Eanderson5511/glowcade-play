// Mile 307: six old photos, left along the way by people who took this road before you. And the one who got out.
'use strict';
(() => {
  const R = globalThis.RN;
  // where it lies, the year on the back, what somebody wrote there
  R.SNAPS = [
    { ph: 'walk', y: '1962', t: 'Flat tire. A very nice officer says help is close.' },
    { ph: 'gas', y: '1971', t: 'The man in the store counts us every time we walk by. Six. Always six.' },
    { ph: 'maze', y: '1980', t: 'The water tastes like salt. Don’t drink the water.' },
    { ph: 'manor', y: '1988', t: 'Our names were on the chairs before we told them.' },
    { ph: 'bank', y: '1999', t: 'The falls are deep. If somebody finds this, I jumped. Mara' },
    { ph: 'car', y: 'Tonight', t: 'All six of you. So who took the picture?' }
  ];
  const L = {
    dez: 'Hey. Somebody left a picture here.', june: 'There’s a date on the back. That’s older than my mom.', theo: 'That’s real film. Nobody touch the edges.', carmen: 'Six people. Same road. I hate this.', micah: 'They look like us. Why do they look like us?', wren: 'Look how happy they were.',
    ruth: 'Poor things. They were only kids.', hank: 'I know that stretch of road.', finn: 'New friends! Or, uh, old friends?', sage: 'They’re still around. I can feel it.', andre: 'Six went out. So who came back?'
  };
  for (const w in L) R.LINES[w + '-sn1'] = [w, L[w], 17];
  const M = { z1: 'Six names. It’s always six.', z2: 'My name’s Mara. I jumped too, in nineteen ninety-nine.', z3: 'The falls don’t take everybody. Come on out!' }; for (const k in M) R.LINES['mara-' + k] = ['mara', M[k], 17];
  R.VOICES.mara = ['af_nova', .84];
})();
