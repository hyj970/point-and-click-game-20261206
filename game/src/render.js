// render.js — draws Mara, the hotspot sparkles, and the whole bottom UI:
// dialogue box, narrator caption, inventory strip, title and ending overlays.

import { FLOOR_Y, SCENE_H } from './scene.js';
import { ITEMS } from './state.js';

export const UI_TOP = SCENE_H; // 640
export const UI_H = 160;

// ---- Mara -------------------------------------------------------------------

export function drawMara(ctx, state) {
  const x = state.maraX;
  const y = FLOOR_Y;
  const bob = state.walking ? Math.sin(state.time * 14) * 3 : Math.sin(state.time * 2) * 1.2;
  const dir = state.maraFacing;
  ctx.save();
  ctx.translate(x, y + bob * 0.3);
  ctx.scale(dir, 1);
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Yellow oilskin coat — Mara's silhouette.
  ctx.fillStyle = '#d8a92e';
  ctx.beginPath();
  ctx.moveTo(-20, 0); ctx.lineTo(-17, -96); ctx.quadraticCurveTo(0, -112, 18, -96);
  ctx.lineTo(21, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b98a1e';
  ctx.fillRect(-20, -52, 40, 6);
  // Hooded head.
  ctx.fillStyle = '#d8a92e';
  ctx.beginPath(); ctx.arc(0, -118, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath(); ctx.arc(4, -116, 11, 0, Math.PI * 2); ctx.fill();
  // Dark hair bun.
  ctx.fillStyle = '#2c1e10';
  ctx.beginPath(); ctx.arc(-4, -130, 7, 0, Math.PI * 2); ctx.fill();
  // Lantern in her hand, warm glow.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(20, -66, 4, 18);
  const glow = ctx.createRadialGradient(28, -52, 2, 28, -52, 34);
  glow.addColorStop(0, 'rgba(255,210,110,0.85)');
  glow.addColorStop(1, 'rgba(255,210,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(28, -52, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.fillRect(23, -60, 10, 16);
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 2;
  ctx.strokeRect(23, -60, 10, 16);
  // Legs stepping while she walks.
  ctx.fillStyle = '#2c1e10';
  const step = state.walking ? Math.sin(state.time * 14) * 7 : 0;
  ctx.fillRect(-10, -8, 7, 10 + step);
  ctx.fillRect(4, -8, 7, 10 - step);
  ctx.restore();
}

// ---- hotspot sparkles --------------------------------------------------------

export function drawHotspots(ctx, state, hotspots, hoverId) {
  for (const h of hotspots) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const pulse = 0.55 + 0.35 * Math.sin(state.time * 3 + h.x);
    const hovered = h.id === hoverId;
    ctx.save();
    ctx.globalAlpha = hovered ? 1 : pulse;
    ctx.strokeStyle = hovered ? '#ffe9a0' : 'rgba(255,233,160,0.75)';
    ctx.lineWidth = hovered ? 3 : 2;
    // Small diamond sparkle at the hotspot's centre-top, plus a soft ring.
    ctx.beginPath(); ctx.arc(cx, h.y + 16, hovered ? 12 : 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = hovered ? '#ffe9a0' : 'rgba(255,233,160,0.85)';
    ctx.beginPath();
    ctx.moveTo(cx, h.y + 6); ctx.lineTo(cx + 4, h.y + 16); ctx.lineTo(cx, h.y + 26); ctx.lineTo(cx - 4, h.y + 16);
    ctx.closePath(); ctx.fill();
    if (hovered) {
      ctx.strokeStyle = 'rgba(255,233,160,0.5)';
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
      ctx.setLineDash([]);
      // Hover label: what will answer.
      ctx.font = 'bold 15px Georgia, serif';
      const tw = ctx.measureText(h.label).width;
      const lx = Math.max(8, Math.min(1272 - tw - 16, cx - tw / 2 - 8));
      ctx.fillStyle = 'rgba(10,14,26,0.88)';
      ctx.fillRect(lx, h.y - 30, tw + 16, 24);
      ctx.strokeStyle = '#c9a35a'; ctx.lineWidth = 1;
      ctx.strokeRect(lx, h.y - 30, tw + 16, 24);
      ctx.fillStyle = '#ffe9a0';
      ctx.fillText(h.label, lx + 8, h.y - 13);
    }
    ctx.restore();
  }
}

// ---- bottom UI ---------------------------------------------------------------

export function drawUI(ctx, state) {
  // Wooden panel.
  const g = ctx.createLinearGradient(0, UI_TOP, 0, 800);
  g.addColorStop(0, '#3a2a18'); g.addColorStop(1, '#241a10');
  ctx.fillStyle = g;
  ctx.fillRect(0, UI_TOP, 1280, UI_H);
  ctx.fillStyle = '#c9a35a'; ctx.fillRect(0, UI_TOP, 1280, 3);

  // Dialogue / caption box, left.
  ctx.fillStyle = 'rgba(8,12,24,0.85)';
  ctx.fillRect(16, UI_TOP + 14, 780, 132);
  ctx.strokeStyle = '#6b5326'; ctx.lineWidth = 2;
  ctx.strokeRect(16, UI_TOP + 14, 780, 132);
  const d = state.dialogue;
  if (d) {
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(d.speaker, 36, UI_TOP + 42);
    ctx.fillStyle = '#f2ead8';
    ctx.font = '18px Georgia, serif';
    wrapText(ctx, d.text, 36, UI_TOP + 70, 740, 24);
    if (d.options) {
      d.options.forEach((opt, i) => {
        const oy = UI_TOP + 112 + i * 0; // options drawn as one row of buttons below text
        void oy;
      });
    }
  } else {
    ctx.fillStyle = '#c9a35a';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('Mara — keeper of Gull Rock', 36, UI_TOP + 42);
    ctx.fillStyle = '#f2ead8';
    ctx.font = '18px Georgia, serif';
    wrapText(ctx, state.caption, 36, UI_TOP + 70, 740, 24);
  }
  // Dialogue options row (clickable chips under the box).
  if (d && d.options) drawOptions(ctx, d.options, state);

  // Inventory strip, right.
  ctx.fillStyle = 'rgba(8,12,24,0.85)';
  ctx.fillRect(812, UI_TOP + 14, 452, 132);
  ctx.strokeStyle = '#6b5326'; ctx.lineWidth = 2;
  ctx.strokeRect(812, UI_TOP + 14, 452, 132);
  ctx.fillStyle = '#c9a35a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('INVENTORY', 828, UI_TOP + 38);
  drawInventorySlots(ctx, state);
  // Scene name + hint.
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(state.scene === 'lamp' ? 'The Lamp Room' : 'The Keeper’s Cottage', 828, UI_TOP + 132);
  ctx.fillText('click a glowing ✦ spot', 1060, UI_TOP + 132);
}

export function drawOptions(ctx, options, state) {
  // Options sit as chips along the bottom of the dialogue box.
  let x = 36;
  const y = UI_TOP + 116;
  ctx.font = '15px Georgia, serif';
  options.forEach((opt) => {
    const w = ctx.measureText(opt.label).width + 22;
    ctx.fillStyle = state.hoverOption === opt.id ? '#5c4a26' : '#2e2113';
    ctx.fillRect(x, y, w, 24);
    ctx.strokeStyle = '#c9a35a'; ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, 24);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillText(opt.label, x + 11, y + 17);
    opt._x = x; opt._w = w; opt._y = y;
    x += w + 10;
  });
}

export function drawInventorySlots(ctx, state) {
  const slotY = UI_TOP + 48;
  const slotW = 96;
  for (let i = 0; i < 4; i++) {
    const x = 828 + i * 104;
    const itemId = state.inventory[i];
    const selected = itemId && state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#5c4a26' : '#1c1408';
    ctx.fillRect(x, slotY, slotW, 64);
    ctx.strokeStyle = selected ? '#ffe9a0' : '#6b5326';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(x, slotY, slotW, 64);
    if (itemId) {
      drawItemGlyph(ctx, itemId, x + 48, slotY + 30);
      ctx.fillStyle = '#f2ead8';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].label, x + 48, slotY + 56);
      ctx.textAlign = 'left';
    }
  }
}

export function drawItemGlyph(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'oil') {
    ctx.fillStyle = '#c98f2e';
    ctx.beginPath();
    ctx.moveTo(-14, 8); ctx.lineTo(14, 8); ctx.lineTo(14, -10);
    ctx.quadraticCurveTo(0, -20, -14, -10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a5514'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(24, -16); ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#d8b25a'; ctx.fillRect(-18, -4, 36, 10);
    ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 2; ctx.strokeRect(-18, -4, 36, 10);
    ctx.fillStyle = '#a33b2e';
    for (let i = 0; i < 3; i++) ctx.fillRect(-13 + i * 11, -10, 4, 6);
  } else if (id === 'key') {
    ctx.strokeStyle = '#b9c4d6'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-8, 0, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 0); ctx.moveTo(14, 0); ctx.lineTo(14, 8); ctx.moveTo(20, 0); ctx.lineTo(20, 8); ctx.stroke();
  } else if (id === 'crank') {
    ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 0); ctx.lineTo(20, 10); ctx.stroke();
  }
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

// ---- title / ending overlays -------------------------------------------------

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(6,10,20,0.62)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a0';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('THE LAST LIGHT', 640, 250);
  ctx.fillText('OF GULL ROCK', 640, 325);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('A point-and-click adventure in one stormy night', 640, 380);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#c9d6ee';
  ctx.fillText('The lamp is out. The supply ship is coming. Mara has until dawn.', 640, 430);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 22px Georgia, serif';
  const pulse = 0.7 + 0.3 * Math.sin(state.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('· click anywhere to begin ·', 640, 520);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(6,10,20,0.55)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a0';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', 640, 300);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The beam sweeps the black water — and the supply ship turns for home.', 640, 360);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#c9d6ee';
  ctx.fillText('Bram clasps Mara’s shoulder. “Your father would be proud, keeper.”', 640, 410);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— THE END · thanks for playing —', 640, 480);
  ctx.textAlign = 'left';
}
