# Glowcade holder console v157

Light front door. No game code, no boot video (the 1.1 MB films stay out):
boot still (`boot/up.webp` / `boot/wide.webp`, from title.js art) + CSS glow
+ 36-piece confetti canvas that pauses when the tab is hidden or the hero is
scrolled away, and stays off with prefers-reduced-motion.

Picture buttons hyperlink to each game's repo:
- Princess Adventure -> https://eanderson5511.github.io/glowcade-princess/
- Gotta Go Fast -> https://eanderson5511.github.io/glowcade-racing/
- Mile 307 -> https://eanderson5511.github.io/glowcade-mile307/
- My Games (ROM) -> https://eanderson5511.github.io/glowcade-rom/

Query passed to the game page:
- mode: solo `?solo=1`, TV `?mode=tv&tv=1`, friends `?mode=friends`
- join: `?join=1&c=CODE` (typed code also retargets the picture buttons)
- controller: `&theme=neon|gc|ps|n64&size=small|normal|big&scale=0.85|1|1.15`
- always `&from=holder&v=157`

Settings persist in localStorage under the keys the games already read:
`gc.smartTheme` (+ `gc.theme307`), `gc.smartSet.scale`, plus `gc.holderMode`
and `gc.holderSize`. Note: localStorage is per-origin, so on GitHub Pages the
holder and games share eanderson5511.github.io storage; the query is the
guaranteed hand-off.
