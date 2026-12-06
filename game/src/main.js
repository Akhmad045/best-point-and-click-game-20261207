// Boot and the one loop: input is read every frame, Mira walks in fixed 1/60 s steps, and
// the renderer paints what is there. A click never acts at once — it sets Mira's destination
// and a pending action, and the action runs when she arrives, so walking and using answer
// together. The game moves between three screens: title, play and win.
//
// ?seed=N fixes nothing random (the scene is fixed); ?shot=cover|dialogue|puzzle|win stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady for
// a screenshot.
import { BEST_KEY, MIRA, STEP } from './config.js';
import { createGameState } from './state.js';
import { ACTION_ADVANCE, ACTION_CONFIRM, bindInput } from './input.js';
import { createRenderer, inventorySlotAt as slotAt } from './render.js';
import { tryUseHotspot, useItemOn } from './puzzles.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createGameState();
const renderer = createRenderer(canvas);

function readBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    return raw === null ? null : raw;
  } catch {
    return null;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, value);
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, { mouse: null }, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const bound = bindInput(canvas, state, {
    slotAt,
    onSelectItem(slotIndex) {
      const itemId = state.inventory[slotIndex];
      if (!itemId) return;
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      announce(state.selectedItem ? `${itemId} in hand.` : 'Put it away.');
    },
    onUseHotspot(hotspotId, itemId) {
      // Walk there first; the action waits in pendingAction until Mira arrives.
      const hs = { clock: 810, drawer: 210, cage: 165, window: 1120, pip: 1060 }[hotspotId];
      state.mira.targetX = hs ?? state.mira.x;
      state.pendingAction = { hotspotId, itemId: itemId ?? null };
    },
    onWalkTo(x) {
      state.mira.targetX = x;
      state.pendingAction = null;
    },
  });
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and
  // each puzzle step.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    const fresh = createGameState();
    Object.assign(state, fresh);
    state.screen = 'play';
    announce('Playing. The great clock has stopped. Find the winding key.');
  }

  function arriveAndAct() {
    const action = state.pendingAction;
    state.pendingAction = null;
    if (!action) return;
    const result = action.itemId
      ? useItemOn(action.itemId, action.hotspotId, state)
      : tryUseHotspot(action.hotspotId, state);
    if (result.ok && state.flags.won && state.screen === 'win') {
      const seconds = Math.round(state.playSeconds);
      const stamp = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      if (best === null || stamp < best) {
        best = stamp;
        saveBest(best);
      }
    }
    if (state.dialogue.length > 0) announce(`${state.dialogue[0].speaker}: ${state.dialogue[0].text}`);
    else if (result.lines.length > 0) announce(result.lines[0]);
  }

  function handleActions() {
    const actions = bound.takeActions();
    if (actions & ACTION_ADVANCE && state.dialogue.length > 0) {
      state.dialogue.shift();
      if (state.dialogue.length > 0) announce(`${state.dialogue[0].speaker}: ${state.dialogue[0].text}`);
      return;
    }
    if (actions & ACTION_CONFIRM && (state.screen === 'title' || state.screen === 'win')) startGame();
  }

  function step() {
    if (state.screen !== 'play') return;
    state.playSeconds += STEP;
    const m = state.mira;
    const dx = m.targetX - m.x;
    if (Math.abs(dx) > 2) {
      m.walking = true;
      m.facing = dx > 0 ? 1 : -1;
      m.x += Math.sign(dx) * Math.min(Math.abs(dx), MIRA.speed * STEP);
    } else {
      m.x = m.targetX;
      m.walking = false;
      if (state.pendingAction) arriveAndAct();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    state.timeMs = now;
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (state.screen === 'play') {
      while (accumulator >= STEP && state.screen === 'play') {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(state, bound.input, best);
  }

  // Leaving the tab pauses nothing — the clock only ticks while you play — but the
  // frame cap above keeps a hidden tab from fast-forwarding the walk.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  announce('The Clockmaker\'s Last Key. Press Space or click to start.');
  // A read-only handle for automated playtests (and curious players): the live state.
  window.__game = state;
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
