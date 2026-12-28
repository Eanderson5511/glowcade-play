# Glowcade
A game console that runs in a web page. Open it on a big screen, join with phones as controllers, and play. Two games are on it now, Princess Adventure and Gotta Go Fast, and it has a shelf for old games that you own.

## Your games stay with you
This page comes with no old game and no console startup file. You add your own game files, and they are kept in your browser on that device. They are never sent anywhere. Phones that join send button presses and get small messages back, or a small picture of the game if they ask for one.

## The camera
Only the ballet school in Princess Adventure can use the camera, and only after a grown-up turns it on there. The picture is looked at on the phone itself. It is never saved and never sent.

## How phones connect
Phones connect straight to the big screen, from browser to browser (WebRTC). The free PeerJS service introduces the two, and public address finders from Google and Cloudflare (STUN) help them find each other. If a network blocks the direct way, the page also tries PeerJS's free relay, which passes encrypted messages on when it is available. Being on the same Wi-Fi works best.

## Licenses
- Glowcade's own code, art, sound and games: all rights reserved.
- Emulators: separate free programs, each under its own license. The list with sources is in `js/retro/cores/README.md`, and the license texts are beside it. Two of them, snes9x and Genesis Plus GX, do not allow any commercial use.
- jsnes (Apache 2.0), boytacean (Apache 2.0), three.js (MIT, text in `js/three-LICENSE.txt`), qrcode-generator (MIT), fonts Unbounded and Figtree (SIL OFL 1.1).
