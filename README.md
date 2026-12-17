# The Paired Plates

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Victorcollin123/best-spot-the-difference-game-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Victorcollin123/best-spot-the-difference-game-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A complete spot-the-difference game for the
[make.fun best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

**Contents, counted:** 12 illustrated plates, 96 details a plate printed
twice, 6 kinds of change, 4 modes, 3 difficulty tiers (5/8/12
differences), 8 achievements, 6 rival spotters, a journal of stamps and
stars, hints, streaks with a ×4 combo, and a footer inventory ticker on
every frame.

Every play frame shows the twin plates side by side, green rings and
number badges on the differences found, several still hiding, a named
checklist of finds, find pips, a rival board with score bars, journal
stamps, and a large counter of how many differences remain.

## How to play

Open `game/index.html` in a desktop browser, or run `node serve.ts` and
visit http://localhost:8080. No network request is made: every file the
game loads lives under `game/`.

- **Click** a difference on either plate. It is ringed and numbered on
  both plates, named in the checklist, and the remaining counter falls.
- **Wrong clicks** cost 5 seconds and break your streak.
- **Streaks** build a combo multiplier up to ×4, so consecutive finds
  pay more than isolated ones.
- **H** — hint: pulses a ring around a hiding difference, for −50 points.
- **N** — next plate. **R** — retry this plate. **J** — journal.
- **1 / 2 / 3** — Gentle, Classic or Expert difficulty. **M** — mute.
- **Enter** or click — start the Atlas Tour from the title card.

## The six kinds of change

1. Changed colour — the detail is repainted in another accent.
2. Missing on the right — the detail vanishes from the altered plate.
3. Grew larger — the detail is printed half as big again.
4. Shrank smaller — the detail is printed at just over half size.
5. Moved sideways — the detail shifts thirty pixels across.
6. Gained a badge — the detail gains a gold badge it did not have.

## Modes and difficulty

- **Atlas Tour** — all 12 plates in order, a stamp for each clear.
- **Daily Seed** — one seeded plate, the same for everyone today.
- **Endless Pairs** — plate after plate, the timer carries over.
- **Timed Sprint** — 90 seconds, as many finds as you can ring.
- **Gentle** — 5 differences, 4:00 on the clock, 5 hints, 100 a find.
- **Classic** — 8 differences, 3:30 on the clock, 3 hints, 160 a find.
- **Expert** — 12 differences, 3:00 on the clock, 2 hints, 240 a find.

## What is in the game

- **12 plates** — Lantern Harbour, Mushroom Hollow, Balloon Fair,
  Observatory Hill, Sirocco Market, Frostfall Village, Koi Garden,
  Clocktower Square, Ember Caldera, Firefly Fen, Orchard Rows and the
  Starless Deep.
- Each plate is procedurally illustrated with **96 details** — houses,
  trees, lamps, boats, balloons, mushrooms, towers, signs and more —
  over printed scenery: six bunting swags with festoon bulbs, hanging
  lantern strings, a constellation, scalloped ground, hill silhouettes
  with pines and cottages, a winding path, fence lines, foreground
  tufts and flowers, and water reeds on the wet plates.
- **A difference checklist** naming each find ("lamp — grew larger")
  while the unfound stay "still hiding…", plus a progress bar and the
  six-kinds legend.
- **An atlas list** of all 12 plates with colour chips, star ratings
  and a stamped count, so progression is visible in every frame.
- **A journal** — miniature renders of all 12 plates (24 details each),
  stamps, star ratings out of 36, eight achievements from First Find
  to Master of Plates, and the rival board headed by Mabel the Keen.
- **A bottom strip** with the remaining counter in a progress dial,
  the find log, find pips, a combo meter, hint tokens, a timer bar
  and journal stamp grid.
- Synthesized WebAudio sound — find chimes that rise with your streak,
  miss thuds, hint pulses, clear fanfares. No audio files.

## Layout

- `game/index.html` — the page: a canvas and one module script.
- `game/src/config.js` — plates, modes, tiers, achievements, rivals.
- `game/src/rng.js` — seeded random numbers, reproducible plates.
- `game/src/world.js` — plate generation at 96 details, difference
  seeding, clicking, hints, timer, score, streaks, journal stamps.
- `game/src/render.js` — dense frames: twin plates with printed
  scenery, HUD, atlas, modes, checklist, rivals, bottom strip, title
  card, journal and the footer inventory ticker.
- `game/src/audio.js` — synthesized sound effects, mutable with M.
- `game/src/shots.js` — staged screenshot scenes at mid/late
  progression: title, Classic play, Expert play, journal.
- `game/src/main.js` — the loop and mouse/keyboard input.
- `screenshots/` — four real renders at 1280×800: title over the
  harbour plates, Classic play with 3 found and 5 remaining, Expert
  on Observatory Hill with 7 found and 5 remaining, the journal with
  8 plates stamped.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with the vendored library.
- `serve.ts` — a tiny static server for playing locally.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
