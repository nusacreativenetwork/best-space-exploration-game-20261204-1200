[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/nusacreativenetwork/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/nusacreativenetwork/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# Starfall Survey

A complete space exploration game for the [Best Space Exploration Game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty on make.fun.

Chart ten wonders of the Meridian Sector in a small survey ship. Thrust is fuel, fuel is the route: burn too much reaching the far worlds and there is nothing left to come home on. Scan planets and sites to fill the discovery log — a Helium-3 find makes every later burn cheaper, an ancient beacon reveals a hidden moon, and a derelict's salvage cache refills the tanks. Finish the chart before the sols run long for a better survey rating.

## Play

Open `game/index.html` in desktop Chrome (or serve the `game/` folder with any static server). No network, no build step.

- **W / ↑** thrust — **A / D** turn — **S** brake
- **E** scan a world in range
- **Click a world** to chart a course to it
- **R** restart after the survey ends

## Structure

- `game/index.html` — the page, one canvas
- `game/src/config.js` — tuning, palettes, the sector's worlds
- `game/src/world.js` — the star map: bodies, asteroids, starfield
- `game/src/ship.js` — thrust, drift, fuel, hull
- `game/src/scan.js` — scanning, discoveries, the log
- `game/src/render.js` — everything drawn: space, worlds, ship, HUD
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized bleeps, no audio files
- `game/src/shots.js` — staged states for the screenshots
- `game/src/main.js` — the loop and state machine
- `main.ts` — the hand-in program (Node 22)

Original art, names and code, written for this bounty. MIT licensed.
