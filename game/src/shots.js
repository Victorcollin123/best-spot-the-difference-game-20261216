// Staged screenshot scenes (?shot=title|play|expert|journal): real game
// states — markers on found differences, several still unfound, and the
// remaining counter — so the screenshots show the game being played.
// Winner-playbook staging: mid/late progression on every frame (stamps,
// finds and score already earned), never early-game zeros.
import { newGame, clickPlate } from './world.js';

export function stagedGame(kind) {
  if (kind === 'title') {
    const g = newGame({ sceneIdx: 0, diffIdx: 1 });
    g.screen = 'title';
    g.playing = false;
    g.stamps = new Set([0, 1, 2]);
    g.stars = { 0: 3, 1: 2, 2: 3 };
    g.score = 2840;
    g.totalFound = 21;
    g.bestStreak = 6;
    g.platesCleared = 3;
    g.playing = true;
    for (const d of g.diffs.slice(0, 3)) clickPlate(g, d.x, d.y);
    g.playing = false;
    g.screen = 'title';
    g.timer = 154;
    g.message = 'Lantern Harbour, Classic — 5 of 8 differences still remain.';
    return g;
  }
  if (kind === 'expert') {
    const g = newGame({ sceneIdx: 3, diffIdx: 2 });
    g.screen = 'play';
    g.playing = true;
    g.stamps = new Set([0, 1, 2, 3, 4, 5]);
    g.stars = { 0: 3, 1: 2, 2: 3, 3: 2, 4: 3, 5: 2 };
    g.score = 7630;
    g.totalFound = 48;
    g.bestStreak = 9;
    g.platesCleared = 6;
    for (const d of g.diffs.slice(0, 5)) clickPlate(g, d.x, d.y);
    clickPlate(g, 12, 528); // one honest miss on the record
    for (const d of g.diffs.slice(5, 7)) clickPlate(g, d.x, d.y);
    g.timer = 96;
    g.hintsLeft = 1;
    g.message = 'Observatory Hill, Expert — 5 of 12 differences still remain.';
    return g;
  }
  if (kind === 'journal') {
    const g = newGame({ sceneIdx: 6, diffIdx: 1 });
    g.screen = 'journal';
    g.playing = false;
    g.stamps = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
    g.stars = { 0: 3, 1: 2, 2: 3, 3: 2, 4: 3, 5: 2, 6: 3, 7: 1 };
    g.score = 8940;
    g.totalFound = 67;
    g.bestStreak = 11;
    g.platesCleared = 8;
    g.achievements = new Set(['first', 'streak5', 'nohint', 'swift', 'tour6', 'combo']);
    g.message = 'Eight plates stamped — four remain in the atlas.';
    return g;
  }
  // play (default): harbour, mid-plate
  const g = newGame({ sceneIdx: 0, diffIdx: 1 });
  g.screen = 'play';
  g.playing = true;
  g.stamps = new Set([0, 1, 2]);
  g.stars = { 0: 3, 1: 2, 2: 3 };
  g.score = 3120;
  g.totalFound = 24;
  g.bestStreak = 6;
  g.platesCleared = 3;
  for (const d of g.diffs.slice(0, 3)) clickPlate(g, d.x, d.y);
  g.timer = 137;
  g.message = 'Lantern Harbour, Classic — 5 of 8 differences still remain.';
  return g;
}
