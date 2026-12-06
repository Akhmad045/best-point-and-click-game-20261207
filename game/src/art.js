// The painted scene, and only the painted scene: every shape on the canvas is drawn here
// with gradients and paths — no borrowed images, no network. The room is one clockmaker's
// workshop at dusk; when the clock is wound, dawn breaks through the window and the light
// of the whole room warms. `paintScene(ctx, state, timeMs)` draws the room, then Mira last.
import { FIELD, HOTSPOTS, PALETTE } from './config.js';

const { width: W, height: H, floorY } = FIELD;

/** A vertical gradient helper: warm light from above, dark at the edges. */
function vgrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** A soft radial glow, for lamps, the moon and the dawn sun. */
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function drawWall(ctx, state) {
  const dawn = state.flags.won;
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, floorY, dawn
    ? [[0, '#7a4a30'], [1, '#4a2c1e']]
    : [[0, PALETTE.wall], [1, PALETTE.wallDark]]);
  ctx.fillRect(0, 0, W, floorY);
  // Wood panelling lines.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 80; x < W; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, floorY); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(W, 300); ctx.stroke();
  // A warm lamp glow over the bench, and the clock's own glow.
  glow(ctx, 210, 340, 260, dawn ? 'rgba(247,178,103,0.28)' : 'rgba(242,201,76,0.16)');
  glow(ctx, 810, 280, 300, dawn ? 'rgba(247,178,103,0.30)' : 'rgba(242,201,76,0.12)');
}

function drawFloor(ctx, state) {
  const dawn = state.flags.won;
  ctx.fillStyle = vgrad(ctx, 0, floorY, 0, H, dawn
    ? [[0, '#6b4423'], [1, '#3a2412']]
    : [[0, PALETTE.floor], [1, '#33200f']]);
  ctx.fillRect(0, floorY, W, H - floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = -40; x < W; x += 110) {
    ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x + 40, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();
  // A worn round rug under the clock.
  ctx.fillStyle = dawn ? '#8a3b4a' : '#5e2f3a';
  ellipse(ctx, 810, 640, 190, 34);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,201,76,0.5)';
  ctx.lineWidth = 3;
  ellipse(ctx, 810, 640, 160, 26);
  ctx.stroke();
}

function drawWindow(ctx, state, timeMs) {
  const dawn = state.flags.won;
  const x = 1030, y = 90, w = 180, h = 300;
  // Arched frame.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.arc(x + w / 2, y + 90, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  // Sky inside the arch.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h - 8);
  ctx.lineTo(x + 12, y + 92);
  ctx.arc(x + w / 2, y + 92, w / 2 - 12, Math.PI, 0);
  ctx.lineTo(x + w - 12, y + h - 8);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = vgrad(ctx, x, y, x, y + h, dawn
    ? [[0, PALETTE.dawnSky], [0.6, PALETTE.dawn], [1, '#f7d9a0']]
    : [[0, PALETTE.nightDeep], [1, PALETTE.night]]);
  ctx.fillRect(x, y, w, h);
  if (dawn) {
    // Rising sun and a few last stars fading.
    glow(ctx, x + w / 2, y + 250, 120, 'rgba(255,220,150,0.9)');
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, x + w / 2, y + 250, 34, 34); ctx.fill();
    ctx.fillStyle = '#f7b267';
    ellipse(ctx, x + w / 2, y + 250, 24, 24); ctx.fill();
  } else {
    // Moon, stars, rooftops.
    ctx.fillStyle = PALETTE.moon;
    ellipse(ctx, x + 55, y + 70, 26, 26); ctx.fill();
    ctx.fillStyle = PALETTE.nightDeep;
    ellipse(ctx, x + 66, y + 62, 22, 22); ctx.fill();
    ctx.fillStyle = 'rgba(244,234,208,0.9)';
    const twinkle = 0.5 + 0.5 * Math.sin(timeMs / 700);
    for (const [sx, sy, r] of [[140, 60, 2], [100, 130, 1.6], [165, 110, 2.2], [70, 160, 1.5], [150, 190, 1.8]]) {
      ctx.globalAlpha = 0.4 + 0.6 * twinkle;
      ellipse(ctx, x + sx, y + sy, r, r); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0e1526';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 250); ctx.lineTo(x + 50, y + 225); ctx.lineTo(x + 95, y + 250);
    ctx.lineTo(x + 130, y + 230); ctx.lineTo(x + w, y + 252); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    // Two lit windows in the town below.
    ctx.fillStyle = 'rgba(242,201,76,0.9)';
    ctx.fillRect(x + 28, y + 240, 8, 10);
    ctx.fillRect(x + 148, y + 242, 8, 10);
  }
  ctx.restore();
  // Mullion bars.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 10); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 190); ctx.lineTo(x + w, y + 190); ctx.stroke();
}

function drawClock(ctx, state, timeMs) {
  const f = state.flags;
  const cx = 810, cy = 280, r = 105;
  // Brass rim and shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, cx + 6, cy + 8, r + 10, r + 10); ctx.fill();
  ctx.fillStyle = PALETTE.clockRim;
  ellipse(ctx, cx, cy, r + 10, r + 10); ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, cx, cy, r + 4, r + 4); ctx.fill();
  if (f.clockOpen && !f.clockWound) {
    // Open face: the works inside — gears on a dark plate.
    ctx.fillStyle = '#2a1f14';
    ellipse(ctx, cx, cy, r - 6, r - 6); ctx.fill();
    const gearSpin = f.gearFixed ? timeMs / 900 : 0;
    drawGear(ctx, cx - 30, cy - 20, 34, gearSpin, f.gearFixed ? PALETTE.brassLight : '#8a6a3a');
    drawGear(ctx, cx + 34, cy + 26, 26, -gearSpin * 1.4, PALETTE.brass);
    if (!f.gearFixed) {
      // The cracked gear: drawn split, one tooth askew.
      ctx.strokeStyle = '#e5534b';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - 52, cy - 42); ctx.lineTo(cx - 8, cy + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 30, cy - 20); ctx.lineTo(cx - 14, cy - 44); ctx.stroke();
    }
    // The open face door, swung to the side.
    ctx.save();
    ctx.translate(cx - r - 58, cy - 60);
    ctx.rotate(-0.5);
    ctx.fillStyle = PALETTE.clockFace;
    roundRect(ctx, 0, 0, 46, 120, 8); ctx.fill();
    ctx.strokeStyle = PALETTE.clockRim; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  } else {
    // Closed face: cream dial, numerals, hands stopped at midnight — or ticking.
    ctx.fillStyle = PALETTE.clockFace;
    ellipse(ctx, cx, cy, r - 6, r - 6); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,20,0.55)';
    ctx.lineWidth = 2;
    ellipse(ctx, cx, cy, r - 18, r - 18); ctx.stroke();
    ctx.fillStyle = '#4a3223';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(numerals[i], cx + Math.cos(a) * (r - 34), cy + Math.sin(a) * (r - 34));
    }
    // Hands: stopped at midnight until wound; then they tick forward. The hand is drawn
    // pointing up at angle 0, so 12 o'clock needs no offset.
    const wound = f.clockWound;
    const seconds = wound ? (state.playSeconds % 60) / 60 : 0;
    const minutes = wound ? ((state.playSeconds / 60) % 60) / 60 : 0;
    const hourAngle = minutes * Math.PI * 2;
    const minuteAngle = seconds * Math.PI * 2;
    drawHand(ctx, cx, cy, hourAngle, 52, 7, '#2e1f16');
    drawHand(ctx, cx, cy, minuteAngle, 78, 5, '#2e1f16');
    if (wound) {
      const tick = (timeMs / 1000) % 1;
      drawHand(ctx, cx, cy, tick * Math.PI * 2, 84, 2, '#b03a2e');
    }
    ctx.fillStyle = PALETTE.brassDark;
    ellipse(ctx, cx, cy, 8, 8); ctx.fill();
  }
  // The clock's wooden case down to the floor, with a glass front the pendulum swings behind.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, cx - 70, cy + r + 4, 140, 150, 10); ctx.fill();
  ctx.fillStyle = '#3a2412';
  roundRect(ctx, cx - 58, cy + r + 16, 116, 126, 8); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, cx - 58, cy + r + 16, 116, 126, 8); ctx.stroke();
  // Pendulum below the face, swinging once the clock runs.
  const swing = f.clockWound ? Math.sin(timeMs / 450) * 0.35 : 0;
  ctx.save();
  ctx.translate(cx, cy + r + 8);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 62); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 0, 70, 16, 16); ctx.fill();
  ctx.restore();
}

/** A brass gear: toothed circle with a hub. `spin` rotates it. */
function drawGear(ctx, x, y, r, spin, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.fillStyle = color;
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4, -r - 6, 8, 12);
  }
  ellipse(ctx, 0, 0, r, r); ctx.fill();
  ctx.fillStyle = '#2a1f14';
  ellipse(ctx, 0, 0, r * 0.45, r * 0.45); ctx.fill();
  ctx.fillStyle = color;
  ellipse(ctx, 0, 0, r * 0.2, r * 0.2); ctx.fill();
  ctx.restore();
}

function drawHand(ctx, cx, cy, angle, length, width, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -length); ctx.stroke();
  ctx.restore();
}

function drawBench(ctx, state) {
  const f = state.flags;
  const x = 90, y = 430, w = 240, h = 130;
  // Bench top and legs.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x - 14, y, w + 28, 22, 6); ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 6, y + 22, 16, h - 22);
  ctx.fillRect(x + w - 22, y + 22, 16, h - 22);
  // The drawer: closed and stuck, or open with the key's glow gone once found.
  ctx.fillStyle = f.drawerOiled ? '#7a5230' : PALETTE.woodDark;
  if (f.drawerOiled) {
    roundRect(ctx, x + 18, y + 30, w - 36, 52, 4); ctx.fill();
    ctx.fillStyle = '#1c130c';
    ctx.fillRect(x + 18, y + 30, w - 36, 52);
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(x + 18, y + 30, w - 36, 10);
  } else {
    roundRect(ctx, x + 18, y + 30, w - 36, 52, 4); ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    roundRect(ctx, x + 18, y + 30, w - 36, 52, 4); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, x + w / 2, y + 56, 9, 9); ctx.fill();
  }
  // Tools and spare gears scattered on the bench.
  drawGear(ctx, x + 44, y + 6, 12, 0.4, PALETTE.brassDark);
  drawGear(ctx, x + 190, y + 4, 10, -0.8, PALETTE.brass);
  ctx.strokeStyle = '#9aa0aa';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 110, y - 2); ctx.lineTo(x + 150, y - 14); ctx.stroke();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x + 148, y - 18, 16, 8);
  // A small oil lamp, lit.
  ctx.fillStyle = PALETTE.brassDark;
  ellipse(ctx, x + 260, y - 6, 14, 18); ctx.fill();
  glow(ctx, x + 260, y - 26, 70, 'rgba(255,200,100,0.35)');
  ctx.fillStyle = '#ffd97a';
  ellipse(ctx, x + 260, y - 26, 6, 10); ctx.fill();
}

function drawCage(ctx, state, timeMs) {
  const x = 90, y = 90, w = 150, h = 150;
  // A chain from the ceiling beam.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, 0); ctx.lineTo(x + w / 2, y - 8); ctx.stroke();
  // Brass cage: domed top, vertical bars, a perch.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x, y + 60);
  ctx.arc(x + w / 2, y + 60, w / 2, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(20,29,48,0.55)';
  ctx.fillRect(x + 4, y + 58, w - 8, 84);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  for (let i = 1; i < 7; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + (w / 7) * i, y + 14); ctx.lineTo(x + (w / 7) * i, y + 142); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x, y + 142); ctx.lineTo(x + w, y + 142); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 58); ctx.lineTo(x + w, y + 58); ctx.stroke();
  // The nightingale on its perch: a small teal bird, head bobbing when it sings.
  const bob = state.flags.heardBird ? Math.sin(timeMs / 160) * 2 : Math.sin(timeMs / 1200) * 1;
  const bx = x + w / 2, by = y + 118 + bob;
  ctx.fillStyle = '#2f7a6e';
  ellipse(ctx, bx, by, 16, 11); ctx.fill();
  ellipse(ctx, bx + 12, by - 8, 8, 7); ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.moveTo(bx + 19, by - 9); ctx.lineTo(bx + 26, by - 6); ctx.lineTo(bx + 19, by - 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#141d30';
  ellipse(ctx, bx + 14, by - 10, 1.8, 1.8); ctx.fill();
  ctx.strokeStyle = '#1d5c52';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(bx - 14, by + 2); ctx.lineTo(bx - 20, by - 4); ctx.stroke();
  if (state.flags.heardBird) {
    // Music notes drifting from the cage.
    ctx.fillStyle = 'rgba(242,201,76,0.95)';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('♪', bx + 30, by - 26 + Math.sin(timeMs / 300) * 4);
    ctx.fillText('♫', bx + 44, by - 40 - Math.sin(timeMs / 260) * 3);
  }
}

function drawPip(ctx, state, timeMs) {
  const x = 1010, y = 420, w = 150, h = 110;
  // The windowsill.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x - 8, y + h - 12, w + 16, 16, 5); ctx.fill();
  // Pip: a grey cat curled on the sill, tail flicking, one ear up.
  const flick = Math.sin(timeMs / 500) * 6;
  ctx.fillStyle = PALETTE.pip;
  ellipse(ctx, x + 70, y + 78, 52, 26); ctx.fill(); // body
  ellipse(ctx, x + 108, y + 58, 22, 20); ctx.fill(); // head
  ctx.beginPath(); ctx.moveTo(x + 94, y + 44); ctx.lineTo(x + 98, y + 26); ctx.lineTo(x + 106, y + 42); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 114, y + 42); ctx.lineTo(x + 120, y + 26); ctx.lineTo(x + 124, y + 44); ctx.closePath(); ctx.fill();
  // Tail, curled around the body, tip flicking.
  ctx.strokeStyle = PALETTE.pip;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 82);
  ctx.quadraticCurveTo(x - 4, y + 96, x + 14, y + 100 + flick);
  ctx.stroke();
  // Closed, contented eyes — open when talked to.
  ctx.strokeStyle = PALETTE.pipLight;
  ctx.lineWidth = 2;
  if (state.flags.metPip) {
    ctx.fillStyle = '#f2c94c';
    ellipse(ctx, x + 104, y + 56, 2.5, 2.5); ctx.fill();
    ellipse(ctx, x + 116, y + 56, 2.5, 2.5); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(x + 100, y + 56); ctx.quadraticCurveTo(x + 104, y + 59, x + 108, y + 56); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 112, y + 56); ctx.quadraticCurveTo(x + 116, y + 59, x + 120, y + 56); ctx.stroke();
  }
  // Whiskers.
  ctx.strokeStyle = 'rgba(200,200,210,0.7)';
  ctx.lineWidth = 1;
  for (const dy of [-2, 2]) {
    ctx.beginPath(); ctx.moveTo(x + 122, y + 62 + dy); ctx.lineTo(x + 138, y + 58 + dy * 2); ctx.stroke();
  }
}

/** Mira, the apprentice: hair bun, dress and apron, boots — a silhouette that reads at a glance. */
function drawMira(ctx, state, timeMs) {
  const m = state.mira;
  const ground = floorY + 20;
  const bob = m.walking ? Math.abs(Math.sin(timeMs / 130)) * 4 : Math.sin(timeMs / 900) * 1.5;
  const x = m.x;
  const y = ground - bob;
  const dir = m.facing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.2, 1.2);
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 4, 30, 7); ctx.fill();
  // Boots and legs.
  ctx.fillStyle = '#2e1f16';
  ctx.fillRect(-10, -34, 8, 34);
  ctx.fillRect(2, -34, 8, 34);
  ellipse(ctx, -8, -2, 9, 5); ctx.fill();
  ellipse(ctx, 6, -2, 9, 5); ctx.fill();
  // Dress: a plum A-line that flares as she walks.
  const flare = m.walking ? 4 : 0;
  ctx.fillStyle = PALETTE.miraDress;
  ctx.beginPath();
  ctx.moveTo(-12, -96);
  ctx.quadraticCurveTo(-26 - flare, -40, -20, -30);
  ctx.lineTo(20, -30);
  ctx.quadraticCurveTo(26 + flare, -40, 12, -96);
  ctx.closePath(); ctx.fill();
  // Apron.
  ctx.fillStyle = PALETTE.miraApron;
  ctx.beginPath();
  ctx.moveTo(-9, -92);
  ctx.lineTo(9, -92);
  ctx.lineTo(13, -38);
  ctx.lineTo(-13, -38);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Arms: one reaching slightly toward where she faces.
  ctx.strokeStyle = PALETTE.miraDress;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -88); ctx.lineTo(-16, -58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -88); ctx.lineTo(10 + dir * 8, -62); ctx.stroke();
  // Head, hair bun, face in profile toward her facing.
  ctx.fillStyle = '#e8c39a';
  ellipse(ctx, dir * 3, -112, 13, 14); ctx.fill();
  ctx.fillStyle = PALETTE.miraHair;
  ellipse(ctx, dir * 2, -120, 14, 10); ctx.fill(); // hair cap
  ellipse(ctx, -dir * 6, -126, 7, 7); ctx.fill(); // bun
  ctx.fillStyle = '#141d30';
  ellipse(ctx, dir * 10, -113, 1.8, 1.8); ctx.fill(); // eye
  ctx.restore();
}

/** Dust motes drifting in the lamplight — the room is alive even when Mira stands still. */
function drawDust(ctx, timeMs) {
  ctx.fillStyle = 'rgba(242,201,76,0.35)';
  for (let i = 0; i < 24; i += 1) {
    const seed = i * 137.5;
    const x = (seed * 7.3 + timeMs * 0.008 * (1 + (i % 3) * 0.3)) % W;
    const y = 120 + ((seed * 3.1 + timeMs * 0.004 * (1 + (i % 2))) % 380);
    ctx.globalAlpha = 0.15 + 0.2 * Math.abs(Math.sin(timeMs / 800 + i));
    ellipse(ctx, x, y, 1.6, 1.6); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** A soft highlight ring on the hovered hotspot, so it reads as usable. */
function drawHotspotGlow(ctx, state, timeMs) {
  if (!state.hovered) return;
  const hs = HOTSPOTS.find((h) => h.id === state.hovered);
  if (!hs) return;
  const pulse = 0.45 + 0.2 * Math.sin(timeMs / 300);
  ctx.strokeStyle = `rgba(255,217,122,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  roundRect(ctx, hs.x - 6, hs.y - 6, hs.w + 12, hs.h + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function paintScene(ctx, state, timeMs) {
  ctx.clearRect(0, 0, W, H);
  drawWall(ctx, state);
  drawWindow(ctx, state, timeMs);
  drawClock(ctx, state, timeMs);
  drawBench(ctx, state);
  drawCage(ctx, state, timeMs);
  drawFloor(ctx, state);
  drawPip(ctx, state, timeMs);
  drawDust(ctx, timeMs);
  drawMira(ctx, state, timeMs);
  drawHotspotGlow(ctx, state, timeMs);
}
