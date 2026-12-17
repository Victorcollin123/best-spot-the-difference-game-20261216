// World state for The Paired Plates: plate generation (twin scenes +
// differences), clicking, hints, timer, score/streak/combo, journal stamps.
// Densified edition: 96 illustrated details a plate, printed twice,
// with a footer inventory ticker and mid-progression staged frames.
import { SCENES, DIFFS, MODES, KIND_LABEL, ACHIEVEMENTS } from './config.js';
import { mulberry, pick, range } from './rng.js';

export const PANEL = { w: 405, h: 540 }; // one plate, in panel-local coords

const KINDS = ['recolour', 'vanish', 'grow', 'shift', 'badge', 'shrink'];

// Lay out 96 elements on a jittered grid so both plates read as a busy,
// detailed picture (sky row, hill rows, ground rows). The sky row holds
// only sky things (clouds, birds, stars, balloons) and sits above y=40,
// so differences are always seeded in the main scene below it.
export function buildPlate(sceneIdx, seed) {
  const scene = SCENES[sceneIdx];
  const r = mulberry(seed);
  const els = [];
  const skyPool = scene.pool.filter((t) => ['cloud', 'bird', 'star', 'balloon'].includes(t));
  const rows = [
    { y: 26, n: 8, s: [0.4, 0.62], pool: skyPool.length ? skyPool : ['cloud', 'bird', 'star'] },
    { y: 62, n: 8, s: [0.55, 0.8] },
    { y: 100, n: 8, s: [0.62, 0.9] },
    { y: 140, n: 8, s: [0.7, 1.0] },
    { y: 180, n: 8, s: [0.75, 1.05] },
    { y: 220, n: 8, s: [0.5, 0.72] },
    { y: 258, n: 8, s: [0.85, 1.15] },
    { y: 300, n: 8, s: [0.9, 1.2] },
    { y: 344, n: 8, s: [0.95, 1.28] },
    { y: 392, n: 8, s: [1.0, 1.38] },
    { y: 444, n: 8, s: [1.08, 1.48] },
    { y: 498, n: 8, s: [1.15, 1.58] },
  ];
  let id = 0;
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const type = pick(r, row.pool ?? scene.pool);
      els.push({
        id: id++,
        type,
        x: 30 + i * ((PANEL.w - 60) / (row.n - 1)) + range(r, -10, 10),
        y: row.y + range(r, row.pool ? -7 : -16, row.pool ? 7 : 16),
        s: range(r, row.s[0], row.s[1]),
        color: pick(r, scene.accents),
        alt: pick(r, scene.accents),
        flip: r() < 0.5 ? -1 : 1,
        seed: Math.floor(r() * 1e9),
      });
    }
  }
  return els;
}

export function makeDifferences(els, count, seed) {
  const r = mulberry(seed ^ 0x9e3779b9);
  const pool = els.filter((e) => e.y > 40).slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const chosen = [];
  for (const e of pool) {
    if (chosen.length >= count) break;
    if (chosen.some((c) => Math.hypot(c.x - e.x, c.y - e.y) < 58)) continue;
    chosen.push(e);
  }
  return chosen.map((e, i) => {
    const kind = KINDS[i % KINDS.length];
    let alt = e.alt;
    if (alt === e.color) alt = '#ffffff';
    return {
      id: i,
      elId: e.id,
      kind,
      x: e.x,
      y: e.y,
      r: 30 + e.s * 10,
      label: `${e.type} — ${KIND_LABEL[kind]}`,
      found: false,
      hinted: false,
      alt,
    };
  });
}

export function newGame(opts = {}) {
  const g = {
    screen: 'title',
    mode: opts.mode ?? 'tour',
    diffIdx: opts.diffIdx ?? 1,
    sceneIdx: opts.sceneIdx ?? 0,
    seedBase: opts.seedBase ?? 20261216,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    timer: 210,
    playing: false,
    cleared: 0,
    stamps: new Set(),
    stars: {},
    achievements: new Set(),
    log: ['Welcome to the Paired Plates.'],
    lastFind: null,
    flash: null,
    hintPulse: null,
    totalFound: 0,
    platesCleared: 0,
    els: [],
    diffs: [],
    message: '',
  };
  loadPlate(g, g.sceneIdx);
  return g;
}

export function loadPlate(g, sceneIdx) {
  g.sceneIdx = ((sceneIdx % SCENES.length) + SCENES.length) % SCENES.length;
  const seed = g.seedBase + g.sceneIdx * 7919 + g.diffIdx * 104729;
  g.els = buildPlate(g.sceneIdx, seed);
  g.diffs = makeDifferences(g.els, DIFFS[g.diffIdx].count, seed);
  g.hintsLeft = DIFFS[g.diffIdx].hints;
  g.hintsUsed = 0;
  g.timer = g.mode === 'sprint' ? 90 : DIFFS[g.diffIdx].seconds;
  g.streak = 0;
  g.mistakes = 0;
  g.hintPulse = null;
  g.flash = null;
  g.message = `${SCENES[g.sceneIdx].name}: find ${g.diffs.length} differences.`;
}

export const remaining = (g) => g.diffs.filter((d) => !d.found).length;
export const combo = (g) => Math.min(4, 1 + Math.floor(g.streak / 3));

function award(g, id) {
  if (!g.achievements.has(id)) {
    g.achievements.add(id);
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    g.log.unshift(`Achievement: ${a.name} — ${a.blurb}`);
  }
}

// Click in panel-local coords (either plate). Returns 'found'|'miss'|'done'.
export function clickPlate(g, x, y) {
  if (!g.playing) return 'idle';
  const hit = g.diffs.find((d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    hit.found = true;
    g.totalFound++;
    g.streak++;
    g.bestStreak = Math.max(g.bestStreak, g.streak);
    const pts = DIFFS[g.diffIdx].points * combo(g);
    g.score += pts;
    g.lastFind = { ...hit, pts };
    g.flash = { x: hit.x, y: hit.y, good: true, t: 0 };
    g.log.unshift(`Found ${hit.label} (+${pts}) · ${remaining(g)} remain`);
    award(g, 'first');
    if (g.streak >= 5) award(g, 'streak5');
    if (combo(g) >= 4) award(g, 'combo');
    if (remaining(g) === 0) {
      clearPlate(g);
      return 'done';
    }
    return 'found';
  }
  g.mistakes++;
  g.streak = 0;
  g.timer = Math.max(0, g.timer - 5);
  g.flash = { x, y, good: false, t: 0 };
  g.log.unshift(`Not a difference — 5 seconds lost · ${remaining(g)} remain`);
  return 'miss';
}

export function useHint(g) {
  const open = g.diffs.filter((d) => !d.found);
  if (!g.playing || g.hintsLeft <= 0 || open.length === 0) return null;
  g.hintsLeft--;
  g.hintsUsed++;
  const d = open[0];
  d.hinted = true;
  g.hintPulse = { x: d.x, y: d.y, t: 0 };
  g.score = Math.max(0, g.score - 50);
  g.log.unshift(`Hint: look near the ${d.label.split(' — ')[0]} (−50)`);
  return d;
}

export function clearPlate(g) {
  g.platesCleared++;
  g.cleared++;
  const stars = g.mistakes === 0 && g.hintsUsed === 0 ? 3 : g.mistakes <= 2 ? 2 : 1;
  g.stars[g.sceneIdx] = Math.max(g.stars[g.sceneIdx] ?? 0, stars);
  g.stamps.add(g.sceneIdx);
  const bonus = Math.round(g.timer) * 2;
  g.score += bonus;
  g.log.unshift(`Plate cleared! ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} time bonus +${bonus}`);
  if (g.hintsUsed === 0) award(g, 'nohint');
  if (g.timer >= 60) award(g, 'swift');
  if (DIFFS[g.diffIdx].id === 'expert') award(g, 'expert');
  if (g.stamps.size >= 6) award(g, 'tour6');
  if (g.stamps.size >= 12) award(g, 'tour12');
  g.message = `${SCENES[g.sceneIdx].name} complete — press N for the next plate.`;
  g.playing = false;
}

export function nextPlate(g) {
  loadPlate(g, g.sceneIdx + 1);
  g.playing = true;
  g.screen = 'play';
}

export function tick(g, dt) {
  if (g.flash) {
    g.flash.t += dt;
    if (g.flash.t > 0.7) g.flash = null;
  }
  if (g.hintPulse) {
    g.hintPulse.t += dt;
    if (g.hintPulse.t > 2.4) g.hintPulse = null;
  }
  if (!g.playing) return;
  g.timer -= dt;
  if (g.timer <= 0) {
    g.timer = 0;
    g.playing = false;
    g.message = `Time up on ${SCENES[g.sceneIdx].name} — ${remaining(g)} differences remained. Press R to retry.`;
    g.log.unshift(g.message);
  }
}

export { SCENES, DIFFS, MODES };
