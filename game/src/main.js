// The Clockmaker's Last Hour — a one-room escape game.
//
// You wake locked in Elias Vane's study an hour before dawn. Three
// locks stand between you and the street: a keypad drawer, a padlocked
// chest and the iron lock on the door itself. The drawer code is hidden
// in plain sight, counted off the room: the stopped clock, the crimson
// books, the fern fronds and the two bright stars in the painting.
//
// Controls: mouse to examine and use, Tab/arrows + Enter on keyboard,
// digits type into the keypad, I cycles the inventory, H asks for a
// hint, M mutes, R restarts, Esc closes panels.

import { drawRoom, drawGear, HOTSPOTS, STAGE_W, STAGE_H } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const CODE = '7392'; // seven o'clock, three crimson books, nine fronds, two stars

const ITEMS = {
  note: { name: 'Folded note', short: 'Note' },
  brass: { name: 'Brass key', short: 'Brass key' },
  iron: { name: 'Iron door key', short: 'Iron key' },
};

const EXAMINE = {
  books: {
    title: 'The bookshelf',
    text: 'Horology, astronomy, tide tables — a working library, all muted cloth and gilt. Exactly three spines are crimson, bright as sealing wax, scattered like they were shelved by someone counting.',
  },
  window: {
    title: 'The window',
    text: 'Rooftops, a crescent moon, other people\'s lit windows. The casement is painted shut and the drop would break more than the fall. The door, then. It has to be the door.',
  },
  painting: {
    title: '“Two stars over Gull Rock”',
    text: 'A lighthouse, a dusk sea, and above the water two great stars burn far brighter than the painted specks around them. Vane signed it in the corner: “Count what shines.”',
  },
  clock: {
    title: 'The stopped clock',
    text: 'The pendulum hangs dead still. The hands stopped at seven o\'clock sharp — minute hand to the sky, hour hand on VII — as if the room itself decided that was the hour that mattered.',
  },
  fern: {
    title: 'The fern',
    text: 'Someone waters this fern with clockmaker\'s regularity. Nine fronds arc from the terracotta pot, each one pruned to its place. Nothing in this room is accidental.',
  },
  desk: {
    title: 'The desk',
    text: 'A ledger of repairs, an inkwell, spectacles folded with care. Vane kept his accounts the way he kept his clocks: every entry exact, nothing left to chance.',
  },
  drawer: {
    title: 'The keypad drawer',
    text: 'A steel drawer front, riveted into the desk, with a brass keypad and a red lamp. Four digits. Vane trusted numbers he could see from his chair.',
  },
  chest: {
    title: 'The padlocked chest',
    text: 'Oak, iron bands, and a padlock the size of a fist stamped VANE. Whatever is inside, Vane wanted it kept from casual hands — but a keyhole is an invitation to the right key.',
  },
  door: {
    title: 'The door',
    text: 'Oak planks, strap hinges, and a great iron lock plate with a gear cut into it. A thread of dawn light runs under the door. One key turns this. Find it.',
  },
};

const HINTS = [
  'Read the folded note on the desk. Vane left his counting order in it.',
  'The code is counted off the room: the stopped clock\'s hour, the crimson books, the fern fronds, the bright stars. Examine each one.',
  'Seven o\'clock, three crimson spines, nine fronds, two stars. The keypad drawer in the desk takes four digits.',
  'Open the keypad drawer and enter 7-3-9-2. Something brass waits inside.',
  'Select the brass key in your inventory (click it, or press I), then click the padlocked chest.',
  'Select the iron door key in your inventory, then click the door. Dawn is waiting.',
];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

function freshState() {
  return {
    flags: { note: false, safe: false, chest: false, doorOpen: false },
    inventory: [],
    selected: null,
    hover: null,
    focusId: null,
    panel: {
      title: 'Locked in',
      text: 'You wake in Elias Vane\'s study with the door locked and dawn an hour away. Click anything that catches your eye — the desk, the clock, the shelves. Press H if you need a hint.',
    },
    keypadOpen: false,
    codeEntry: '',
    codeFlash: 0, // >0 green success flash, <0 red error flash
    moves: 0,
    hintsUsed: 0,
    hintIndex: 0,
    startedAt: performance.now(),
    frozenElapsed: null,
    won: false,
    shake: 0,
    toast: null,
  };
}

let S = freshState();
let view = { scale: 1, ox: 0, oy: 0, dpr: 1 };

function elapsedSeconds() {
  if (S.frozenElapsed !== null) return S.frozenElapsed;
  return (performance.now() - S.startedAt) / 1000;
}

function formatTime(total) {
  const s = Math.floor(total);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function say(title, text) {
  S.panel = { title, text };
  statusEl.textContent = `${title}. ${text}`;
}

function toast(text) {
  S.toast = { text, until: performance.now() + 2600 };
}

function stage() {
  if (!S.flags.note) return 0;
  if (!S.flags.safe) return S.hintIndex >= 2 ? 3 : 1;
  if (!S.flags.chest) return 4;
  if (!S.flags.doorOpen) return 5;
  return 6;
}

function give(itemId) {
  if (!S.inventory.includes(itemId)) S.inventory.push(itemId);
  S.selected = itemId;
}

// ---- puzzle actions -------------------------------------------------------

function examine(id) {
  if (S.won) return;
  S.moves++;
  if (id === 'desk' && !S.flags.note) {
    S.flags.note = true;
    give('note');
    sfx.paper();
    say('The folded note',
      'Sealed with a V, in a precise hand: “Time, tomes, leaves, stars — in that order I lock my drawer. Count what the room shows you, and it will open.” The note goes into your pocket.');
    toast('Took the folded note');
    return;
  }
  if (id === 'drawer') {
    if (S.flags.safe) {
      sfx.examine();
      say('The open drawer', 'Empty now but for the velvet key-rest. The green lamp glows steady. One lock down, two to go.');
    } else {
      S.keypadOpen = true;
      S.codeEntry = '';
      sfx.examine();
      say('The keypad drawer', 'Four digits, brass buttons, a red lamp. Time, tomes, leaves, stars. Type the code or click the buttons. Esc steps back.');
    }
    return;
  }
  if (id === 'chest') {
    if (S.flags.chest) {
      sfx.examine();
      say('The open chest', 'Clock gears, a coiled mainspring, and the velvet hollow where the iron key lay. Vane kept his spare time in here.');
    } else if (S.selected === 'brass') {
      S.flags.chest = true;
      give('iron');
      sfx.padlock();
      say('The chest opens',
        'The brass key turns with a deep, satisfied clunk. Among gears and mainsprings lies a heavy iron key, its bow cut like a gear. That is a door key if ever there was one.');
      toast('Took the iron door key');
    } else if (S.inventory.includes('brass')) {
      sfx.denied();
      say('The padlocked chest', 'The padlock wants the brass key — select it in your inventory first (click it, or press I), then click the chest.');
    } else {
      sfx.examine();
      say(EXAMINE.chest.title, EXAMINE.chest.text);
    }
    return;
  }
  if (id === 'door') {
    if (S.selected === 'iron' && !S.flags.doorOpen) {
      S.flags.doorOpen = true;
      S.won = true;
      S.frozenElapsed = elapsedSeconds();
      sfx.doorKey();
      window.setTimeout(() => sfx.creak(), 260);
      window.setTimeout(() => sfx.win(), 700);
      say('Out', 'The iron key turns, the gear in the lock plate spins once, and the door swings into the dawn.');
    } else if (S.inventory.includes('iron')) {
      sfx.denied();
      say('The door', 'You have the iron key — select it in your inventory (click it, or press I), then click the door.');
    } else {
      sfx.examine();
      say(EXAMINE.door.title, EXAMINE.door.text);
    }
    return;
  }
  sfx.examine();
  const entry = EXAMINE[id];
  if (entry) say(entry.title, entry.text);
}

function pressDigit(digit) {
  if (!S.keypadOpen || S.flags.safe) return;
  if (S.codeEntry.length >= 4) return;
  S.codeEntry += String(digit);
  sfx.keypad(digit);
  if (S.codeEntry.length === 4) {
    if (S.codeEntry === CODE) {
      S.codeFlash = 1;
      window.setTimeout(() => {
        S.flags.safe = true;
        S.keypadOpen = false;
        S.codeEntry = '';
        S.codeFlash = 0;
        S.moves++;
        give('brass');
        sfx.drawer();
        say('The drawer opens',
          'Seven, three, nine, two — the lamp turns green and the steel drawer slides out. On a velvet rest lies a small brass key, warm from the lamplight. Pocketed.');
        toast('Took the brass key');
      }, 420);
    } else {
      S.codeFlash = -1;
      S.shake = 1;
      sfx.denied();
      window.setTimeout(() => { S.codeEntry = ''; S.codeFlash = 0; }, 520);
    }
  }
}

function clearCode() {
  if (!S.keypadOpen) return;
  S.codeEntry = '';
  sfx.keypadClear();
}

function askHint() {
  if (S.won) return;
  const index = Math.min(stage(), HINTS.length - 1);
  S.hintsUsed++;
  S.hintIndex = Math.max(S.hintIndex, index + 1);
  sfx.hint();
  say('A thought', HINTS[index]);
}

function restart() {
  const wasMuted = isMuted();
  S = freshState();
  setMuted(wasMuted);
  say('Locked in', S.panel.text);
  toast('The hour begins again');
}

// ---- layout helpers -------------------------------------------------------

const HUD_BUTTONS = [
  { id: 'hint', label: 'Hint  H', x: 1012, y: 10, w: 78, h: 32 },
  { id: 'mute', label: 'Sound  M', x: 1098, y: 10, w: 86, h: 32 },
  { id: 'restart', label: 'Restart  R', x: 1192, y: 10, w: 76, h: 32 },
];

function inventorySlots() {
  const slots = [];
  for (let i = 0; i < 4; i++) {
    slots.push({ x: 824 + i * 110, y: 622, w: 100, h: 82 });
  }
  return slots;
}

function keypadButtons() {
  const buttons = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'];
  const ox = 490, oy = 330, bw = 84, bh = 54, gap = 14;
  labels.forEach((label, i) => {
    buttons.push({
      label,
      x: ox + (i % 3) * (bw + gap),
      y: oy + Math.floor(i / 3) * (bh + gap),
      w: bw, h: bh,
    });
  });
  return buttons;
}

const KEYPAD_CLOSE = { x: 796, y: 158, w: 36, h: 36 };
const WIN_BUTTON = { x: 540, y: 452, w: 200, h: 48 };

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// ---- drawing the interface ------------------------------------------------

function rr(x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapText(text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let lineText = '';
  let lines = 0;
  for (const word of words) {
    const trial = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && lineText) {
      ctx.fillText(lineText, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      lineText = word;
    } else {
      lineText = trial;
    }
  }
  if (lineText && lines < maxLines) ctx.fillText(lineText, x, y + lines * lineHeight);
}

function drawLockPip(cx, cy, open, label) {
  ctx.strokeStyle = open ? '#9fd8a8' : '#c8a15c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (open) ctx.arc(cx + 5, cy - 4, 8, Math.PI * 0.95, Math.PI * 2.1);
  else ctx.arc(cx, cy - 4, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = open ? '#3a7048' : '#8a6d3b';
  rr(cx - 11, cy - 4, 22, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#1d1208';
  ctx.beginPath();
  ctx.arc(cx, cy + 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240,222,185,0.75)';
  ctx.font = '10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(label, cx, cy + 17);
}

function drawHud() {
  const grad = ctx.createLinearGradient(0, 0, 0, 52);
  grad.addColorStop(0, '#2c1d11');
  grad.addColorStop(1, '#1d1208');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_W, 52);
  ctx.fillStyle = '#c8a15c';
  ctx.fillRect(0, 52, STAGE_W, 2);
  drawGear(ctx, 30, 26, 15, '#c8a15c', '#8a6d3b');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f0deb9';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText("The Clockmaker's Last Hour", 56, 20);
  ctx.fillStyle = 'rgba(240,222,185,0.62)';
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillText('one room · three locks · dawn in an hour', 57, 40);
  drawLockPip(470, 16, S.flags.safe, 'drawer');
  drawLockPip(530, 16, S.flags.chest, 'chest');
  drawLockPip(590, 16, S.flags.doorOpen, 'door');
  ctx.fillStyle = '#f0deb9';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`⏱ ${formatTime(elapsedSeconds())}`, 760, 20);
  ctx.font = '12.5px Georgia, serif';
  ctx.fillStyle = 'rgba(240,222,185,0.72)';
  ctx.fillText(`${S.moves} moves · ${S.hintsUsed} hints`, 760, 40);
  ctx.textAlign = 'left';
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillStyle = 'rgba(240,222,185,0.55)';
  ctx.fillText('click to examine · Tab + Enter works too', 782, 27);
  for (const button of HUD_BUTTONS) {
    const active = S.hover === `hud:${button.id}`;
    ctx.fillStyle = active ? '#5a3d20' : '#3a2817';
    rr(button.x, button.y, button.w, button.h, 7);
    ctx.fill();
    ctx.strokeStyle = '#c8a15c';
    ctx.lineWidth = 1.4;
    rr(button.x, button.y, button.w, button.h, 7);
    ctx.stroke();
    ctx.fillStyle = '#f0deb9';
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.textAlign = 'center';
    const label = button.id === 'mute' && isMuted() ? 'Muted  M' : button.label;
    ctx.fillText(label, button.x + button.w / 2, button.y + button.h / 2 + 0.5);
  }
}

function drawItemIcon(itemId, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (itemId === 'note') {
    ctx.rotate(-0.1);
    ctx.fillStyle = '#f2e5c4';
    ctx.fillRect(-17, -22, 34, 44);
    ctx.strokeStyle = 'rgba(120,90,50,0.7)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-17, -22, 34, 44);
    ctx.strokeStyle = 'rgba(90,65,35,0.65)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-11, -13 + i * 8);
      ctx.lineTo(11, -13 + i * 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#a83a32';
    ctx.beginPath();
    ctx.arc(0, 14, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const brass = itemId === 'brass';
    const metal = brass ? '#d9b264' : '#9aa0a6';
    const edge = brass ? '#8a6d3b' : '#555a61';
    ctx.rotate(-0.5);
    ctx.strokeStyle = metal;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-16, 0, brass ? 11 : 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-16, 0, brass ? 14.5 : 16.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = metal;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(26, 0);
    ctx.stroke();
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(17, 0);
    ctx.lineTo(17, 11);
    ctx.moveTo(26, 0);
    ctx.lineTo(26, 14);
    ctx.stroke();
    if (!brass) drawGear(ctx, -16, 0, 7, '#c8ccd2', '#555a61');
  }
  ctx.restore();
}

function drawBottomStrip() {
  const grad = ctx.createLinearGradient(0, 604, 0, STAGE_H);
  grad.addColorStop(0, '#241708');
  grad.addColorStop(1, '#180f06');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 604, STAGE_W, STAGE_H - 604);
  ctx.fillStyle = '#c8a15c';
  ctx.fillRect(0, 604, STAGE_W, 2);
  // Examine panel.
  ctx.fillStyle = 'rgba(246,232,200,0.06)';
  rr(20, 616, 784, 92, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,161,92,0.45)';
  ctx.lineWidth = 1.4;
  rr(20, 616, 784, 92, 10);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#e9c979';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(S.panel.title, 40, 642);
  ctx.fillStyle = '#f2e5c4';
  ctx.font = '15.5px Georgia, serif';
  wrapText(S.panel.text, 40, 666, 744, 20, 2);
  // Inventory.
  ctx.fillStyle = 'rgba(240,222,185,0.75)';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('INVENTORY', 824, 620);
  const slots = inventorySlots();
  slots.forEach((slot, i) => {
    const itemId = S.inventory[i];
    const selected = itemId && S.selected === itemId;
    const hovered = S.hover === `inv:${i}`;
    ctx.fillStyle = selected ? 'rgba(200,161,92,0.28)' : hovered && itemId ? 'rgba(246,232,200,0.12)' : 'rgba(246,232,200,0.05)';
    rr(slot.x, slot.y, slot.w, slot.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e9c979' : 'rgba(200,161,92,0.4)';
    ctx.lineWidth = selected ? 2.6 : 1.3;
    rr(slot.x, slot.y, slot.w, slot.h, 9);
    ctx.stroke();
    if (itemId) {
      drawItemIcon(itemId, slot.x + slot.w / 2, slot.y + 32, 0.92);
      ctx.fillStyle = selected ? '#ffe9a8' : '#f0deb9';
      ctx.font = 'bold 12.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].short, slot.x + slot.w / 2, slot.y + slot.h - 9);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = 'rgba(240,222,185,0.22)';
      ctx.font = 'italic 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', slot.x + slot.w / 2, slot.y + slot.h / 2 + 4);
      ctx.textAlign = 'left';
    }
  });
  if (S.selected) {
    ctx.fillStyle = 'rgba(255,233,168,0.9)';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${ITEMS[S.selected].name} in hand — click where to use it`, 1264, 620);
    ctx.textAlign = 'left';
  }
}

function drawHotspotHighlight(t) {
  const id = S.hover && !S.hover.includes(':') ? S.hover : S.focusId;
  if (!id || S.keypadOpen || S.won) return;
  const spot = HOTSPOTS.find((h) => h.id === id);
  if (!spot) return;
  const pulse = 0.55 + 0.3 * Math.sin(t * 4);
  ctx.save();
  ctx.strokeStyle = `rgba(255,214,120,${pulse})`;
  ctx.lineWidth = 2.6;
  ctx.setLineDash([9, 6]);
  ctx.lineDashOffset = -t * 26;
  rr(spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,214,120,0.07)';
  rr(spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
  ctx.fill();
  // Label tag above the region (below it for the tall door/bookshelf).
  ctx.font = 'bold 14px Georgia, serif';
  const label = spot.label;
  const tw = ctx.measureText(label).width + 22;
  const lx = Math.max(8, Math.min(STAGE_W - tw - 8, spot.x + spot.w / 2 - tw / 2));
  const ly = spot.y > 150 ? spot.y - 38 : spot.y + spot.h + 8;
  ctx.fillStyle = 'rgba(24,14,6,0.92)';
  rr(lx, ly, tw, 28, 8);
  ctx.fill();
  ctx.strokeStyle = '#c8a15c';
  ctx.lineWidth = 1.4;
  rr(lx, ly, tw, 28, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + tw / 2, ly + 15);
  ctx.restore();
}

function drawKeypad(t) {
  if (!S.keypadOpen) return;
  ctx.fillStyle = 'rgba(12,7,3,0.62)';
  ctx.fillRect(0, 52, STAGE_W, 552);
  const shakeX = S.shake > 0 ? Math.sin(t * 70) * 7 * S.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  const x = 440, y = 140, w = 400, h = 452;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(x + 10, y + 14, w, h, 18);
  ctx.fill();
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#565b61');
  steel.addColorStop(0.5, '#3f4349');
  steel.addColorStop(1, '#2e3237');
  ctx.fillStyle = steel;
  rr(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#14161a';
  ctx.lineWidth = 3;
  rr(x, y, w, h, 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = 1.6;
  rr(x + 10, y + 10, w - 20, h - 20, 13);
  ctx.stroke();
  ctx.fillStyle = '#e8d9ae';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('VANE & SONS · DESK DRAWER', x + 34, y + 36);
  const lampColor = S.codeFlash > 0 ? '#9fd8a8' : S.codeFlash < 0 ? '#ff6b57' : '#ffd76b';
  ctx.fillStyle = lampColor;
  ctx.beginPath();
  ctx.arc(x + w - 58, y + 36, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(x + w - 61, y + 33, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Close button.
  ctx.fillStyle = S.hover === 'keypad:close' ? '#5a3d20' : '#2b2e33';
  rr(KEYPAD_CLOSE.x, KEYPAD_CLOSE.y, KEYPAD_CLOSE.w, KEYPAD_CLOSE.h, 9);
  ctx.fill();
  ctx.strokeStyle = '#a87f3e';
  ctx.lineWidth = 1.6;
  rr(KEYPAD_CLOSE.x, KEYPAD_CLOSE.y, KEYPAD_CLOSE.w, KEYPAD_CLOSE.h, 9);
  ctx.stroke();
  ctx.fillStyle = '#f0deb9';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✕', KEYPAD_CLOSE.x + 18, KEYPAD_CLOSE.y + 19);
  // Digit display: four brass-rimmed windows.
  for (let i = 0; i < 4; i++) {
    const dx = x + 62 + i * 74;
    ctx.fillStyle = S.codeFlash > 0 ? '#1e3a26' : S.codeFlash < 0 ? '#3d1c16' : '#171a1e';
    rr(dx, y + 66, 58, 70, 9);
    ctx.fill();
    ctx.strokeStyle = '#a87f3e';
    ctx.lineWidth = 2;
    rr(dx, y + 66, 58, 70, 9);
    ctx.stroke();
    const ch = S.codeEntry[i];
    ctx.textAlign = 'center';
    if (ch) {
      ctx.fillStyle = S.codeFlash > 0 ? '#9fd8a8' : S.codeFlash < 0 ? '#ff8a75' : '#ffd76b';
      ctx.font = 'bold 42px Georgia, serif';
      ctx.fillText(ch, dx + 29, y + 103);
    } else {
      ctx.fillStyle = 'rgba(232,217,174,0.35)';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText('·', dx + 29, y + 103);
    }
  }
  ctx.fillStyle = 'rgba(240,222,185,0.72)';
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Time, tomes, leaves, stars — count the room.', x + w / 2, y + 162);
  // Buttons.
  for (const button of keypadButtons()) {
    const hovered = S.hover === `key:${button.label}`;
    const grad = ctx.createLinearGradient(button.x, button.y, button.x, button.y + button.h);
    grad.addColorStop(0, hovered ? '#4d4234' : '#35302a');
    grad.addColorStop(1, hovered ? '#38302a' : '#26221e');
    ctx.fillStyle = grad;
    rr(button.x, button.y, button.w, button.h, 10);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#e9c979' : '#a87f3e';
    ctx.lineWidth = hovered ? 2.4 : 1.6;
    rr(button.x, button.y, button.w, button.h, 10);
    ctx.stroke();
    ctx.fillStyle = '#f2e5c4';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  }
  ctx.restore();
}

function drawWin() {
  if (!S.won) return;
  ctx.fillStyle = 'rgba(20,10,4,0.22)';
  ctx.fillRect(0, 52, STAGE_W, 552);
  const x = 330, y = 168, w = 620, h = 352;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(x + 10, y + 14, w, h, 20);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#3a2817');
  grad.addColorStop(1, '#241708');
  ctx.fillStyle = grad;
  rr(x, y, w, h, 20);
  ctx.fill();
  ctx.strokeStyle = '#c8a15c';
  ctx.lineWidth = 2.6;
  rr(x, y, w, h, 20);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,161,92,0.4)';
  ctx.lineWidth = 1.4;
  rr(x + 10, y + 10, w - 20, h - 20, 15);
  ctx.stroke();
  drawGear(ctx, x + w / 2, y + 62, 30, '#c8a15c', '#8a6d3b');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('You escaped!', x + w / 2, y + 128);
  ctx.fillStyle = '#f2e5c4';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  wrapText('The gear in the lock plate spins once, the door swings wide, and the street below is all dawn and birdsong. Behind you, very faintly, a clock begins to tick again.',
    x + 70, y + 168, w - 140, 24, 3);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e9c979';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`Time ${formatTime(elapsedSeconds())}   ·   ${S.moves} moves   ·   ${S.hintsUsed} hints`, x + w / 2, y + 248);
  const hovered = S.hover === 'win:again';
  ctx.fillStyle = hovered ? '#7d5535' : '#5a3d20';
  rr(WIN_BUTTON.x, WIN_BUTTON.y, WIN_BUTTON.w, WIN_BUTTON.h, 11);
  ctx.fill();
  ctx.strokeStyle = '#e9c979';
  ctx.lineWidth = 2;
  rr(WIN_BUTTON.x, WIN_BUTTON.y, WIN_BUTTON.w, WIN_BUTTON.h, 11);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Play again  (R)', WIN_BUTTON.x + WIN_BUTTON.w / 2, WIN_BUTTON.y + WIN_BUTTON.h / 2 + 1);
}

function drawToast() {
  if (!S.toast || performance.now() > S.toast.until) return;
  ctx.font = 'bold 16px Georgia, serif';
  const tw = ctx.measureText(S.toast.text).width + 44;
  const x = STAGE_W / 2 - tw / 2;
  ctx.fillStyle = 'rgba(24,14,6,0.94)';
  rr(x, 66, tw, 38, 10);
  ctx.fill();
  ctx.strokeStyle = '#e9c979';
  ctx.lineWidth = 1.6;
  rr(x, 66, tw, 38, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✦ ${S.toast.text}`, STAGE_W / 2, 86);
}

// ---- input ----------------------------------------------------------------

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  const px = event.clientX - rect.left;
  const py = event.clientY - rect.top;
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function hitTest(x, y) {
  if (S.won) {
    if (inside(x, y, WIN_BUTTON)) return 'win:again';
  } else if (S.keypadOpen) {
    if (inside(x, y, KEYPAD_CLOSE)) return 'keypad:close';
    for (const button of keypadButtons()) {
      if (inside(x, y, button)) return `key:${button.label}`;
    }
    return null;
  }
  for (const button of HUD_BUTTONS) {
    if (inside(x, y, button)) return `hud:${button.id}`;
  }
  const slots = inventorySlots();
  for (let i = 0; i < slots.length; i++) {
    if (inside(x, y, slots[i])) return `inv:${i}`;
  }
  // Drawer sits inside the desk's rectangle, so test it first.
  const ordered = [...HOTSPOTS].sort((a, b) => (a.id === 'drawer' ? -1 : b.id === 'drawer' ? 1 : 0));
  for (const spot of ordered) {
    if (inside(x, y, spot)) return spot.id;
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toStage(event);
  const hit = hitTest(x, y);
  if (hit !== S.hover) {
    S.hover = hit;
    if (hit && !hit.includes(':')) sfx.hover();
  }
  canvas.style.cursor = hit ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const { x, y } = toStage(event);
  const hit = hitTest(x, y);
  if (!hit) return;
  if (hit === 'win:again') { restart(); return; }
  if (hit === 'keypad:close') { S.keypadOpen = false; sfx.examine(); return; }
  if (hit.startsWith('key:')) {
    const label = hit.slice(4);
    if (label === 'C' || label === '←') clearCode();
    else pressDigit(Number(label));
    return;
  }
  if (hit.startsWith('hud:')) {
    const id = hit.slice(4);
    if (id === 'hint') askHint();
    else if (id === 'mute') { setMuted(!isMuted()); toast(isMuted() ? 'Sound off' : 'Sound on'); }
    else if (id === 'restart') restart();
    return;
  }
  if (hit.startsWith('inv:')) {
    const itemId = S.inventory[Number(hit.slice(4))];
    if (!itemId) return;
    if (itemId === 'note') {
      S.selected = 'note';
      sfx.paper();
      say('The folded note', '“Time, tomes, leaves, stars — in that order I lock my drawer. Count what the room shows you, and it will open.” — E. Vane');
    } else {
      S.selected = S.selected === itemId ? null : itemId;
      sfx.select();
      if (S.selected) toast(`${ITEMS[itemId].name} in hand`);
    }
    return;
  }
  S.focusId = hit;
  examine(hit);
});

function cycleFocus(dir) {
  const ids = HOTSPOTS.map((h) => h.id);
  const current = ids.indexOf(S.focusId);
  const next = current === -1 ? (dir > 0 ? 0 : ids.length - 1) : (current + dir + ids.length) % ids.length;
  S.focusId = ids[next];
  S.hover = null;
  const spot = HOTSPOTS[next];
  statusEl.textContent = spot.label;
  sfx.hover();
}

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Tab') { event.preventDefault(); cycleFocus(event.shiftKey ? -1 : 1); return; }
  if (S.keypadOpen) {
    if (/^[0-9]$/.test(key)) { pressDigit(Number(key)); return; }
    if (key === 'Backspace' || key === 'Delete') { clearCode(); return; }
    if (key === 'Escape') { S.keypadOpen = false; sfx.examine(); return; }
  }
  if (key === 'ArrowRight' || key === 'ArrowDown') { event.preventDefault(); cycleFocus(1); return; }
  if (key === 'ArrowLeft' || key === 'ArrowUp') { event.preventDefault(); cycleFocus(-1); return; }
  if ((key === 'Enter' || key === ' ') && S.focusId && !S.won) {
    event.preventDefault();
    examine(S.focusId);
    return;
  }
  const lower = key.toLowerCase();
  if (lower === 'h') askHint();
  else if (lower === 'm') { setMuted(!isMuted()); toast(isMuted() ? 'Sound off' : 'Sound on'); }
  else if (lower === 'r') restart();
  else if (lower === 'i') {
    if (S.inventory.length === 0) { toast('Your pockets are empty'); return; }
    const current = S.inventory.indexOf(S.selected);
    S.selected = S.inventory[(current + 1) % S.inventory.length];
    sfx.select();
    toast(`${ITEMS[S.selected].name} in hand`);
  } else if (key === 'Escape') {
    S.selected = null;
    S.focusId = null;
  }
});

// ---- screenshot poses -----------------------------------------------------
// ?shot=cover|keypad|chest|escaped puts the game into a real mid-play
// state (same flags, inventory and panels a player would have) and
// freezes the clock, so headless renders are deterministic.

function applyShotPose(name) {
  S = freshState();
  S.frozenElapsed = 96;
  S.moves = 7;
  if (name === 'cover') {
    S.flags.note = true;
    S.flags.safe = true;
    S.inventory = ['note', 'brass'];
    S.selected = 'brass';
    S.hover = 'chest';
    S.frozenElapsed = 148;
    S.moves = 11;
    say('The bookshelf', EXAMINE.books.text);
  } else if (name === 'keypad') {
    S.flags.note = true;
    S.inventory = ['note'];
    S.selected = 'note';
    S.keypadOpen = true;
    S.codeEntry = '73';
    S.hover = 'key:9';
    say('The keypad drawer', 'Four digits, brass buttons, a red lamp. Time, tomes, leaves, stars. Type the code or click the buttons. Esc steps back.');
  } else if (name === 'chest') {
    S.flags.note = true;
    S.flags.safe = true;
    S.flags.chest = true;
    S.inventory = ['note', 'brass', 'iron'];
    S.selected = 'iron';
    S.hover = 'door';
    S.frozenElapsed = 213;
    S.moves = 17;
    say('The chest opens',
      'The brass key turns with a deep, satisfied clunk. Among gears and mainsprings lies a heavy iron key, its bow cut like a gear. That is a door key if ever there was one.');
  } else if (name === 'escaped') {
    S.flags.note = true;
    S.flags.safe = true;
    S.flags.chest = true;
    S.flags.doorOpen = true;
    S.inventory = ['note', 'brass', 'iron'];
    S.selected = 'iron';
    S.won = true;
    S.frozenElapsed = 277;
    S.moves = 23;
    S.hintsUsed = 1;
    say('Out', 'The iron key turns, the gear in the lock plate spins once, and the door swings into the dawn.');
  }
  S.toast = null;
}

if (shot) applyShotPose(shot);

// ---- main loop ------------------------------------------------------------

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  view.dpr = dpr;
  view.scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  view.ox = (window.innerWidth - STAGE_W * view.scale) / 2;
  view.oy = (window.innerHeight - STAGE_H * view.scale) / 2;
}

window.addEventListener('resize', resize);
resize();
canvas.focus();

const bootTime = performance.now();
function frame(now) {
  const t = shot ? 2.4 : (now - bootTime) / 1000;
  if (S.shake > 0) S.shake = Math.max(0, S.shake - 0.045);
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.fillStyle = '#17100b';
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.translate(view.ox, view.oy);
  ctx.scale(view.scale, view.scale);
  drawRoom(ctx, S, t);
  drawHotspotHighlight(t);
  drawHud();
  drawBottomStrip();
  drawKeypad(t);
  drawWin();
  drawToast();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
