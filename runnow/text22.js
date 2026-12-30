// Mile 307: why things happen. Every small job in the morning has a reason, and comes back later; and the people in the woods finally say who did what.
'use strict';
(() => {
  const R = globalThis.RN, J = R.JOB, set = (k, id, o) => { const q = J[k][1].find(q => q[0] === id); for (const i in o) q[i] = o[i]; };
  // 1 what to do, 2 why, 5 what you find out
  set('morning', 'a_paper', { 2: 'due in four minutes, then you’re free all week' }); set('morning', 'a_coffee', { 2: 'it’s a long drive, so fill the thermos, too', 5: 'The whole room smells good. The rest goes in the thermos.' });
  set('morning', 'a_fish', { 1: 'Feed Professor', 2: 'the fish. You’ll be gone all week', 5: 'Professor is pleased. The RA will feed them from tomorrow.' }); set('morning', 'a_plant', { 1: 'Water Gerald', 2: 'the plant. You’ll be gone all week', 5: 'Gerald stands up straight again. The RA has him from tomorrow.' });
  set('morning', 'a_call', { 2: 'they worry when you drive far', 5: 'You promised to call again from the lake.' }); set('morning', 'a_music', { 2: 'every trip needs a song', 5: 'That’s the song of the trip now. Somebody is already dancing.' });
  set('dorm', 'd_sofa', { 2: 'the car keys are gone, look under the cushions', 5: 'There! The car keys.' }); set('dorm', 'd_wash', { 2: 'the RA checks the room before you go', 5: 'All clean. And the big snack bag was behind the plates.' }); set('dorm', 'd_pizza', { 2: 'the road map has to be here somewhere', 5: 'The road map was under the pizza.' });
  set('dorm', 'd_beds', { 2: 'the RA checks the room before you go', 5: 'Six flashlights were in the blankets. You’ll need those at the lake.' }); set('dorm', 'd_desk', { 2: 'where did the camera go?', 5: 'The camera was under all that paper.' }); set('dorm', 'd_wear', { 2: 'the tent is under there somewhere', 5: 'The tent! It goes on the roof of the car.' });
  set('mess', 'm_water', { 2: 'so nobody has to drink from a well', 5: 'Six cold bottles, for the road.' }); set('mess', 'm_cook', { 5: 'Two extra pancakes, wrapped up for later.' }); set('mess', 'm_friend', { 5: 'You promised to send every picture you take.' }); set('mess', 'm_cake', { 2: 'Lou is 21 today, and you’ll miss the party' });
  // what was hidden in the shoes helps later
  set('hide', 's_pin', { 5: 'You still have the hairpin. It opens almost anything.' }); set('jail', 'jkeys', { 2: 'the hairpin from the shoe opens the hook' }); set('jail', 'jfuse', { 2: 'with the fuse from the shoe', 3: 'Push in the fuse', 5: 'It fits. The lights by the gate came on.' }); set('jail', 'jmap', { 2: 'and mark the way with the chalk from the shoe', 5: 'Chalk arrows on the walls. Follow them.' });
  set('cover', 'c_drip', { 2: 'the gum from the shoe, in the crack', 3: 'Press it in', 5: 'It holds. Now it’s really quiet.' }); set('cart', 'k_lamp', { 2: 'with the matches from the shoe' }); set('clue', 'c_clock', { 2: 'the coin from the shoe turns the lock' });
  set('dark', 'shoo', { 5: 'He put a finger to his lips, and counted to six.' }); set('shop', 'bell', { 5: 'Nobody came. There’s a cup of coffee here, still warm.' });
  // new words for old moments
  const L = { 'ra-r4': 'A whole week at the lake! I’ll feed Professor and water Gerald. Bring me back a nice rock.', 'radio-r2': 'Police remind all travelers. The army has closed the woods past Pine Road. If your car stops tonight, stay with it. Somebody will come for you.', 'clerk-x1': 'This is the clerk. Get out of my store! They leave the lights on so you’ll stop. I’m going to get help.', 'cop-i2': 'Somebody took a tire tonight. After my brother went to all that trouble to shoot yours.', 'clerk-k2': 'You paid for the tire! Nobody ever pays! So I came back with the army! Go!', 'pilot-p4': 'Our speedsters are under the tarp by the trees. Take them, and hurry. We’re not alone out here.' };
  for (const k in L) R.LINES[k] = [k.split('-')[0], L[k], 22];
  // what comes back to the one who did it: part of the story, seconds in, who it's from ('' is just a thought), and the words
  R.BACK22 = {
    a_paper: [['car', 33, 'Your teacher', 'Read your paper already. B plus! Now close the laptop and go have fun.']], a_coffee: [['walk', 13, '', 'Your coffee is still warm. You pass the thermos around.']],
    a_fish: [['car', 33, 'The RA', 'Professor and I are watching TV. I think it’s the swimming channel.']], a_plant: [['car', 33, 'The RA', 'Gerald has a NEW LEAF. He says hi.'], ['grave', 8, '', 'You brought Gerald. He has three new leaves now.']],
    a_call: [['wake', 9, 'Home', 'It’s late, honey. You said you’d call from the lake. Are you there yet?']], a_music: [['manor', 7, '', 'Somebody upstairs is humming the song that you picked this morning.']],
    m_water: [['ask', 57, '', 'Your own six bottles are still in the car.']], m_cook: [['cave', 11, '', 'Two squashed pancakes in your pocket. You split them six ways.']], m_cake: [['home', 9, 'Lou', 'Best birthday ever! We saved you all some cake. Where ARE you guys?']], d_wear: [['roof', 0, '', 'It took the tent with it.']]
  };
  R.PIC22 = 'Ha, cute picture! Who’s the tall man behind your car?';
})();
