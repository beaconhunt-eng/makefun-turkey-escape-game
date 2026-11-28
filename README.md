[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/beaconhunt-eng/makefun-turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/beaconhunt-eng/makefun-turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Run, Gobble, Run! — The Great Turkey Escape

A turkey escape game for make.fun's "Make the best turkey escape game"
bounty — https://make.fun/bounty/turkey-run-game-01. Thanksgiving is coming, and one turkey has decided it will not
be dinner. Outrun the farmer through the farmyard, the barn field and
the farmhouse kitchen — 1500 metres to freedom.

## How to play

Serve the game locally and open it in desktop Chrome:

```
node serve.ts
# then open http://localhost:8080
```

- **ARROWS / WASD** — run and steer (right speeds up, left slows down)
- **SPACE** (or W / UP) — jump over fences, hay bales, knives and ovens
- **SHIFT** — dash burst when the farmer is closing in (short cooldown)
- **DOWN / S near a haystack** — hide while the farmer searches for you
- **P** — pause, **M** — mute
- Mouse: click START and RUN AGAIN on the menu screens

Grab corn (+50), golden corn (+250, rare and glowing), pumpkin pie (+120) and feathers (+25) for points.
Distance itself scores too: every metre is 2 points.

## The chase

The farmer is not a timer — he is a hunter with moods. He chases,
runs harder the further behind he falls, and breaks into an angry
sprint when he is nearly on you. Duck into a haystack and he slows,
walks over and roots around looking for you; pop out too early and he
spots you. Every stumble — a fence clipped, an oven touched, a knife
tripped over — lets him close in. Three lives: lose them all and you
are caught. Reach 1500 m and you escape.

The route gets harder as it goes: the farmyard is fences, double
fences to clear in two jumps (or one dash) and hay, the barn field
adds barrels and sliding carving knives, and the kitchen is glowing
ovens, boiling pots, knives everywhere — and some knives plunge
blade-down from above, aimed at where you are running.

## Sound

All sound is synthesized live with WebAudio — no audio files. A
bouncy autumn tune plays while you run, with a gobble, pickup blips,
a two-tone alarm when you are spotted, a sad slide when you are
caught, and a fanfare when you escape.

## Art

Every picture is drawn in code on canvas: the turkey, the farmer
with his pitchfork, the barn, the autumn trees, the kitchen with its
window and jars, the ovens and knives. One coherent autumn palette,
thick comic outlines, no borrowed art, names or music.

## Files

- `game/index.html` — the page, one canvas
- `game/src/config.js` — tuning numbers, stages, palette
- `game/src/random.js` — seeded random source
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — WebAudio synth effects and music
- `game/src/world.js` — obstacle and treat generation
- `game/src/farmer.js` — the farmer's chase / search / corner AI
- `game/src/render.js` — all canvas drawing
- `game/src/shots.js` — deterministic `?shot=` poses for screenshots
- `game/src/main.js` — game states, the run loop, HUD, menus
- `main.ts` — hands the entry in (copies game/ + screenshots/, writes dossier.json)
- `serve.ts` — local static server on port 8080
- `shots.json` — the four screenshot poses
- `screenshots/` — four real renders of the game, 1280x800

## Screenshots

The game supports deterministic poses via query string, all with a
seed so they can be retaken exactly:

- `?shot=start&seed=1` — title screen
- `?shot=play&seed=1` — mid-run, farmer closing in, corn ahead
- `?shot=danger&seed=1` — kitchen, glowing oven and sliding knife
- `?shot=end&seed=1` — the escape screen

## License

MIT — see `LICENSE`.
