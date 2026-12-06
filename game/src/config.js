// Every tuning number, colour and hotspot in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends on the screen size.
// The scene is one clockmaker's workshop at dusk: the great wall clock is the focal point,
// the workbench and its drawer sit left, the nightingale cage hangs top-left, the arched window
// and Pip the cat are on the right.

export const FIELD = { width: 1280, height: 720, floorY: 560 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Mira, the apprentice clockmaker: how fast she walks, in logical pixels per second. */
export const MIRA = { width: 54, height: 132, speed: 260, startX: 640 };

/** Dusk palette: warm amber lamplight against teal night, wood browns, brass. */
export const PALETTE = {
  wall: '#3a2c22',
  wallDark: '#2c211a',
  floor: '#4a3223',
  floorLight: '#5d4029',
  wood: '#6b4423',
  woodDark: '#54341a',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  brassLight: '#f2c94c',
  clockFace: '#f3e6c8',
  clockRim: '#8a5a1e',
  night: '#1d2b45',
  nightDeep: '#141d30',
  moon: '#f4ead0',
  dawn: '#f7b267',
  dawnSky: '#e8875a',
  text: '#f5efe0',
  muted: '#c9b896',
  panel: '#241a12',
  panelEdge: '#6b4423',
  highlight: '#ffd97a',
  miraDress: '#7a4a6e',
  miraApron: '#e8dcc0',
  miraHair: '#2e1f16',
  pip: '#3b3b46',
  pipLight: '#6d6d80',
};

/** System font stack only — no webfont, so the game loads nothing over the network. */
export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * Hotspots the player can click. x/y/w/h are logical pixels; `verb` is the cursor label
 * shown on hover; `walkX` is where Mira stands to use it.
 */
export const HOTSPOTS = [
  { id: 'clock', label: 'the Great Clock', verb: 'Look at the clock', x: 700, y: 110, w: 220, h: 330, walkX: 810 },
  { id: 'drawer', label: 'the workbench drawer', verb: 'Open the drawer', x: 90, y: 430, w: 240, h: 130, walkX: 210 },
  { id: 'cage', label: 'the nightingale cage', verb: 'Listen to the nightingale', x: 90, y: 90, w: 150, h: 150, walkX: 165 },
  { id: 'window', label: 'the arched window', verb: 'Look out the window', x: 1030, y: 90, w: 180, h: 300, walkX: 1120 },
  { id: 'pip', label: 'Pip the cat', verb: 'Talk to Pip', x: 1010, y: 420, w: 150, h: 110, walkX: 1060 },
];

/** Inventory items, in the order they appear in the strip. */
export const ITEMS = {
  'oil-can': { id: 'oil-can', label: 'Oil Can', blurb: 'A brass oil can, half full. Smells of wintergreen.' },
  'brass-gear': { id: 'brass-gear', label: 'Brass Gear', blurb: 'A spare gear, cut for the great clock. It fits — probably.' },
  'winding-key': { id: 'winding-key', label: 'Winding Key', blurb: 'The clock\'s own winding key, heavy as a promise.' },
};

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'clockmakers-last-key.best-seconds';
