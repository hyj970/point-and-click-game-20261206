// dialogue.js — what Bram says, and how he remembers what Mara has done.
// Bram is the NPC who remembers: his lines change with the story flags,
// so a second visit is never the same conversation.

import { hasItem } from './state.js';

// Open Bram's dialogue for the current state. Returns the dialogue object.
export function bramDialogue(state) {
  if (state.lampLit) {
    return {
      speaker: 'Old Bram',
      text: 'There she burns, bright as your father’s day. You did it, Mara — you kept the light. The ship will see us now.',
      options: [{ id: 'bye', label: '“We did it together.”' }],
    };
  }
  if (state.mechanismWound && state.lampFilled) {
    return {
      speaker: 'Old Bram',
      text: 'Oil in, crank wound — you’re one spark from a lit lamp, girl. Strike a match and touch it to the wick. Mind your fingers.',
      options: [{ id: 'bye', label: '“One spark. I’ve got this.”' }],
    };
  }
  if (state.mechanismWound) {
    return {
      speaker: 'Old Bram',
      text: 'You wound her like a proper keeper. Now she wants oil in her belly — the can’s down in the cottage, on the shelf by the window.',
      options: [{ id: 'bye', label: '“Oil next. Thank you, Bram.”' }],
    };
  }
  if (state.lampFilled) {
    return {
      speaker: 'Old Bram',
      text: 'Lamp’s full, good. But she won’t turn without the crank handle — it’s in my desk drawer, downstairs. The drawer sticks; the key’s in my coat pocket.',
      options: [
        { id: 'askDrawer', label: '“May I have the drawer key?”' },
        { id: 'bye', label: '“I’ll find the handle.”' },
      ],
    };
  }
  if (state.oilTaken) {
    return {
      speaker: 'Old Bram',
      text: 'You’ve got the oil — pour it slow into the lamp, girl, not a drop spilled. Then we’ll talk about the crank handle in my drawer.',
      options: [
        { id: 'askDrawer', label: '“May I have the drawer key?”' },
        { id: 'bye', label: '“To the lamp, then.”' },
      ],
    };
  }
  if (!state.talkedBram) {
    return {
      speaker: 'Old Bram',
      text: 'Mara! The lamp’s gone dark and the supply ship is due before dawn. Oil’s in the cottage, matches on the table — and mind the drawer, it sticks something awful.',
      options: [
        { id: 'askDrawer', label: '“What’s in the drawer?”' },
        { id: 'bye', label: '“I’ll get the oil first.”' },
      ],
    };
  }
  return {
    speaker: 'Old Bram',
    text: 'The ship won’t wait for us, Mara. Oil from the cottage, into the lamp. Then the crank handle from my drawer — ask me for the key when you need it.',
    options: [
      { id: 'askDrawer', label: '“May I have the drawer key?”' },
      { id: 'bye', label: '“On my way.”' },
    ],
  };
}

// Handle a dialogue option click. Returns a caption for the narrator box.
export function chooseOption(state, optionId) {
  if (optionId === 'askDrawer') {
    if (!state.hasDrawerKey && !state.drawerOpen) {
      state.hasDrawerKey = true;
      state.inventory.push('key');
      state.askedDrawer = true;
      state.dialogue = {
        speaker: 'Old Bram',
        text: 'Here — the drawer key. The handle’s inside, wrapped in oilcloth. Don’t lose it; it’s older than you are.',
        options: [{ id: 'bye', label: '“Thank you, Bram.”' }],
      };
      return 'Bram presses a cold brass key into your hand.';
    }
    state.dialogue = {
      speaker: 'Old Bram',
      text: 'You’ve the key already, girl. The crank handle’s in the drawer, downstairs.',
      options: [{ id: 'bye', label: '“Right — the drawer.”' }],
    };
    return 'Bram nods toward the stairs.';
  }
  // 'bye' or anything else closes the talk.
  state.dialogue = null;
  if (state.lampLit) return 'The lamp burns. Gull Rock is safe tonight.';
  return 'Bram leans on his stick, watching the storm.';
}

// The radio's one message — the ship's voice, and the clue that unlocks the story.
export function radioDialogue(state) {
  if (!state.radioHeard) {
    state.radioHeard = true;
    return {
      speaker: 'Ship radio',
      text: '“…Gull Rock, Gull Rock, this is the supply ship Meridian — we’re two hours out and the dark is thick as tar. Light that lamp or we’ll be on your rocks by dawn…”',
      options: [{ id: 'bye', label: '“Two hours. I hear you, Meridian.”' }],
    };
  }
  return {
    speaker: 'Ship radio',
    text: '“…Meridian to Gull Rock — still dark out here. Whatever you’re doing, keeper, do it fast…”',
    options: [{ id: 'bye', label: '“Working on it.”' }],
  };
}

// Short examine lines for hotspots that are not part of the puzzle chain.
export function examineLine(state, hotspotId) {
  switch (hotspotId) {
    case 'window':
      return state.lampLit
        ? 'Through the glass the beam sweeps the sea, gold on black water. Beautiful.'
        : 'Rain hammers the glass. Somewhere out there the Meridian is feeling its way through the dark.';
    case 'fireplace':
      return 'The fire mutters to itself. It has kept this cottage warm for forty winters.';
    case 'chart':
      return 'A sea chart of the rocks, inked by Bram’s father. Every wreck is marked with a small black cross.';
    case 'stairs':
      return 'The stairs wind down to the cottage, smelling of oil and old rope.';
    case 'stairsUp':
      return 'The stairs wind up to the lamp room, where the dark lamp waits.';
    default:
      return 'Nothing more to see here — for now.';
  }
}
