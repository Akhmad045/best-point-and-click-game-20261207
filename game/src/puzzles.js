// The puzzle chain, and only the puzzle chain: which item on which hotspot does what,
// and what clicking a hotspot does on its own. Every step gates the next — the drawer must
// be oiled before the key is found, the clock face must be open before the gear fits, the
// gear must be fixed before the clock can be wound — and a wrong try always answers with
// a story line, never a dead end.
import { addItem, say, setFlag } from './state.js';
import { examineLines, wrongUseLines } from './dialogue.js';

/**
 * Use an inventory item on a hotspot. Returns { ok, lines } and changes the state when
 * the combination is right; a wrong combination changes nothing.
 */
export function useItemOn(itemId, hotspotId, state) {
  const f = state.flags;
  const lines = (texts) => ({ ok: true, lines: texts });
  const refuse = (texts) => ({ ok: false, lines: texts });

  if (itemId === 'oil-can' && hotspotId === 'drawer') {
    if (f.drawerOiled) return refuse(['The drawer is already open. The oil did its work.']);
    setFlag(state, 'drawerOiled');
    setFlag(state, 'keyFound');
    addItem(state, 'winding-key');
    say(state, 'Mira', [
      'A drop of oil on the runners, a gentle pull — and the drawer sighs open.',
      'Inside, wrapped in oilcloth: the winding key. The clock\'s own key, heavy as a promise.',
    ]);
    return lines(['The drawer opens. Inside: the winding key!']);
  }

  if (itemId === 'winding-key' && hotspotId === 'clock') {
    if (f.clockOpen) return refuse(['The clock face is already open. The gear inside is what needs me now.']);
    setFlag(state, 'clockOpen');
    say(state, 'Mira', [
      'The key turns with a deep, satisfying click. The clock face swings open.',
      'Inside, one gear is cracked clean through. My spare brass gear was cut for just this cradle.',
    ]);
    return lines(['The clock face swings open — a broken gear inside!']);
  }

  if (itemId === 'brass-gear' && hotspotId === 'clock') {
    if (!f.clockOpen) return refuse(['The clock face is shut fast. I cannot fit a gear through brass and glass — I need the winding key first.']);
    if (f.gearFixed) {
      // The gear is already in place and still in the player's hand: clicking the clock
      // again means wind it. The final step should never be blocked by a selection.
      setFlag(state, 'clockWound');
      setFlag(state, 'won');
      state.screen = 'win';
      say(state, 'Mira', [
        'I wind the key — once, twice — and the great clock shudders, ticks, and begins to sing.',
        'Dawn breaks over the rooftops. The town wakes, on time, because of me.',
      ]);
      return lines(['The clock sings again! Dawn breaks!']);
    }
    setFlag(state, 'gearFixed');
    say(state, 'Mira', [
      'The brass gear slides into its cradle and seats with a click that runs up my arm.',
      'Everything inside the clock is whole again. Now — wind it.',
    ]);
    return lines(['The new gear seats perfectly. The clock is whole again!']);
  }

  return refuse(wrongUseLines(itemId, hotspotId));
}

/**
 * Click a hotspot with no item selected: look at it, talk to Pip, or — for the clock —
 * wind it once it is repaired. Returns { ok, lines }.
 */
export function tryUseHotspot(hotspotId, state) {
  const f = state.flags;

  if (hotspotId === 'clock') {
    if (f.won) return { ok: false, lines: ['The clock turns, steady as a heartbeat.'] };
    if (!f.clockOpen) {
      setFlag(state, 'triedDrawer');
      return { ok: false, lines: examineLines(state, 'clock') };
    }
    if (!f.gearFixed) {
      return { ok: false, lines: ['The clock face hangs open, and the broken gear grins at me. I cannot wind a clock with a cracked heart — the brass gear in my satchel was cut for this cradle.'] };
    }
    setFlag(state, 'clockWound');
    setFlag(state, 'won');
    state.screen = 'win';
    say(state, 'Mira', [
      'I wind the key — once, twice — and the great clock shudders, ticks, and begins to sing.',
      'Dawn breaks over the rooftops. The town wakes, on time, because of me.',
    ]);
    return { ok: true, lines: ['The clock sings again! Dawn breaks!'] };
  }

  if (hotspotId === 'drawer') {
    if (f.keyFound) return { ok: false, lines: ['The drawer stands open, empty now. It kept the winding key safe all these years.'] };
    setFlag(state, 'triedDrawer');
    return { ok: false, lines: ['The drawer is swollen shut with damp and old varnish. It will not budge — it needs oil.'] };
  }

  if (hotspotId === 'cage') {
    if (!f.heardBird) {
      setFlag(state, 'heardBird');
      say(state, 'Nightingale', ['The nightingale lifts its head — and sings one clear, brave note, the first hour of the morning.']);
      return { ok: true, lines: ['The nightingale sings!'] };
    }
    return { ok: false, lines: examineLines(state, 'cage') };
  }

  if (hotspotId === 'pip') {
    const first = !f.metPip;
    setFlag(state, 'metPip');
    const lines = examineLines(state, 'pip');
    say(state, 'Pip', lines);
    return { ok: true, lines: first ? ['Pip opens one eye.'] : ['Pip listens, tail twitching.'] };
  }

  return { ok: false, lines: examineLines(state, hotspotId) };
}
