// puzzles.js — the three-step story chain that lights the lamp.
// Step 1: oil from the cottage into the lamp. Step 2: the crank handle from
// Bram's drawer (he only hands over the key when asked). Step 3: wind the
// mechanism, then strike a match. Each step is gated on the story, never on
// combining random objects.

import { giveItem, takeItem, hasItem } from './state.js';
import { bramDialogue, radioDialogue, examineLine } from './dialogue.js';

// What happens when Mara arrives at a hotspot. `usedItem` is the selected
// inventory item id, or null when she just clicked the spot.
export function useHotspot(state, hotspotId, usedItem) {
  const set = (caption) => { state.caption = caption; };
  switch (hotspotId) {
    case 'oil': {
      if (state.oilTaken) { set('The shelf is empty now — the oil can is with you.'); return; }
      state.oilTaken = true;
      giveItem(state, 'oil');
      set('You take the oil can. It sloshes, heavy and full. The lamp is thirsty.');
      return;
    }
    case 'matches': {
      if (state.matchesTaken) { set('Only a scatter of burnt matches left on the table.'); return; }
      state.matchesTaken = true;
      giveItem(state, 'matches');
      set('You pocket the matches. Dry, thank goodness — the storm gets into everything else.');
      return;
    }
    case 'drawer': {
      if (state.drawerOpen) {
        if (!state.crankTaken) {
          state.crankTaken = true;
          giveItem(state, 'crank');
          set('Inside, wrapped in oilcloth: the crank handle. Cold brass, worn smooth by forty years of hands.');
        } else {
          set('The drawer holds only oilcloth and dust now.');
        }
        return;
      }
      if (usedItem === 'key' || state.hasDrawerKey) {
        state.drawerOpen = true;
        takeItem(state, 'key');
        state.hasDrawerKey = false;
        set('The key turns with a rusty click. The drawer slides open — and there it is, the crank handle.');
        return;
      }
      set('Locked. The drawer sticks fast — Bram said something about a key in his coat pocket.');
      return;
    }
    case 'lamp': {
      if (state.lampLit) { set('The lamp burns bright. Gull Rock is doing its job again.'); return; }
      if (usedItem === 'oil') {
        if (state.lampFilled) { set('The lamp is already full of oil.'); return; }
        state.lampFilled = true;
        takeItem(state, 'oil');
        set('You pour the oil in slow, the way Bram taught you. The gauge rises. The lamp is full — but dark.');
        return;
      }
      if (usedItem === 'matches') {
        if (!state.lampFilled) { set('No oil in her yet — a match would only smoke. Fill her first.'); return; }
        if (!state.mechanismWound) { set('The wick is ready, but the lens won’t turn — wind the mechanism first.'); return; }
        lightTheLamp(state);
        set('The match catches. The wick blooms gold — and the great lens wakes, throwing its beam across the sea.');
        return;
      }
      if (!state.lampFilled) {
        set('The great lamp, cold and dark. Her oil gauge reads empty — the can is down in the cottage.');
        return;
      }
      if (!state.mechanismWound) {
        set('Lamp’s full, but the winding crank sits idle. The lens must turn, or the light stays put.');
        return;
      }
      set('Oil in, crank wound. All she needs now is a spark — a match, touched to the wick.');
      return;
    }
    case 'crank': {
      if (state.mechanismWound) { set('The mechanism is wound tight, ticking like a clock.'); return; }
      if (usedItem === 'crank') {
        if (!state.lampFilled) { set('Winding her dry would only grind the gears — fill the lamp with oil first.'); return; }
        state.mechanismWound = true;
        takeItem(state, 'crank');
        set('You fit the handle and wind — clack, clack, clack — until the gears catch and the lens begins its slow turn.');
        return;
      }
      if (!state.crankTaken) {
        set('The winding crank, its handle missing. Bram keeps the handle in his desk drawer, downstairs.');
        return;
      }
      set('The handle is in your pack — fit it to the crank and wind.');
      return;
    }
    case 'bram': {
      state.talkedBram = true;
      state.dialogue = bramDialogue(state);
      set('Old Bram, forty years a keeper, leans on his stick and watches you.');
      return;
    }
    case 'radio': {
      state.dialogue = radioDialogue(state);
      set('The radio crackles. The Meridian is out there in the dark, waiting on your light.');
      return;
    }
    case 'stairs': {
      state.scene = 'cottage';
      state.maraX = 120;
      state.maraTargetX = null;
      set('Down the winding stair, into the warm cottage. The oil can is on the shelf; matches on the table.');
      return;
    }
    case 'stairsUp': {
      state.scene = 'lamp';
      state.maraX = 120;
      state.maraTargetX = null;
      set('Up the stairs, back to the lamp room. The dark lamp waits.');
      return;
    }
    default: {
      set(examineLine(state, hotspotId));
      return;
    }
  }
}

function lightTheLamp(state) {
  state.lampLit = true;
  state.won = true;
  state.showEnding = true;
  state.dialogue = null;
}
