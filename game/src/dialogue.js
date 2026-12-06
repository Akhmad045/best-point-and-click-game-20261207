// Every line of dialogue in the game: what each hotspot says when examined, and what Pip
// the cat says — his lines change with everything the player has done, because he remembers.
import { ITEMS } from './config.js';

/** What Mira says when she looks at a hotspot without using an item on it. */
export function examineLines(state, hotspotId) {
  const f = state.flags;
  switch (hotspotId) {
    case 'clock':
      if (f.won) return ['The great clock turns, steady as a heartbeat. Dawn is coming, and the town will wake on time.'];
      if (f.gearFixed) return ['The new gear sits true in its cradle. One good wind and the old clock will sing again.'];
      if (f.clockOpen) return ['The clock face hangs open like a door. Inside, one gear is cracked clean through — the brass gear in my satchel was cut for just this cradle.'];
      return ['The great clock. Its hands have not moved since midnight, and the whole town sleeps on borrowed time. The winding key is missing.'];
    case 'drawer':
      if (f.keyFound) return ['The drawer stands open, empty now. It kept the winding key safe all these years.'];
      if (f.triedDrawer) return ['The drawer is swollen shut with damp and old varnish. It needs oil — the oil can in my satchel, perhaps.'];
      return ['My master\'s workbench drawer. Something rattles inside when I shake it — but the drawer will not budge.'];
    case 'cage':
      if (f.heardBird) return ['The nightingale watches me with one bright eye, as if to say: hurry, the night is short.'];
      return ['A brass cage, and inside it the nightingale my master taught to sing the hours. It has not sung since the clock stopped.'];
    case 'window':
      if (f.won) return ['The first sun touches the rooftops. Somewhere below, a baker lights his oven. The town wakes.'];
      return ['Through the arched window: the town asleep under the moon, and the last stars fading. Dawn is not far off. I must hurry.'];
    case 'pip':
      return pipLines(state);
    default:
      return ['Nothing more to see here.'];
  }
}

/**
 * Pip the cat, on the windowsill. He remembers everything the player has done: whether
 * they met, whether they tried the drawer, oiled it, found the key, fixed the gear — and
 * he says so. His first line also hints at the drawer, once the player has tried it.
 */
export function pipLines(state) {
  const f = state.flags;
  if (f.won) return ['Pip stretches in the new sunlight and purrs, loud as the clock\'s ticking. "You did it," his purr seems to say. "Now feed me."'];
  if (f.gearFixed) return ['Pip watches the clock with narrowed eyes. "Wind it," he seems to say. "Wind it now, before the sun catches us."'];
  if (f.clockOpen) return ['Pip peers into the open clock face. "A broken gear," his whiskers seem to say. "You carry a brass one in your satchel. I have seen it."'];
  if (f.keyFound) return ['Pip sniffs the winding key in my hand and flicks his tail. "That opens the clock face," he seems to say. "Use it. Quickly."'];
  if (f.drawerOiled) return ['Pip circles the open drawer, tail high. "Oil," he seems to say, pleased. "You smell of oil now. The key was in there all along."'];
  if (f.triedDrawer) return ['Pip pads over to the workbench and bats the drawer with one paw. "Stuck," he seems to say. "It smells of damp wood. Oil would free it — you carry an oil can, do you not?"'];
  if (f.metPip) return ['Pip blinks at me slowly. "Mrrp." He has nothing more to say — yet.'];
  return ['A grey cat asleep on the windowsill, one ear twitching. "Mrrp," he says without opening his eyes. His name is Pip, and he has lived in this workshop longer than I have.'];
}

/** A short line when the player tries an item on the wrong thing. */
export function wrongUseLines(itemId, hotspotId) {
  const item = ITEMS[itemId]?.label ?? 'That';
  const combos = {
    'oil-can:clock': ['Oil on the clock face would only smear it. The clock needs its key, not grease.'],
    'oil-can:cage': ['The nightingale needs no oil. It needs the hours to sing again.'],
    'oil-can:window': ['Oiling the window will not bring the dawn any sooner.'],
    'oil-can:pip': ['Pip dodges the oil can with great dignity. Cats do not need oiling.'],
    'brass-gear:drawer': ['The gear does not fit the drawer. It was cut for the clock, and the clock alone.'],
    'brass-gear:cage': ['The nightingale eyes the gear and sings one flat note. Wrong place.'],
    'brass-gear:window': ['The gear belongs inside the clock, not in the window.'],
    'brass-gear:pip': ['Pip bats the gear across the floor. It rolls under the bench. I fish it out.'],
    'winding-key:drawer': ['The winding key is far too big for the drawer. The drawer is already open, in any case.'],
    'winding-key:cage': ['The key will not wind a nightingale. It winds the great clock.'],
    'winding-key:window': ['I hold the key up to the moonlight. It glints — but the window is not a clock.'],
    'winding-key:pip': ['Pip sniffs the key and sneezes. He has no use for it. The clock does.'],
  };
  return combos[`${itemId}:${hotspotId}`] ?? [`${item} does not belong there.`];
}
