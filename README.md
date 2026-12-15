# Twin Lanterns v2 — 24 hand-built scenes with a Grand Finale arc, 5→15 hidden differences, cohesive themed grounds, combo scoring, magnifier + 3-step hints, campaign/daily/blitz/zen

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/breejosua09/twin-lanterns-spot-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/breejosua09/twin-lanterns-spot-difference/reward.svg)

Built for the [Best Spot the Difference Game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) bounty on make.fun.

Two pictures that look identical — except for a handful of sneaky changes. A colour swapped, a cat turned around, a window went dark, a sign now reads PIER 4 instead of PIER 7. Find them all before the lanterns dim.

## How to play

- **Click either panel** where the twins differ. Found differences are ringed on **both** panels, and the big counter always shows how many are left.
- **Combo scoring:** finds in a row without a miss raise your multiplier up to ×5 (and the find chime climbs in pitch). A wrong click costs 5 seconds and breaks the streak.
- **3 hints per scene:** each hint pulses a shrinking ring around one difference — first a quadrant, then half, then tight. Never the exact spot.
- **Magnifier:** hold `Shift` or toggle `Z` for a 2× lens that follows your cursor across both panels.
- **Keyboard:** arrows/WASD move a crosshair, `Enter`/`Space` marks, `H` hint, `R` restart, `P`/`Esc` pause.
- **Settings:** procedural WebAudio sound on/off, colour-blind friendly diamond markers, progress reset.

## Modes

- **Campaign** — 24 themed scenes from Harbor Dawn through the Moonlit Pagoda into a six-scene ★ Grand Finale arc (Sakura River, Aurora Fjord, Circus Parade, Coral Palace, Volcano Island, Grand Lantern Finale), differences growing from 5 to 15, 1–3 stars per scene (72 total), level map with unlock progression.
- **Daily Twin** — one shared 10-difference puzzle per day, seeded deterministically by the date, so every player gets the same twins.
- **Blitz 90s** — race the clock: clear a scene and the next appears instantly; your best scene count is saved.
- **Zen** — no timer, no penalties, just you and the lanterns.

Progress, stars and best scores persist in `localStorage`. No downloads, no network calls, no image or audio assets — every scene is drawn procedurally on canvas and every sound is synthesized with WebAudio.

## How it works

Scenes are data-driven recipes (palette, backdrop family, object roster, difference count, time budget). A seeded RNG deals ~41 objects per panel like cards — themed roster first, family accents for seasoning, never the same stamp six times — placed in sky/mid/ground bands with perspective sizing, then the difference engine applies a deterministic cycle of fair, clearly-sized mutations: colour change, vanish, appear, move, resize, flip, lamp on/off, stripes/pattern, and sign-label changes. Found rings sit on the object in each panel (origin and destination for a move; dashed where it vanished). 60+ procedural vector painters (houses, pagodas, lighthouses, boats, cats, camels, rockets, coral, snowmen, teapots…) render the object field over cohesive themed grounds: water with a light-reflection column, cobbled plazas with street lamps, plank floors with a rug, dune shading, winding meadow paths, and a riveted space deck.

## Project structure

```
main.ts                     Node entry: copies game/ + screenshots/ to the output dir, writes dossier.json
game/index.html             Page shell, HUD, overlays (menu, level map, victory, help, settings)
game/src/rng-seed.js        Seeded RNG (mulberry32) + daily seed
game/src/scene-catalog.js   The 24 scene recipes and shared palettes
game/src/object-painters.js 60+ procedural canvas painters + layered backdrops
game/src/difference-engine.js Scene generation and the 9 mutation kinds
game/src/audio-sfx.js       Procedural WebAudio effects (combo-pitched chimes)
game/src/game-state.js      Modes, scoring, combo, timer, hints, save data
game/src/hud-render.js      Panel painting, rings, hint pulse, magnifier, HUD
game/src/input-controls.js  Pointer/touch/keyboard input and button wiring
game/src/shot-modes.js      Deterministic ?shot= screenshot scenes
game/src/main.js            Boot, render loop, debug hook (window.__twin)
screenshots/                1-hero, 2-levels, 3-night-hint, 4-victory
vendor/makefun-game.ts      make.fun kit (dossier builder)
```

## Run it

Open `game/index.html` in any modern browser (or serve the folder statically). Screenshot poses: `game/index.html?shot=hero|levels|night|victory`.

## License

MIT — see [LICENSE](LICENSE).
