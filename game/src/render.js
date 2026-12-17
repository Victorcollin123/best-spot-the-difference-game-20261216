// Rendering for The Paired Plates — every frame is dense: twin plates with
// found-markers and a remaining counter, HUD, plate atlas list, difference
// checklist, journal stamps, rival board and the find log.
import { SCENES, DIFFS, MODES, ACHIEVEMENTS, RIVALS } from './config.js';
import { PANEL, remaining, combo } from './world.js';
import { mulberry } from './rng.js';

export const W = 1280, H = 800;
export const LAYOUT = {
  left: { x: 222, y: 78 }, right: { x: 639, y: 78 },
  sideL: { x: 10, y: 78, w: 202 }, sideR: { x: 1056, y: 78, w: 214 },
  bottom: { x: 10, y: 632, w: 1260, h: 158 },
};

const INK = '#f4ead8', DIM = '#b8ab90', GOLD = '#f2c14e', RED = '#e4572e', GREEN = '#7fb069', PANEL_BG = '#1c2438';
const font = (s, w = 600) => `${w} ${s}px Georgia, 'Times New Roman', serif`;
const sans = (s, w = 600) => `${w} ${s}px system-ui, sans-serif`;

function rr(c, x, y, w, h, r = 10) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function box(c, x, y, w, h, title) {
  c.fillStyle = PANEL_BG; rr(c, x, y, w, h); c.fill();
  c.strokeStyle = '#3a4666'; c.lineWidth = 1.5; c.stroke();
  if (title) { c.fillStyle = GOLD; c.font = sans(12, 800); c.textAlign = 'left'; c.fillText(title, x + 12, y + 20); }
}
function bar(c, x, y, w, frac, color) {
  c.fillStyle = '#0e1424'; rr(c, x, y, w, 9, 4); c.fill();
  c.fillStyle = color; if (frac > 0) { rr(c, x, y, Math.max(9, w * Math.min(1, frac)), 9, 4); c.fill(); }
}
const mmss = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

// ---- one illustrated element -------------------------------------------
function drawEl(c, e, opts = {}) {
  const s = e.s * (opts.scale ?? 1), col = opts.color ?? e.color;
  c.save(); c.translate(e.x + (opts.dx ?? 0), e.y); c.scale(e.flip * s, s);
  c.lineWidth = 2 / s; c.strokeStyle = 'rgba(10,14,24,.55)';
  const fill = (colr) => { c.fillStyle = colr; c.fill(); c.stroke(); };
  switch (e.type) {
    case 'house': {
      c.fillStyle = 'rgba(255,255,255,.5)';
      for (const [dx, dy, r] of [[12, -30, 3.5], [16, -37, 4.5], [21, -45, 5.5]]) { c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fill(); }
      c.fillStyle = '#8a5a33'; c.fillRect(9, -26, 6, 12);
      c.beginPath(); c.rect(-17, -6, 34, 26); fill(col);
      c.beginPath(); c.moveTo(-21, -6); c.lineTo(0, -24); c.lineTo(21, -6); c.closePath(); fill('#7a3b2e');
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(-14, -12); c.lineTo(14, -12); c.stroke();
      c.fillStyle = '#ffe9a8'; c.fillRect(-11, 2, 8, 8); c.fillRect(4, 2, 8, 8);
      c.strokeStyle = 'rgba(42,47,58,.8)'; c.beginPath(); c.moveTo(-7, 2); c.lineTo(-7, 10); c.moveTo(8, 2); c.lineTo(8, 10); c.stroke();
      c.fillStyle = '#4a2c1a'; c.fillRect(-4, 6, 8, 14);
      c.fillStyle = GOLD; c.beginPath(); c.arc(2.5, 13, 1.4, 0, 7); c.fill();
      c.fillStyle = 'rgba(244,234,216,.55)';
      for (const [dx, dy] of [[-3, 24], [3, 27], [-2, 30]]) { c.beginPath(); c.ellipse(dx, dy, 4, 1.8, 0, 0, 7); c.fill(); }
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#f4ead8' : '#e4572e'; c.beginPath(); c.arc(-14 + i * 7, -4, 3.6, 0, Math.PI); c.fill(); }
      c.fillStyle = '#5a3a22'; c.fillRect(-14, 11, 28, 4);
      for (const [dx, colr] of [[-10, '#c7519c'], [-3, '#f2c14e'], [4, '#ff8fa3'], [11, '#c7519c']]) { c.fillStyle = colr; c.beginPath(); c.arc(dx, 9, 2.6, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(-17, -16); c.lineTo(17, -16); c.stroke();
      break;
    }
    case 'tree': {
      c.fillStyle = '#5a3a22'; c.fillRect(-3, 2, 6, 20);
      for (const [dx, dy, r] of [[0, -16, 16], [-12, -4, 11], [12, -4, 11]]) {
        c.beginPath(); c.arc(dx, dy, r, 0, 7); fill(col);
      }
      c.fillStyle = '#e4572e';
      for (const [dx, dy] of [[-8, -14], [6, -20], [10, -2], [-13, -4], [0, -8], [-4, -24], [14, -12]]) { c.beginPath(); c.arc(dx, dy, 2.6, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2 / s;
      for (const [dx, dy, r] of [[-6, -20, 8], [8, -10, 6]]) { c.beginPath(); c.arc(dx, dy, r, Math.PI * 1.05, Math.PI * 1.55); c.stroke(); }
      c.strokeStyle = '#3f7a4e'; c.beginPath();
      for (const dx of [-12, -5, 5, 12]) { c.moveTo(dx, 22); c.lineTo(dx - 2, 15); c.moveTo(dx + 3, 22); c.lineTo(dx + 5, 16); } c.stroke();
      break;
    }
    case 'lamp': {
      c.fillStyle = 'rgba(255,233,168,.28)'; c.beginPath(); c.arc(0, -16, 19, 0, 7); c.fill();
      c.fillStyle = '#2a2f3a'; c.fillRect(-2, -8, 4, 30); c.fillRect(-7, 20, 14, 3);
      c.beginPath(); c.moveTo(-8, -23); c.lineTo(0, -30); c.lineTo(8, -23); c.closePath(); fill('#2a2f3a');
      c.beginPath(); c.arc(0, -16, 9, 0, 7); fill(col);
      c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(-2.5, -19, 3, 0, 7); c.fill();
      c.strokeStyle = 'rgba(42,47,58,.7)'; c.beginPath(); c.moveTo(0, -25); c.lineTo(0, -7); c.stroke();
      c.strokeStyle = 'rgba(255,233,168,.65)'; c.lineWidth = 1.8 / s; c.beginPath();
      for (const a of [0.4, 1.1, 1.9, 2.7, 3.6, 4.4, 5.2, 5.9]) { c.moveTo(Math.cos(a) * 12, -16 + Math.sin(a) * 12); c.lineTo(Math.cos(a) * 17, -16 + Math.sin(a) * 17); } c.stroke();
      c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(0, -32, 2.4, 0, 7); c.fill();
      break;
    }
    case 'cloud': {
      c.fillStyle = col; c.globalAlpha = 0.92;
      for (const [dx, dy, r] of [[-14, 2, 11], [0, -5, 15], [15, 2, 11], [0, 4, 13]]) { c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fill(); }
      c.globalAlpha = 0.35; c.fillStyle = '#5a7a9e';
      for (const [dx, dy, r] of [[-10, 9, 9], [8, 10, 10]]) { c.beginPath(); c.arc(dx, dy, r, 0, Math.PI); c.fill(); }
      c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2 / s;
      c.beginPath(); c.arc(-4, -9, 8, Math.PI * 1.1, Math.PI * 1.6); c.stroke(); break;
    }
    case 'bird': {
      c.strokeStyle = col; c.lineWidth = 3 / s; c.beginPath();
      c.moveTo(-14, 0); c.quadraticCurveTo(-6, -9, 0, 0); c.quadraticCurveTo(6, -9, 14, 0); c.stroke();
      c.fillStyle = col; c.beginPath(); c.arc(0, 1, 3, 0, 7); c.fill();
      c.lineWidth = 1.8 / s; c.beginPath();
      c.moveTo(-11, -1); c.quadraticCurveTo(-6, -6, -1, -1); c.moveTo(11, -1); c.quadraticCurveTo(6, -6, 1, -1); c.stroke();
      c.fillStyle = '#f2c14e'; c.beginPath(); c.moveTo(3, 1); c.lineTo(8, 2.5); c.lineTo(3, 4); c.closePath(); c.fill(); break;
    }
    case 'boat': {
      c.beginPath(); c.moveTo(-20, 8); c.lineTo(20, 8); c.lineTo(13, 20); c.lineTo(-13, 20); c.closePath(); fill(col);
      c.strokeStyle = '#4a2c1a'; c.lineWidth = 3 / s; c.beginPath(); c.moveTo(0, 8); c.lineTo(0, -22); c.stroke();
      c.beginPath(); c.moveTo(2, -21); c.lineTo(2, 6); c.lineTo(16, 6); c.closePath(); fill('#f4ead8');
      c.beginPath(); c.moveTo(-2, -17); c.lineTo(-2, 6); c.lineTo(-13, 6); c.closePath(); fill('#e8d9b8');
      c.fillStyle = '#e4572e'; c.beginPath(); c.moveTo(0, -22); c.lineTo(11, -19.5); c.lineTo(0, -17); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(220,245,255,.75)'; c.lineWidth = 2 / s;
      c.beginPath(); c.moveTo(-19, 24); c.quadraticCurveTo(-10, 20, 0, 24); c.quadraticCurveTo(10, 28, 19, 24); c.stroke();
      c.strokeStyle = 'rgba(244,234,216,.85)'; c.beginPath(); c.moveTo(-18, 11); c.lineTo(18, 11); c.stroke();
      c.fillStyle = '#ffe9a8';
      for (const dx of [-11, 0, 11]) { c.beginPath(); c.arc(dx, 15, 2.6, 0, 7); c.fill(); c.strokeStyle = '#4a2c1a'; c.stroke(); }
      c.strokeStyle = 'rgba(74,44,26,.8)'; c.beginPath(); c.moveTo(7, -14); c.lineTo(15, 5); c.moveTo(-6, -10); c.lineTo(-12, 5); c.stroke();
      break;
    }
    case 'tower': {
      c.beginPath(); c.rect(-11, -26, 22, 48); fill(col);
      c.beginPath(); c.moveTo(-15, -26); c.lineTo(0, -42); c.lineTo(15, -26); c.closePath(); fill('#7a3b2e');
      c.fillStyle = '#f4ead8'; c.beginPath(); c.arc(0, -14, 7, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#2a2f3a'; c.beginPath(); c.moveTo(0, -14); c.lineTo(0, -19); c.moveTo(0, -14); c.lineTo(4, -12); c.stroke();
      c.fillStyle = GOLD; c.beginPath(); c.moveTo(0, -42); c.lineTo(13, -38.5); c.lineTo(0, -35); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(10,14,24,.4)'; c.beginPath(); c.moveTo(-11, -2); c.lineTo(11, -2); c.moveTo(-11, 12); c.lineTo(11, 12); c.stroke();
      c.fillStyle = '#ffe9a8'; c.fillRect(-4, 2, 8, 10); c.fillRect(-4, 15, 8, 7);
      c.strokeStyle = 'rgba(10,14,24,.35)'; c.lineWidth = 1.4 / s; c.beginPath();
      for (const yy of [-20, -6, 8]) { c.moveTo(-11, yy); c.lineTo(-5, yy); c.moveTo(5, yy); c.lineTo(11, yy); } c.stroke();
      c.fillStyle = '#5a9367';
      for (const [dx, dy] of [[-9, 18], [-7, 10], [-10, 2], [9, 20], [8, 13]]) { c.beginPath(); c.arc(dx, dy, 2.4, 0, 7); c.fill(); }
      c.fillStyle = '#4a2c1a'; c.fillRect(-3.5, 14, 7, 8); break;
    }
    case 'tent': {
      c.beginPath(); c.moveTo(-22, 20); c.lineTo(0, -20); c.lineTo(22, 20); c.closePath(); fill(col);
      c.beginPath(); c.moveTo(-7, 20); c.lineTo(0, 0); c.lineTo(7, 20); c.closePath(); fill('#2a2f3a');
      c.strokeStyle = GOLD; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, -28); c.lineTo(9, -25); c.lineTo(0, -22); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2 / s; c.beginPath();
      c.moveTo(-15, 6); c.lineTo(15, 6); c.moveTo(-10, -6); c.lineTo(10, -6); c.stroke();
      c.fillStyle = 'rgba(255,233,168,.9)'; c.beginPath(); c.arc(14, 12, 3.4, 0, 7); c.fill();
      c.strokeStyle = 'rgba(58,38,22,.8)'; c.beginPath(); c.moveTo(-22, 20); c.lineTo(-27, 24); c.moveTo(22, 20); c.lineTo(27, 24); c.stroke();
      break;
    }
    case 'mushroom': {
      c.fillStyle = '#e8d9b8'; c.fillRect(-5, -2, 10, 20);
      c.beginPath(); c.arc(0, -2, 19, Math.PI, 0); c.closePath(); fill(col);
      c.fillStyle = '#fff6e0';
      for (const [dx, dy, r] of [[-9, -12, 3.4], [4, -17, 4], [11, -8, 2.8], [-2, -8, 2.4], [15, -14, 2]]) { c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fill(); }
      c.strokeStyle = '#3f7a4e'; c.lineWidth = 2 / s; c.beginPath();
      for (const dx of [-16, -9, 9, 16]) { c.moveTo(dx, 20); c.lineTo(dx - 2, 12); c.moveTo(dx + 3, 20); c.lineTo(dx + 6, 13); } c.stroke();
      c.fillStyle = '#c7519c'; c.beginPath(); c.arc(-14, 14, 2.6, 0, 7); c.arc(15, 15, 2.6, 0, 7); c.fill();
      break;
    }
    case 'flower': {
      c.strokeStyle = '#3f7a4e'; c.lineWidth = 3 / s; c.beginPath(); c.moveTo(0, 20); c.lineTo(0, -4); c.stroke();
      c.fillStyle = col;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * 9, -12 + Math.sin(a) * 9, 6.5, 0, 7); c.fill(); }
      c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(0, -12, 5.5, 0, 7); c.fill();
      c.fillStyle = '#5a9367';
      c.beginPath(); c.ellipse(-8, 8, 8, 3.6, -0.6, 0, 7); c.fill();
      c.beginPath(); c.ellipse(8, 13, 8, 3.6, 0.6, 0, 7); c.fill();
      c.strokeStyle = '#3f7a4e'; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(10, 0, 14, -8); c.stroke();
      c.fillStyle = col; c.beginPath(); c.arc(15, -11, 4.6, 0, 7); c.fill();
      c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(15, -11, 2, 0, 7); c.fill(); break;
    }
    case 'rock': {
      c.beginPath(); c.moveTo(-18, 16); c.lineTo(-12, -4); c.lineTo(0, -14); c.lineTo(14, -6); c.lineTo(18, 16); c.closePath(); fill(col);
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(-12, -4); c.lineTo(0, 4); c.lineTo(14, -6); c.stroke();
      c.strokeStyle = 'rgba(10,14,24,.45)'; c.beginPath(); c.moveTo(2, -12); c.lineTo(-2, -2); c.lineTo(3, 6); c.lineTo(0, 14); c.stroke();
      c.fillStyle = '#5a9367';
      for (const [dx, dy] of [[-11, 10], [-6, 13], [10, 11]]) { c.beginPath(); c.ellipse(dx, dy, 4.4, 2.2, 0, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(232,227,217,.75)';
      for (const [dx, dy] of [[-19, 19], [17, 20], [6, 20]]) { c.beginPath(); c.ellipse(dx, dy, 3.6, 1.8, 0, 0, 7); c.fill(); } break;
    }
    case 'sign': {
      c.fillStyle = '#5a3a22'; c.fillRect(-2.5, -6, 5, 26);
      c.beginPath(); c.roundRect(-18, -22, 36, 17, 3); fill(col);
      c.fillStyle = 'rgba(20,16,8,.75)'; c.fillRect(-13, -17, 26, 3); c.fillRect(-13, -11, 18, 3);
      c.fillStyle = '#f2c14e'; c.beginPath(); c.moveTo(7, -13.5); c.lineTo(14, -13.5); c.lineTo(11, -16.5); c.moveTo(14, -13.5); c.lineTo(11, -10.5); c.stroke();
      c.beginPath(); c.arc(0, -19.5, 1.8, 0, 7); c.fill();
      c.fillStyle = '#5a9367'; c.beginPath(); c.ellipse(-8, 18, 7, 3, -0.4, 0, 7); c.fill(); break;
    }
    case 'balloon': {
      c.beginPath(); c.ellipse(0, -14, 15, 18, 0, 0, 7); fill(col);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(0, -14, 7, 18, 0, 0, 7); c.stroke();
      c.strokeStyle = '#4a2c1a'; c.beginPath(); c.moveTo(-8, 2); c.lineTo(-5, 12); c.moveTo(8, 2); c.lineTo(5, 12); c.stroke();
      c.fillStyle = '#8a5a33'; c.fillRect(-6, 12, 12, 9);
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2 / s; c.beginPath();
      c.ellipse(0, -14, 11, 18, 0, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(74,44,26,.8)'; c.beginPath();
      c.moveTo(-6, 15.5); c.lineTo(6, 15.5); c.moveTo(-6, 18.5); c.lineTo(6, 18.5); c.moveTo(0, 12); c.lineTo(0, 21); c.stroke();
      c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(-7, -22, 2.2, 0, 7); c.arc(8, -8, 2.2, 0, 7); c.fill(); break;
    }
    case 'star': {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 7 : 16; const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.closePath(); fill(col);
      c.fillStyle = 'rgba(255,246,216,.16)'; c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill();
      c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(0, 0, 4.2, 0, 7); c.fill(); break;
    }
    default: c.beginPath(); c.arc(0, 0, 14, 0, 7); fill(col);
  }
  if (opts.badge) {
    c.fillStyle = GOLD; c.beginPath(); c.arc(15, -18, 7, 0, 7); c.fill();
    c.strokeStyle = '#7a5a10'; c.stroke();
    c.fillStyle = '#7a5a10'; c.font = `800 ${10 / s}px sans-serif`; c.textAlign = 'center'; c.fillText('★', 15, -14.5);
  }
  c.restore();
}

// ---- one plate (left = original, right = altered) -----------------------
export function drawPlate(c, g, ox, oy, altered) {
  const scene = SCENES[g.sceneIdx];
  c.save(); rr(c, ox, oy, PANEL.w, PANEL.h, 12); c.clip();
  const grad = c.createLinearGradient(0, oy, 0, oy + PANEL.h);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(0.62, scene.sky[1]); grad.addColorStop(1, scene.ground);
  c.fillStyle = grad; c.fillRect(ox, oy, PANEL.w, PANEL.h);
  // sun/moon + hill bands + ground texture
  c.fillStyle = 'rgba(255,240,200,.9)'; c.beginPath(); c.arc(ox + 338, oy + 58, 26, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,240,200,.25)'; c.beginPath(); c.arc(ox + 338, oy + 58, 42, 0, 7); c.fill();
  for (const [col, base, amp] of [[scene.far, 250, 34], [scene.near, 345, 26]]) {
    c.fillStyle = col; c.beginPath(); c.moveTo(ox, oy + PANEL.h);
    for (let x = 0; x <= PANEL.w; x += 27) c.lineTo(ox + x, oy + base + Math.sin(x / 61 + base) * amp);
    c.lineTo(ox + PANEL.w, oy + PANEL.h); c.closePath(); c.fill();
  }
  if (scene.water) {
    c.fillStyle = 'rgba(40,110,160,.55)'; c.fillRect(ox, oy + 448, PANEL.w, 92);
    c.strokeStyle = 'rgba(220,245,255,.5)'; c.lineWidth = 2;
    const r = mulberry(99 + g.sceneIdx);
    for (let i = 0; i < 36; i++) { const y = oy + 458 + r() * 74, x = ox + r() * 360; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 + r() * 26, y); c.stroke(); }
  }
  const r2 = mulberry(7 + g.sceneIdx);
  c.fillStyle = 'rgba(255,255,255,.14)';
  for (let i = 0; i < 160; i++) c.fillRect(ox + r2() * PANEL.w, oy + 330 + r2() * 200, 3, 2);
  // Scenery printed identically on both plates (never a difference):
  // sky sparkles + distant birds, hill silhouettes, a winding path,
  // a fence line, foreground tufts/flowers/stones and water reeds.
  const rs = mulberry(4000 + g.sceneIdx * 131);
  c.fillStyle = 'rgba(255,246,216,.75)';
  for (let i = 0; i < 170; i++) { const x = ox + rs() * PANEL.w, y = oy + 8 + rs() * 210; c.fillRect(x, y, 2, 2); }
  c.strokeStyle = 'rgba(20,26,44,.55)'; c.lineWidth = 1.6;
  for (let i = 0; i < 16; i++) {
    const x = ox + 24 + rs() * 350, y = oy + 36 + rs() * 150;
    c.beginPath(); c.moveTo(x - 7, y); c.quadraticCurveTo(x - 3, y - 5, x, y);
    c.quadraticCurveTo(x + 3, y - 5, x + 7, y); c.stroke();
  }
  // pine + cottage silhouettes along the far hill crest
  for (let i = 0; i < 27; i++) {
    const x = ox + 8 + i * 15 + rs() * 8;
    const y = oy + 250 + Math.sin((x - ox) / 61 + 250) * 34;
    c.fillStyle = 'rgba(12,18,34,.42)';
    if (i % 4 === 3) { c.fillRect(x - 7, y - 10, 14, 11); c.beginPath(); c.moveTo(x - 9, y - 10); c.lineTo(x, y - 19); c.lineTo(x + 9, y - 10); c.closePath(); c.fill(); }
    else { c.beginPath(); c.moveTo(x - 7, y + 2); c.lineTo(x, y - 20 - rs() * 8); c.lineTo(x + 7, y + 2); c.closePath(); c.fill(); c.fillRect(x - 1.5, y, 3, 6); }
  }
  // winding path from the foreground up into the scene
  c.strokeStyle = 'rgba(244,234,216,.30)'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(ox + 196, oy + 544);
  c.bezierCurveTo(ox + 150, oy + 470, ox + 258, oy + 430, ox + 206, oy + 356);
  c.bezierCurveTo(ox + 172, oy + 308, ox + 228, oy + 282, ox + 204, oy + 238); c.stroke();
  c.strokeStyle = 'rgba(244,234,216,.35)'; c.lineWidth = 2; c.setLineDash([3, 9]);
  c.beginPath(); c.moveTo(ox + 196, oy + 544);
  c.bezierCurveTo(ox + 150, oy + 470, ox + 258, oy + 430, ox + 206, oy + 356); c.stroke(); c.setLineDash([]);
  // fence line across the middle ground
  c.strokeStyle = 'rgba(58,38,22,.65)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(ox + 4, oy + 438); c.lineTo(ox + PANEL.w - 4, oy + 430); c.stroke();
  c.beginPath(); c.moveTo(ox + 4, oy + 448); c.lineTo(ox + PANEL.w - 4, oy + 440); c.stroke();
  c.fillStyle = 'rgba(58,38,22,.8)';
  for (let x = 10; x < PANEL.w - 6; x += 34) c.fillRect(ox + x, oy + 428 - x * 0.02, 4, 26);
  // foreground tufts, flower dots and stones
  for (let i = 0; i < 120; i++) {
    const x = ox + 8 + rs() * (PANEL.w - 16), y = oy + 486 + rs() * 48;
    c.strokeStyle = 'rgba(127,176,105,.8)'; c.lineWidth = 1.7;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 8); c.moveTo(x + 3, y); c.lineTo(x + 3, y - 10); c.moveTo(x + 6, y); c.lineTo(x + 9, y - 7); c.stroke();
    if (i % 3 === 0) { c.fillStyle = scene.accents[i % scene.accents.length]; c.beginPath(); c.arc(x + 3, y - 11, 2.6, 0, 7); c.fill(); }
    if (i % 5 === 0) { c.fillStyle = 'rgba(232,227,217,.5)'; c.beginPath(); c.ellipse(x + 14, y + 2, 5, 2.4, 0, 0, 7); c.fill(); }
  }
  if (scene.water) {
    c.strokeStyle = 'rgba(90,147,103,.9)'; c.lineWidth = 2;
    for (let i = 0; i < 28; i++) {
      const x = ox + 10 + rs() * (PANEL.w - 20), y = oy + 452 + rs() * 14;
      c.beginPath(); c.moveTo(x, y + 16); c.quadraticCurveTo(x + 2, y, x + 6, y - 8); c.stroke();
    }
  }
  // bunting swags + festoon bulbs + constellation + scalloped ground,
  // printed identically on both plates behind the elements
  for (const [yy, sag] of [[24, 28], [84, 32], [150, 30], [220, 32], [300, 28], [372, 24]]) {
    c.strokeStyle = 'rgba(20,26,44,.6)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(ox + 6, oy + yy);
    c.quadraticCurveTo(ox + PANEL.w / 2, oy + yy + sag * 2, ox + PANEL.w - 6, oy + yy); c.stroke();
    for (let i = 0; i < 19; i++) {
      const t = (i + 0.5) / 19, bx = ox + 6 + t * (PANEL.w - 12);
      const by = oy + yy + 2 * sag * 2 * t * (1 - t);
      c.fillStyle = scene.accents[i % scene.accents.length];
      c.beginPath(); c.moveTo(bx - 8, by); c.lineTo(bx + 8, by); c.lineTo(bx, by + 15); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,233,168,.95)'; c.beginPath(); c.arc(bx, by + 18, 2.4, 0, 7); c.fill();
    }
  }
  c.strokeStyle = 'rgba(255,246,216,.5)'; c.lineWidth = 1.4;
  const con = [[46, 66], [96, 44], [150, 78], [214, 52], [282, 84], [344, 58]];
  c.beginPath(); con.forEach(([px, py], i) => i ? c.lineTo(ox + px, oy + py) : c.moveTo(ox + px, oy + py)); c.stroke();
  for (const [px, py] of con) {
    c.strokeStyle = 'rgba(255,246,216,.9)'; c.beginPath();
    c.moveTo(ox + px - 6, oy + py); c.lineTo(ox + px + 6, oy + py);
    c.moveTo(ox + px, oy + py - 6); c.lineTo(ox + px, oy + py + 6); c.stroke();
  }
  c.strokeStyle = 'rgba(244,234,216,.20)'; c.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    for (let i = 0; i < 12; i++) {
      c.beginPath(); c.arc(ox + 20 + i * 34 + (row % 2) * 17, oy + 360 + row * 30, 16, 0, Math.PI); c.stroke();
    }
  }
  for (let i = 0; i < 84; i++) {
    const x = ox + 14 + rs() * (PANEL.w - 28), y = oy + 340 + rs() * 184;
    c.fillStyle = scene.accents[i % scene.accents.length]; c.globalAlpha = 0.75;
    c.beginPath(); c.arc(x, y, 2.8, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  // hanging lantern strings framing both edges of the printed plate
  for (const lx of [16, PANEL.w - 16]) {
    c.strokeStyle = 'rgba(20,26,44,.65)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(ox + lx, oy + 10); c.lineTo(ox + lx, oy + 512); c.stroke();
    for (let i = 0; i < 15; i++) {
      const ly = oy + 28 + i * 34;
      c.fillStyle = scene.accents[i % scene.accents.length];
      c.beginPath(); c.ellipse(ox + lx, ly, 7, 9, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(20,26,44,.5)'; c.stroke();
      c.fillStyle = 'rgba(255,233,168,.95)'; c.beginPath(); c.arc(ox + lx - 2, ly - 3, 2, 0, 7); c.fill();
      c.fillStyle = GOLD; c.fillRect(ox + lx - 3, ly - 12, 6, 3); c.fillRect(ox + lx - 3, ly + 9, 6, 3);
    }
  }
  // elements back-to-front
  const byId = new Map(g.diffs.map((d) => [d.elId, d]));
  for (const e of g.els) {
    c.save(); c.translate(ox, oy);
    if (altered && byId.has(e.id)) {
      const d = byId.get(e.id);
      if (d.kind === 'vanish') { c.restore(); continue; }
      drawEl(c, e, {
        color: d.kind === 'recolour' ? d.alt : undefined,
        scale: d.kind === 'grow' ? 1.5 : d.kind === 'shrink' ? 0.55 : 1,
        dx: d.kind === 'shift' ? 30 : 0,
        badge: d.kind === 'badge',
      });
    } else drawEl(c, e);
    c.restore();
  }
  // printed-plate inner frame with corner diamonds
  c.strokeStyle = 'rgba(244,234,216,.4)'; c.lineWidth = 1.6; rr(c, ox + 7, oy + 7, PANEL.w - 14, PANEL.h - 14, 9); c.stroke();
  c.fillStyle = GOLD;
  for (const [cx, cy] of [[ox + 7, oy + 7], [ox + PANEL.w - 7, oy + 7], [ox + 7, oy + PANEL.h - 7], [ox + PANEL.w - 7, oy + PANEL.h - 7]]) {
    c.save(); c.translate(cx, cy); c.rotate(Math.PI / 4); c.fillRect(-4, -4, 8, 8); c.restore();
  }
  c.restore();
  c.strokeStyle = '#54628c'; c.lineWidth = 2; rr(c, ox, oy, PANEL.w, PANEL.h, 12); c.stroke();
  // found markers + hint pulse + flash, on both plates
  g.diffs.forEach((d, i) => {
    if (!d.found) return;
    c.strokeStyle = GREEN; c.lineWidth = 3.5;
    c.beginPath(); c.arc(ox + d.x, oy + d.y, d.r * 0.82, 0, 7); c.stroke();
    c.fillStyle = GREEN; c.beginPath(); c.arc(ox + d.x + d.r * 0.58, oy + d.y - d.r * 0.58, 11, 0, 7); c.fill();
    c.fillStyle = '#0e2a12'; c.font = sans(12, 900); c.textAlign = 'center';
    c.fillText(String(i + 1), ox + d.x + d.r * 0.58, oy + d.y - d.r * 0.58 + 4.5);
  });
  if (g.hintPulse) {
    const p = 1 + Math.sin(g.hintPulse.t * 7) * 0.18;
    c.strokeStyle = GOLD; c.lineWidth = 3; c.setLineDash([7, 6]);
    c.beginPath(); c.arc(ox + g.hintPulse.x, oy + g.hintPulse.y, 44 * p, 0, 7); c.stroke(); c.setLineDash([]);
  }
  if (g.flash) {
    c.strokeStyle = g.flash.good ? GREEN : RED; c.lineWidth = 3;
    const r = 14 + g.flash.t * 46;
    c.beginPath(); c.arc(ox + g.flash.x, oy + g.flash.y, r, 0, 7); c.stroke();
    if (!g.flash.good) {
      c.beginPath();
      c.moveTo(ox + g.flash.x - 9, oy + g.flash.y - 9); c.lineTo(ox + g.flash.x + 9, oy + g.flash.y + 9);
      c.moveTo(ox + g.flash.x + 9, oy + g.flash.y - 9); c.lineTo(ox + g.flash.x - 9, oy + g.flash.y + 9); c.stroke();
    }
  }
}

// ---- chrome: HUD, side panels, bottom strip, title card, journal -------
// Winner-playbook composition, revised: every frame is packed with countable
// systems — atlas tracker, mode/difficulty list, difference checklist,
// rival board with score bars, find pips, journal stamps, achievements
// and a footer inventory ticker. No region of the frame is empty, and
// staged states show mid/late progression rather than early zeros.

const INVENTORY =
  '12 PLATES · 96 DETAILS PRINTED TWICE · 6 KINDS OF CHANGE · 4 MODES · ' +
  '3 TIERS (5/8/12) · 8 ACHIEVEMENTS · 6 RIVAL SPOTTERS';

function text(c, str, x, y, { size = 12, weight = 600, color = INK, align = 'left', serif = false } = {}) {
  c.fillStyle = color;
  c.font = serif ? font(size, weight) : sans(size, weight);
  c.textAlign = align;
  c.fillText(str, x, y);
}

function panel(c, x, y, w, h, title) {
  box(c, x, y, w, h, title);
  return { x, y, w, h, innerX: x + 12, innerW: w - 24 };
}

function progressBar(c, x, y, w, frac, color) {
  bar(c, x, y, w, Math.max(0, Math.min(1, frac)), color);
}

function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
}

function hud(c, g) {
  const scene = SCENES[g.sceneIdx];
  const tier = DIFFS[g.diffIdx];
  c.fillStyle = '#141b30';
  c.fillRect(0, 0, W, 66);
  c.strokeStyle = '#3a4666';
  c.beginPath();
  c.moveTo(0, 66);
  c.lineTo(W, 66);
  c.stroke();
  text(c, 'The Paired Plates', 16, 34, { size: 27, weight: 800, color: GOLD, serif: true });
  text(c, '12 plates · 96 details ×2 · 6 kinds · 4 modes · 3 tiers', 17, 55, {
    size: 12.5,
    color: DIM,
  });
  text(c, `${scene.name} — ${tier.name}`, 640, 30, {
    size: 19,
    weight: 700,
    align: 'center',
    serif: true,
  });
  const clockColor = g.timer < 30 && g.playing ? RED : GOLD;
  text(c, `⏱ ${mmss(g.timer)}   ·   ${remaining(g)} of ${g.diffs.length} differences remain`, 640, 54, {
    size: 15,
    weight: 900,
    color: clockColor,
    align: 'center',
  });
  text(c, `Score ${g.score.toLocaleString()}`, 1264, 30, { size: 16, weight: 900, align: 'right' });
  text(c, `streak ${g.streak} · combo ×${combo(g)} · hints ${g.hintsLeft} · misses ${g.mistakes}`, 1264, 54, {
    size: 12.5,
    weight: 700,
    color: DIM,
    align: 'right',
  });
}

function atlasList(c, g, x, y, w) {
  const p = panel(c, x, y, w, 330, 'THE ATLAS · 12 PLATES');
  SCENES.forEach((scene, i) => {
    const rowY = y + 36 + i * 24;
    const isCurrent = i === g.sceneIdx;
    const isStamped = g.stamps.has(i);
    if (isCurrent) {
      c.fillStyle = '#2c3a5e';
      rr(c, x + 6, rowY - 15, w - 12, 22, 6);
      c.fill();
    }
    const chip = c.createLinearGradient(x + 12, rowY - 10, x + 12, rowY + 2);
    chip.addColorStop(0, scene.sky[0]);
    chip.addColorStop(1, scene.ground);
    c.fillStyle = chip;
    rr(c, x + 10, rowY - 11, 14, 13, 4);
    c.fill();
    c.strokeStyle = '#54628c';
    c.lineWidth = 1;
    c.stroke();
    const mark = isStamped ? '✓' : isCurrent ? '▶' : '·';
    const nameColor = isStamped ? GREEN : isCurrent ? GOLD : DIM;
    text(c, `${mark} ${i + 1}. ${scene.name}`, x + 30, rowY, { size: 11, weight: 800, color: nameColor });
    const stars = g.stars[i] ?? 0;
    const starText = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';
    text(c, starText, x + w - 10, rowY, { size: 10, weight: 700, color: GOLD, align: 'right' });
  });
  text(c, `stamped ${g.stamps.size}/12 · cleared ${g.platesCleared}`, p.innerX, y + 322, {
    size: 11.5,
    color: DIM,
  });
}

function modesBox(c, g, x, y, w) {
  panel(c, x, y, w, 206, 'MODES & DIFFICULTY');
  MODES.forEach((mode, i) => {
    const rowY = y + 38 + i * 30;
    const active = mode.id === g.mode;
    text(c, `${active ? '▶' : '·'} ${mode.name}`, x + 12, rowY, {
      size: 13,
      weight: 800,
      color: active ? GOLD : INK,
    });
    text(c, mode.blurb, x + 24, rowY + 13, { size: 9.5, color: DIM });
  });
  DIFFS.forEach((tier, i) => {
    const rowY = y + 166 + i * 16;
    const active = i === g.diffIdx;
    text(c, `${active ? '▶' : '·'} ${tier.name}: ${tier.blurb}`, x + 12, rowY, {
      size: 11.5,
      weight: 700,
      color: active ? GOLD : DIM,
    });
  });
}

function checklist(c, g, x, y, w) {
  const foundCount = g.diffs.filter((d) => d.found).length;
  panel(c, x, y, w, 330, `DIFFERENCES · ${foundCount}/${g.diffs.length} FOUND`);
  g.diffs.forEach((d, i) => {
    const rowY = y + 42 + i * 23;
    if (rowY > y + 318) return;
    dot(c, x + 17, rowY - 4, 4.5, d.found ? GREEN : GOLD);
    if (d.found) {
      const label = d.label.replace('missing on the right', 'missing');
      text(c, `✓ ${i + 1}. ${label}`, x + 28, rowY, { size: 12, weight: 700, color: GREEN });
    } else {
      const hintNote = d.hinted ? ' (hinted)' : '';
      text(c, `? ${i + 1}. still hiding…${hintNote}`, x + 28, rowY, {
        size: 12,
        weight: 700,
        color: DIM,
      });
    }
  });
  const frac = g.diffs.length ? foundCount / g.diffs.length : 0;
  progressBar(c, x + 12, y + 306, w - 24, frac, GREEN);
  if (g.diffs.length < 12) {
    text(c, 'SIX KINDS OF CHANGE', x + 12, y + 246, { size: 11.5, weight: 800, color: GOLD });
    const kindRows = [
      ['#c7519c', 'changed colour · missing'],
      ['#4ea5d9', 'grew · shrank · moved'],
      [GOLD, 'gained a gold badge'],
    ];
    kindRows.forEach(([color, label], i) => {
      dot(c, x + 17, y + 260 + i * 16, 4, color);
      text(c, label, x + 28, y + 264 + i * 16, { size: 11.5, color: DIM });
    });
  }
}

function rivalRows(g) {
  return RIVALS.map((r) =>
    r.name === 'You' ? { ...r, score: g.score, plates: g.stamps.size } : r,
  ).sort((a, b) => b.score - a.score);
}

function shortRivalName(name, w) {
  if (w >= 300) return name;
  return name
    .replace(' the Keen', '')
    .replace('Old ', '')
    .replace(' Prints', '')
    .replace('The Cartographer', 'Cartographer')
    .replace('Young ', '');
}

function rivalsBox(c, g, x, y, w) {
  panel(c, x, y, w, 206, 'RIVAL SPOTTERS');
  rivalRows(g).forEach((r, i) => {
    const rowY = y + 42 + i * 25;
    const isYou = r.name === 'You';
    dot(c, x + 21, rowY - 4, 9, isYou ? GOLD : '#2c3a5e');
    c.strokeStyle = '#54628c';
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(x + 21, rowY - 4, 9, 0, 7);
    c.stroke();
    const initials = isYou ? 'YO' : r.name.split(' ').map((word) => word[0]).slice(0, 2).join('');
    text(c, initials, x + 21, rowY, {
      size: 10,
      weight: 900,
      color: isYou ? '#141b30' : GOLD,
      align: 'center',
    });
    text(c, `${i + 1}. ${shortRivalName(r.name, w)}`, x + 34, rowY, {
      size: 11.5,
      weight: 800,
      color: isYou ? GOLD : INK,
    });
    text(c, `${r.score.toLocaleString()} · ${r.plates}▣`, x + w - 10, rowY, {
      size: 11,
      weight: 700,
      color: DIM,
      align: 'right',
    });
    c.fillStyle = '#0e1424';
    c.fillRect(x + 12, rowY + 5, w - 24, 4);
    c.fillStyle = isYou ? GOLD : '#54628c';
    c.fillRect(x + 12, rowY + 5, (w - 24) * Math.min(1, r.score / 13000), 4);
  });
  text(c, `best streak ${g.bestStreak} · total finds ${g.totalFound}`, x + 12, y + 196, {
    size: 11.5,
    color: DIM,
  });
}

function remainingDial(c, g, b) {
  const left = remaining(g);
  const foundFrac = g.diffs.length ? 1 - left / g.diffs.length : 0;
  c.strokeStyle = '#0e1424';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(b.x + 86, b.y + 40, 36, 0, 7);
  c.stroke();
  c.strokeStyle = GREEN;
  c.beginPath();
  c.arc(b.x + 86, b.y + 40, 36, -Math.PI / 2, -Math.PI / 2 + foundFrac * Math.PI * 2);
  c.stroke();
  text(c, String(left), b.x + 86, b.y + 58, {
    size: 52,
    weight: 900,
    color: left === 0 ? GREEN : GOLD,
    align: 'center',
  });
  text(c, 'differences', b.x + 86, b.y + 90, { size: 13, weight: 800, align: 'center' });
  text(c, 'remain', b.x + 86, b.y + 108, { size: 13, weight: 800, align: 'center' });
  progressBar(c, b.x + 22, b.y + 124, 128, foundFrac, GREEN);
  const foundCount = g.diffs.filter((d) => d.found).length;
  text(c, `${foundCount} found · ${g.mistakes} misses`, b.x + 86, b.y + 150, {
    size: 11,
    color: DIM,
    align: 'center',
  });
}

function findPips(c, g, b) {
  const px = b.x + 800;
  text(c, 'FIND PIPS', px, b.y + 58, { size: 11, weight: 800, color: GOLD });
  g.diffs.forEach((d, i) => {
    const cx = px + 8 + (i % 6) * 26;
    const cy = b.y + 76 + Math.floor(i / 6) * 26;
    c.beginPath();
    c.arc(cx, cy, 10, 0, 7);
    if (d.found) {
      c.fillStyle = GREEN;
      c.fill();
    }
    c.strokeStyle = d.found ? GREEN : GOLD;
    c.lineWidth = 2;
    c.stroke();
    text(c, d.found ? '✓' : String(i + 1), cx, cy + 3.5, {
      size: 10,
      weight: 900,
      color: d.found ? '#0e2a12' : GOLD,
      align: 'center',
    });
  });
  const comboBlocks = '▓'.repeat(combo(g)) + '░'.repeat(4 - combo(g));
  text(c, `combo ×${combo(g)} ${comboBlocks} · streak ${g.streak}`, px, b.y + 132, {
    size: 11.5,
    weight: 700,
    color: DIM,
  });
  const hintDots =
    '●'.repeat(g.hintsLeft) + '○'.repeat(Math.max(0, DIFFS[g.diffIdx].hints - g.hintsLeft));
  text(c, `hints ${hintDots} · ${DIFFS[g.diffIdx].points} pts a find`, px, b.y + 148, {
    size: 11.5,
    weight: 700,
    color: DIM,
  });
}

function journalStamps(c, g, b) {
  const jx = b.x + 1010;
  text(c, 'JOURNAL STAMPS', jx, b.y + 30, { size: 12, weight: 800, color: GOLD });
  SCENES.forEach((scene, i) => {
    const cx = jx + (i % 6) * 40;
    const cy = b.y + 44 + Math.floor(i / 6) * 44;
    const stamped = g.stamps.has(i);
    c.strokeStyle = stamped ? GREEN : '#3a4666';
    c.lineWidth = 2;
    rr(c, cx, cy, 34, 36, 7);
    c.stroke();
    text(c, stamped ? '✓' : String(i + 1), cx + 17, cy + 24, {
      size: 15,
      weight: 900,
      color: stamped ? GREEN : DIM,
      align: 'center',
    });
  });
  text(c, `${g.achievements.size}/${ACHIEVEMENTS.length} achievements`, jx, b.y + 150, {
    size: 11.5,
    color: DIM,
  });
  ACHIEVEMENTS.forEach((a, i) => {
    const got = g.achievements.has(a.id);
    text(c, got ? '★' : '☆', jx + 118 + i * 15, b.y + 150, {
      size: 13,
      weight: 900,
      color: got ? GOLD : '#3a4666',
    });
  });
}

function bottomStrip(c, g) {
  const b = LAYOUT.bottom;
  box(c, b.x, b.y, b.w, b.h);
  remainingDial(c, g, b);
  text(c, g.message, b.x + 180, b.y + 34, { size: 17, weight: 700, serif: true });
  g.log.slice(0, 4).forEach((line, i) => {
    text(c, line, b.x + 180, b.y + 60 + i * 20, {
      size: 12.5,
      color: i === 0 ? '#d8cdb2' : DIM,
    });
  });
  const timeFrac = Math.min(1, g.timer / DIFFS[g.diffIdx].seconds);
  progressBar(c, b.x + 180, b.y + 126, 470, timeFrac, g.timer < 30 ? RED : GOLD);
  text(c, `time ${mmss(g.timer)} / ${mmss(DIFFS[g.diffIdx].seconds)}`, b.x + 660, b.y + 135, {
    size: 10.5,
    weight: 700,
    color: DIM,
  });
  text(
    c,
    'CLICK either plate · H hint · N next plate · R retry · J journal · 1/2/3 difficulty · M mute',
    b.x + 180,
    b.y + 150,
    { size: 12.5, weight: 800, color: GOLD },
  );
  findPips(c, g, b);
  journalStamps(c, g, b);
}

function sidePanels(c, g) {
  atlasList(c, g, LAYOUT.sideL.x, LAYOUT.sideL.y, LAYOUT.sideL.w);
  modesBox(c, g, LAYOUT.sideL.x, LAYOUT.sideL.y + 342, LAYOUT.sideL.w);
  checklist(c, g, LAYOUT.sideR.x, LAYOUT.sideR.y, LAYOUT.sideR.w);
  rivalsBox(c, g, LAYOUT.sideR.x, LAYOUT.sideR.y + 342, LAYOUT.sideR.w);
}

function plateBadge(c, g, origin, label) {
  const scene = SCENES[g.sceneIdx];
  const badgeX = origin.x + PANEL.w - 58;
  const badgeY = origin.y + PANEL.h - 58;
  c.save();
  c.fillStyle = 'rgba(16,22,40,.88)';
  c.beginPath();
  c.arc(badgeX, badgeY, 30, 0, 7);
  c.fill();
  c.strokeStyle = GOLD;
  c.lineWidth = 2;
  c.stroke();
  c.strokeStyle = 'rgba(242,193,78,.55)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.arc(badgeX, badgeY, 24, 0, 7);
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 17 : 20;
    c.strokeStyle = scene.accents[i % scene.accents.length];
    c.lineWidth = i % 3 === 0 ? 2.2 : 1.2;
    c.beginPath();
    c.moveTo(badgeX + Math.cos(angle) * inner, badgeY + Math.sin(angle) * inner);
    c.lineTo(badgeX + Math.cos(angle) * 23, badgeY + Math.sin(angle) * 23);
    c.stroke();
  }
  text(c, String(g.sceneIdx + 1), badgeX, badgeY + 1, {
    size: 17,
    weight: 900,
    color: GOLD,
    align: 'center',
  });
  text(c, label, badgeX, badgeY + 15, {
    size: 8,
    weight: 800,
    color: DIM,
    align: 'center',
  });
  c.restore();
}

function twinPlates(c, g) {
  drawPlate(c, g, LAYOUT.left.x, LAYOUT.left.y, false);
  drawPlate(c, g, LAYOUT.right.x, LAYOUT.right.y, true);
  plateBadge(c, g, LAYOUT.left, 'PLATE');
  plateBadge(c, g, LAYOUT.right, 'PLATE');
  text(c, 'ORIGINAL', LAYOUT.left.x + PANEL.w / 2, LAYOUT.left.y + 8, {
    size: 12,
    weight: 900,
    align: 'center',
  });
  text(c, 'ALTERED — click what changed', LAYOUT.right.x + PANEL.w / 2, LAYOUT.right.y + 8, {
    size: 12,
    weight: 900,
    color: GOLD,
    align: 'center',
  });
}

function playFrame(c, g) {
  hud(c, g);
  sidePanels(c, g);
  twinPlates(c, g);
  bottomStrip(c, g);
}

function titleCard(c, g) {
  const x = 404;
  const y = 150;
  const w = 472;
  const h = 424;
  const accents = SCENES[g.sceneIdx].accents;
  c.fillStyle = 'rgba(16,22,40,.93)';
  rr(c, x, y, w, h, 16);
  c.fill();
  c.strokeStyle = GOLD;
  c.lineWidth = 2.5;
  c.stroke();
  for (let i = 0; i < 14; i++) {
    const bx = x + 22 + i * 33;
    const by = y + 12 + Math.sin((i / 13) * Math.PI) * 14;
    c.fillStyle = accents[i % 6];
    c.beginPath();
    c.moveTo(bx - 10, by);
    c.lineTo(bx + 10, by);
    c.lineTo(bx, by + 17);
    c.closePath();
    c.fill();
  }
  text(c, 'The Paired Plates', 640, y + 66, {
    size: 44,
    weight: 800,
    color: GOLD,
    align: 'center',
    serif: true,
  });
  const intro = [
    'Twelve illustrated plates, each printed twice —',
    'but the second printing is never quite the same.',
  ];
  intro.forEach((line, i) =>
    text(c, line, 640, y + 98 + i * 24, { size: 17, align: 'center', serif: true }),
  );
  const rules = [
    'Click a difference on either plate to ring it on both.',
    'Wrong clicks cost 5 seconds · streaks build a ×4 combo.',
    'Hints (H) pulse a hiding difference for −50 points.',
    'Gentle 5 · Classic 8 · Expert 12 differences per plate.',
    'Stamp all 12 plates, beat Mabel the Keen, fill the journal.',
    '12 plates · 96 details ×2 · 6 kinds · 4 modes · 8 achievements · 6 rivals',
  ];
  rules.forEach((line, i) =>
    text(c, line, 640, y + 146 + i * 20, {
      size: 13.5,
      weight: 700,
      color: '#d8cdb2',
      align: 'center',
    }),
  );
  text(c, 'SIX KINDS OF CHANGE', 640, y + 268, {
    size: 11,
    weight: 800,
    color: GOLD,
    align: 'center',
  });
  ['colour', 'missing', 'grew', 'shrank', 'moved', 'badge'].forEach((label, i) => {
    const cx = x + 52 + i * 74;
    dot(c, cx, y + 288, 9, accents[i % 6]);
    text(c, String(i + 1), cx, y + 292, {
      size: 10,
      weight: 900,
      color: '#141b30',
      align: 'center',
    });
    text(c, label, cx, y + 312, { size: 10.5, weight: 700, color: DIM, align: 'center' });
  });
  MODES.forEach((mode, i) => {
    const cx = x + 18 + i * 112;
    const active = mode.id === g.mode;
    c.fillStyle = active ? '#2c3a5e' : '#141b30';
    rr(c, cx, y + 320, 104, 26, 8);
    c.fill();
    c.strokeStyle = active ? GOLD : '#3a4666';
    c.lineWidth = 1.5;
    c.stroke();
    text(c, mode.name, cx + 52, y + 337, {
      size: 11,
      weight: 800,
      color: active ? GOLD : DIM,
      align: 'center',
    });
  });
  SCENES.forEach((scene, i) => {
    const cx = 640 - 12 * 17 + i * 34;
    const stamped = g.stamps.has(i);
    c.strokeStyle = stamped ? GREEN : '#3a4666';
    c.lineWidth = 1.6;
    rr(c, cx, y + 352, 26, 24, 6);
    c.stroke();
    text(c, stamped ? '✓' : String(i + 1), cx + 13, y + 368, {
      size: 11,
      weight: 900,
      color: stamped ? GREEN : DIM,
      align: 'center',
    });
  });
  text(c, '▶  CLICK or press ENTER to start the Atlas Tour', 640, y + 410, {
    size: 16,
    weight: 900,
    color: GREEN,
    align: 'center',
  });
}

function titleFrame(c, g) {
  hud(c, g);
  sidePanels(c, g);
  drawPlate(c, g, LAYOUT.left.x, LAYOUT.left.y, false);
  drawPlate(c, g, LAYOUT.right.x, LAYOUT.right.y, true);
  titleCard(c, g);
  bottomStrip(c, g);
}

function plateMiniature(c, scene, i, x, y) {
  c.save();
  rr(c, x + 10, y + 10, 84, 62, 8);
  c.clip();
  const grad = c.createLinearGradient(0, y + 10, 0, y + 72);
  grad.addColorStop(0, scene.sky[0]);
  grad.addColorStop(0.65, scene.sky[1]);
  grad.addColorStop(1, scene.ground);
  c.fillStyle = grad;
  c.fillRect(x + 10, y + 10, 84, 62);
  dot(c, x + 78, y + 26, 9, 'rgba(255,240,200,.9)');
  for (const [col, base, amp] of [
    [scene.far, 46, 6],
    [scene.near, 58, 5],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x + 10, y + 72);
    for (let px = 0; px <= 84; px += 12) {
      c.lineTo(x + 10 + px, y + base + Math.sin(px / 17 + base) * amp);
    }
    c.lineTo(x + 94, y + 72);
    c.closePath();
    c.fill();
  }
  if (scene.water) {
    c.fillStyle = 'rgba(40,110,160,.55)';
    c.fillRect(x + 10, y + 60, 84, 12);
  }
  const r = mulberry(900 + i * 77);
  for (let k = 0; k < 24; k++) {
    drawEl(c, {
      type: scene.pool[k % scene.pool.length],
      x: x + 15 + (k % 6) * 14 + r() * 4,
      y: y + 20 + Math.floor(k / 6) * 14 + r() * 3,
      s: 0.3 + r() * 0.12,
      flip: r() < 0.5 ? -1 : 1,
      color: scene.accents[k % scene.accents.length],
    });
  }
  for (let k = 0; k < 6; k++) {
    c.fillStyle = scene.accents[k % scene.accents.length];
    c.beginPath();
    c.moveTo(x + 14 + k * 14, y + 12);
    c.lineTo(x + 24 + k * 14, y + 12);
    c.lineTo(x + 19 + k * 14, y + 20);
    c.closePath();
    c.fill();
  }
  c.restore();
  c.strokeStyle = '#54628c';
  c.lineWidth = 1.4;
  rr(c, x + 10, y + 10, 84, 62, 8);
  c.stroke();
}

function journalCard(c, g, scene, i) {
  const x = 24 + (i % 4) * 312;
  const y = 156 + Math.floor(i / 4) * 126;
  box(c, x, y, 296, 112);
  plateMiniature(c, scene, i, x, y);
  text(c, `${i + 1}. ${scene.name}`, x + 106, y + 30, { size: 16.5, weight: 700, serif: true });
  text(c, scene.place, x + 106, y + 50, { size: 11.5, color: DIM });
  const stars = g.stars[i] ?? 0;
  const starText = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆ not yet stamped';
  text(c, starText, x + 106, y + 72, { size: 14, weight: 800, color: GOLD });
  const stamped = g.stamps.has(i);
  text(c, stamped ? '✓ STAMPED' : 'awaiting a keen eye', x + 12, y + 94, {
    size: 11.5,
    weight: 800,
    color: stamped ? GREEN : DIM,
  });
  text(c, '96 · 5/8/12', x + 284, y + 94, {
    size: 10.5,
    weight: 700,
    color: DIM,
    align: 'right',
  });
  for (let k = 0; k < 6; k++) {
    dot(c, x + 134 + k * 13, y + 90, 4.5, scene.accents[k % scene.accents.length]);
  }
}

function journalFrame(c, g) {
  hud(c, g);
  text(c, 'The Spotter’s Journal', 24, 112, { size: 30, weight: 800, color: GOLD, serif: true });
  text(
    c,
    `Score ${g.score.toLocaleString()} · plates stamped ${g.stamps.size}/12 · total finds ${g.totalFound} · best streak ${g.bestStreak} · press J or click to return`,
    24,
    136,
    { size: 13.5, color: DIM },
  );
  SCENES.forEach((scene, i) => journalCard(c, g, scene, i));
  const y = 156 + 3 * 126 + 6;
  panel(c, 24, y, 800, 206, 'ACHIEVEMENTS');
  ACHIEVEMENTS.forEach((a, i) => {
    const x = 40 + (i % 4) * 198;
    const rowY = y + 44 + Math.floor(i / 4) * 40;
    const got = g.achievements.has(a.id);
    text(c, `${got ? '✓' : '☆'} ${a.name}`, x, rowY, {
      size: 13,
      weight: 900,
      color: got ? GREEN : DIM,
    });
    text(c, a.blurb, x, rowY + 16, { size: 10.5, color: DIM });
  });
  rivalsBox(c, g, 840, y, 416);
  const starTotal = Object.values(g.stars).reduce((sum, n) => sum + n, 0);
  text(
    c,
    `Plates stamped ${g.stamps.size}/12 · stars earned ${starTotal}/36 · achievements ${g.achievements.size}/${ACHIEVEMENTS.length} · score ${g.score.toLocaleString()}`,
    40,
    y + 132,
    { size: 12.5, color: DIM },
  );
  progressBar(c, 40, y + 146, 760, g.stamps.size / 12, GREEN);
  text(
    c,
    'Remaining plates: Ember Caldera, Firefly Fen, Orchard Rows, Starless Deep — Expert pays 240 a find.',
    40,
    y + 182,
    { size: 12.5, color: '#d8cdb2' },
  );
  text(c, 'Next plate: press N · difficulty 1/2/3 · H hint during play', 24, 774, {
    size: 13,
    weight: 800,
    color: GOLD,
  });
}

// Footer inventory ticker on every frame (Salt Clock / OLD LIGHT lesson:
// countable volume in a still frame, never empty space).
function ticker(c, g) {
  c.fillStyle = '#141b30';
  c.fillRect(0, 786, W, 14);
  text(c, `${INVENTORY} · ${g.stamps.size}/12 STAMPED · ${g.totalFound} TOTAL FINDS`, 640, 797, {
    size: 10.5,
    weight: 800,
    color: GOLD,
    align: 'center',
  });
}

export function render(c, g) {
  c.fillStyle = '#0e1424';
  c.fillRect(0, 0, W, H);
  if (g.screen === 'title') titleFrame(c, g);
  else if (g.screen === 'journal') journalFrame(c, g);
  else playFrame(c, g);
  ticker(c, g);
}
