# The Keeper's Cat

![Bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg) ![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kampungamanah/point-and-click-game/rank.svg) ![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kampungamanah/point-and-click-game/reward.svg)

Built for the bounty [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

> The lamp is out. The ferry is coming in blind.
> And the cat has the key.

Mara has just started her first shift as relief lighthouse keeper when
she finds the great lamp dark, the ferry due at full dark, and Biscuit
— the lighthouse cat — enthroned on the crates with the cottage key
under his paw. One small mystery, three painted rooms, and a trade
only a mackerel can settle.

## Playing it

Point any static server at `game/` and open the page in a desktop
browser:

```sh
python3 -m http.server -d game 8080
# then visit http://localhost:8080
```

No installs, no build step, no network: the scenes are painted with
canvas 2D, the cast is drawn in code, and every sound — waves, gulls,
a negotiating cat, the ferry's relieved horn — is synthesised live
with WebAudio.

Controls, in the classic style:

| Input | What it does |
| --- | --- |
| Click the scene | Walk there |
| Click a hotspot | Use it (the sentence line previews the action) |
| Look / Talk / Use, or `1` `2` `3` | Pick a verb; right-click always looks |
| Click an item, then a target | Use the item there |
| Click an item, then another item | Combine them |
| `H` | Pulse markers over everything usable |
| `M` / `Esc` | Mute / put the held item back |

Stuck? Read the notebook in the inventory strip. It always knows the
next step, which is more than Mara can say.

## The way through

Bargain with Biscuit, get the storm lantern burning, search the
keeper's cottage by its light for lamp oil and the winding crank,
then climb ninety-one steps to the lamp room: fill the reservoir, fit
the crank, and wind the Fresnel lens back to life before the ferry
finds the rocks the hard way.

Along the way: a ferryman full of forty years of advice, a logbook
that tells the truth, a notice board with a warning about the cat,
typewriter dialogue, and an ending with a beam in it.

## What's in the repo

- `game/index.html` — page shell and canvas
- `game/src/story.js` — the script: items, hotspots, dialogue, puzzles
- `game/src/paint.js` — backdrops for pier, cottage and lamp room
- `game/src/actors.js` — Mara, Tomas and Biscuit
- `game/src/ui.js` — verb bar, inventory, dialogue, title/end cards
- `game/src/main.js` — loop, walking, input, dialogue queue
- `game/src/audio.js` — the whole soundscape, synthesised
- `game/src/util.js` — seeded randomness, easing, drawing helpers
- `screenshots/` — four frames rendered by the game itself
- `main.ts` — mirrors `game/` and `screenshots/` into `/output` and
  writes `dossier.json` via the vendored `vendor/makefun-game.ts`

## Licence

MIT. See `LICENSE`. Biscuit retains all rights to the key.
