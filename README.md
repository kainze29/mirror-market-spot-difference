# Mirror Market: The Night Bazaar of Almosts

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kainze29/mirror-market-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kainze29/mirror-market-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Entered in [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.

A spot-the-difference game set in a night bazaar where nothing is quite where
you left it. Two painted pictures sit side by side, **The Bazaar** and
**The Almost**, and fifteen things changed between them.

**14 scenes, 15 differences each, 210 differences in total.** Every scene is
painted procedurally on canvas from seeded data, so both panels come from the
same layout and the right panel applies the mutations: colour changes, vanished
and extra objects, size changes, flips, stripes gained or lost, lights on or
off, sign letters swapped, and small shifts. Later scenes hide subtler changes.

## Scenes

Lantern Night Market, Moonlit Harbour, Clocktower Square, Bakery Row at Dawn,
The Glass Greenhouse, Last Train Platform, Rooftop Cats, The Candlelit Library,
Festival Street, Lighthouse Cove, The Toy Workshop, Canal Bridge,
Observatory Hill, and The Grand Bazaar Finale.

## Modes

- **Grand Tour**: all 14 scenes in order, elapsed clock, grand total at the end.
- **Blitz**: 90 seconds per scene, a draining timer bar that turns red, three
  strikes end the scene, wrong clicks cost 3 seconds.
- **Zen**: no timer, no strikes.

## Playing

Click a difference on either picture to ring it on both. Fast finds build a
combo worth up to ×8. Hint tools have limited charges per scene: **Lantern**
glows over the region hiding a difference, **Whisper** names what changed,
**Second Look** flickers the Almost back to the Bazaar, and the **Magnifier**
is a lens that follows your cursor. Keys: H lantern, W whisper, B second look,
M magnifier, arrow keys plus Enter to hunt by keyboard, Esc pauses. Progress,
stars (42 in total) and best scores save in localStorage. Sound is WebAudio
chimes with a mute toggle. No network, no external assets.

Shareable demo links show a mid-hunt moment, for example
`game/index.html?demo=1&scene=0&found=7&mode=blitz&time=64`
(also `screen=map` and `screen=win`).

## Source layout

- `game/index.html` and `game/style.css`: page and bazaar styling.
- `game/src/rng.js`: seeded random helpers.
- `game/src/scenes.js`: the fourteen scenes, palettes and object kinds.
- `game/src/differences.js`: scene layouts, the fifteen mutations, hit testing.
- `game/src/paint.js`: canvas painting of backdrops, objects and found rings.
- `game/src/audio.js`: WebAudio chimes.
- `game/src/game.js`: modes, timer, hints, scoring, map, grades, progress.
- `game/src/main.js`: boot and demo links.

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` using `vendor/makefun-game.ts`. MIT licensed; see `LICENSE`.
