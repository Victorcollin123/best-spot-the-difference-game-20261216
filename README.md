# The Paired Plates

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Victorcollin123/best-spot-the-difference-game-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Victorcollin123/best-spot-the-difference-game-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A complete spot-the-difference game for the [make.fun best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400): **12 illustrated plates printed twice, 4 modes, 3 difficulty tiers (5/8/12 differences), hints, streaks with a ×4 combo, a journal of stamps and achievements, and a rival spotters board**. Every play frame shows the twin plates side by side, green rings and number badges on the differences found, several still hiding, and a large counter of how many remain.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit http://localhost:8080). No network request is made: every file the game loads lives under `game/`.

- **Click** a difference on either plate — it is ringed and numbered on both, and the remaining counter falls.
- **Wrong clicks** cost 5 seconds and break your streak. Consecutive finds build a combo multiplier up to ×4.
- **H** — hint: pulses a ring around a hiding difference (−50 points). **N** next plate, **R** retry, **J** journal, **1/2/3** difficulty, **M** mute.
- Differences are of six kinds: changed colour, missing on the right, grew, shrank, moved sideways, gained a badge.
- **Modes:** Atlas Tour (all 12 plates, stamps for each), Daily Seed, Endless Pairs, Timed Sprint.
- **Difficulty:** Gentle (5 differences, 4:00, 5 hints), Classic (8, 3:30, 3 hints), Expert (12, 3:00, 2 hints).

## What is in the game

- **12 plates** — Lantern Harbour, Mushroom Hollow, Balloon Fair, Observatory Hill, Sirocco Market, Frostfall Village, Koi Garden, Clocktower Square, Ember Caldera, Firefly Fen, Orchard Rows and the Starless Deep — each procedurally illustrated with 96 houses, trees, lamps, boats, balloons, mushrooms and more over printed scenery (six bunting swags, festoon bulbs, hanging lantern strings, a constellation, scalloped ground, hill silhouettes, a winding path, fence lines, foreground tufts, water reeds), printed twice with the differences seeded in.
- **A difference checklist** naming each find ("lamp — changed colour") while the unfound stay "still hiding…", plus a progress bar.
- **A journal** — miniature renders of all 12 plates, stamps, star ratings, eight achievements (First Find to Master of Plates) and the rival board headed by Mabel the Keen. Find pips, a combo meter and hint tokens track every plate in the bottom strip.
- Synthesized WebAudio sound — find chimes that rise with your streak, miss thuds, clear fanfares. No audio files.

## Layout

- `game/index.html` — the page, a canvas and one module script.
- `game/src/` — `config` (plates/modes/difficulties/achievements/rivals), `rng` (seeded plates), `world` (plate generation, differences, clicking, hints, timer, score), `render` (dense frames: twin plates, HUD, atlas, checklist, journal, rivals), `audio`, `shots` (staged screenshot scenes), `main` (loop + input).
- `screenshots/` — four real renders: title over the harbour plates, Classic play with 3 found and 5 remaining, Expert on Observatory Hill, the spotter's journal.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
