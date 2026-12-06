// Everything drawn on top of the painted scene: the inventory strip, the dialogue box,
// the cursor label, and the title and win screens. The renderer owns the canvas size and
// the letterboxed transform, and the inventory's hit areas, so input.js can ask it where
// a click landed.
import { FIELD, FONT, FONT_UI, HOTSPOTS, ITEMS, PALETTE } from './config.js';
import { paintScene } from './art.js';
import { viewTransform } from './input.js';

const INVENTORY = { y: 656, h: 64, slotW: 170, slotH: 52, gap: 10, x0: 24 };
const DIALOGUE = { x: 180, y: 560, w: 920, h: 92 };

/** The inventory slot (item id) at a logical point, or null. */
export function inventorySlotAt(point) {
  if (point.y < INVENTORY.y + 6 || point.y > INVENTORY.y + 6 + INVENTORY.slotH) return null;
  for (let i = 0; i < 3; i += 1) {
    const x = INVENTORY.x0 + i * (INVENTORY.slotW + INVENTORY.gap);
    if (point.x >= x && point.x < x + INVENTORY.slotW) return i;
  }
  return null;
}

/** Word-wrap a string to lines that fit `maxWidth` at the canvas's current font. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawItemIcon(ctx, itemId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'oil-can') {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.ellipse(0, 4, size * 0.32, size * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-size * 0.1, -size * 0.28, size * 0.2, size * 0.3);
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(size * 0.28, -size * 0.1); ctx.lineTo(size * 0.5, -size * 0.34); ctx.stroke();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath(); ctx.ellipse(0, -size * 0.3, size * 0.12, size * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'brass-gear') {
    ctx.fillStyle = PALETTE.brassLight;
    for (let i = 0; i < 8; i += 1) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2); ctx.fillRect(-3, -size * 0.5, 6, 10); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1f14';
    ctx.beginPath(); ctx.arc(0, 0, size * 0.14, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'winding-key') {
    ctx.strokeStyle = PALETTE.brassLight; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-size * 0.42, 0); ctx.lineTo(size * 0.2, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(-size * 0.42, 0, size * 0.16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.2, 0); ctx.lineTo(size * 0.2, size * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.34, 0); ctx.lineTo(size * 0.34, size * 0.24); ctx.stroke();
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,8,0.88)';
  ctx.fillRect(0, INVENTORY.y, FIELD.width, INVENTORY.h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, INVENTORY.y); ctx.lineTo(FIELD.width, INVENTORY.y); ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 13px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', INVENTORY.x0, INVENTORY.y + 12);
  state.inventory.forEach((itemId, i) => {
    const x = INVENTORY.x0 + i * (INVENTORY.slotW + INVENTORY.gap);
    const y = INVENTORY.y + 6;
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#3a2c12' : '#2c211a';
    ctx.strokeStyle = selected ? PALETTE.highlight : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, INVENTORY.slotW, INVENTORY.slotH, 8); ctx.fill(); ctx.stroke();
    drawItemIcon(ctx, itemId, x + 30, y + INVENTORY.slotH / 2, 34);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 14px ${FONT_UI}`;
    ctx.fillText(ITEMS[itemId].label, x + 56, y + 20);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT_UI}`;
    const blurb = selected ? 'Click a hotspot to use it' : 'Click to take it in hand';
    ctx.fillText(blurb, x + 56, y + 38);
  });
  // The goal, always in view: what the clock needs next.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  const goal = state.flags.won
    ? 'The town wakes — the clock sings again.'
    : !state.flags.drawerOiled
      ? 'The clock has stopped. Something is hidden in the workshop…'
      : !state.flags.clockOpen
        ? 'The winding key is yours. The clock waits.'
        : !state.flags.gearFixed
          ? 'The clock face is open. A gear is broken.'
          : 'The clock is whole. Wind it, before dawn.';
  ctx.fillText(goal, FIELD.width - 24, INVENTORY.y + INVENTORY.h / 2);
  ctx.textAlign = 'left';
}

function drawDialogue(ctx, state) {
  const line = state.dialogue[0];
  if (!line) return;
  ctx.fillStyle = 'rgba(24,17,11,0.94)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(line.speaker, DIALOGUE.x + 24, DIALOGUE.y + 26);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${FONT}`;
  const lines = wrapText(ctx, line.text, DIALOGUE.w - 48);
  lines.slice(0, 2).forEach((text, i) => ctx.fillText(text, DIALOGUE.x + 24, DIALOGUE.y + 52 + i * 24));
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.textAlign = 'right';
  ctx.fillText(state.dialogue.length > 1 ? 'click to continue ▸' : 'click to close ✕', DIALOGUE.x + DIALOGUE.w - 20, DIALOGUE.y + DIALOGUE.h - 14);
  ctx.textAlign = 'left';
}

function drawHoverLabel(ctx, state, input) {
  if (!input.mouse || !state.hovered || state.dialogue.length > 0) return;
  const hs = HOTSPOTS.find((h) => h.id === state.hovered);
  if (!hs) return;
  const verb = state.selectedItem ? `Use ${ITEMS[state.selectedItem].label} on ${hs.label}` : hs.verb;
  ctx.font = `600 15px ${FONT_UI}`;
  const w = ctx.measureText(verb).width + 24;
  let x = Math.min(Math.max(input.mouse.x + 16, 8), FIELD.width - w - 8);
  let y = Math.min(Math.max(input.mouse.y - 34, 8), FIELD.height - 40);
  ctx.fillStyle = 'rgba(20,14,8,0.92)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 28, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.highlight;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(verb, x + 12, y + 15);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(12,9,6,0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = `bold 54px ${FONT}`;
  ctx.fillText('The Clockmaker\'s Last Key', FIELD.width / 2, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `21px ${FONT}`;
  ctx.fillText('The town\'s great clock has stopped, and dawn is coming.', FIELD.width / 2, 300);
  ctx.fillText('You are Mira, the apprentice. Find the key. Mend the clock. Wind it.', FIELD.width / 2, 332);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `16px ${FONT_UI}`;
  ctx.fillText('Click a hotspot to walk to it and use it · Hover to see what answers · Tab cycles hotspots', FIELD.width / 2, 400);
  ctx.fillText('Space advances dialogue · Click your satchel to take an object in hand', FIELD.width / 2, 426);
  const pulse = 0.6 + 0.4 * Math.sin(state.timeMs / 400);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.highlight;
  ctx.font = `600 20px ${FONT_UI}`;
  ctx.fillText('Click or press Space to begin', FIELD.width / 2, 490);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawWin(ctx, state, best) {
  ctx.fillStyle = 'rgba(20,12,6,0.7)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.font = `bold 48px ${FONT}`;
  ctx.fillText('The Town Wakes', FIELD.width / 2, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `21px ${FONT}`;
  ctx.fillText('The great clock sings again, and dawn breaks over the rooftops.', FIELD.width / 2, 288);
  const seconds = Math.round(state.playSeconds);
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `17px ${FONT_UI}`;
  ctx.fillText(`Finished in ${mm}:${ss}${best !== null ? `  ·  Best ${best}` : ''}`, FIELD.width / 2, 330);
  const pulse = 0.6 + 0.4 * Math.sin(state.timeMs / 400);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.highlight;
  ctx.font = `600 19px ${FONT_UI}`;
  ctx.fillText('Click or press Space to play again', FIELD.width / 2, 400);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function draw(state, input, best) {
    resize();
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#141d30';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const { scale, ox, oy } = viewTransform(canvas);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    paintScene(ctx, state, state.timeMs);
    drawInventory(ctx, state);
    drawDialogue(ctx, state);
    drawHoverLabel(ctx, state, input);
    if (state.screen === 'title') drawTitle(ctx, state);
    else if (state.screen === 'win') drawWin(ctx, state, best);
  }

  return { draw };
}
