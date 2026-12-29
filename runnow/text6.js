// Mile 307: a second officer at the car.
'use strict';
(() => {
  const R = globalThis.RN; R.VOICES.cop2 = ['bm_daniel', .84];
  const L = { o1: 'Count them again, brother. Six.', o2: 'This one smells like potato chips.', o3: 'Save me the quiet one.', o4: 'Sweet dreams, travelers.' };
  for (const k in L) R.LINES['cop2-' + k] = ['cop2', L[k], 6];
  const six = { dez: 'There are two of them. Why are there two of them?', june: 'They have the same face. Exactly the same face.', theo: 'Is it just me, or is that the same guy twice?', carmen: 'Other window. Other window! There’s one on my side!', micah: 'He’s on this side too. He’s looking at my chips.', wren: 'One on each side. Like bookends.', ruth: 'Twins. How lovely. I don’t care for it.', hank: 'One each side. That’s how you box in a deer.', finn: 'He just walked right up out of the dark!', sage: 'They breathe at the same time. Listen.', andre: 'Two of them, six of us. Just saying.' };
  // a job answers at once: shorter holds everywhere
  for (const k in R.JOB) for (const q of R.JOB[k][1]) q[4] = Math.max(.25, Math.round(q[4] * 55) / 100);
  for (const w in six) R.LINES[w + '-two'] = [w, six[w], 6];
})();
