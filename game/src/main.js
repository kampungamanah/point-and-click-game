// Boot, game loop and input for The Keeper's Cat. Scenes are painted by
// paint.js, rules live in story.js, the interface in ui.js.

import { clamp } from './util.js';
import { ensureAudio, isMuted, sfx, toggleMute } from './audio.js';
import { drawMara } from './actors.js';
import { paintCottage, paintDock, paintLampRoom } from './paint.js';
import {
  HOTSPOTS, INTRO, ITEMS, WALK_BANDS, WIN_LINES, createState,
  handleHotspot, handleItemOnItem, lookAtItem,
} from './story.js';
import {
  PANEL_Y, VERBS, againRect, drawDialogue, drawEndCard, drawHoverOutline,
  drawHotspotMarkers, drawPanel, drawTitleCard, hintRect, playRect,
  slotRect, soundRect, verbRect,
} from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 720;

let state = createState();
const mara = { x: 640, y: 548, facing: -1, walkPhase: 0, target: null, pending: null };
let screen = 'title'; // title | play | end
let verb = 'use';
let selectedItem = null;
let hover = { x: 0, y: 0, hotspot: null, verb: null, button: null, item: null };
let dialogue = { queue: [], shown: 0, after: null };
let hintsUntil = 0;
let shotMode = null;
let lastStepAt = 0;
let nextGullAt = 9;

const PAINTERS = { dock: paintDock, cottage: paintCottage, lamp: paintLampRoom };
const ENTRY_POINTS = {
  'dock->cottage': { x: 402, y: 556, facing: 1 },
  'cottage->dock': { x: 1004, y: 556, facing: -1 },
  'cottage->lamp': { x: 300, y: 556, facing: 1 },
  'lamp->cottage': { x: 1152, y: 556, facing: -1 },
};

function maraScale() {
  return 0.86 + clamp((mara.y - 500) / 66, 0, 1) * 0.2;
}

function say(lines, after = null) {
  dialogue = { queue: [...lines], shown: 0, after };
}

const api = {
  say: (lines) => say(lines),
  give: (id) => { if (!state.inventory.includes(id)) state.inventory.push(id); },
  remove: (id) => {
    state.inventory = state.inventory.filter((i) => i !== id);
    if (selectedItem === id) selectedItem = null;
  },
  sfx: (name) => { if (sfx[name]) sfx[name](); },
  goto: (scene, lines) => {
    const entry = ENTRY_POINTS[`${state.scene}->${scene}`];
    state.scene = scene;
    if (entry) {
      mara.x = entry.x;
      mara.y = entry.y;
      mara.facing = entry.facing;
    }
    mara.target = null;
    mara.pending = null;
    selectedItem = null;
    verb = 'use';
    if (lines) say(lines);
  },
  win: () => {
    state.won = true;
    sfx.crank();
    setTimeout(() => sfx.lampIgnite(), 750);
    setTimeout(() => sfx.horn(), 1500);
    setTimeout(() => sfx.win(), 2600);
    say(WIN_LINES, () => { screen = 'end'; });
  },
};

function resetGame() {
  state = createState();
  mara.x = 640;
  mara.y = 548;
  mara.facing = -1;
  mara.target = null;
  mara.pending = null;
  verb = 'use';
  selectedItem = null;
  dialogue = { queue: [], shown: 0, after: null };
  screen = 'play';
  state.started = true;
  say(INTRO);
}

// Screenshot staging: ?shot=dock|cottage|lamp|end sets a rich mid-game
// moment (painted scene, character, hotspots, dialogue, full inventory).
function stageShot(name) {
  shotMode = name;
  screen = 'play';
  state.started = true;
  hintsUntil = Number.POSITIVE_INFINITY;
  if (name === 'dock') {
    state.inventory = ['matches', 'notebook', 'fish'];
    mara.x = 636; mara.y = 552; mara.facing = -1;
    say([['Tomas', 'The cat has your key, keeper. He always has the key. Fish talks, with Biscuit.']]);
    dialogue.shown = 999;
  } else if (name === 'cottage') {
    state.scene = 'cottage';
    state.doorOpen = true;
    state.catFed = true;
    state.lanternTaken = true;
    state.lanternLit = true;
    state.drawerOpen = true;
    state.inventory = ['matches', 'notebook', 'litLantern', 'key'];
    mara.x = 660; mara.y = 556; mara.facing = 1;
    say([['Mara', '"Oil can on the shelf, crank in the middle drawer." The old keeper wrote it all down.']]);
    dialogue.shown = 999;
  } else if (name === 'lamp') {
    state.scene = 'lamp';
    state.doorOpen = true;
    state.catFed = true;
    state.lanternTaken = true;
    state.lanternLit = true;
    state.oilTaken = true;
    state.crankTaken = true;
    state.oilPoured = true;
    state.crankFitted = true;
    state.inventory = ['matches', 'notebook', 'litLantern', 'key'];
    mara.x = 786; mara.y = 556; mara.facing = 1;
    say([['Mara', 'Oil in, crank on. One good wind of the gear and she lights.']]);
    dialogue.shown = 999;
  } else if (name === 'end') {
    state.scene = 'lamp';
    state.doorOpen = true;
    state.catFed = true;
    state.lanternTaken = true;
    state.lanternLit = true;
    state.oilTaken = true;
    state.crankTaken = true;
    state.oilPoured = true;
    state.crankFitted = true;
    state.won = true;
    state.inventory = ['matches', 'notebook', 'litLantern', 'key'];
    mara.x = 786; mara.y = 556; mara.facing = -1;
    screen = 'end';
  }
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function hotspotAt(p) {
  if (p.y >= PANEL_Y) return null;
  const list = HOTSPOTS[state.scene];
  for (let i = list.length - 1; i >= 0; i--) {
    if (inRect(p, list[i])) return list[i];
  }
  return null;
}

function updateHover(p) {
  hover.x = p.x;
  hover.y = p.y;
  hover.hotspot = hotspotAt(p);
  hover.verb = null;
  hover.button = null;
  hover.item = null;
  VERBS.forEach((v, i) => { if (inRect(p, verbRect(i))) hover.verb = v.id; });
  if (inRect(p, hintRect)) hover.button = 'hint';
  if (inRect(p, soundRect)) hover.button = 'sound';
  for (let i = 0; i < state.inventory.length; i++) {
    if (inRect(p, slotRect(i))) hover.item = state.inventory[i];
  }
  canvas.style.cursor = hover.hotspot || hover.verb || hover.button || hover.item ? 'pointer' : 'default';
}

function sentence() {
  if (screen !== 'play') return '';
  if (hover.item) {
    if (selectedItem && selectedItem !== hover.item) {
      return `Use ${ITEMS[selectedItem].name} with ${ITEMS[hover.item].name}`;
    }
    return verb === 'look' ? `Look at ${ITEMS[hover.item].name}` : `Use ${ITEMS[hover.item].name}`;
  }
  const hs = hover.hotspot;
  if (!hs) return selectedItem ? `Use ${ITEMS[selectedItem].name} with…` : '';
  if (selectedItem) return `Use ${ITEMS[selectedItem].name} on ${hs.name}`;
  if (verb === 'look') return `Look at ${hs.name}`;
  if (verb === 'talk') return `Talk to ${hs.name}`;
  return `Use ${hs.name}`;
}

function advanceDialogue() {
  const line = dialogue.queue[0];
  if (!line) return false;
  if (dialogue.shown < line[1].length) {
    dialogue.shown = line[1].length;
  } else {
    dialogue.queue.shift();
    dialogue.shown = 0;
    if (dialogue.queue.length === 0 && dialogue.after) {
      const after = dialogue.after;
      dialogue.after = null;
      after();
    }
  }
  return true;
}

function walkTo(x, y, pending) {
  const band = WALK_BANDS[state.scene];
  mara.target = { x: clamp(x, band.xMin, band.xMax), y: clamp(y, band.yMin, band.yMax) };
  mara.pending = pending || null;
  if (Math.abs(mara.target.x - mara.x) > 4) mara.facing = mara.target.x > mara.x ? 1 : -1;
}

function interactWith(hs, useVerb) {
  const item = selectedItem;
  const action = () => {
    if (Math.abs(hs.standX - mara.x) > 6) mara.facing = hs.standX > mara.x ? 1 : -1;
    handleHotspot(state, state.scene, hs.id, useVerb, item, api);
    if (useVerb !== 'look') verb = 'use';
    if (item && !state.inventory.includes(item)) selectedItem = null;
  };
  if (Math.abs(hs.standX - mara.x) < 26 && Math.abs(hs.standY - mara.y) < 22) action();
  else walkTo(hs.standX, hs.standY, action);
}

function clickItem(id) {
  if (verb === 'look') {
    lookAtItem(state, id, api);
    verb = 'use';
    return;
  }
  if (selectedItem === id) {
    selectedItem = null;
    sfx.click();
    return;
  }
  if (selectedItem) {
    const other = selectedItem;
    selectedItem = null;
    handleItemOnItem(state, other, id, api);
    return;
  }
  selectedItem = id;
  sfx.click();
}

canvas.addEventListener('mousemove', (event) => updateHover(toGameCoords(event)));
canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  ensureAudio();
  const p = toGameCoords(event);
  updateHover(p);
  if (screen !== 'play' || dialogue.queue.length) return;
  if (hover.item) lookAtItem(state, hover.item, api);
  else if (hover.hotspot) interactWith(hover.hotspot, 'look');
  else selectedItem = null;
});

canvas.addEventListener('click', (event) => {
  ensureAudio();
  const p = toGameCoords(event);
  updateHover(p);
  if (screen === 'title') {
    if (inRect(p, playRect)) {
      sfx.click();
      resetGame();
    }
    return;
  }
  if (screen === 'end') {
    if (inRect(p, againRect)) {
      sfx.click();
      resetGame();
    }
    return;
  }
  if (dialogue.queue.length) {
    advanceDialogue();
    return;
  }
  if (hover.verb) {
    verb = hover.verb;
    sfx.click();
    return;
  }
  if (hover.button === 'hint') {
    hintsUntil = performance.now() / 1000 + 4;
    sfx.click();
    return;
  }
  if (hover.button === 'sound') {
    toggleMute();
    return;
  }
  if (hover.item) {
    clickItem(hover.item);
    return;
  }
  if (hover.hotspot) {
    interactWith(hover.hotspot, verb);
    return;
  }
  if (p.y < PANEL_Y) {
    selectedItem = null;
    walkTo(p.x, p.y, null);
  }
});

window.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key.toLowerCase();
  if (screen === 'title' && (key === 'enter' || key === ' ')) resetGame();
  else if (screen === 'end' && (key === 'enter' || key === ' ')) resetGame();
  else if (dialogue.queue.length && (key === ' ' || key === 'enter')) advanceDialogue();
  else if (key === '1') verb = 'look';
  else if (key === '2') verb = 'talk';
  else if (key === '3') verb = 'use';
  else if (key === 'h') hintsUntil = performance.now() / 1000 + 4;
  else if (key === 'm') toggleMute();
  else if (key === 'escape') selectedItem = null;
});

function update(dt, time) {
  if (dialogue.queue.length && dialogue.shown < dialogue.queue[0][1].length) {
    dialogue.shown = Math.min(dialogue.queue[0][1].length, dialogue.shown + dt * 58);
  }
  if (mara.target && !dialogue.queue.length) {
    const dx = mara.target.x - mara.x;
    const dy = mara.target.y - mara.y;
    const dist = Math.hypot(dx, dy);
    const step = 275 * dt;
    if (dist <= step) {
      mara.x = mara.target.x;
      mara.y = mara.target.y;
      mara.target = null;
      const pending = mara.pending;
      mara.pending = null;
      if (pending) pending();
    } else {
      mara.x += (dx / dist) * step;
      mara.y += (dy / dist) * step * 0.55;
      mara.walkPhase += dt * 11;
      if (time - lastStepAt > 0.34) {
        lastStepAt = time;
        sfx.step();
      }
    }
  }
  if (state.scene === 'dock' && time > nextGullAt) {
    nextGullAt = time + 7 + Math.random() * 9;
    sfx.gull();
  }
}

function render(time) {
  PAINTERS[state.scene](ctx, state, time);
  const hintsOn = time < hintsUntil || shotMode !== null;
  if (screen === 'play' && hintsOn) {
    drawHotspotMarkers(ctx, HOTSPOTS[state.scene], time, hover.hotspot?.id);
  }
  if (screen === 'play' && hover.hotspot && !dialogue.queue.length) {
    drawHoverOutline(ctx, hover.hotspot);
  }
  drawMara(ctx, mara.x, mara.y, maraScale(), mara.facing, mara.target ? mara.walkPhase : 0, time, state.lanternLit && state.inventory.includes('litLantern'));
  drawPanel(ctx, {
    verb,
    selectedItem,
    inventory: state.inventory,
    sentence: sentence(),
    hoverVerb: hover.verb,
    hoverButton: hover.button,
    hintsOn,
    muted: isMuted(),
    time,
  });
  if (dialogue.queue.length) {
    drawDialogue(ctx, dialogue.queue[0], Math.floor(dialogue.shown), time);
  }
  if (screen === 'title') drawTitleCard(ctx, time, inRect(hover, playRect));
  if (screen === 'end') drawEndCard(ctx, time, inRect(hover, againRect));
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  update(dt, time);
  render(time);
  requestAnimationFrame(frame);
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageShot(shot);
requestAnimationFrame(frame);

// A small handle for automated play-testing.
window.__keepersCat = {
  get state() { return state; },
  get screen() { return screen; },
  get dialogueLines() { return dialogue.queue.length; },
  mara,
  hotspots: HOTSPOTS,
};
