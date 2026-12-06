// input.js — mouse and keyboard for Gull Rock.
// Click a hotspot: Mara walks there at once, then the hotspot answers.
// Click an inventory item to select it, then a hotspot to use it there.
// Hovering a hotspot changes the cursor and labels what will answer.

import { hotspotsFor, SCENE_H } from './scene.js';
import { useHotspot } from './puzzles.js';
import { chooseOption } from './dialogue.js';
import { ensureAudio, playClick, playStep, playPickup, playUnlock, playCrank, playIgnite, playTalk, toggleMute } from './audio.js';

export function attachInput(canvas, state, onAction) {
  const input = { hoverId: null, hoverOption: null, mouseX: 0, mouseY: 0 };

  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 800,
    };
  }

  function hotspotAt(x, y) {
    if (y > SCENE_H) return null;
    for (const h of hotspotsFor(state)) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function optionAt(x, y) {
    const d = state.dialogue;
    if (!d || !d.options) return null;
    for (const opt of d.options) {
      if (opt._x !== undefined && x >= opt._x && x <= opt._x + opt._w && y >= opt._y && y <= opt._y + 24) return opt;
    }
    return null;
  }

  function slotAt(x, y) {
    if (y < 688 || y > 752) return -1;
    if (x < 828 || x > 1248) return -1;
    const i = Math.floor((x - 828) / 104);
    return i >= 0 && i < 4 ? i : -1;
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    input.mouseX = p.x;
    input.mouseY = p.y;
    const h = hotspotAt(p.x, p.y);
    input.hoverId = h ? h.id : null;
    const opt = optionAt(p.x, p.y);
    input.hoverOption = opt ? opt.id : null;
    state.hoverOption = input.hoverOption;
    canvas.style.cursor = h || opt || slotAt(p.x, p.y) >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (e) => {
    ensureAudio();
    const p = toGame(e);
    // Title / ending overlays eat the first click.
    if (state.showTitle) {
      state.showTitle = false;
      state.caption = 'The lamp is dark. Talk to Bram — he has kept this light for forty years.';
      playClick();
      return;
    }
    if (state.showEnding) return;
    // Dialogue options first.
    const opt = optionAt(p.x, p.y);
    if (opt) {
      const caption = chooseOption(state, opt.id);
      if (caption) state.caption = caption;
      playClick();
      onAction('dialogue');
      return;
    }
    // Inventory slots.
    const slot = slotAt(p.x, p.y);
    if (slot >= 0) {
      const itemId = state.inventory[slot];
      if (itemId) {
        state.selectedItem = state.selectedItem === itemId ? null : itemId;
        playClick();
      }
      return;
    }
    // Hotspots: walk there, then act.
    const h = hotspotAt(p.x, p.y);
    if (h) {
      walkToHotspot(state, h);
      return;
    }
    // Clicking empty floor: Mara strolls there.
    if (p.y < SCENE_H) {
      state.maraTargetX = Math.max(60, Math.min(1220, p.x));
      state.pendingHotspot = null;
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      const m = toggleMute();
      state.caption = m ? 'Sound muted. (M to unmute.)' : 'Sound on.';
    }
    if (e.key === 'Escape' && state.dialogue) state.dialogue = null;
    if (e.key >= '1' && e.key <= '4') {
      const itemId = state.inventory[Number(e.key) - 1];
      if (itemId) state.selectedItem = state.selectedItem === itemId ? null : itemId;
    }
  });

  return input;
}

// Mara walks to the hotspot's walk point, then the hotspot answers at once.
export function walkToHotspot(state, hotspot) {
  state.maraTargetX = hotspot.walkX;
  state.pendingHotspot = hotspot;
  state.walking = true;
  state.maraFacing = hotspot.walkX >= state.maraX ? 1 : -1;
}

// Called every frame: move Mara, fire the pending hotspot on arrival.
export function updateWalking(state, dt) {
  if (state.maraTargetX === null) { state.walking = false; return; }
  const speed = 340; // px per second — brisk, never leaves the player waiting.
  const dx = state.maraTargetX - state.maraX;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    state.maraX = state.maraTargetX;
    state.maraTargetX = null;
    state.walking = false;
    if (state.pendingHotspot) {
      const h = state.pendingHotspot;
      state.pendingHotspot = null;
      const used = state.selectedItem;
      state.selectedItem = null;
      const before = state.inventory.length;
      useHotspot(state, h.id, used);
      if (state.inventory.length > before) playPickup();
      else if (state.lampLit) playIgnite();
      else if (h.id === 'crank' && state.mechanismWound) playCrank();
      else if (h.id === 'drawer' && state.drawerOpen) playUnlock();
      else if (h.id === 'bram' || h.id === 'radio') playTalk();
      else playClick();
    }
    return;
  }
  state.maraX += Math.sign(dx) * step;
  state.maraFacing = Math.sign(dx);
  state.walking = true;
}
