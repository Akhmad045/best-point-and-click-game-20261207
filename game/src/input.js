// Keyboard and pointer input. The canvas scales the fixed 1280x720 field to the window,
// so every pointer position is converted back to logical coordinates before it is tested
// against a hotspot or an inventory slot. A click never acts at once: it tells Mira where
// to walk, and the action runs when she arrives (main.js), so walking and using answer
// together. Hovering a hotspot shows its verb as a cursor label.
import { FIELD, HOTSPOTS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_ADVANCE = 2;

/** The scale and offset the renderer uses to fit the field into the canvas. */
export function viewTransform(canvas) {
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  const ox = (canvas.width - FIELD.width * scale) / 2;
  const oy = (canvas.height - FIELD.height * scale) / 2;
  return { scale, ox, oy };
}

/** A pointer event's position in logical (field) coordinates. */
export function logicalPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const { scale, ox, oy } = viewTransform(canvas);
  return {
    x: (clientX - rect.left - ox) / scale,
    y: (clientY - rect.top - oy) / scale,
  };
}

/** The hotspot at a logical point, or null. */
export function hotspotAt(x, y) {
  for (const hs of HOTSPOTS) {
    if (x >= hs.x && x < hs.x + hs.w && y >= hs.y && y < hs.y + hs.h) return hs;
  }
  return null;
}

/**
 * Bind the canvas and keyboard. `handlers` receives the player's intent; main.js decides
 * what it does (walk, use, advance dialogue, select an item). Returns the live input
 * state the renderer reads for the cursor label: { mouse: {x, y} | null, hovered }.
 */
export function bindInput(canvas, state, handlers) {
  const input = { mouse: null };
  let queued = 0;

  function updateHover(point) {
    input.mouse = point;
    const hs = hotspotAt(point.x, point.y);
    state.hovered = hs ? hs.id : null;
    canvas.style.cursor = hs || handlers.slotAt?.(point) ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(logicalPoint(canvas, event.clientX, event.clientY));
  });
  canvas.addEventListener('pointerleave', () => {
    input.mouse = null;
    state.hovered = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = logicalPoint(canvas, event.clientX, event.clientY);
    updateHover(point);
    if (state.screen === 'title' || state.screen === 'win') {
      queued |= ACTION_CONFIRM;
      return;
    }
    if (state.dialogue.length > 0) {
      queued |= ACTION_ADVANCE;
      return;
    }
    const slot = handlers.slotAt?.(point);
    if (slot !== null && slot !== undefined) {
      handlers.onSelectItem(slot);
      return;
    }
    const hs = hotspotAt(point.x, point.y);
    if (hs) handlers.onUseHotspot(hs.id, state.selectedItem);
    else handlers.onWalkTo(Math.max(60, Math.min(FIELD.width - 60, point.x)));
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      event.preventDefault();
      if (state.dialogue.length > 0) queued |= ACTION_ADVANCE;
      else if (state.screen === 'title' || state.screen === 'win') queued |= ACTION_CONFIRM;
    } else if (event.key === 'Enter') {
      if (state.dialogue.length > 0) queued |= ACTION_ADVANCE;
      else if (state.screen === 'title' || state.screen === 'win') queued |= ACTION_CONFIRM;
      else if (state.hovered) handlers.onUseHotspot(state.hovered, state.selectedItem);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const index = HOTSPOTS.findIndex((h) => h.id === state.hovered);
      const next = HOTSPOTS[(index + 1) % HOTSPOTS.length];
      state.hovered = next.id;
    } else if (event.key === 'Escape') {
      state.selectedItem = null;
      if (state.dialogue.length > 0) state.dialogue = [];
    }
  });

  return {
    input,
    /** One-shot actions queued since the last frame; taken once, never twice. */
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
  };
}
