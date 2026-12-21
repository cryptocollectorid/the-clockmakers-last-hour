// Procedural illustration of one lamplit room: the clockmaker's study.
// Every plank, book spine, fern leaf and star is drawn with Canvas 2D
// paths at runtime. There are no image files in this game at all.
//
// Coordinate system: a fixed 1280x720 stage. The HUD occupies y 0..52,
// the room y 52..604 and the examine/inventory strip y 604..720.
// main.js scales this stage to fit the window, so all art and all
// hotspot rectangles below are written in stage coordinates.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// Clickable regions, matched to the furniture drawn in this file.
// Order matters for Tab cycling: it walks the room left to right.
export const HOTSPOTS = [
  { id: 'books', label: 'Bookshelf', x: 36, y: 96, w: 252, h: 464 },
  { id: 'window', label: 'Window', x: 330, y: 92, w: 220, h: 240 },
  { id: 'desk', label: 'Desk & note', x: 322, y: 352, w: 200, h: 208 },
  { id: 'painting', label: 'Painting', x: 592, y: 96, w: 210, h: 176 },
  { id: 'chest', label: 'Padlocked chest', x: 606, y: 428, w: 214, h: 132 },
  { id: 'clock', label: 'Wall clock', x: 836, y: 88, w: 122, h: 224 },
  { id: 'fern', label: 'Fern', x: 846, y: 356, w: 122, h: 204 },
  { id: 'drawer', label: 'Keypad drawer', x: 512, y: 440, w: 120, h: 120 },
  { id: 'door', label: 'Locked door', x: 1010, y: 84, w: 226, h: 476 },
];

const INK = '#2a1a10';

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Deterministic pseudo-random numbers so the room looks identical on
// every visit (and in every screenshot): a tiny linear congruential
// generator seeded per furniture piece.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function woodPanel(ctx, x, y, w, h, base, dark, light) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, light);
  grad.addColorStop(0.5, base);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  const rand = rng(Math.floor(x * 7 + y * 13 + w));
  ctx.strokeStyle = 'rgba(40,22,10,0.18)';
  ctx.lineWidth = 1;
  for (let i = 0; i < Math.floor(h / 14); i++) {
    const gy = y + 6 + rand() * (h - 12);
    ctx.beginPath();
    ctx.moveTo(x + 3, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy + rand() * 4 - 2, x + w * 0.7, gy + rand() * 4 - 2, x + w - 3, gy);
    ctx.stroke();
  }
}

function drawWallsAndFloor(ctx, t) {
  // Upper wall: deep teal-green plaster with a faint damask diamond grid.
  const wall = ctx.createLinearGradient(0, 52, 0, 470);
  wall.addColorStop(0, '#33504a');
  wall.addColorStop(0.65, '#2a443e');
  wall.addColorStop(1, '#223832');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 52, STAGE_W, 418);
  ctx.fillStyle = 'rgba(255,235,190,0.045)';
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 26; col++) {
      const cx = col * 52 + (row % 2 ? 26 : 0) + 8;
      const cy = 84 + row * 46;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 9);
      ctx.lineTo(cx + 7, cy);
      ctx.lineTo(cx, cy + 9);
      ctx.lineTo(cx - 7, cy);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Wainscot rail and panels.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, 462, STAGE_W, 10);
  ctx.fillStyle = '#6b452a';
  ctx.fillRect(0, 462, STAGE_W, 3);
  woodPanel(ctx, 0, 472, STAGE_W, 92, '#54351f', '#3c2514', '#664228');
  ctx.strokeStyle = 'rgba(24,13,6,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const px = 18 + i * 144;
    ctx.strokeRect(px, 486, 116, 62);
    ctx.strokeStyle = 'rgba(255,214,150,0.10)';
    ctx.strokeRect(px + 3, 489, 110, 56);
    ctx.strokeStyle = 'rgba(24,13,6,0.55)';
  }
  // Floorboards receding to the skirting.
  const floor = ctx.createLinearGradient(0, 564, 0, 612);
  floor.addColorStop(0, '#5d3d24');
  floor.addColorStop(1, '#7a5130');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 564, STAGE_W, 48);
  ctx.strokeStyle = 'rgba(30,17,8,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 16; i++) {
    const fx = i * 80;
    line(ctx, fx, 564, fx - 46, 612, 'rgba(30,17,8,0.45)', 1.5);
  }
  line(ctx, 0, 586, STAGE_W, 586, 'rgba(30,17,8,0.35)', 1);
  // Woven rug, mostly hidden behind the chest, anchoring the middle.
  ctx.save();
  ctx.translate(660, 592);
  ctx.scale(1, 0.22);
  const rug = ctx.createRadialGradient(0, 0, 30, 0, 0, 330);
  rug.addColorStop(0, '#8c3b34');
  rug.addColorStop(0.72, '#74302c');
  rug.addColorStop(0.86, '#c8a15c');
  rug.addColorStop(0.92, '#5e2a33');
  rug.addColorStop(1, '#47202a');
  ctx.fillStyle = rug;
  ctx.beginPath();
  ctx.arc(0, 0, 330, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,210,150,0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 250, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // Moonlight shaft from the window, soft and cool against the lamplight.
  const shaft = ctx.createLinearGradient(360, 110, 700, 600);
  shaft.addColorStop(0, 'rgba(170,200,235,0.14)');
  shaft.addColorStop(1, 'rgba(170,200,235,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(352, 118);
  ctx.lineTo(528, 118);
  ctx.lineTo(760, 604);
  ctx.lineTo(430, 604);
  ctx.closePath();
  ctx.fill();
  void t;
}

const BOOK_COLORS = ['#7a4a2e', '#4d5d43', '#5d4a6b', '#8a6d3b', '#44586e', '#71563a', '#77683f', '#3f5a52'];
// Exactly three crimson spines stand among the muted cloth bindings:
// the second digit of the drawer code, hidden in plain sight.
const CRIMSON_AT = new Set(['0:4', '1:7', '3:2']);

function drawBookshelf(ctx) {
  const x = 36, y = 96, w = 252, h = 464;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 10, y + 14, w, h);
  woodPanel(ctx, x, y, w, h, '#4e3018', '#33200f', '#5f3c20');
  ctx.strokeStyle = '#241407';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  // Arched pediment with a carved gear medallion: the clockmaker's mark.
  ctx.fillStyle = '#5f3c20';
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 6);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w + 4, y + 6);
  ctx.lineTo(x + w + 4, y + 18);
  ctx.lineTo(x - 4, y + 18);
  ctx.closePath();
  ctx.fill();
  drawGear(ctx, x + w / 2, y - 8, 15, '#c8a15c', '#8a6d3b');
  const shelfRows = 4;
  const innerX = x + 16, innerW = w - 32;
  const rowH = (h - 44) / shelfRows;
  for (let row = 0; row < shelfRows; row++) {
    const shelfY = y + 28 + row * rowH;
    ctx.fillStyle = '#2c1a0c';
    ctx.fillRect(innerX, shelfY, innerW, rowH - 12);
    const rand = rng(1000 + row * 77);
    let bx = innerX + 6;
    let index = 0;
    while (bx < innerX + innerW - 18) {
      const bw = 13 + rand() * 11;
      const bh = rowH - 34 - rand() * 16;
      const by = shelfY + rowH - 14 - bh;
      const crimson = CRIMSON_AT.has(`${row}:${index}`);
      ctx.fillStyle = crimson ? '#b02030' : BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
      // One book per row leans, as if pulled out and pushed back carelessly.
      if (index === 6 && row !== 2) {
        ctx.save();
        ctx.translate(bx + bw / 2, shelfY + rowH - 14);
        ctx.rotate(-0.13);
        ctx.fillRect(-bw / 2, -bh, bw, bh);
        ctx.fillStyle = 'rgba(255,225,170,0.75)';
        ctx.fillRect(-bw / 2 + 2, -bh + 8, bw - 4, 2.5);
        ctx.fillRect(-bw / 2 + 2, -16, bw - 4, 2.5);
        ctx.restore();
      } else {
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = crimson ? 'rgba(255,215,160,0.95)' : 'rgba(255,225,170,0.55)';
        ctx.fillRect(bx + 2, by + 7, bw - 4, 2.5);
        ctx.fillRect(bx + 2, by + bh - 13, bw - 4, 2.5);
        if (crimson) {
          ctx.fillStyle = '#ffd9a0';
          ctx.beginPath();
          ctx.arc(bx + bw / 2, by + bh / 2, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      bx += bw + 2.5;
      index++;
    }
    // Shelf board with a lit front edge.
    woodPanel(ctx, innerX - 4, shelfY + rowH - 14, innerW + 8, 12, '#5f3c20', '#3c2514', '#75502c');
  }
}

export function drawGear(ctx, cx, cy, radius, fill, edge) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const teeth = 9;
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? radius : radius * 0.8;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2c1a0c';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWindow(ctx, t) {
  const x = 330, y = 92, w = 220, h = 240;
  // Night sky, rooftops and a crescent moon behind glass.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#101c33');
  sky.addColorStop(0.7, '#1d2c47');
  sky.addColorStop(1, '#2a3a55');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  const rand = rng(4242);
  ctx.fillStyle = 'rgba(230,238,255,0.85)';
  for (let i = 0; i < 46; i++) {
    const sx = x + 8 + rand() * (w - 16);
    const sy = y + 8 + rand() * (h - 90);
    const tw = 0.6 + 0.4 * Math.sin(t * 1.7 + i * 1.3);
    ctx.globalAlpha = 0.35 + 0.6 * tw;
    ctx.fillRect(sx, sy, 1.8, 1.8);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e9e2c8';
  ctx.beginPath();
  ctx.arc(x + w - 52, y + 52, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16233c';
  ctx.beginPath();
  ctx.arc(x + w - 40, y + 44, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d1524';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 52);
  ctx.lineTo(x + 52, y + h - 84);
  ctx.lineTo(x + 104, y + h - 52);
  ctx.lineTo(x + 150, y + h - 76);
  ctx.lineTo(x + w, y + h - 44);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c96b';
  const lit = [[36, 196], [78, 208], [128, 192], [176, 206], [58, 222], [152, 224]];
  for (const [lx, ly] of lit) ctx.fillRect(x + lx, y + ly, 7, 9);
  // Frame, muntins and sill.
  ctx.strokeStyle = '#3a2413';
  ctx.lineWidth = 10;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  ctx.lineWidth = 6;
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#3a2413', 6);
  line(ctx, x, y + h / 2, x + w, y + h / 2, '#3a2413', 6);
  woodPanel(ctx, x - 10, y + h, w + 20, 14, '#5f3c20', '#3c2514', '#75502c');
  // Heavy curtains, tied back.
  for (const side of [0, 1]) {
    const cx0 = side === 0 ? x - 14 : x + w + 14;
    const dir = side === 0 ? 1 : -1;
    const grad = ctx.createLinearGradient(cx0, y, cx0 + dir * 58, y);
    grad.addColorStop(0, '#5e2430');
    grad.addColorStop(0.6, '#7c3040');
    grad.addColorStop(1, '#4a1c26');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx0, y - 16);
    ctx.lineTo(cx0 + dir * 56, y - 16);
    ctx.bezierCurveTo(cx0 + dir * 44, y + 90, cx0 + dir * 20, y + 150, cx0 + dir * 30, y + h + 26);
    ctx.lineTo(cx0, y + h + 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,6,10,0.35)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx0 + dir * i * 13, y - 12);
      ctx.bezierCurveTo(cx0 + dir * (i * 11), y + 90, cx0 + dir * (i * 6), y + 160, cx0 + dir * (i * 8), y + h + 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#c8a15c';
    ctx.fillRect(side === 0 ? cx0 : cx0 - 34, y + 158, 34, 7);
  }
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(x - 22, y - 22, w + 44, 7);
  ctx.beginPath();
  ctx.arc(x - 26, y - 18, 8, 0, Math.PI * 2);
  ctx.arc(x + w + 26, y - 18, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawPainting(ctx) {
  const x = 592, y = 96, w = 210, h = 176;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 8, y + 10, w, h);
  const frame = ctx.createLinearGradient(x, y, x + w, y + h);
  frame.addColorStop(0, '#a87f3e');
  frame.addColorStop(0.5, '#7c5a28');
  frame.addColorStop(1, '#96702f');
  ctx.fillStyle = frame;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#4a3512';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 9, y + 9, w - 18, h - 18);
  // A painted seascape at dusk. Two great stars burn above the water:
  // the fourth digit of the code. The rest are mere specks.
  const ix = x + 16, iy = y + 16, iw = w - 32, ih = h - 32;
  const sky = ctx.createLinearGradient(0, iy, 0, iy + ih);
  sky.addColorStop(0, '#1c2b4a');
  sky.addColorStop(0.55, '#5a4a63');
  sky.addColorStop(0.72, '#c47a4a');
  sky.addColorStop(0.74, '#2e4a5e');
  sky.addColorStop(1, '#1d3345');
  ctx.fillStyle = sky;
  ctx.fillRect(ix, iy, iw, ih);
  const rand = rng(777);
  ctx.fillStyle = 'rgba(240,240,255,0.55)';
  for (let i = 0; i < 30; i++) {
    ctx.fillRect(ix + rand() * iw, iy + rand() * ih * 0.5, 1.4, 1.4);
  }
  for (const [sx, sy] of [[ix + 48, iy + 38], [ix + 138, iy + 26]]) {
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 22);
    glow.addColorStop(0, 'rgba(255,240,190,0.95)');
    glow.addColorStop(0.35, 'rgba(255,220,150,0.35)');
    glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 11 : 3.4;
      const px = sx + Math.cos(a) * r, py = sy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  // Headland, lighthouse and its beam.
  ctx.fillStyle = '#141e2c';
  ctx.beginPath();
  ctx.moveTo(ix, iy + ih);
  ctx.lineTo(ix, iy + ih * 0.78);
  ctx.quadraticCurveTo(ix + 56, iy + ih * 0.66, ix + 92, iy + ih * 0.8);
  ctx.lineTo(ix + 104, iy + ih);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8ddc4';
  ctx.beginPath();
  ctx.moveTo(ix + 62, iy + ih * 0.72);
  ctx.lineTo(ix + 68, iy + ih * 0.44);
  ctx.lineTo(ix + 80, iy + ih * 0.44);
  ctx.lineTo(ix + 86, iy + ih * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a83a32';
  ctx.fillRect(ix + 65, iy + ih * 0.56, 18, 8);
  ctx.fillStyle = 'rgba(255,230,160,0.20)';
  ctx.beginPath();
  ctx.moveTo(ix + 74, iy + ih * 0.46);
  ctx.lineTo(ix + iw, iy + ih * 0.30);
  ctx.lineTo(ix + iw, iy + ih * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(ix + 69, iy + ih * 0.42, 10, 8);
  // Wave flecks catching the last light.
  ctx.strokeStyle = 'rgba(240,200,150,0.5)';
  ctx.lineWidth = 1.6;
  const waves = rng(31);
  for (let i = 0; i < 16; i++) {
    const wx = ix + 96 + waves() * (iw - 110);
    const wy = iy + ih * 0.78 + waves() * ih * 0.18;
    line(ctx, wx, wy, wx + 12 + waves() * 14, wy, 'rgba(240,200,150,0.45)', 1.6);
  }
  // Brass nameplate.
  ctx.fillStyle = '#c8a15c';
  rr(ctx, x + w / 2 - 42, y + h - 13, 84, 10, 3);
  ctx.fill();
  ctx.fillStyle = '#4a3512';
  ctx.font = 'italic 7.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Two stars over Gull Rock', x + w / 2, y + h - 5.5);
}

function drawClock(ctx, t) {
  const cx = 897, cy = 152, r = 56;
  // Longcase-style wall clock: hood, dial and a pendulum window below.
  woodPanel(ctx, cx - 61, 88, 122, 224, '#54351f', '#36200f', '#664228');
  ctx.strokeStyle = '#241407';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - 61, 88, 122, 224);
  ctx.fillStyle = '#664228';
  ctx.beginPath();
  ctx.moveTo(cx - 68, 92);
  ctx.quadraticCurveTo(cx, 52, cx + 68, 92);
  ctx.lineTo(cx + 68, 104);
  ctx.lineTo(cx - 68, 104);
  ctx.closePath();
  ctx.fill();
  drawGear(ctx, cx, 74, 13, '#c8a15c', '#8a6d3b');
  // Dial.
  const dial = ctx.createRadialGradient(cx - 14, cy - 16, 8, cx, cy, r);
  dial.addColorStop(0, '#f4e8cd');
  dial.addColorStop(0.8, '#e6d3ab');
  dial.addColorStop(1, '#cbb27f');
  ctx.fillStyle = dial;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((text, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(text, cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16));
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const inner = i % 5 === 0 ? r - 8 : r - 5;
    line(ctx, cx + Math.cos(a) * inner, cy + Math.sin(a) * inner,
      cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), 'rgba(42,26,16,0.7)', i % 5 === 0 ? 2 : 1);
  }
  // The clock stopped at seven o'clock sharp: first digit of the code.
  // Minute hand straight up, hour hand on VII, second hand frozen.
  const hand = (angle, length, width, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(angle) * 8, cy - Math.sin(angle) * 8);
    ctx.lineTo(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
    ctx.stroke();
    ctx.lineCap = 'butt';
  };
  hand((7 / 12) * Math.PI * 2 - Math.PI / 2, 30, 6, INK);
  hand(-Math.PI / 2, 44, 4, INK);
  hand((38 / 60) * Math.PI * 2 - Math.PI / 2, 47, 1.6, '#a83a32');
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(42,26,16,0.75)';
  ctx.font = 'italic 9px Georgia, serif';
  ctx.fillText('E. Vane, horologist', cx, cy + 26);
  // Pendulum window: the bob hangs still, slightly off centre.
  ctx.fillStyle = '#1d1208';
  rr(ctx, cx - 34, 224, 68, 76, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  rr(ctx, cx - 34, 224, 68, 76, 8);
  ctx.stroke();
  const sway = Math.sin(t * 0.6) * 1.5;
  line(ctx, cx, 228, cx + sway, 278, '#c8a15c', 3);
  const bob = ctx.createRadialGradient(cx + sway - 4, 274, 2, cx + sway, 280, 15);
  bob.addColorStop(0, '#f0d492');
  bob.addColorStop(1, '#9a7434');
  ctx.fillStyle = bob;
  ctx.beginPath();
  ctx.arc(cx + sway, 280, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(cx - 30, 300);
  ctx.lineTo(cx - 8, 228);
  ctx.lineTo(cx + 4, 228);
  ctx.lineTo(cx - 18, 300);
  ctx.closePath();
  ctx.fill();
}

function drawDesk(ctx, state, t) {
  const x = 322, topY = 392, w = 310;
  // Desk body and legs.
  woodPanel(ctx, x + 8, topY + 18, w - 16, 150, '#4e3018', '#33200f', '#5f3c20');
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 16, topY + 168, w - 10, 12);
  // Left pedestal drawers with brass pulls.
  for (let i = 0; i < 3; i++) {
    const dy = topY + 34 + i * 46;
    woodPanel(ctx, x + 22, dy, 128, 38, '#5a3820', '#3c2514', '#6b452a');
    ctx.strokeStyle = 'rgba(24,13,6,0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 22, dy, 128, 38);
    ctx.strokeStyle = '#c8a15c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 86, dy + 19, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Desktop slab with a lit front edge.
  woodPanel(ctx, x - 6, topY, w + 12, 20, '#6b452a', '#4a2f1c', '#7d5535');
  ctx.fillStyle = 'rgba(255,220,160,0.25)';
  ctx.fillRect(x - 6, topY, w + 12, 3);
  // Green banker's lamp, the room's warm heart.
  const lampX = x + 52, lampBaseY = topY;
  const flicker = 0.92 + 0.08 * Math.sin(t * 7.3) * Math.sin(t * 2.9 + 1.2);
  const glow = ctx.createRadialGradient(lampX + 6, lampBaseY - 58, 6, lampX + 6, lampBaseY - 58, 300);
  glow.addColorStop(0, `rgba(255,196,110,${0.34 * flicker})`);
  glow.addColorStop(0.5, `rgba(255,170,90,${0.13 * flicker})`);
  glow.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lampX + 6, lampBaseY - 58, 300, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.ellipse(lampX, lampBaseY - 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  line(ctx, lampX, lampBaseY - 4, lampX + 4, lampBaseY - 46, '#a87f3e', 5);
  const shade = ctx.createLinearGradient(lampX - 34, 0, lampX + 44, 0);
  shade.addColorStop(0, '#1e4d3a');
  shade.addColorStop(0.45, '#2e7d5b');
  shade.addColorStop(1, '#173d2e');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(lampX - 36, lampBaseY - 42);
  ctx.quadraticCurveTo(lampX + 4, lampBaseY - 86, lampX + 46, lampBaseY - 42);
  ctx.quadraticCurveTo(lampX + 4, lampBaseY - 30, lampX - 36, lampBaseY - 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255,224,150,${0.95 * flicker})`;
  ctx.beginPath();
  ctx.ellipse(lampX + 5, lampBaseY - 40, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Open ledger, inkwell and spectacles on the blotter.
  ctx.fillStyle = '#31473c';
  rr(ctx, x + 108, topY - 12, 150, 14, 3);
  ctx.fill();
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(x + 128, topY - 14);
  ctx.lineTo(x + 178, topY - 20);
  ctx.lineTo(x + 178, topY - 4);
  ctx.lineTo(x + 128, topY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 228, topY - 14);
  ctx.lineTo(x + 178, topY - 20);
  ctx.lineTo(x + 178, topY - 4);
  ctx.lineTo(x + 228, topY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,50,30,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    line(ctx, x + 136, topY - 13 + i * 3.4, x + 170, topY - 16 + i * 3.4, 'rgba(70,50,30,0.5)', 1);
    line(ctx, x + 186, topY - 16 + i * 3.4, x + 220, topY - 13 + i * 3.4, 'rgba(70,50,30,0.5)', 1);
  }
  ctx.fillStyle = '#1c2430';
  rr(ctx, x + 266, topY - 20, 20, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#0c0f16';
  ctx.beginPath();
  ctx.ellipse(x + 276, topY - 20, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  line(ctx, x + 276, topY - 20, x + 306, topY - 40, '#e8ddc4', 2.5);
  // The folded note, until the player takes it.
  if (!state.flags.note) {
    ctx.save();
    ctx.translate(x + 128, topY - 30);
    ctx.rotate(-0.16);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(-24, -12, 52, 30);
    ctx.fillStyle = '#f2e5c4';
    ctx.fillRect(-27, -16, 52, 30);
    ctx.strokeStyle = 'rgba(120,90,50,0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-27, -16, 52, 30);
    line(ctx, -27, -16, 0, 2, 'rgba(120,90,50,0.5)', 1);
    line(ctx, 25, -16, 0, 2, 'rgba(120,90,50,0.5)', 1);
    ctx.fillStyle = '#a83a32';
    ctx.beginPath();
    ctx.arc(0, 3, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7c2620';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('V', 0, 3.5);
    ctx.restore();
  }
  drawKeypadDrawer(ctx, state);
}

function drawKeypadDrawer(ctx, state) {
  // Right pedestal: a steel drawer front with a brass keypad. This is
  // lock one of three; clicking it opens the keypad close-up.
  const x = 512, y = 440, w = 120, h = 120;
  const open = state.flags.safe;
  if (open) {
    // Drawer slid toward the viewer: dark cavity, tray, empty key rest.
    ctx.fillStyle = '#140b05';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#6a655c';
    ctx.beginPath();
    ctx.moveTo(x - 14, y + h + 26);
    ctx.lineTo(x + 6, y + h - 34);
    ctx.lineTo(x + w - 6, y + h - 34);
    ctx.lineTo(x + w + 14, y + h + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a746a';
    ctx.fillRect(x - 14, y + h + 20, w + 28, 12);
    ctx.fillStyle = '#2c2a26';
    rr(ctx, x + 26, y + h - 24, w - 52, 30, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,190,130,0.5)';
    ctx.lineWidth = 1.5;
    rr(ctx, x + 26, y + h - 24, w - 52, 30, 5);
    ctx.stroke();
    ctx.fillStyle = '#9fd8a8';
    ctx.beginPath();
    ctx.arc(x + w - 16, y + 16, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#5b5f63');
  steel.addColorStop(0.5, '#42464b');
  steel.addColorStop(1, '#33373c');
  ctx.fillStyle = steel;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#191c1f';
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 6);
  ctx.stroke();
  // Rivets in the corners.
  ctx.fillStyle = '#22252a';
  for (const [rx, ry] of [[x + 13, y + 13], [x + w - 13, y + 13], [x + 13, y + h - 13], [x + w - 13, y + h - 13]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Keypad: twelve brass-rimmed buttons in miniature.
  const padX = x + 24, padY = y + 30, bw = 20, bh = 16, gap = 6;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const bx = padX + col * (bw + gap);
      const by = padY + row * (bh + gap);
      ctx.fillStyle = '#24272c';
      rr(ctx, bx, by, bw, bh, 3);
      ctx.fill();
      ctx.strokeStyle = '#a87f3e';
      ctx.lineWidth = 1.2;
      rr(ctx, bx, by, bw, bh, 3);
      ctx.stroke();
      ctx.fillStyle = '#e8d9ae';
      ctx.beginPath();
      ctx.arc(bx + bw / 2, by + bh / 2, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Status lamp and engraved plate.
  const blink = state.keypadOpen ? '#ffd76b' : '#e05a4a';
  ctx.fillStyle = blink;
  ctx.beginPath();
  ctx.arc(x + w - 18, y + 18, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,217,174,0.85)';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('VANE & SONS', x + 14, y + 18);
}

function drawChest(ctx, state) {
  const x = 606, y = 452, w = 214, h = 108;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 8, w / 2 + 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.chest) {
    // Lid thrown back, lamplight pooling on velvet and clock parts.
    ctx.save();
    ctx.translate(x, y + 6);
    ctx.rotate(-0.5);
    woodPanel(ctx, 0, -52, w, 56, '#5a3820', '#3c2514', '#6b452a');
    ctx.strokeStyle = '#241407';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(0, -52, w, 56);
    ctx.fillStyle = '#5e2430';
    ctx.fillRect(10, -44, w - 20, 40);
    ctx.restore();
    woodPanel(ctx, x, y, w, h, '#54351f', '#36200f', '#664228');
    ctx.fillStyle = '#47202a';
    ctx.fillRect(x + 10, y + 4, w - 20, 30);
    const pool = ctx.createRadialGradient(x + w / 2, y + 18, 4, x + w / 2, y + 18, 110);
    pool.addColorStop(0, 'rgba(255,210,130,0.5)');
    pool.addColorStop(1, 'rgba(255,210,130,0)');
    ctx.fillStyle = pool;
    ctx.fillRect(x, y - 6, w, 60);
    drawGear(ctx, x + 52, y + 20, 17, '#c8a15c', '#8a6d3b');
    drawGear(ctx, x + 92, y + 24, 12, '#a87f3e', '#7c5a28');
    drawGear(ctx, x + 160, y + 18, 15, '#b8934f', '#8a6d3b');
    ctx.strokeStyle = '#c8a15c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 126, y + 22, 10, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Domed lid of bent planks.
    const lid = ctx.createLinearGradient(x, y - 34, x, y + 22);
    lid.addColorStop(0, '#75502c');
    lid.addColorStop(1, '#4a2f1c');
    ctx.fillStyle = lid;
    ctx.beginPath();
    ctx.moveTo(x, y + 22);
    ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,13,6,0.5)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 5; i++) {
      const px = x + (w / 5) * i;
      ctx.beginPath();
      ctx.moveTo(px, y + 20);
      ctx.quadraticCurveTo(px, y - 30 + Math.abs(i - 2.5) * 7, px, y + 20);
      ctx.stroke();
    }
    woodPanel(ctx, x, y + 20, w, h - 20, '#54351f', '#36200f', '#664228');
  }
  // Iron bands, corner brackets and studs.
  ctx.fillStyle = '#2c2c30';
  for (const bx of [x + 18, x + w - 34]) {
    ctx.fillRect(bx, state.flags.chest ? y : y - 18, 16, state.flags.chest ? h : h + 18);
  }
  ctx.fillRect(x, y + h - 14, w, 14);
  ctx.fillStyle = '#4a4a50';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(x + 18 + i * 30, y + h - 7, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#1d1208';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y + 20, w, h - 20);
  if (!state.flags.chest) {
    // Hasp and the big brass padlock: lock two of three.
    const cx = x + w / 2;
    ctx.fillStyle = '#3a3a40';
    rr(ctx, cx - 15, y + 8, 30, 42, 4);
    ctx.fill();
    ctx.strokeStyle = '#19191d';
    ctx.lineWidth = 2;
    rr(ctx, cx - 15, y + 8, 30, 42, 4);
    ctx.stroke();
    ctx.strokeStyle = '#9aa0a6';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, y + 52, 17, Math.PI, 0);
    ctx.stroke();
    const body = ctx.createLinearGradient(cx - 26, y + 48, cx + 26, y + 96);
    body.addColorStop(0, '#d9b264');
    body.addColorStop(0.55, '#b8934f');
    body.addColorStop(1, '#8a6d3b');
    ctx.fillStyle = body;
    rr(ctx, cx - 27, y + 50, 54, 48, 9);
    ctx.fill();
    ctx.strokeStyle = '#5e4718';
    ctx.lineWidth = 2.5;
    rr(ctx, cx - 27, y + 50, 54, 48, 9);
    ctx.stroke();
    ctx.fillStyle = '#2c1f08';
    ctx.beginPath();
    ctx.arc(cx, y + 68, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 3, y + 68, 6, 15);
    ctx.fillStyle = 'rgba(255,240,200,0.8)';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VANE', cx, y + 58);
  } else {
    // The opened padlock hangs from the hasp, shackle sprung.
    const cx = x + w / 2;
    ctx.strokeStyle = '#9aa0a6';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx + 10, y + 44, 15, Math.PI * 0.9, Math.PI * 2.15);
    ctx.stroke();
    ctx.fillStyle = '#b8934f';
    rr(ctx, cx - 20, y + 46, 44, 40, 8);
    ctx.fill();
    ctx.strokeStyle = '#5e4718';
    ctx.lineWidth = 2;
    rr(ctx, cx - 20, y + 46, 44, 40, 8);
    ctx.stroke();
    ctx.fillStyle = '#2c1f08';
    ctx.beginPath();
    ctx.arc(cx + 2, y + 62, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 0.5, y + 62, 5, 12);
  }
}

// Nine fern fronds: the third digit of the code. Each frond is a curved
// stem with paired leaflets, drawn at a fixed angle so the count a
// player makes on screen is the count the examine text confirms.
const FROND_ANGLES = [-1.25, -0.95, -0.66, -0.36, -0.08, 0.2, 0.5, 0.82, 1.14];

function drawFern(ctx, t) {
  const potX = 907, potY = 500;
  // Plant stand.
  ctx.strokeStyle = '#33200f';
  ctx.lineWidth = 6;
  line(ctx, potX - 34, 560, potX - 22, potY + 34, '#33200f', 6);
  line(ctx, potX + 34, 560, potX + 22, potY + 34, '#33200f', 6);
  line(ctx, potX - 28, 540, potX + 28, 540, '#33200f', 4);
  // Fronds behind the pot rim.
  FROND_ANGLES.forEach((angle, i) => {
    const sway = Math.sin(t * 0.8 + i * 0.9) * 0.012;
    const a = -Math.PI / 2 + angle + sway;
    const len = 118 - Math.abs(angle) * 26;
    const tipX = potX + Math.cos(a) * len;
    const tipY = potY - 6 + Math.sin(a) * len + Math.abs(angle) * 34;
    const ctrlX = potX + Math.cos(a) * len * 0.55;
    const ctrlY = potY - 6 + Math.sin(a) * len * 0.72;
    ctx.strokeStyle = '#2e5d3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(potX, potY - 4);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();
    // Leaflets shrink toward the tip.
    for (let s = 0.22; s < 0.98; s += 0.11) {
      const px = (1 - s) * (1 - s) * potX + 2 * (1 - s) * s * ctrlX + s * s * tipX;
      const py = (1 - s) * (1 - s) * (potY - 4) + 2 * (1 - s) * s * ctrlY + s * s * tipY;
      const leafLen = 20 * (1 - s) + 5;
      const spread = 0.85;
      ctx.strokeStyle = s > 0.7 ? '#4d8a55' : '#3a7048';
      ctx.lineWidth = 2.4;
      line(ctx, px, py, px + Math.cos(a - spread) * leafLen, py + Math.sin(a - spread) * leafLen, ctx.strokeStyle, 2.4);
      line(ctx, px, py, px + Math.cos(a + spread) * leafLen, py + Math.sin(a + spread) * leafLen, ctx.strokeStyle, 2.4);
    }
    ctx.fillStyle = '#5da368';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  // Terracotta pot with a painted band.
  const pot = ctx.createLinearGradient(potX - 42, potY, potX + 42, potY);
  pot.addColorStop(0, '#8a4a30');
  pot.addColorStop(0.5, '#a85c3a');
  pot.addColorStop(1, '#743c26');
  ctx.fillStyle = pot;
  ctx.beginPath();
  ctx.moveTo(potX - 44, potY);
  ctx.lineTo(potX + 44, potY);
  ctx.lineTo(potX + 32, potY + 52);
  ctx.lineTo(potX - 32, potY + 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b06a44';
  rr(ctx, potX - 48, potY - 12, 96, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#31473c';
  ctx.fillRect(potX - 40, potY + 16, 80, 9);
  ctx.fillStyle = '#c8a15c';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(potX - 32 + i * 13, potY + 20.5);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3, -3, 6, 6);
    ctx.restore();
  }
  ctx.fillStyle = '#2c1a0c';
  ctx.beginPath();
  ctx.ellipse(potX, potY - 10, 40, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawDoor(ctx, state, t) {
  const x = 1010, y = 84, w = 226, h = 476;
  // Stone surround and arched lintel.
  ctx.fillStyle = '#3d3833';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + h);
  ctx.lineTo(x - 14, y + 40);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w + 14, y + 40);
  ctx.lineTo(x + w + 14, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + 44);
  ctx.quadraticCurveTo(x + w / 2, y - 16, x, y + 44);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    line(ctx, x - 14, y + 90 + i * 76, x, y + 90 + i * 76, 'rgba(0,0,0,0.4)', 2);
    line(ctx, x + w, y + 90 + i * 76, x + w + 14, y + 90 + i * 76, 'rgba(0,0,0,0.4)', 2);
  }
  if (state.flags.doorOpen) {
    // Dawn beyond the threshold: the way out, bright and final.
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#f7d98b');
    dawn.addColorStop(0.55, '#f2b96b');
    dawn.addColorStop(1, '#d98a4a');
    ctx.fillStyle = dawn;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 44);
    ctx.quadraticCurveTo(x + w / 2, y - 16, x + w, y + 44);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 150, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(122,74,42,0.55)';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h - 90);
    ctx.quadraticCurveTo(x + 70, y + h - 140, x + 130, y + h - 96);
    ctx.quadraticCurveTo(x + 180, y + h - 130, x + w, y + h - 84);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    // Light spilling across the floorboards.
    const spill = ctx.createLinearGradient(x, y + h, x - 260, y + h);
    spill.addColorStop(0, 'rgba(255,205,120,0.4)');
    spill.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w - 60, 612);
    ctx.lineTo(x - 260, 612);
    ctx.closePath();
    ctx.fill();
    // The door itself, swung inward against the right wall.
    ctx.save();
    ctx.translate(x + w, y + 44);
    ctx.transform(0.34, 0.05, 0, 1, 0, 0);
    woodPanel(ctx, 0, 0, w, h - 44, '#4e3018', '#33200f', '#5f3c20');
    ctx.strokeStyle = '#241407';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 24, w - 28, 170);
    ctx.strokeRect(14, 224, w - 28, 170);
    ctx.restore();
    return;
  }
  // Closed door: vertical planks, ledges, iron strap hinges.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 44);
  ctx.quadraticCurveTo(x + w / 2, y - 16, x + w, y + 44);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  woodPanel(ctx, x, y - 20, w, h + 20, '#54351f', '#3a2413', '#664228');
  ctx.strokeStyle = 'rgba(24,13,6,0.65)';
  ctx.lineWidth = 2.5;
  for (let i = 1; i < 5; i++) {
    line(ctx, x + (w / 5) * i, y - 10, x + (w / 5) * i, y + h, 'rgba(24,13,6,0.6)', 2.5);
  }
  // Recessed panels with bevelled light.
  for (const py of [y + 66, y + 262]) {
    ctx.strokeStyle = '#2c1a0c';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 26, py, w - 52, 158);
    ctx.strokeStyle = 'rgba(255,214,150,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 31, py + 5, w - 62, 148);
  }
  // Strap hinges reaching from the left jamb.
  ctx.fillStyle = '#26262b';
  for (const hy of [y + 120, y + 330]) {
    ctx.beginPath();
    ctx.moveTo(x, hy);
    ctx.lineTo(x + 118, hy + 7);
    ctx.lineTo(x + 118, hy + 15);
    ctx.lineTo(x, hy + 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#45454d';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + 18 + i * 30, hy + 11, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#26262b';
  }
  // A thin line of dawn light under the door: freedom is that close.
  const under = 0.5 + 0.18 * Math.sin(t * 1.3);
  ctx.fillStyle = `rgba(255,205,120,${under})`;
  ctx.fillRect(x + 4, y + h - 5, w - 8, 4);
  ctx.restore();
  // Ring handle and the great iron lock plate: lock three of three.
  const lockX = x + w - 52, lockY = y + 238;
  const plate = ctx.createLinearGradient(lockX - 30, lockY - 52, lockX + 30, lockY + 72);
  plate.addColorStop(0, '#3d3d44');
  plate.addColorStop(0.5, '#2b2b31');
  plate.addColorStop(1, '#1e1e23');
  ctx.fillStyle = plate;
  rr(ctx, lockX - 30, lockY - 54, 60, 128, 12);
  ctx.fill();
  ctx.strokeStyle = '#101014';
  ctx.lineWidth = 2.5;
  rr(ctx, lockX - 30, lockY - 54, 60, 128, 12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,190,170,0.35)';
  ctx.lineWidth = 1.5;
  rr(ctx, lockX - 24, lockY - 48, 48, 116, 9);
  ctx.stroke();
  drawGear(ctx, lockX, lockY - 30, 14, '#8a8f96', '#555a61');
  ctx.fillStyle = '#0c0c0f';
  ctx.beginPath();
  ctx.arc(lockX, lockY + 22, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(lockX - 5, lockY + 22);
  ctx.lineTo(lockX + 5, lockY + 22);
  ctx.lineTo(lockX + 8, lockY + 52);
  ctx.lineTo(lockX - 8, lockY + 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa0a6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(lockX, lockY + 22, 12, 0, Math.PI * 2);
  ctx.stroke();
  // Ring handle above the plate.
  ctx.fillStyle = '#2b2b31';
  ctx.beginPath();
  ctx.arc(lockX, lockY - 78, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(lockX, lockY - 52, 21, 0, Math.PI * 2);
  ctx.stroke();
}

function drawDust(ctx, t) {
  const rand = rng(2024);
  ctx.fillStyle = 'rgba(255,226,170,0.5)';
  for (let i = 0; i < 42; i++) {
    const baseX = 300 + rand() * 640;
    const baseY = 120 + rand() * 430;
    const drift = Math.sin(t * 0.24 + i * 1.7) * 14;
    const rise = ((t * 6 + i * 37) % 90) - 45;
    ctx.globalAlpha = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 2.3));
    ctx.beginPath();
    ctx.arc(baseX + drift, baseY + rise * 0.4, 1.3 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 330, 340, 640, 350, 820);
  v.addColorStop(0, 'rgba(10,5,2,0)');
  v.addColorStop(1, 'rgba(10,5,2,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 52, STAGE_W, 560);
}

// Paints the whole room for one frame. `state` carries the puzzle flags
// (note taken, drawer/chest/door open) and `t` is seconds since start,
// frozen for screenshot poses so renders are deterministic.
export function drawRoom(ctx, state, t) {
  drawWallsAndFloor(ctx, t);
  drawWindow(ctx, t);
  drawPainting(ctx);
  drawClock(ctx, t);
  drawBookshelf(ctx);
  drawDesk(ctx, state, t);
  drawChest(ctx, state);
  drawFern(ctx, t);
  drawDoor(ctx, state, t);
  drawDust(ctx, t);
  drawVignette(ctx);
}
