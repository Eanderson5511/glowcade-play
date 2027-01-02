# Glowcade front page v168

The front door of Glowcade: pick how you play, pick a game. No game code here, only `index.html`, `css/holder.css`, `js/holder.js` and `js/way.js`.

- `js/way.js` is shared with every game: the three ways to play, the screen size setting, the Desktop version for a TV, and sound that wakes up again.
- `life/` is Big Wild Life, a whole game of its own with its own `sw.js`.
- `puddle/` holds the big sounds, songs and films of Princess Adventure. That game loads them from here, so never delete it.
- `runnow/` and `fast/` hold sounds and pictures of Mile 307 and Gotta Go Fast, which have their own copies by now.
- The other games live in `glowcade-princess`, `glowcade-racing`, `glowcade-mile307` and `glowcade-rom`.

A game is opened with `from=holder`, `v`, and `solo=1`, `mode=friends`, `mode=tv&tv=1` or `join=1&c=CODE`, plus `way`, `look`, `screen`, `wide`, `theme`, `size` and `scale`.

The version before each change is kept as a branch, `before-164` and so on.
