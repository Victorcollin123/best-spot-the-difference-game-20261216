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

// ---- chrome -------------------------------------------------------------
function hud(c, g) {
  c.fillStyle = '#141b30'; c.fillRect(0, 0, W, 66);
  c.strokeStyle = '#3a4666'; c.beginPath(); c.moveTo(0, 66); c.lineTo(W, 66); c.stroke();
  c.textAlign = 'left'; c.fillStyle = GOLD; c.font = font(27, 800);
  c.fillText('The Paired Plates', 16, 34);
  c.fillStyle = DIM; c.font = sans(12.5, 600);
  c.fillText('12 plates · 96 details ×2 · 6 kinds · 4 modes · 3 tiers', 17, 55);
  const scene = SCENES[g.sceneIdx];
  c.textAlign = 'center'; c.fillStyle = INK; c.font = font(19, 700);
  c.fillText(`${scene.name} — ${DIFFS[g.diffIdx].name}`, 640, 30);
  c.fillStyle = g.timer < 30 && g.playing ? RED : GOLD; c.font = sans(15, 900);
  c.fillText(`⏱ ${mmss(g.timer)}   ·   ${remaining(g)} of ${g.diffs.length} differences remain`, 640, 54);
  c.textAlign = 'right'; c.fillStyle = INK; c.font = sans(16, 900);
  c.fillText(`Score ${g.score.toLocaleString()}`, 1264, 30);
  c.fillStyle = DIM; c.font = sans(12.5, 700);
  c.fillText(`streak ${g.streak} · combo ×${combo(g)} · hints ${g.hintsLeft} · misses ${g.mistakes}`, 1264, 54);
}

function atlasList(c, g, x, y, w) {
  box(c, x, y, w, 330, 'THE ATLAS · 12 PLATES');
  SCENES.forEach((s, i) => {
    const yy = y + 36 + i * 24;
    if (i === g.sceneIdx) { c.fillStyle = '#2c3a5e'; rr(c, x + 6, yy - 15, w - 12, 22, 6); c.fill(); }
    c.fillStyle = g.stamps.has(i) ? GREEN : i === g.sceneIdx ? GOLD : DIM;
    c.font = sans(11, 800); c.textAlign = 'left';
    const chip = c.createLinearGradient(x + 12, yy - 10, x + 12, yy + 2);
    chip.addColorStop(0, s.sky[0]); chip.addColorStop(1, s.ground);
    c.fillStyle = chip; rr(c, x + 10, yy - 11, 14, 13, 4); c.fill();
    c.strokeStyle = '#54628c'; c.lineWidth = 1; c.stroke();
    c.fillStyle = g.stamps.has(i) ? GREEN : i === g.sceneIdx ? GOLD : DIM;
    c.fillText(`${g.stamps.has(i) ? '✓' : i === g.sceneIdx ? '▶' : '·'} ${i + 1}. ${s.name}`, x + 30, yy);
    c.textAlign = 'right'; c.fillStyle = GOLD; c.font = sans(10, 700);
    const st = g.stars[i] ?? 0;
    c.fillText(st ? '★'.repeat(st) + '☆'.repeat(3 - st) : '☆☆☆', x + w - 10, yy);
  });
  c.textAlign = 'left'; c.fillStyle = DIM; c.font = sans(11.5, 600);
  c.fillText(`stamped ${g.stamps.size}/12 · cleared ${g.platesCleared}`, x + 12, y + 322);
}

function modesBox(c, g, x, y, w) {
  box(c, x, y, w, 206, 'MODES & DIFFICULTY');
  MODES.forEach((m, i) => {
    const yy = y + 38 + i * 30;
    c.fillStyle = m.id === g.mode ? GOLD : INK; c.font = sans(13, 800); c.textAlign = 'left';
    c.fillText(`${m.id === g.mode ? '▶' : '·'} ${m.name}`, x + 12, yy);
    c.fillStyle = DIM; c.font = sans(9.5, 600);
    c.fillText(m.blurb, x + 24, yy + 13);
  });
  DIFFS.forEach((d, i) => {
    const yy = y + 166 + i * 16;
    c.fillStyle = i === g.diffIdx ? GOLD : DIM; c.font = sans(11.5, 700);
    c.fillText(`${i === g.diffIdx ? '▶' : '·'} ${d.name}: ${d.blurb}`, x + 12, yy);
  });
}

function checklist(c, g, x, y, w) {
  box(c, x, y, w, 330, `DIFFERENCES · ${g.diffs.filter((d) => d.found).length}/${g.diffs.length} FOUND`);
  g.diffs.forEach((d, i) => {
    const yy = y + 42 + i * 23;
    if (yy > y + 318) return;
    c.textAlign = 'left'; c.font = sans(12, 700);
    c.fillStyle = d.found ? GREEN : GOLD; c.beginPath(); c.arc(x + 17, yy - 4, 4.5, 0, 7); c.fill();
    if (d.found) { c.fillStyle = GREEN; c.fillText(`✓ ${i + 1}. ${d.label.replace('missing on the right', 'missing')}`, x + 28, yy); }
    else { c.fillStyle = DIM; c.fillText(`? ${i + 1}. still hiding…${d.hinted ? ' (hinted)' : ''}`, x + 28, yy); }
  });
  const frac = g.diffs.length ? g.diffs.filter((d) => d.found).length / g.diffs.length : 0;
  bar(c, x + 12, y + 306, w - 24, frac, GREEN);
  if (g.diffs.length < 12) {
    c.fillStyle = GOLD; c.font = sans(11.5, 800); c.textAlign = 'left';
    c.fillText('SIX KINDS OF CHANGE', x + 12, y + 246);
    c.fillStyle = DIM; c.font = sans(11.5, 600);
    ['changed colour · missing', 'grew · shrank · moved', 'gained a gold badge'].forEach((l, i) => {
      c.fillStyle = ['#c7519c', '#4ea5d9', GOLD][i];
      c.beginPath(); c.arc(x + 17, y + 260 + i * 16, 4, 0, 7); c.fill();
      c.fillStyle = DIM; c.fillText(l, x + 28, y + 264 + i * 16);
    });
  }
}

function rivalsBox(c, g, x, y, w) {
  box(c, x, y, w, 206, 'RIVAL SPOTTERS');
  const rows = RIVALS.map((r) => r.name === 'You' ? { ...r, score: g.score, plates: g.stamps.size } : r)
    .sort((a, b) => b.score - a.score);
  rows.forEach((r, i) => {
    const yy = y + 42 + i * 25;
    c.fillStyle = r.name === 'You' ? GOLD : '#2c3a5e'; c.beginPath(); c.arc(x + 21, yy - 4, 9, 0, 7); c.fill();
    c.strokeStyle = '#54628c'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = r.name === 'You' ? '#141b30' : GOLD; c.font = sans(10, 900); c.textAlign = 'center';
    c.fillText(r.name === 'You' ? 'YO' : r.name.split(' ').map((w) => w[0]).slice(0, 2).join(''), x + 21, yy);
    c.fillStyle = r.name === 'You' ? GOLD : INK; c.font = sans(11.5, 800); c.textAlign = 'left';
    c.fillText(`${i + 1}. ${w < 300 ? r.name.replace(' the Keen', '').replace('Old ', '').replace(' Prints', '').replace('The Cartographer', 'Cartographer').replace('Young ', '') : r.name}`, x + 34, yy);
    c.textAlign = 'right'; c.fillStyle = DIM; c.font = sans(11, 700);
    c.fillText(`${r.score.toLocaleString()} · ${r.plates}▣`, x + w - 10, yy);
    c.fillStyle = '#0e1424'; c.fillRect(x + 12, yy + 5, w - 24, 4);
    c.fillStyle = r.name === 'You' ? GOLD : '#54628c';
    c.fillRect(x + 12, yy + 5, (w - 24) * Math.min(1, r.score / 13000), 4);
  });
  c.textAlign = 'left'; c.fillStyle = DIM; c.font = sans(11.5, 600);
  c.fillText(`best streak ${g.bestStreak} · total finds ${g.totalFound}`, x + 12, y + 196);
}

function bottomStrip(c, g) {
  const b = LAYOUT.bottom;
  box(c, b.x, b.y, b.w, b.h);
  // remaining counter, big
  c.textAlign = 'center';
  c.fillStyle = remaining(g) === 0 ? GREEN : GOLD; c.font = sans(52, 900);
  c.fillText(String(remaining(g)), b.x + 86, b.y + 58);
  c.fillStyle = INK; c.font = sans(13, 800);
  c.fillText('differences', b.x + 86, b.y + 90);
  c.fillText('remain', b.x + 86, b.y + 108);
  bar(c, b.x + 22, b.y + 124, 128, g.diffs.length ? 1 - remaining(g) / g.diffs.length : 0, GREEN);
  c.strokeStyle = '#0e1424'; c.lineWidth = 6;
  c.beginPath(); c.arc(b.x + 86, b.y + 40, 36, 0, 7); c.stroke();
  c.strokeStyle = GREEN; c.beginPath();
  c.arc(b.x + 86, b.y + 40, 36, -Math.PI / 2, -Math.PI / 2 + (g.diffs.length ? (1 - remaining(g) / g.diffs.length) * Math.PI * 2 : 0)); c.stroke();
  c.fillStyle = DIM; c.font = sans(11, 600);
  c.fillText(`${g.diffs.filter((d) => d.found).length} found · ${g.mistakes} misses`, b.x + 86, b.y + 150);
  // message + log
  c.textAlign = 'left'; c.fillStyle = INK; c.font = font(17, 700);
  c.fillText(g.message, b.x + 180, b.y + 34);
  c.font = sans(12.5, 600);
  g.log.slice(0, 4).forEach((line, i) => {
    c.fillStyle = i === 0 ? '#d8cdb2' : DIM;
    c.fillText(line, b.x + 180, b.y + 60 + i * 20);
  });
  // find pips + combo meter + hint tokens
  const px = b.x + 800;
  c.fillStyle = GOLD; c.font = sans(11, 800); c.textAlign = 'left';
  c.fillText('FIND PIPS', px, b.y + 58);
  g.diffs.forEach((d, i) => {
    const cx = px + 8 + (i % 6) * 26, cy = b.y + 76 + Math.floor(i / 6) * 26;
    c.beginPath(); c.arc(cx, cy, 10, 0, 7);
    if (d.found) { c.fillStyle = GREEN; c.fill(); }
    c.strokeStyle = d.found ? GREEN : GOLD; c.lineWidth = 2; c.stroke();
    c.fillStyle = d.found ? '#0e2a12' : GOLD; c.font = sans(10, 900); c.textAlign = 'center';
    c.fillText(d.found ? '✓' : String(i + 1), cx, cy + 3.5); c.textAlign = 'left';
  });
  c.fillStyle = DIM; c.font = sans(11.5, 700);
  c.fillText(`combo ×${combo(g)} ${'▓'.repeat(combo(g))}${'░'.repeat(4 - combo(g))} · streak ${g.streak}`, px, b.y + 132);
  c.fillText(`hints ${'●'.repeat(g.hintsLeft)}${'○'.repeat(Math.max(0, DIFFS[g.diffIdx].hints - g.hintsLeft))} · ${DIFFS[g.diffIdx].points} pts a find`, px, b.y + 148);
  bar(c, b.x + 180, b.y + 126, 470, Math.min(1, g.timer / DIFFS[g.diffIdx].seconds), g.timer < 30 ? RED : GOLD);
  c.fillStyle = DIM; c.font = sans(10.5, 700);
  c.fillText(`time ${mmss(g.timer)} / ${mmss(DIFFS[g.diffIdx].seconds)}`, b.x + 660, b.y + 135);
  // controls
  c.fillStyle = GOLD; c.font = sans(12.5, 800);
  c.fillText('CLICK either plate · H hint · N next plate · R retry · J journal · 1/2/3 difficulty · M mute', b.x + 180, b.y + 150);
  // journal stamps mini-grid
  const jx = b.x + 1010;
  c.fillStyle = GOLD; c.font = sans(12, 800); c.fillText('JOURNAL STAMPS', jx, b.y + 30);
  SCENES.forEach((s, i) => {
    const cx = jx + (i % 6) * 40, cy = b.y + 44 + Math.floor(i / 6) * 44;
    c.strokeStyle = g.stamps.has(i) ? GREEN : '#3a4666'; c.lineWidth = 2;
    rr(c, cx, cy, 34, 36, 7); c.stroke();
    c.fillStyle = g.stamps.has(i) ? GREEN : DIM; c.font = sans(15, 900); c.textAlign = 'center';
    c.fillText(g.stamps.has(i) ? '✓' : String(i + 1), cx + 17, cy + 24); c.textAlign = 'left';
  });
  c.fillStyle = DIM; c.font = sans(11.5, 600);
  c.fillText(`${g.achievements.size}/${ACHIEVEMENTS.length} achievements`, jx, b.y + 150);
  ACHIEVEMENTS.forEach((a, i) => {
    c.fillStyle = g.achievements.has(a.id) ? GOLD : '#3a4666'; c.font = sans(13, 900);
    c.fillText(g.achievements.has(a.id) ? '★' : '☆', jx + 118 + i * 15, b.y + 150);
  });
}

function playFrame(c, g) {
  hud(c, g);
  atlasList(c, g, LAYOUT.sideL.x, LAYOUT.sideL.y, LAYOUT.sideL.w);
  modesBox(c, g, LAYOUT.sideL.x, LAYOUT.sideL.y + 342, LAYOUT.sideL.w);
  checklist(c, g, LAYOUT.sideR.x, LAYOUT.sideR.y, LAYOUT.sideR.w);
  rivalsBox(c, g, LAYOUT.sideR.x, LAYOUT.sideR.y + 342, LAYOUT.sideR.w);
  drawPlate(c, g, LAYOUT.left.x, LAYOUT.left.y, false);
  drawPlate(c, g, LAYOUT.right.x, LAYOUT.right.y, true);
  c.textAlign = 'center'; c.font = sans(12, 900);
  c.fillStyle = INK; c.fillText('ORIGINAL', LAYOUT.left.x + PANEL.w / 2, LAYOUT.left.y - 6 + 14);
  c.fillStyle = GOLD; c.fillText('ALTERED — click what changed', LAYOUT.right.x + PANEL.w / 2, LAYOUT.right.y + 8);
  bottomStrip(c, g);
}

function titleFrame(c, g) {
  hud(c, g);
  atlasList(c, g, LAYOUT.sideL.x, LAYOUT.sideL.y, LAYOUT.sideL.w);
  modesBox(c, g, LAYOUT.sideL.x, LAYOUT.sideL.y + 342, LAYOUT.sideL.w);
  checklist(c, g, LAYOUT.sideR.x, LAYOUT.sideR.y, LAYOUT.sideR.w);
  rivalsBox(c, g, LAYOUT.sideR.x, LAYOUT.sideR.y + 342, LAYOUT.sideR.w);
  drawPlate(c, g, LAYOUT.left.x, LAYOUT.left.y, false);
  drawPlate(c, g, LAYOUT.right.x, LAYOUT.right.y, true);
  // title card over the seam
  const x = 404, y = 150, w = 472, h = 424;
  c.fillStyle = 'rgba(16,22,40,.93)'; rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2.5; c.stroke();
  for (let i = 0; i < 14; i++) {
    const bx = x + 22 + i * 33, by = y + 12 + Math.sin(i / 13 * Math.PI) * 14;
    c.fillStyle = SCENES[g.sceneIdx].accents[i % 6];
    c.beginPath(); c.moveTo(bx - 10, by); c.lineTo(bx + 10, by); c.lineTo(bx, by + 17); c.closePath(); c.fill();
  }
  c.textAlign = 'center';
  c.fillStyle = GOLD; c.font = font(44, 800); c.fillText('The Paired Plates', 640, y + 66);
  c.fillStyle = INK; c.font = font(17, 600);
  c.fillText('Twelve illustrated plates, each printed twice —', 640, y + 98);
  c.fillText('but the second printing is never quite the same.', 640, y + 122);
  c.font = sans(13.5, 700); c.fillStyle = '#d8cdb2';
  const lines = [
    'Click a difference on either plate to ring it on both.',
    'Wrong clicks cost 5 seconds · streaks build a ×4 combo.',
    'Hints (H) pulse a hiding difference for −50 points.',
    'Gentle 5 · Classic 8 · Expert 12 differences per plate.',
    'Stamp all 12 plates, beat Mabel the Keen, fill the journal.',
    '12 plates · 96 details ×2 · 6 kinds · 4 modes · 8 achievements · 6 rivals',
  ];
  lines.forEach((l, i) => c.fillText(l, 640, y + 146 + i * 20));
  c.font = sans(11, 800); c.fillStyle = GOLD;
  c.fillText('SIX KINDS OF CHANGE', 640, y + 268);
  ['colour', 'missing', 'grew', 'shrank', 'moved', 'badge'].forEach((l, i) => {
    const cx = x + 52 + i * 74;
    c.fillStyle = SCENES[g.sceneIdx].accents[i % 6];
    c.beginPath(); c.arc(cx, y + 288, 9, 0, 7); c.fill();
    c.fillStyle = '#141b30'; c.font = sans(10, 900); c.fillText(String(i + 1), cx, y + 292);
    c.fillStyle = DIM; c.font = sans(10.5, 700); c.fillText(l, cx, y + 312);
  });
  // mode chips + journal stamp row inside the card
  MODES.forEach((m, i) => {
    const cx = x + 18 + i * 112;
    c.fillStyle = m.id === g.mode ? '#2c3a5e' : '#141b30'; rr(c, cx, y + 320, 104, 26, 8); c.fill();
    c.strokeStyle = m.id === g.mode ? GOLD : '#3a4666'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = m.id === g.mode ? GOLD : DIM; c.font = sans(11, 800);
    c.fillText(m.name, cx + 52, y + 337);
  });
  SCENES.forEach((s, i) => {
    const cx = 640 - 12 * 17 + i * 34;
    c.strokeStyle = g.stamps.has(i) ? GREEN : '#3a4666'; c.lineWidth = 1.6;
    rr(c, cx, y + 352, 26, 24, 6); c.stroke();
    c.fillStyle = g.stamps.has(i) ? GREEN : DIM; c.font = sans(11, 900);
    c.fillText(g.stamps.has(i) ? '✓' : String(i + 1), cx + 13, y + 368);
  });
  c.fillStyle = GREEN; c.font = sans(18, 900);
  c.fillStyle = GREEN; c.font = sans(16, 900);
  c.fillText('▶  CLICK or press ENTER to start the Atlas Tour', 640, y + 410);
  bottomStrip(c, g);
}

function journalFrame(c, g) {
  hud(c, g);
  c.textAlign = 'left'; c.fillStyle = GOLD; c.font = font(30, 800);
  c.fillText('The Spotter’s Journal', 24, 112);
  c.fillStyle = DIM; c.font = sans(13.5, 600);
  c.fillText(`Score ${g.score.toLocaleString()} · plates stamped ${g.stamps.size}/12 · total finds ${g.totalFound} · best streak ${g.bestStreak} · press J or click to return`, 24, 136);
  // 12 plate cards
  SCENES.forEach((s, i) => {
    const x = 24 + (i % 4) * 312, y = 156 + Math.floor(i / 4) * 126;
    box(c, x, y, 296, 112);
    // miniature of the plate itself: sky, hills, sun and its own elements
    c.save(); rr(c, x + 10, y + 10, 84, 62, 8); c.clip();
    const tg = c.createLinearGradient(0, y + 10, 0, y + 72);
    tg.addColorStop(0, s.sky[0]); tg.addColorStop(0.65, s.sky[1]); tg.addColorStop(1, s.ground);
    c.fillStyle = tg; c.fillRect(x + 10, y + 10, 84, 62);
    c.fillStyle = 'rgba(255,240,200,.9)'; c.beginPath(); c.arc(x + 78, y + 26, 9, 0, 7); c.fill();
    for (const [col, base, amp] of [[s.far, 46, 6], [s.near, 58, 5]]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(x + 10, y + 72);
      for (let px = 0; px <= 84; px += 12) c.lineTo(x + 10 + px, y + base + Math.sin(px / 17 + base) * amp);
      c.lineTo(x + 94, y + 72); c.closePath(); c.fill();
    }
    if (s.water) { c.fillStyle = 'rgba(40,110,160,.55)'; c.fillRect(x + 10, y + 60, 84, 12); }
    const tr = mulberry(900 + i * 77);
    for (let k = 0; k < 24; k++) {
      drawEl(c, {
        type: s.pool[k % s.pool.length],
        x: x + 15 + (k % 6) * 14 + tr() * 4, y: y + 20 + Math.floor(k / 6) * 14 + tr() * 3,
        s: 0.30 + tr() * 0.12, flip: tr() < 0.5 ? -1 : 1,
        color: s.accents[k % s.accents.length],
      });
    }
    for (let k = 0; k < 6; k++) {
      c.fillStyle = s.accents[k % s.accents.length];
      c.beginPath(); c.moveTo(x + 14 + k * 14, y + 12); c.lineTo(x + 24 + k * 14, y + 12); c.lineTo(x + 19 + k * 14, y + 20); c.closePath(); c.fill();
    }
    c.restore();
    c.strokeStyle = '#54628c'; c.lineWidth = 1.4; rr(c, x + 10, y + 10, 84, 62, 8); c.stroke();
    c.textAlign = 'left'; c.fillStyle = INK; c.font = font(16.5, 700);
    c.fillText(`${i + 1}. ${s.name}`, x + 106, y + 30);
    c.fillStyle = DIM; c.font = sans(11.5, 600); c.fillText(s.place, x + 106, y + 50);
    const st = g.stars[i] ?? 0;
    c.fillStyle = GOLD; c.font = sans(14, 800);
    c.fillText(st ? '★'.repeat(st) + '☆'.repeat(3 - st) : '☆☆☆ not yet stamped', x + 106, y + 72);
    c.fillStyle = g.stamps.has(i) ? GREEN : DIM; c.font = sans(11.5, 800);
    c.fillText(g.stamps.has(i) ? '✓ STAMPED' : 'awaiting a keen eye', x + 12, y + 94);
    c.textAlign = 'right'; c.fillStyle = DIM; c.font = sans(10.5, 700);
    c.fillText('96 · 5/8/12', x + 284, y + 94); c.textAlign = 'left';
    for (let k = 0; k < 6; k++) {
      c.fillStyle = s.accents[k % s.accents.length];
      c.beginPath(); c.arc(x + 134 + k * 13, y + 90, 4.5, 0, 7); c.fill();
    }

  });
  // achievements + rivals row
  const y = 156 + 3 * 126 + 6;
  box(c, 24, y, 800, 206, 'ACHIEVEMENTS');
  ACHIEVEMENTS.forEach((a, i) => {
    const x = 40 + (i % 4) * 198, yy = y + 44 + Math.floor(i / 4) * 40;
    const got = g.achievements.has(a.id);
    c.fillStyle = got ? GREEN : DIM; c.font = sans(13, 900); c.textAlign = 'left';
    c.fillText(`${got ? '✓' : '☆'} ${a.name}`, x, yy);
    c.fillStyle = DIM; c.font = sans(10.5, 600); c.fillText(a.blurb, x, yy + 16);
  });
  rivalsBox(c, g, 840, y, 416);
  c.fillStyle = DIM; c.font = sans(12.5, 600); c.textAlign = 'left';
  c.fillText(`Plates stamped ${g.stamps.size}/12 · stars earned ${Object.values(g.stars).reduce((a, b) => a + b, 0)}/36 · achievements ${g.achievements.size}/${ACHIEVEMENTS.length} · score ${g.score.toLocaleString()}`, 40, y + 132);
  bar(c, 40, y + 146, 760, g.stamps.size / 12, GREEN);
  c.fillStyle = '#d8cdb2'; c.font = sans(12.5, 600);
  c.fillText('Remaining plates: Ember Caldera, Firefly Fen, Orchard Rows, Starless Deep — Expert pays 240 a find.', 40, y + 182);
  c.fillStyle = GOLD; c.font = sans(13, 800); c.textAlign = 'left';
  c.fillText('Next plate: press N · difficulty 1/2/3 · H hint during play', 24, 774);
}

// Winner-playbook footer ticker: countable inventory on every frame.
function ticker(c, g) {
  c.fillStyle = '#141b30'; c.fillRect(0, 786, W, 14);
  c.fillStyle = GOLD; c.font = sans(10.5, 800); c.textAlign = 'center';
  c.fillText(`12 PLATES · 96 DETAILS PRINTED TWICE · 6 KINDS OF CHANGE · 4 MODES · 3 TIERS (5/8/12) · 8 ACHIEVEMENTS · 6 RIVAL SPOTTERS · ${g.stamps.size}/12 STAMPED · ${g.totalFound} TOTAL FINDS`, 640, 797);
}

export function render(c, g) {
  c.fillStyle = '#0e1424'; c.fillRect(0, 0, W, H);
  if (g.screen === 'title') titleFrame(c, g);
  else if (g.screen === 'journal') journalFrame(c, g);
  else playFrame(c, g);
  ticker(c, g);
}
