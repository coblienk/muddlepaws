# muddlepaws

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Coblienk/muddlepaws/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Coblienk/muddlepaws/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**MUDDLEPAWS — Biscuit the cat muddled the twin picture: spot what his paws changed!**

A sunlit spot-the-difference hunt across 36 levels and 12 scenes (Sunbeam Bakery,
Pebble Harbor, Lantern Night Market, Winter Fair and more). Each level deals one of
360 seeded twin pairs: 36 big faced props on shelves, and Biscuit plays 7–12 of his
12 cat tricks on the right-hand picture — vanish, recolor, grow, shrink, flip, nudge,
pattern, swap-type, tilt, sprout, trim-swap and swap-places. Click a difference in
either picture to ring it with a paw-print marker; chain finds for combo points,
spend hint lanterns when stuck, zoom with the 2.1x magnifier lens, and earn a stamp
for every scene you clear. A wrong click splats a paw print and costs 5 seconds.
Procedural WebAudio pops, meows and fanfares, with a mute toggle. Keyboard play:
arrow keys move the cursor ring, Tab switches picture, Enter clicks, H hint, L lens.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

The entry program copies `game/` and `screenshots/` to `/output` and writes the
judge dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
