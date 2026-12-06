// scene.js — the two rooms of Gull Rock and everything you can click in them.
// A hotspot is { id, x, y, w, h, label, walkX, verb } in scene pixels (1280x640 scene area).
// The painter draws each scene from scratch every frame: gradients, rain, sea, lamp, furniture.

import { SCENE_LAMP, SCENE_COTTAGE } from './state.js';

export const SCENE_W = 1280;
export const SCENE_H = 640;
export const FLOOR_Y = 560;

// ---- hotspots ---------------------------------------------------------------

export function hotspotsFor(state) {
  if (state.scene === SCENE_LAMP) {
    const list = [
      { id: 'lamp', x: 560, y: 90, w: 160, h: 330, label: 'The great lamp', walkX: 640, verb: 'lamp' },
      { id: 'crank', x: 760, y: 330, w: 110, h: 130, label: 'Winding crank', walkX: 800, verb: 'crank' },
      { id: 'radio', x: 120, y: 380, w: 130, h: 110, label: 'Ship radio', walkX: 190, verb: 'radio' },
      { id: 'bram', x: 960, y: 210, w: 130, h: 330, label: 'Old Bram', walkX: 930, verb: 'bram' },
      { id: 'stairs', x: 60, y: 470, w: 120, h: 90, label: 'Stairs down', walkX: 120, verb: 'stairs' },
      { id: 'window', x: 1020, y: 60, w: 220, h: 200, label: 'Storm window', walkX: 1050, verb: 'window' },
    ];
    return list;
  }
  return [
    { id: 'drawer', x: 830, y: 330, w: 170, h: 150, label: 'Desk drawer', walkX: 900, verb: 'drawer' },
    { id: 'oil', x: 180, y: 180, w: 110, h: 120, label: 'Oil can', walkX: 235, verb: 'oil' },
    { id: 'matches', x: 560, y: 400, w: 100, h: 70, label: 'Matches', walkX: 610, verb: 'matches' },
    { id: 'fireplace', x: 1020, y: 300, w: 170, h: 220, label: 'Fireplace', walkX: 1060, verb: 'fireplace' },
    { id: 'stairsUp', x: 60, y: 470, w: 120, h: 90, label: 'Stairs up', walkX: 120, verb: 'stairsUp' },
    { id: 'chart', x: 380, y: 120, w: 150, h: 110, label: 'Sea chart', walkX: 455, verb: 'chart' },
  ];
}

// ---- helpers ----------------------------------------------------------------

function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function rain(ctx, t, seed) {
  ctx.save();
  ctx.strokeStyle = 'rgba(180,200,235,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 42; i++) {
    const x = ((i * 173 + seed * 97) % 1280 + t * 260) % 1280;
    const y = ((i * 89 + seed * 31) % 640 + t * 420) % 640;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 9, y + 26);
  }
  ctx.stroke();
  ctx.restore();
}

function seaAndRocks(ctx, t, lit) {
  // Restless sea through the windows, rocks below, foam breaking on them.
  const g = ctx.createLinearGradient(0, 330, 0, 470);
  g.addColorStop(0, lit ? '#274b63' : '#16283e');
  g.addColorStop(1, '#0a1424');
  ctx.fillStyle = g;
  ctx.fillRect(0, 330, 1280, 140);
  ctx.strokeStyle = 'rgba(190,215,245,0.35)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const y = 350 + r * 30 + Math.sin(x * 0.012 + t * 1.6 + r * 2.1) * 5;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Black rocks with white foam.
  ctx.fillStyle = '#0b0f18';
  ctx.beginPath();
  ctx.moveTo(0, 470); ctx.lineTo(180, 400); ctx.lineTo(330, 470); ctx.lineTo(520, 410);
  ctx.lineTo(700, 470); ctx.lineTo(900, 405); ctx.lineTo(1080, 470); ctx.lineTo(1280, 420);
  ctx.lineTo(1280, 470); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(180, 400); ctx.lineTo(330, 470); ctx.moveTo(520, 410); ctx.lineTo(700, 470);
  ctx.moveTo(900, 405); ctx.lineTo(1080, 470);
  ctx.stroke();
}

// ---- lamp room --------------------------------------------------------------

export function paintLampRoom(ctx, state) {
  const t = state.time;
  const lit = state.lampLit;
  // Night sky wall.
  vgrad(ctx, 0, 0, 1280, 640, [[0, lit ? '#1d2f4d' : '#0d1626'], [0.6, '#101c33'], [1, '#0a1220']]);
  // Big arched windows with the storm sea behind them.
  for (const wx of [180, 560, 940]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx, 470); ctx.lineTo(wx, 140);
    ctx.quadraticCurveTo(wx + 110, 30, wx + 220, 140);
    ctx.lineTo(wx + 220, 470); ctx.closePath(); ctx.clip();
    vgrad(ctx, wx, 40, 220, 430, [[0, '#1b3350'], [0.7, '#12233a'], [1, '#0a1424']]);
    seaAndRocks(ctx, t, lit);
    rain(ctx, t, wx);
    ctx.restore();
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(wx, 470); ctx.lineTo(wx, 140);
    ctx.quadraticCurveTo(wx + 110, 30, wx + 220, 140);
    ctx.lineTo(wx + 220, 470); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx + 110, 55); ctx.lineTo(wx + 110, 470); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx, 300); ctx.lineTo(wx + 220, 300); ctx.stroke();
  }
  // Wooden floor.
  vgrad(ctx, 0, 470, 1280, 170, [[0, '#4a3620'], [1, '#2c1e10']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 500; y < 640; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  for (let x = 90; x < 1280; x += 170) { ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x - 30, 640); ctx.stroke(); }

  paintStairs(ctx, 60, 470);
  paintRadio(ctx, 120, 380, state);
  paintLamp(ctx, state);
  paintCrank(ctx, state);
  paintBram(ctx, state);
  if (lit) paintBeam(ctx, state);
}

function paintStairs(ctx, x, y) {
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x, y, 120, 90);
  ctx.fillStyle = '#5a4023';
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 8, y + 10 + i * 20, 104 - i * 12, 12);
  ctx.fillStyle = '#d8c9a3';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('▼ down', x + 30, y + 84);
}

function paintRadio(ctx, x, y, state) {
  // Small table + ship radio with a green dial lamp.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x, y + 70, 130, 12);
  ctx.fillRect(x + 12, y + 82, 10, 50);
  ctx.fillRect(x + 108, y + 82, 10, 50);
  ctx.fillStyle = '#2e2113';
  ctx.fillRect(x + 8, y, 114, 72);
  ctx.strokeStyle = '#6b5326'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 8, y, 114, 72);
  ctx.fillStyle = state.radioHeard ? '#7ee2a0' : '#3f5a3a';
  ctx.beginPath(); ctx.arc(x + 40, y + 28, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a35a'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + 62 + i * 10, y + 18); ctx.lineTo(x + 62 + i * 10, y + 40); ctx.stroke(); }
  ctx.strokeStyle = '#8a8f96'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 110, y); ctx.lineTo(x + 128, y - 46); ctx.stroke();
  ctx.fillStyle = '#d8c9a3'; ctx.font = '13px Georgia, serif';
  ctx.fillText('RADIO', x + 34, y + 62);
}

function paintLamp(ctx, state) {
  const cx = 640, baseY = 470;
  // Brass pedestal.
  vgrad(ctx, cx - 70, 300, 140, 170, [[0, '#8a6f3c'], [0.5, '#5c4a26'], [1, '#3a2c14']]);
  ctx.fillStyle = '#2e2110';
  ctx.fillRect(cx - 84, 300, 168, 14);
  ctx.fillRect(cx - 84, 452, 168, 18);
  // Glass lens: dark and dead, or burning gold.
  const lit = state.lampLit;
  const g = ctx.createRadialGradient(cx, 195, 8, cx, 195, 95);
  if (lit) {
    g.addColorStop(0, '#fff6c8'); g.addColorStop(0.45, '#ffd34d'); g.addColorStop(1, 'rgba(255,170,40,0.15)');
  } else {
    g.addColorStop(0, '#3a4356'); g.addColorStop(0.6, '#232c3d'); g.addColorStop(1, 'rgba(20,28,44,0.2)');
  }
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, 195, 92, 0, Math.PI * 2); ctx.fill();
  // Lens ribs.
  ctx.strokeStyle = lit ? 'rgba(120,80,10,0.55)' : 'rgba(140,160,200,0.25)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.arc(cx, 195, 92, -0.5 + i * 0.32, 0.5 + i * 0.32); ctx.stroke();
  }
  ctx.strokeStyle = '#1c1408'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, 195, 92, 0, Math.PI * 2); ctx.stroke();
  // Brass cap and finial.
  ctx.fillStyle = '#6b5326';
  ctx.fillRect(cx - 60, 88, 120, 16);
  ctx.beginPath(); ctx.moveTo(cx, 60); ctx.lineTo(cx - 14, 88); ctx.lineTo(cx + 14, 88); ctx.closePath(); ctx.fill();
  // Oil gauge on the pedestal.
  ctx.fillStyle = '#14100a';
  ctx.fillRect(cx - 26, 340, 52, 60);
  ctx.fillStyle = state.lampFilled ? '#e8a83a' : '#241c10';
  ctx.fillRect(cx - 21, state.lampFilled ? 350 : 388, 42, state.lampFilled ? 45 : 7);
  ctx.fillStyle = '#d8c9a3'; ctx.font = '12px Georgia, serif';
  ctx.fillText('OIL', cx - 12, 420);
}

function paintCrank(ctx, state) {
  const cx = 815, cy = 395;
  ctx.fillStyle = '#4a3620';
  ctx.fillRect(cx - 42, cy + 20, 84, 60);
  ctx.strokeStyle = '#2c1e10'; ctx.lineWidth = 3;
  ctx.strokeRect(cx - 42, cy + 20, 84, 60);
  // Brass winding wheel.
  ctx.strokeStyle = state.mechanismWound ? '#d8b25a' : '#8a6f3c';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + (state.mechanismWound ? 0.6 : 0);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
    ctx.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8c9a3'; ctx.font = '13px Georgia, serif';
  ctx.fillText(state.mechanismWound ? 'WOUND ✓' : 'WIND ME', cx - 34, cy + 98);
}

function paintBram(ctx, state) {
  // Old keeper Bram by the window: grey beard, flat cap, oilskin coat, leaning on a stick.
  const x = 1025, y = FLOOR_Y;
  ctx.save();
  ctx.translate(x, y);
  // Stick.
  ctx.strokeStyle = '#5a4023'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(58, -150); ctx.lineTo(66, 0); ctx.stroke();
  // Coat.
  ctx.fillStyle = '#3d4a3a';
  ctx.beginPath();
  ctx.moveTo(-28, 0); ctx.lineTo(-24, -150); ctx.quadraticCurveTo(0, -172, 26, -150);
  ctx.lineTo(30, 0); ctx.closePath(); ctx.fill();
  // Beard + face.
  ctx.fillStyle = '#e8dcc8';
  ctx.beginPath(); ctx.arc(2, -178, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d0c0';
  ctx.beginPath(); ctx.moveTo(-12, -172); ctx.quadraticCurveTo(2, -138, 16, -172); ctx.closePath(); ctx.fill();
  // Cap.
  ctx.fillStyle = '#2c3430';
  ctx.beginPath(); ctx.arc(2, -190, 16, Math.PI, 0); ctx.fill();
  ctx.fillRect(-14, -192, 32, 6);
  // Eyes.
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-6, -182, 3, 3); ctx.fillRect(7, -182, 3, 3);
  ctx.restore();
  if (state.talkedBram) {
    ctx.fillStyle = 'rgba(216,201,163,0.9)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('“Ask me about the drawer.”', x - 60, y - 215);
  }
}

function paintBeam(ctx, state) {
  // The lit lamp throws a slow-sweeping beam across the night sea.
  const cx = 640, cy = 195;
  const a = state.beamAngle;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * 700, cy + Math.sin(a) * 300);
  g.addColorStop(0, 'rgba(255,220,120,0.55)');
  g.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a - 0.16) * 700, cy + Math.sin(a - 0.16) * 300);
  ctx.lineTo(cx + Math.cos(a + 0.16) * 700, cy + Math.sin(a + 0.16) * 300);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.3 * Math.sin(state.time * 3);
  ctx.fillStyle = '#ffe9a0';
  ctx.beginPath(); ctx.arc(cx, cy, 100, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---- cottage ----------------------------------------------------------------

export function paintCottage(ctx, state) {
  const t = state.time;
  // Warm plaster walls and rug.
  vgrad(ctx, 0, 0, 1280, 640, [[0, '#5a4630'], [0.6, '#4a3826'], [1, '#33241a']]);
  ctx.fillStyle = '#6b4f33';
  ctx.fillRect(0, 0, 1280, 26);
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath(); ctx.ellipse(640, 600, 420, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a35a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 600, 420, 34, 0, 0, Math.PI * 2); ctx.stroke();
  // Window with rain.
  ctx.fillStyle = '#101c33';
  ctx.fillRect(180, 90, 200, 180);
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 10; ctx.strokeRect(180, 90, 200, 180);
  ctx.beginPath(); ctx.moveTo(280, 90); ctx.lineTo(280, 270); ctx.moveTo(180, 180); ctx.lineTo(380, 180); ctx.stroke();
  rain(ctx, t, 7);
  // Sea chart on the wall.
  ctx.save();
  ctx.translate(455, 175); ctx.rotate(-0.03);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-75, -55, 150, 110);
  ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 3; ctx.strokeRect(-75, -55, 150, 110);
  ctx.strokeStyle = '#2e5a7a'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-60, 30); ctx.quadraticCurveTo(-10, -20, 60, -30); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-60, 40); ctx.lineTo(60, 40); ctx.stroke();
  ctx.fillStyle = '#a33b2e';
  ctx.beginPath(); ctx.arc(20, -8, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c1c'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('GULL ROCK', -45, -38);
  ctx.restore();
  // Shelf with the oil can.
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(160, 300, 150, 12);
  if (!state.oilTaken) paintOilCan(ctx, 205, 295);
  // Table with matches.
  ctx.fillStyle = '#4a3620';
  ctx.fillRect(520, 460, 190, 14);
  ctx.fillRect(535, 474, 12, 86); ctx.fillRect(683, 474, 12, 86);
  if (!state.matchesTaken) paintMatches(ctx, 590, 448);
  // Desk with the drawer.
  ctx.fillStyle = '#3d2a16';
  ctx.fillRect(820, 380, 190, 100);
  ctx.fillRect(830, 480, 12, 80); ctx.fillRect(988, 480, 12, 80);
  ctx.fillStyle = state.drawerOpen ? '#241a10' : '#5a4023';
  ctx.fillRect(845, 400, 140, 60);
  ctx.strokeStyle = '#2c1e10'; ctx.lineWidth = 3; ctx.strokeRect(845, 400, 140, 60);
  ctx.fillStyle = '#c9a35a';
  ctx.beginPath(); ctx.arc(915, 430, 7, 0, Math.PI * 2); ctx.fill();
  if (state.drawerOpen && !state.crankTaken) paintCrankHandle(ctx, 880, 415);
  if (!state.drawerOpen) {
    ctx.fillStyle = '#d8c9a3'; ctx.font = '13px Georgia, serif';
    ctx.fillText(state.hasDrawerKey ? 'key fits…' : 'locked', 885, 392);
  }
  // Fireplace with embers.
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(1010, 300, 190, 220);
  ctx.fillStyle = '#1c1210';
  ctx.fillRect(1040, 400, 130, 120);
  ctx.fillStyle = '#e8a83a';
  for (let i = 0; i < 5; i++) {
    const flick = Math.sin(t * 5 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.ellipse(1075 + i * 12, 490 + flick * 0.4, 8, 14 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6b4f33'; ctx.fillRect(1000, 285, 210, 18);
  paintStairs(ctx, 60, 470);
  ctx.fillStyle = '#d8c9a3'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('▲ up', 92, 554);
}

function paintOilCan(ctx, x, y) {
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + 46, y); ctx.lineTo(x + 46, y - 34);
  ctx.quadraticCurveTo(x + 23, y - 48, x, y - 34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a5514'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 46, y - 30); ctx.lineTo(x + 62, y - 44); ctx.stroke();
  ctx.fillStyle = '#8a6f3c'; ctx.fillRect(x + 16, y - 52, 14, 10);
}

function paintMatches(ctx, x, y) {
  ctx.fillStyle = '#d8b25a';
  ctx.fillRect(x, y, 52, 12);
  ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 52, 12);
  ctx.fillStyle = '#a33b2e';
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 6 + i * 11, y - 6, 5, 6);
}

function paintCrankHandle(ctx, x, y) {
  ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y); ctx.lineTo(x + 40, y + 18); ctx.stroke();
  ctx.fillStyle = '#5c4a26'; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
}
