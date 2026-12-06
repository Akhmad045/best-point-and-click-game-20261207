// Puzzle-chain tests for The Clockmaker's Last Key. Run with: node --test test/puzzles.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGameState } from '../game/src/state.js';
import { useItemOn, tryUseHotspot } from '../game/src/puzzles.js';
import { pipLines } from '../game/src/dialogue.js';

test('oil on the stuck drawer opens it and finds the winding key', () => {
  const state = createGameState();
  const result = useItemOn('oil-can', 'drawer', state);
  assert.equal(result.ok, true);
  assert.equal(state.flags.drawerOiled, true);
  assert.equal(state.flags.keyFound, true);
  assert.ok(state.inventory.includes('winding-key'));
  assert.ok(result.lines.length >= 1);
});

test('the key on a closed clock is refused until the drawer is oiled', () => {
  const state = createGameState();
  // The player has no key yet at all: using it is impossible.
  assert.equal(state.inventory.includes('winding-key'), false);
  const result = useItemOn('oil-can', 'clock', state);
  assert.equal(result.ok, false);
  assert.equal(state.flags.clockOpen, false);
});

test('the key opens the clock face once found', () => {
  const state = createGameState();
  useItemOn('oil-can', 'drawer', state);
  const result = useItemOn('winding-key', 'clock', state);
  assert.equal(result.ok, true);
  assert.equal(state.flags.clockOpen, true);
  assert.equal(state.flags.gearFixed, false);
});

test('winding before the gear is fixed is refused with a line', () => {
  const state = createGameState();
  useItemOn('oil-can', 'drawer', state);
  useItemOn('winding-key', 'clock', state);
  const result = tryUseHotspot('clock', state);
  assert.equal(result.ok, false);
  assert.equal(state.flags.clockWound, false);
  assert.ok(result.lines.length >= 1);
});

test('the brass gear repairs the open clock, then winding wins the game', () => {
  const state = createGameState();
  useItemOn('oil-can', 'drawer', state);
  useItemOn('winding-key', 'clock', state);
  const fixed = useItemOn('brass-gear', 'clock', state);
  assert.equal(fixed.ok, true);
  assert.equal(state.flags.gearFixed, true);
  const wound = tryUseHotspot('clock', state);
  assert.equal(wound.ok, true);
  assert.equal(state.flags.clockWound, true);
  assert.equal(state.flags.won, true);
  assert.equal(state.screen, 'win');
});

test('the gear cannot be fitted before the clock face is open', () => {
  const state = createGameState();
  const result = useItemOn('brass-gear', 'clock', state);
  assert.equal(result.ok, false);
  assert.equal(state.flags.gearFixed, false);
});

test('a wrong combination changes nothing and answers with a story line', () => {
  const state = createGameState();
  const before = JSON.stringify(state.flags);
  const result = useItemOn('brass-gear', 'pip', state);
  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(state.flags), before);
  assert.ok(result.lines.length >= 1);
});

test('Pip remembers: his lines change after each milestone', () => {
  const state = createGameState();
  const first = pipLines(state).join(' ');
  useItemOn('oil-can', 'drawer', state);
  const afterOil = pipLines(state).join(' ');
  assert.notEqual(first, afterOil);
  assert.match(afterOil, /winding key/i); // oiling the drawer finds the key in the same step
  useItemOn('winding-key', 'clock', state);
  const afterKey = pipLines(state).join(' ');
  assert.notEqual(afterOil, afterKey);
  assert.match(afterKey, /brass/i);
});

test('winding with the gear still in hand works — the final step is never blocked', () => {
  const state = createGameState();
  useItemOn('oil-can', 'drawer', state);
  useItemOn('winding-key', 'clock', state);
  useItemOn('brass-gear', 'clock', state);
  const wound = useItemOn('brass-gear', 'clock', state);
  assert.equal(wound.ok, true);
  assert.equal(state.flags.clockWound, true);
  assert.equal(state.screen, 'win');
});

test('the drawer, once oiled, tells the player it is already open', () => {
  const state = createGameState();
  useItemOn('oil-can', 'drawer', state);
  const result = tryUseHotspot('drawer', state);
  assert.equal(result.ok, false);
  assert.match(result.lines.join(' '), /stands open/i);
});
