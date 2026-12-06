// state.js — the single source of truth for a playthrough of Gull Rock.
// Every flag here is a story fact the NPC remembers and the puzzles read.

export const SCENE_LAMP = 'lamp';
export const SCENE_COTTAGE = 'cottage';

export function freshState() {
  return {
    scene: SCENE_LAMP,
    // Mara, the young keeper, walks the floor line of the current scene.
    maraX: 640,
    maraTargetX: null,
    maraFacing: 1,
    walking: false,
    // Story flags — Bram's memory and the puzzle chain read these.
    talkedBram: false,
    askedDrawer: false,
    hasDrawerKey: false,
    drawerOpen: false,
    oilTaken: false,
    matchesTaken: false,
    crankTaken: false,
    lampFilled: false,
    mechanismWound: false,
    lampLit: false,
    radioHeard: false,
    won: false,
    // Inventory holds item ids in pick-up order.
    inventory: [],
    selectedItem: null,
    // Dialogue box: null when closed, otherwise { speaker, text, options }.
    dialogue: null,
    // One-line narrator caption shown under the scene.
    caption: 'Gull Rock lighthouse, 2 a.m. The lamp has gone dark — and the supply ship is due before dawn.',
    // Title / ending overlays.
    showTitle: true,
    showEnding: false,
    // A hotspot id the player is walking toward, acted on when Mara arrives.
    pendingHotspot: null,
    // Shot mode (?shot=title|dialogue|puzzle|ending) stages a real gameplay state for screenshots.
    shot: null,
    time: 0,
    beamAngle: 0,
  };
}

// Item catalogue: id -> label, colour and the little glyph drawn in its inventory slot.
export const ITEMS = {
  oil:     { label: 'Oil can',      colour: '#c98f2e', glyph: 'oil' },
  matches: { label: 'Matches',      colour: '#d8b25a', glyph: 'matches' },
  key:     { label: 'Drawer key',   colour: '#b9c4d6', glyph: 'key' },
  crank:   { label: 'Crank handle', colour: '#8a6f3c', glyph: 'crank' },
};

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}
