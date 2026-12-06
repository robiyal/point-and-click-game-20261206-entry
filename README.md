# KANTOR POS HANTU — Surat Terakhir

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/robiyal/point-and-click-game-20261206-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/robiyal/point-and-click-game-20261206-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Game: point-and-click](https://img.shields.io/badge/game-point--and--click-cyan)](game/index.html)

A complete, original point-and-click game in plain 2D canvas — no libraries,
no network requests, no build step. One haunted post office at dusk, one ghost
postman who remembers you, and a three-step puzzle chain to find the last letter.

## The story

Pak Pos, the ghost postman, has waited decades to deliver one last letter.
He will not hand it over to just anyone: first bring him a stamp from the
mailbox, and he will remember you — then take the drawer key, open the
drawer, and find the letter.

## How to play

- **Click a hotspot** — Pak Pos walks over and uses it at once (mailbox, wall
  clock, drawer). Keys **1 / 2 / 3** select a hotspot.
- **Click Pak Pos** to talk to him. He refuses a letter without a stamp, and
  remembers you once you bring one.
- **Click the dialogue box** (or press Space / Enter) to continue a
  conversation. **Esc** closes dialogue, **M** mutes, **R** restarts.
- **Puzzle chain:** stamp (mailbox) → show Pak Pos → drawer key → open the
  drawer → win.

## Play it

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). No build step, no network.

## Shots

- `screenshots/1-cover.jpg` — the full scene: Pak Pos, three hotspots,
  dialogue line, inventory with two objects.
- `screenshots/2-play.jpg` — dialogue with Pak Pos, walking to the clock.
- `screenshots/3-puzzle.jpg` — the drawer, opened with the key.
- `screenshots/4-end.jpg` — the last letter found.

## Files

| File | Job |
|---|---|
| `game/src/config.js` | constants: palette, hotspots, dialogue, inventory |
| `game/src/world.js` | deterministic scene geometry (seeded) |
| `game/src/hotspots.js` | the three hotspots: hit-test + state |
| `game/src/dialogue.js` | Pak Pos dialogue state machine (he remembers) |
| `game/src/inventory.js` | two-slot inventory strip |
| `game/src/character.js` | ghost postman walking + the cat |
| `game/src/render.js` | all canvas drawing (scene, ghost, hotspots, dialogue) |
| `game/src/input.js` | mouse + keyboard input |
| `game/src/audio.js` | synthesized Web Audio sounds |
| `game/src/main.js` | game loop, puzzle chain, screenshot poses |
| `game/src/shots.js` | deterministic screenshot poses |
| `main.ts` | hand-in program: copies game/ + screenshots/ to /output |

License: MIT.
