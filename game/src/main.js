// The Paired Plates — loop + input. Click either plate to ring a
// difference on both; H hint, N next plate, R retry, J journal,
// 1/2/3 difficulty, Enter start, M mute. No network requests.
import { newGame, loadPlate, clickPlate, useHint, nextPlate, tick } from './world.js';
import { render, LAYOUT } from './render.js';
import { PANEL } from './world.js';
import { sfx, toggleMute } from './audio.js';
import { stagedGame } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let g = params.has('shot') ? stagedGame(params.get('shot')) : newGame();
let last = performance.now();

function start() {
  if (g.screen === 'title') {
    g.screen = 'play';
    g.playing = true;
    sfx.click();
  }
}

canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * 1280;
  const y = ((ev.clientY - rect.top) / rect.height) * 800;
  if (g.screen !== 'play') {
    start();
    if (g.screen === 'journal') g.screen = 'play';
    return;
  }
  for (const o of [LAYOUT.left, LAYOUT.right]) {
    if (x >= o.x && x <= o.x + PANEL.w && y >= o.y && y <= o.y + PANEL.h) {
      const res = clickPlate(g, x - o.x, y - o.y);
      if (res === 'found') sfx.found(g.streak);
      else if (res === 'done') sfx.clear();
      else if (res === 'miss') sfx.miss();
      return;
    }
  }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'enter' || k === ' ') {
    ev.preventDefault();
    start();
  } else if (k === 'h') {
    if (useHint(g)) sfx.hint();
  } else if (k === 'n') {
    nextPlate(g);
    sfx.click();
  } else if (k === 'r') {
    loadPlate(g, g.sceneIdx);
    g.screen = 'play';
    g.playing = true;
  } else if (k === 'j') {
    g.screen = g.screen === 'journal' ? 'play' : 'journal';
  } else if (k === 'm') {
    toggleMute();
  } else if (['1', '2', '3'].includes(k)) {
    g.diffIdx = Number(k) - 1;
    loadPlate(g, g.sceneIdx);
    g.screen = 'play';
    g.playing = true;
  }
});

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!params.has('shot')) tick(g, dt);
  render(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
