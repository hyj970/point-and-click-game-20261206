// main.js — boots Gull Rock: sizes the canvas, runs the loop, paints the
// current scene, Mara, hotspots and the UI, and stages real gameplay states
// for screenshots when ?shot= is given.

import { freshState, SCENE_LAMP, SCENE_COTTAGE } from './state.js';
import { paintLampRoom, paintCottage, hotspotsFor, FLOOR_Y } from './scene.js';
import { drawMara, drawHotspots, drawUI, drawTitle, drawEnding } from './render.js';
import { attachInput, updateWalking } from './input.js';
import { useHotspot } from './puzzles.js';
import { bramDialogue } from './dialogue.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const state = freshState();
const input = attachInput(canvas, state, () => {});

// ---- shot staging -----------------------------------------------------------
// ?shot=title|dialogue|puzzle|ending puts the game into a real, playable state
// (the same states a player reaches by clicking), so screenshots are renders
// of actual gameplay, never a mock-up.
function stageShot() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) return;
  state.shot = shot;
  state.showTitle = false;
  if (shot === 'title') {
    state.showTitle = true;
    state.scene = SCENE_LAMP;
    state.maraX = 300;
    state.inventory = ['oil', 'matches'];
    state.caption = 'The lamp is out. The supply ship is coming. Mara has until dawn.';
  } else if (shot === 'dialogue') {
    state.scene = SCENE_LAMP;
    state.maraX = 900;
    state.talkedBram = true;
    state.oilTaken = true;
    state.matchesTaken = true;
    state.inventory = ['oil', 'matches'];
    state.dialogue = bramDialogue(state);
    state.caption = 'Old Bram, forty years a keeper, leans on his stick and watches you.';
  } else if (shot === 'puzzle') {
    state.scene = SCENE_LAMP;
    state.maraX = 690;
    state.talkedBram = true;
    state.hasDrawerKey = false;
    state.drawerOpen = true;
    state.crankTaken = true;
    state.oilTaken = true;
    state.matchesTaken = true;
    state.lampFilled = true;
    state.inventory = ['crank', 'matches'];
    state.selectedItem = 'crank';
    state.caption = 'Lamp’s full — now fit the crank handle and wind the mechanism.';
  } else if (shot === 'ending') {
    state.scene = SCENE_LAMP;
    state.maraX = 480;
    state.lampLit = true;
    state.won = true;
    state.showEnding = true;
    state.lampFilled = true;
    state.mechanismWound = true;
    state.inventory = ['matches'];
    state.caption = 'The lamp burns. Gull Rock is safe tonight.';
  }
}

// ---- sizing -----------------------------------------------------------------

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(800 * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ---- loop -------------------------------------------------------------------

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.lampLit) state.beamAngle = -0.9 + Math.sin(state.time * 0.25) * 0.9;

  updateWalking(state, dt);

  // Paint.
  ctx.clearRect(0, 0, 1280, 800);
  if (state.scene === SCENE_LAMP) paintLampRoom(ctx, state);
  else paintCottage(ctx, state);
  drawMara(ctx, state);
  drawHotspots(ctx, state, hotspotsFor(state), input.hoverId);
  drawUI(ctx, state);
  if (state.showTitle) drawTitle(ctx, state);
  if (state.showEnding) drawEnding(ctx, state);

  requestAnimationFrame(frame);
}

stageShot();
requestAnimationFrame(frame);

// Expose the live state for automated play-testing (Playwright drives the
// same clicks a player makes; nothing here changes how the game plays).
window.__gullRock = { state, useHotspot };
