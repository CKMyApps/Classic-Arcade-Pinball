# Classic Arcade Pinball — Web 0.1.4
CK My Apps • Created by Christos A. Kazantzoglou

A standalone original 8-bit pinball game with a landscape, pixel-rendered table and its own geometry, scoring system, art and audio. The web version is separate from the native iOS project.

## Run locally or deploy
Extract the ZIP. Open index.html in a modern browser, or, preferably, serve the folder on localhost:
```sh
python3 -m http.server 8000
```
Open http://localhost:8000. For GitHub Pages or itch.io HTML5, upload the contents of this ZIP (index.html at root). No build step, external runtime library, analytics, login, or server is required. Use HTTPS for PWA installation and the offline service worker. LocalStorage and offline behavior on file:// vary by browser.

## Menu
- New Game (1 or 2 local players, editable names).
- Load Game (BOWL-style: one automatic local save, same origin/browser/device; no slots). New Game clearly warns if it will replace an existing game.
- Statistics: completed matches, solo/two-player totals, combined points, all-time high score and the top 10 individual scores. Statistics are local to this browser/device and only recorded at Game Over.
- Instructions.
- Settings: sounds toggle, English/Greek, eight obstacle colors: Purple, Red, Green, Blue, Yellow, Cyan, Magenta, White; Donate and Credits.
- Full-screen button when supported by the browser.
- Voluntary Donate prompt on each new app document launch, with direct PayPal donation URL taken from CK My Apps' BOWL reference and Skip / Play Free. Never opens when New Game is pressed. A PWA restored from an already-running background session does not reliably report app-icon taps, so only a true document launch triggers the automatic prompt.
- Branded manifest and 192/512 px icons for PWA/home screen. Native full screen or installation behavior depends on the platform.

## Controls
- PC: Left/Right arrow or A/D (flippers); Space (hold and release to launch); P or Esc (pause).
- Touch: hold left/right halves or bottom control buttons; hold LAUNCH, then release. You can drag downward in the right shooter lane.
- Four targets: 150 points each; all four grant 1,200 additional points and an extra ball (maximum two extra balls per player).
- Three initial balls per player; alternating local play, final scores and winner.
- The one-way shooter gate closes after a successful launch. Only a ball that fails to enter the playfield can be retried without consuming a ball.
- The save updates every second and after launch, drain, bonuses, pause and menu exit. A completed game clears its local save.

## Validation
```sh
node tests/engine.test.cjs
node tests/stats.test.cjs
```
The optional DOM handler test requires @napi-rs/canvas. Run from this directory:
```sh
node tests/dom.test.cjs
```
The Playwright browser test is supplied for an actual Chromium install and expects a server on port 8765:
```sh
python3 -m http.server 8765
CHROMIUM=/path/to/chrome node tests/browser.test.cjs
```
This build was verified with Node engine tests and a mocked-DOM/canvas test. The local Chromium executable was unavailable (wrapper points to a missing browser binary), so actual browser rendering, mobile viewport, and real touch behavior still need validation. See TEST-RESULTS.txt.

## 0.1.1
Fixed square-looking pinball: the ball is now a smooth circular silver sphere, separate from the pixelated table and scanlines. Its visible diameter matches the existing physics radius. The table, controls, scoring, preferences and save format are unchanged. The startup donation behavior is unchanged.

## 0.1.2
Replaced the game icon in the Credits screen with the original CK My Apps emblem. The app icon and branding in the main menu and header are unchanged.

## 0.1.3
Fixed a physics issue where a ball could return from the playfield to the shooter lane and receive an unlimited free retry. Added a one-way shooter gate, persisted the gate state in local saves, and refreshed the scoped offline cache.

## 0.1.4
Added bilingual statistics and a local top-10 leaderboard. Existing saved games are preserved and receive a statistics ID on load, so they count when completed. Past completed games were not tracked by earlier builds. Updated PWA cache for offline statistics.
