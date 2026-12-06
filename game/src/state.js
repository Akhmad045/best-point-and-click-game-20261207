// The game's whole state in one object: what the player has done, what they carry, where
// Mira stands, and what is being said. Nothing here touches the canvas; art.js paints it,
// puzzles.js changes it, render.js shows it.
import { MIRA } from './config.js';

/** A fresh game: dusk, the clock stopped, the drawer stuck, Pip asleep on the sill. */
export function createGameState() {
  return {
    screen: 'title', // title | play | win
    timeMs: 0,
    playSeconds: 0,
    mira: { x: MIRA.startX, targetX: MIRA.startX, facing: -1, walking: false },
    /** What the player has done — Pip's memory and the puzzle chain both read these. */
    flags: {
      metPip: false,
      triedDrawer: false,
      drawerOiled: false,
      keyFound: false,
      clockOpen: false,
      gearFixed: false,
      clockWound: false,
      won: false,
      heardBird: false,
    },
    /** The inventory strip: two objects at the start, the key joins when found. */
    inventory: ['oil-can', 'brass-gear'],
    selectedItem: null,
    /** The dialogue box: [{speaker, text}] shown one line at a time, or [] when closed. */
    dialogue: [],
    /** A click whose action waits until Mira walks to the hotspot. */
    pendingAction: null, // { kind: 'use'|'talk'|'look', hotspotId, itemId? }
    hovered: null, // hotspot id under the cursor, or null
    bestSeconds: null,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

/** Queue dialogue lines; the renderer shows the first and advances on click/Space. */
export function say(state, speaker, lines) {
  for (const text of lines) state.dialogue.push({ speaker, text });
}

/** Set one flag and return the state, so puzzle steps read as a chain. */
export function setFlag(state, flag) {
  state.flags[flag] = true;
  return state;
}
