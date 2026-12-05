# makefun-space-game

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/tp2405wind/makefun-space-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/tp2405wind/makefun-space-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Driftlight puts you in command of a survey ship in the Kepler system. Refuel at Lantern Station, dodge drifting asteroids, and chart all six sites to complete the mission.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:8080/ in desktop Chrome.
```

## Flight and scoring

Launch with Space or a click. Use WASD or the arrow keys to thrust, or click the map to set an autopilot destination. Hold Space near an uncharted planet for 2.5 seconds. Press P or Escape to pause or resume.

Six surveys yield 230 units of cargo and 880 credits. A complete chart adds up to 600 credits, reduced by one credit per elapsed second. Fuel is free at Lantern Station. The browser saves your best score locally.

## Files and local checks

- `game/index.html` and `game/src/` contain the offline game.
- `serve.ts` runs the local server. `shots.json` maps the four captured scenes under `screenshots/` to their URLs.
- `main.ts` stages the game and screenshots and writes the dossier using the kit library under `vendor/`.
- The headless autopilot finished seeds 1–3 in 32.53–32.80 seconds with 230 cargo and 1,448 credits each. Chromium verified launch, pause, resume, and all four screenshot scenes.

---

<sub>Entered on [make.fun](https://make.fun/?ref=72qpa8b3&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
