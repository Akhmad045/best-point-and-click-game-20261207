// The screenshot scenes behind ?shot=cover|dialogue|puzzle|win. Each one plays the real
// rules forward from a fresh state — the same code the player runs — so the frame is what
// a short game really looks like, and the same scene always gives the same frame.
import { createGameState, say, setFlag } from './state.js';
import { useItemOn } from './puzzles.js';

/** Put Mira beside a hotspot, facing it, as if she had just walked there. */
function placeMira(state, x, facing) {
  state.mira.x = x;
  state.mira.targetX = x;
  state.mira.facing = facing;
  state.mira.walking = false;
}

/**
 * Set `state` to the named scene and return the best time to show. Any other name is
 * the cover.
 */
export function stageShot(name, state) {
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.screen = 'play';
  state.timeMs = 4200;

  if (name === 'win') {
    // The whole chain played through: dawn breaks, the clock ticks, Pip purrs.
    useItemOn('oil-can', 'drawer', state);
    useItemOn('winding-key', 'clock', state);
    useItemOn('brass-gear', 'clock', state);
    state.flags.clockWound = true;
    state.flags.won = true;
    state.screen = 'win';
    state.playSeconds = 187;
    state.dialogue = [];
    placeMira(state, 660, 1);
    say(state, 'Mira', ['I wind the key — once, twice — and the great clock shudders, ticks, and begins to sing.']);
    return { best: '03:07' };
  }

  if (name === 'puzzle') {
    // The key has just opened the clock face: the broken gear is visible inside.
    useItemOn('oil-can', 'drawer', state);
    state.dialogue = [];
    useItemOn('winding-key', 'clock', state);
    placeMira(state, 660, 1);
    state.selectedItem = 'brass-gear';
    state.hovered = 'clock';
    return { best: null };
  }

  if (name === 'dialogue') {
    // Pip, remembering: the drawer is oiled, the key is found, and he says so.
    useItemOn('oil-can', 'drawer', state);
    state.dialogue = [];
    setFlag(state, 'metPip');
    placeMira(state, 980, 1);
    say(state, 'Pip', ['Pip sniffs the winding key in my hand and flicks his tail. "That opens the clock face," he seems to say. "Use it. Quickly."']);
    state.hovered = 'pip';
    return { best: null };
  }

  // Cover: the workshop at its best — drawer oiled, key in the satchel, Pip talking,
  // Mira at the clock, the nightingale's note still in the air.
  useItemOn('oil-can', 'drawer', state);
  state.dialogue = [];
  setFlag(state, 'metPip');
  setFlag(state, 'heardBird');
  placeMira(state, 660, 1);
  say(state, 'Pip', ['Pip sniffs the winding key in my hand and flicks his tail. "That opens the clock face," he seems to say. "Use it. Quickly."']);
  state.hovered = 'clock';
  return { best: null };
}
