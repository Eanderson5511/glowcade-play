// Mile 307: what the friends teased each other about in the morning comes back at the end.
'use strict';
(() => {
  const R = globalThis.RN;
  // who, who, when both of them made it: one says this, the other answers. And what each says at the stone when only one did
  const T20 = [
    ['theo', 'june', 'Here. Twenty dollars. I had it the whole time.', 'Keep it. Just stay right there.', 'I brought your twenty dollars.', 'You can have the charger. You can have anything.'],
    ['dez', 'carmen', 'You drive next time.', 'There is no next time.', 'You were the better driver. I should have said it.', 'You can drive. You can always drive.'],
    ['micah', 'wren', 'Can I sit next to you?', 'Always.', 'I still save you a seat.', 'I packed your sweater. I’ve got it right here.'],
    ['finn', 'andre', 'Bet you five we never go camping again.', 'I’m not taking that bet.', 'I’d lose every bet to get you back.', 'You win. Okay? You win.'],
    ['ruth', 'hank', 'You tore your good shirt.', 'It’s been places, Ruth.', 'You and that shirt.', 'I wore the good shirt for you.']
  ];
  R.PAIR20 = T20.map(([a, b, x, y, m, n]) => { R.LINES[a + '-ha'] = [a, x, 20]; R.LINES[b + '-hb'] = [b, y, 20]; R.LINES[a + '-hm'] = [a, m, 20]; R.LINES[b + '-hm'] = [b, n, 20]; return [a, b]; });
})();
