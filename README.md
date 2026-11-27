[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/jokelord45/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/jokelord45/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble Dash — Turkey Run

**Gobble Dash** is a turkey escape game for the [turkey-run-game-01 bounty on make.fun](https://make.fun/bounty/turkey-run-game-01). You are Giblet, a turkey who refuses to become Thanksgiving dinner. The farmer is right behind you with his carving knife — run through the farmyard, the barn and the kitchen, and reach the forest gate.

## How to play

- **SPACE / ↑ / click** — jump (press again mid-air for a double jump)
- **↓ / S** — duck, and hide in bushes to lose the farmer
- **SHIFT / X / right-click** — dash away from the farmer
- **P** — pause, **M** — mute

Dodge fences, hay bales, rolling pumpkins, puddles and the kitchen oven (jump it only while its flame is down). Duck under the carving knives the farmer throws when he gets close. Grab corn to pull ahead and golden feathers for bonus points. Three hearts, one farmer, 1,500 metres to freedom.

## Run it

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

No build step, no network requests: `game/index.html` and its ES modules are plain static files, and every sound is synthesized with the Web Audio API.

## Entry

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged renders of the game itself (`?shot=start|play|end` with a fixed seed).
