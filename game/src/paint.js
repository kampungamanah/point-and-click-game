// Painted backdrops for the three scenes, all procedural canvas work:
// the harbour pier at dusk, the keeper's cottage, and the lamp room.

import { ellipse, glow, makeRng, roundRect, speckle } from './util.js';
import { drawBrassKey, drawCat, drawFerryman, drawHandLantern } from './actors.js';

export const SCENE_H = 584;

function paintStars(ctx, count, seed, maxY, time) {
  const rnd = makeRng(seed);
  ctx.save();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < count; i++) {
    const x = rnd() * 1280;
    const y = rnd() * maxY;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.7 + i * 1.7));
    ctx.globalAlpha = (0.25 + rnd() * 0.7) * tw;
    const r = rnd() < 0.12 ? 2 : 1.2;
    ellipse(ctx, x, y, r, r);
    ctx.fill();
  }
  ctx.restore();
}

function paintMoon(ctx, x, y) {
  glow(ctx, x, y, 90, 'rgba(240,238,210,0.8)', 0.35);
  ctx.fillStyle = '#f2eed6';
  ellipse(ctx, x, y, 30, 30); ctx.fill();
  ctx.fillStyle = 'rgba(190,185,160,0.5)';
  ellipse(ctx, x - 9, y - 6, 6, 6); ctx.fill();
  ellipse(ctx, x + 11, y + 9, 4.5, 4.5); ctx.fill();
  ellipse(ctx, x + 4, y - 14, 3.5, 3.5); ctx.fill();
}

function paintClouds(ctx, time, tint) {
  ctx.save();
  ctx.fillStyle = tint;
  const bands = [
    { y: 66, w: 340, h: 26, speed: 3.1, off: 120 },
    { y: 118, w: 460, h: 32, speed: 2.2, off: 640 },
    { y: 168, w: 300, h: 22, speed: 4.0, off: 980 },
    { y: 44, w: 260, h: 20, speed: 2.6, off: 420 },
  ];
  for (const b of bands) {
    const x = ((b.off + time * b.speed) % 1620) - 340;
    ctx.globalAlpha = 0.5;
    ellipse(ctx, x, b.y, b.w / 2, b.h / 2); ctx.fill();
    ellipse(ctx, x + b.w * 0.24, b.y - b.h * 0.32, b.w / 3.4, b.h / 2.1); ctx.fill();
    ellipse(ctx, x - b.w * 0.26, b.y - b.h * 0.2, b.w / 4, b.h / 2.4); ctx.fill();
  }
  ctx.restore();
}

// Sea from horizonY to bottomY with moving light flecks and a moon path.
function paintSea(ctx, horizonY, bottomY, time, moonX) {
  const g = ctx.createLinearGradient(0, horizonY, 0, bottomY);
  g.addColorStop(0, '#3d4a7d');
  g.addColorStop(0.35, '#2c3a68');
  g.addColorStop(1, '#1b2749');
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY, 1280, bottomY - horizonY);
  const rnd = makeRng(77);
  ctx.save();
  for (let i = 0; i < 130; i++) {
    const depth = rnd();
    const y = horizonY + 6 + depth * (bottomY - horizonY - 12);
    const drift = Math.sin(time * (0.5 + depth) + i * 2.3) * (6 + depth * 14);
    const x = rnd() * 1280 + drift;
    const w = 8 + depth * 42;
    const nearMoon = Math.max(0, 1 - Math.abs(x - moonX) / 190);
    ctx.globalAlpha = 0.1 + depth * 0.22 + nearMoon * 0.4;
    ctx.fillStyle = nearMoon > 0.45 ? '#ffe9b0' : '#a9bde8';
    roundRect(ctx, x - w / 2, y, w, 2 + depth * 2.4, 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintShip(ctx, x, y, scale, time, lit) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 0.8) * 2.5 * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#141b30';
  ctx.beginPath();
  ctx.moveTo(-95, 0);
  ctx.lineTo(95, 0);
  ctx.lineTo(72, 26);
  ctx.lineTo(-70, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-58, -34, 74, 34);
  ctx.fillRect(28, -52, 13, 52);
  ctx.fillRect(-70, -58, 6, 58);
  ctx.fillStyle = lit ? '#ffd98a' : '#5a6480';
  for (let i = 0; i < 6; i++) ctx.fillRect(-50 + i * 12, -24, 6, 7);
  ellipse(ctx, 34, -58, 3.4, 3.4); ctx.fill();
  ctx.fillStyle = '#e8e4d2';
  ellipse(ctx, -67, -62, 3, 3); ctx.fill();
  if (lit) glow(ctx, -20, -18, 70, 'rgba(255,205,110,0.8)', 0.3);
  ctx.restore();
}

function paintGull(ctx, x, y, time, flying) {
  ctx.save();
  ctx.translate(x, y);
  if (flying) {
    const flap = Math.sin(time * 6 + x * 0.05) * 9;
    ctx.strokeStyle = '#e8ecf4';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17, flap);
    ctx.quadraticCurveTo(-6, -4, 0, 0);
    ctx.quadraticCurveTo(6, -4, 17, flap);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#eef1f7';
    ellipse(ctx, 0, 0, 17, 10.5); ctx.fill();
    ctx.fillStyle = '#c3cbdb';
    ellipse(ctx, -3, -3, 13, 6.5); ctx.fill();
    ctx.fillStyle = '#f4f7fb';
    ellipse(ctx, 14, -9, 8, 7.5); ctx.fill();
    ctx.fillStyle = '#f2a03c';
    ctx.beginPath();
    ctx.moveTo(21, -9); ctx.lineTo(31, -6.5); ctx.lineTo(21, -4.5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#20242e';
    ellipse(ctx, 16, -11, 1.8, 1.8); ctx.fill();
    ctx.strokeStyle = '#f2a03c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-2, 9); ctx.lineTo(-2, 17);
    ctx.moveTo(6, 9); ctx.lineTo(6, 17);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Scene 1: the harbour pier ----------

export function paintDock(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 345);
  sky.addColorStop(0, '#1d2650');
  sky.addColorStop(0.45, '#4a3f74');
  sky.addColorStop(0.78, '#b45a6e');
  sky.addColorStop(1, '#e8906a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 345);
  paintStars(ctx, 90, 11, 190, time);
  paintMoon(ctx, 168, 86);
  paintClouds(ctx, time, '#5a4a86');
  glow(ctx, 560, 345, 330, 'rgba(255,160,90,0.75)', 0.4);

  // distant headland and the ferry waiting offshore
  ctx.fillStyle = '#2a2f55';
  ctx.beginPath();
  ctx.moveTo(0, 345);
  ctx.quadraticCurveTo(150, 292, 330, 322);
  ctx.quadraticCurveTo(470, 342, 560, 345);
  ctx.closePath();
  ctx.fill();
  paintSea(ctx, 345, 486, time, 168);
  paintShip(ctx, 448, 352, 0.62, time, true);
  paintGull(ctx, 300 + Math.sin(time * 0.24) * 70, 150 + Math.sin(time * 0.9) * 12, time, true);
  paintGull(ctx, 640 + Math.sin(time * 0.19 + 2) * 90, 104 + Math.cos(time * 0.8) * 10, time, true);

  paintLighthouseTower(ctx, state, time);
  paintPier(ctx, time);
  paintDockProps(ctx, state, time);
  drawFerryman(ctx, 196, 548, 0.98, time);
}

function paintLighthouseTower(ctx, state, time) {
  // rocks the tower stands on
  ctx.fillStyle = '#232a45';
  ctx.beginPath();
  ctx.moveTo(880, 584);
  ctx.quadraticCurveTo(920, 470, 1010, 452);
  ctx.quadraticCurveTo(1150, 436, 1240, 500);
  ctx.quadraticCurveTo(1280, 530, 1280, 584);
  ctx.closePath();
  ctx.fill();
  speckle(ctx, 900, 470, 360, 110, 240, 31, '#39436b', 0.5, 3);

  // tapered tower with red bands, slightly left of the right edge
  const tower = (inset) => {
    ctx.beginPath();
    ctx.moveTo(1006 + inset, 470);
    ctx.lineTo(1032 + inset * 0.4, 128);
    ctx.lineTo(1136 - inset * 0.4, 128);
    ctx.lineTo(1162 - inset, 470);
    ctx.closePath();
  };
  tower(0);
  const wall = ctx.createLinearGradient(1000, 0, 1170, 0);
  wall.addColorStop(0, '#8d93a8');
  wall.addColorStop(0.35, '#e9e6da');
  wall.addColorStop(1, '#a8a294');
  ctx.fillStyle = wall;
  ctx.fill();
  ctx.save();
  tower(0);
  ctx.clip();
  ctx.fillStyle = '#b23a3a';
  ctx.fillRect(990, 196, 190, 56);
  ctx.fillRect(990, 330, 190, 62);
  const shade = ctx.createLinearGradient(1000, 0, 1170, 0);
  shade.addColorStop(0, 'rgba(20,16,50,0.42)');
  shade.addColorStop(0.4, 'rgba(20,16,50,0)');
  shade.addColorStop(1, 'rgba(20,16,50,0.3)');
  ctx.fillStyle = shade;
  ctx.fillRect(990, 120, 190, 360);
  speckle(ctx, 1000, 130, 170, 340, 200, 47, '#6a6f82', 0.16, 2.4);
  ctx.restore();

  // two small windows, dark: the lamp is out
  for (const wy of [272, 404]) {
    ctx.fillStyle = '#2c3350';
    roundRect(ctx, 1068, wy, 30, 44, 13);
    ctx.fill();
    ctx.strokeStyle = '#e9e6da';
    ctx.lineWidth = 4;
    roundRect(ctx, 1068, wy, 30, 44, 13);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(233,230,218,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1083, wy + 2); ctx.lineTo(1083, wy + 42);
    ctx.stroke();
  }

  // gallery and lamp room: dark glass, no beam (that is the problem)
  ctx.fillStyle = '#39415e';
  ctx.fillRect(1018, 116, 132, 14);
  for (let i = 0; i < 9; i++) ctx.fillRect(1024 + i * 15, 96, 3.4, 22);
  ctx.fillRect(1018, 93, 132, 5);
  const glass = ctx.createLinearGradient(0, 44, 0, 96);
  glass.addColorStop(0, state.won ? '#ffe9a8' : '#232c4c');
  glass.addColorStop(1, state.won ? '#ffb84e' : '#161e38');
  ctx.fillStyle = glass;
  ctx.fillRect(1038, 44, 92, 52);
  ctx.strokeStyle = '#39415e';
  ctx.lineWidth = 5;
  ctx.strokeRect(1038, 44, 92, 52);
  ctx.lineWidth = 3;
  for (const gx of [1061, 1084, 1107]) {
    ctx.beginPath();
    ctx.moveTo(gx, 44); ctx.lineTo(gx, 96);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c3350';
  ctx.beginPath();
  ctx.moveTo(1028, 46);
  ctx.quadraticCurveTo(1084, 2, 1140, 46);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 1084, 8, 6, 6); ctx.fill();
  if (state.won) {
    glow(ctx, 1084, 70, 150, 'rgba(255,205,110,0.9)', 0.65);
    const a = time * 0.55;
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffe2a0';
    for (const dir of [0, Math.PI]) {
      ctx.beginPath();
      ctx.moveTo(1084, 70);
      ctx.lineTo(1084 + Math.cos(a + dir) * 900, 70 + Math.sin(a + dir) * 240 - 60);
      ctx.lineTo(1084 + Math.cos(a + dir) * 900, 70 + Math.sin(a + dir) * 240 + 90);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // the cottage door at the tower foot
  const dx = 1046;
  const dy = 452;
  
  ctx.fillStyle = '#54402c';
  roundRect(ctx, dx - 8, dy - 8, 84, 122, 34);
  ctx.fill();
  if (state.doorOpen) {
    ctx.fillStyle = '#0e1226';
    roundRect(ctx, dx, dy, 68, 114, 30);
    ctx.fill();
    glow(ctx, dx + 34, dy + 60, 60, 'rgba(255,190,110,0.7)', 0.25);
    // door swung inward, seen edge-on at the left jamb
    ctx.fillStyle = '#6d5136';
    ctx.beginPath();
    ctx.moveTo(dx, dy + 6);
    ctx.lineTo(dx - 26, dy + 22);
    ctx.lineTo(dx - 26, dy + 118);
    ctx.lineTo(dx, dy + 114);
    ctx.closePath();
    ctx.fill();
  } else {
    const door = ctx.createLinearGradient(dx, 0, dx + 68, 0);
    door.addColorStop(0, '#7a5a38');
    door.addColorStop(1, '#5d4226');
    ctx.fillStyle = door;
    roundRect(ctx, dx, dy, 68, 114, 30);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,26,12,0.6)';
    ctx.lineWidth = 2.4;
    for (const px of [dx + 17, dx + 34, dx + 51]) {
      ctx.beginPath();
      ctx.moveTo(px, dy + 14);
      ctx.lineTo(px, dy + 112);
      ctx.stroke();
    }
    ctx.fillStyle = '#2e2a33';
    ctx.fillRect(dx, dy + 30, 68, 7);
    ctx.fillRect(dx, dy + 84, 68, 7);
    ellipse(ctx, dx + 56, dy + 60, 6, 6); ctx.fill();
    ctx.fillStyle = '#c9a227';
    roundRect(ctx, dx + 50, dy + 68, 12, 16, 3);
    ctx.fill();
    ellipse(ctx, dx + 56, dy + 74, 3, 3.6);
    ctx.fillStyle = '#241a08';
    ctx.fill();
  }
  // stone step
  ctx.fillStyle = '#3a4262';
  roundRect(ctx, dx - 16, dy + 112, 100, 14, 5);
  ctx.fill();
}

function paintPier(ctx, time) {
  // moored rowing boat bobbing against the pier
  ctx.save();
  ctx.translate(120, 452 + Math.sin(time * 1.1) * 3);
  ctx.rotate(Math.sin(time * 0.9) * 0.02);
  ctx.fillStyle = '#5d4226';
  ctx.beginPath();
  ctx.moveTo(-105, 0);
  ctx.quadraticCurveTo(0, 34, 108, -4);
  ctx.lineTo(88, 16);
  ctx.quadraticCurveTo(0, 44, -84, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(-100, -6, 204, 8);
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(-52, 2, 34, 6);
  ctx.fillRect(22, 0, 34, 6);
  
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(30, 4);
  ctx.lineTo(86, -34);
  ctx.stroke();
  ctx.restore();

  // deck planks in perspective
  const deck = ctx.createLinearGradient(0, 472, 0, SCENE_H);
  deck.addColorStop(0, '#6e5138');
  deck.addColorStop(1, '#46321f');
  ctx.fillStyle = deck;
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,20,10,0.55)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i <= 12; i++) {
    const xTop = i * 112 - 40;
    ctx.beginPath();
    ctx.moveTo(xTop, 484 - i * 1.2);
    ctx.lineTo(xTop - 70 + i * 12, SCENE_H);
    ctx.stroke();
  }
  for (const [y, a] of [[506, 0.35], [534, 0.45], [562, 0.55]]) {
    ctx.strokeStyle = `rgba(30,20,10,${a})`;
    ctx.beginPath();
    ctx.moveTo(0, y + 8);
    ctx.lineTo(1280, y - 8);
    ctx.stroke();
  }
  speckle(ctx, 0, 486, 1280, 98, 320, 53, '#2e2012', 0.25, 2.6);
  // pier edge beam and posts into the water
  ctx.fillStyle = '#3c2a18';
  ctx.fillRect(0, 478, 1280, 10);
  for (const px of [70, 300, 540, 780]) {
    ctx.fillRect(px, 478, 16, 44);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ellipse(ctx, px + 8, 520, 22, 4);
    ctx.fill();
    ctx.fillStyle = '#3c2a18';
  }
  // coiled rope and a bollard
  ctx.strokeStyle = '#b99a68';
  ctx.lineWidth = 6;
  for (const r of [26, 19, 12]) {
    ellipse(ctx, 646, 552, r, r * 0.42);
    ctx.stroke();
  }
  ctx.fillStyle = '#2e2a33';
  roundRect(ctx, 276, 500, 26, 34, 8);
  ctx.fill();
  ellipse(ctx, 289, 500, 17, 7); ctx.fill();
}

function paintDockProps(ctx, state, time) {
  // fish barrel with the day's catch
  ctx.save();
  ctx.translate(392, 540);
  ctx.fillStyle = 'rgba(10,8,24,0.35)';
  ellipse(ctx, 0, 4, 42, 9); ctx.fill();
  const barrel = ctx.createLinearGradient(-36, 0, 36, 0);
  barrel.addColorStop(0, '#5d4226');
  barrel.addColorStop(0.5, '#86643c');
  barrel.addColorStop(1, '#4e3720');
  ctx.fillStyle = barrel;
  ctx.beginPath();
  ctx.moveTo(-34, -78);
  ctx.quadraticCurveTo(-40, -38, -30, 0);
  ctx.lineTo(30, 0);
  ctx.quadraticCurveTo(40, -38, 34, -78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(35,22,10,0.6)';
  ctx.lineWidth = 2.2;
  for (const px of [-20, -7, 7, 20]) {
    ctx.beginPath();
    ctx.moveTo(px, -78);
    ctx.quadraticCurveTo(px * 1.15, -38, px * 0.92, 0);
    ctx.stroke();
  }
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(-37, -64, 74, 7);
  ctx.fillRect(-34, -18, 68, 7);
  ellipse(ctx, 0, -78, 34, 9);
  ctx.fillStyle = '#31456e';
  ctx.fill();
  // silver fish tails poking out
  for (const [fx, tilt] of [[-16, -0.5], [2, 0.15], [17, 0.55]]) {
    ctx.save();
    ctx.translate(fx, -80);
    ctx.rotate(tilt);
    ctx.fillStyle = '#b9c8dc';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-9, -20);
    ctx.quadraticCurveTo(0, -14, 9, -20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8fa6c2';
    ellipse(ctx, 0, 2, 7, 10); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // crates, with Biscuit enthroned on top
  const crate = (x, y, w, h) => {
    ctx.fillStyle = '#7a5a38';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(40,26,12,0.7)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + w - 2, y + h - 2);
    ctx.moveTo(x + w - 2, y + 2); ctx.lineTo(x + 2, y + h - 2);
    ctx.stroke();
    speckle(ctx, x, y, w, h, 40, x, '#4e3720', 0.3, 2);
  };
  crate(462, 486, 96, 66);
  crate(552, 502, 80, 52);
  crate(478, 424, 84, 64);
  drawCat(ctx, 520, 424, 1.02, time, state.catFed ? 'happy' : 'proud');

  // lamp post with the storm lantern hanging from its hook
  ctx.fillStyle = '#232936';
  ctx.fillRect(714, 330, 9, 214);
  roundRect(ctx, 700, 538, 38, 12, 5); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(718, 334);
  ctx.quadraticCurveTo(718, 306, 752, 306);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#232936';
  ctx.stroke();
  paintGull(ctx, 706, 318, time, false);
  if (!state.lanternTaken) {
    ctx.strokeStyle = '#232936';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(750, 308); ctx.lineTo(750, 326);
    ctx.stroke();
    ctx.save();
    ctx.translate(750, 330);
    ctx.scale(1.5, 1.5);
    ctx.translate(0, 6);
    // unlit lantern, glass catching the dusk
    ctx.strokeStyle = '#3a3f4a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -4, 7, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#454b58';
    ctx.fillRect(-9, -2, 18, 5);
    ctx.fillStyle = 'rgba(190,205,235,0.55)';
    ctx.fillRect(-8, 3, 16, 19);
    ctx.strokeStyle = '#333945';
    ctx.lineWidth = 2;
    ctx.strokeRect(-8, 3, 16, 19);
    ctx.fillStyle = '#454b58';
    ctx.fillRect(-10, 22, 20, 5);
    ctx.restore();
  }

  // harbour notice board
  ctx.fillStyle = '#4e3720';
  ctx.fillRect(838, 430, 10, 116);
  ctx.fillRect(916, 430, 10, 116);
  ctx.fillStyle = '#6d5136';
  roundRect(ctx, 822, 344, 122, 96, 6);
  ctx.fill();
  ctx.fillStyle = '#54402c';
  ctx.beginPath();
  ctx.moveTo(812, 348);
  ctx.lineTo(883, 318);
  ctx.lineTo(954, 348);
  ctx.closePath();
  ctx.fill();
  const notes = [
    [834, 356, 44, 34, '#efe6cf', -0.06],
    [886, 354, 46, 30, '#e8dcc0', 0.05],
    [848, 396, 52, 36, '#f2ecd8', 0.03],
    [904, 390, 32, 42, '#e2d4b4', -0.04],
  ];
  for (const [nx, ny, nw, nh, col, rot] of notes) {
    ctx.save();
    ctx.translate(nx + nw / 2, ny + nh / 2);
    ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.fillRect(-nw / 2, -nh / 2, nw, nh);
    ctx.strokeStyle = 'rgba(90,80,60,0.55)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-nw / 2 + 6, -nh / 2 + 9 + i * 8);
      ctx.lineTo(nw / 2 - 8 - (i % 2) * 10, -nh / 2 + 9 + i * 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#b23a3a';
    ellipse(ctx, 0, -nh / 2 + 3, 3, 3);
    ctx.fill();
    ctx.restore();
  }
}

// ---------- Scene 2: the keeper's cottage ----------

export function paintCottage(ctx, state, time) {
  const lit = state.lanternLit;
  const wall = ctx.createLinearGradient(0, 0, 0, 470);
  wall.addColorStop(0, lit ? '#5c4a3a' : '#2c2733');
  wall.addColorStop(1, lit ? '#7a5f45' : '#38303e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 470);
  // stone courses
  ctx.strokeStyle = lit ? 'rgba(40,28,16,0.35)' : 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2.4;
  for (let row = 0; row < 8; row++) {
    const y = 34 + row * 56;
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(1280, y);
    ctx.stroke();
    for (let col = 0; col < 9; col++) {
      const x = col * 150 + (row % 2) * 74;
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x, y + 56);
      ctx.stroke();
    }
  }
  speckle(ctx, 0, 0, 1280, 470, 500, 61, lit ? '#3c2c1c' : '#17131f', 0.22, 3);
  // ceiling beams
  ctx.fillStyle = lit ? '#4a3520' : '#241c26';
  ctx.fillRect(0, 0, 1280, 26);
  for (const bx of [150, 470, 790, 1110]) ctx.fillRect(bx, 0, 34, 44);

  // floorboards
  const floor = ctx.createLinearGradient(0, 470, 0, SCENE_H);
  floor.addColorStop(0, lit ? '#6e5138' : '#332a33');
  floor.addColorStop(1, lit ? '#46321f' : '#211a22');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, 1280, SCENE_H - 470);
  ctx.strokeStyle = 'rgba(20,12,6,0.5)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 140 - 60, 470);
    ctx.lineTo(i * 140 - 130, SCENE_H);
    ctx.stroke();
  }
  // woven rug
  ctx.save();
  ctx.translate(640, 548);
  ctx.scale(1, 0.32);
  const rugCols = ['#8a3b3b', '#c8a24a', '#31556e', '#c8a24a', '#8a3b3b'];
  rugCols.forEach((c, i) => {
    ctx.fillStyle = lit ? c : '#2c2630';
    ellipse(ctx, 0, 0, 300 - i * 34, 300 - i * 34);
    ctx.fill();
  });
  ctx.restore();

  paintFireplace(ctx, lit, time);
  paintCottageDoor(ctx, lit);
  paintTableAndLogbook(ctx, lit, time);
  paintCabinetAndShelf(ctx, state, lit);
  paintStairArch(ctx, lit);

  // hanging herbs and a framed chart
  ctx.strokeStyle = lit ? '#4a6a3a' : '#232a26';
  ctx.lineWidth = 3;
  for (const hx of [452, 482]) {
    ctx.beginPath();
    ctx.moveTo(hx, 44); ctx.lineTo(hx, 84);
    ctx.stroke();
    ctx.fillStyle = lit ? '#5a7d44' : '#27302a';
    ellipse(ctx, hx, 104, 13, 24); ctx.fill();
  }
  ctx.fillStyle = lit ? '#54402c' : '#2a222c';
  ctx.fillRect(596, 84, 150, 104);
  ctx.fillStyle = lit ? '#e8dcc0' : '#3a3440';
  ctx.fillRect(606, 94, 130, 84);
  if (lit) {
    ctx.strokeStyle = '#7a94b8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(612, 160);
    ctx.quadraticCurveTo(660, 118, 700, 138);
    ctx.quadraticCurveTo(722, 148, 732, 128);
    ctx.stroke();
    ctx.fillStyle = '#b23a3a';
    ellipse(ctx, 700, 138, 4, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(90,80,60,0.6)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(614, 104 + i * 9);
      ctx.lineTo(676 - i * 14, 104 + i * 9);
      ctx.stroke();
    }
  }

  if (!lit) {
    // near-dark: only the door crack and Mara's eyes would know
    const dark = ctx.createRadialGradient(640, 330, 120, 640, 330, 780);
    dark.addColorStop(0, 'rgba(6,6,18,0.25)');
    dark.addColorStop(1, 'rgba(4,4,14,0.82)');
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, 1280, SCENE_H);
  } else {
    glow(ctx, 640, 300, 620, 'rgba(255,190,110,0.55)', 0.34);
  }
}

function paintFireplace(ctx, lit, time) {
  ctx.fillStyle = lit ? '#6a5a4c' : '#332c36';
  ctx.fillRect(64, 238, 232, 244);
  speckle(ctx, 64, 238, 232, 244, 260, 71, lit ? '#453729' : '#1c1720', 0.4, 3.4);
  ctx.fillStyle = lit ? '#54402c' : '#2a222c';
  ctx.fillRect(48, 222, 264, 22);
  ctx.fillStyle = '#14100e';
  ctx.beginPath();
  ctx.moveTo(112, 482);
  ctx.lineTo(112, 356);
  ctx.quadraticCurveTo(180, 306, 248, 356);
  ctx.lineTo(248, 482);
  ctx.closePath();
  ctx.fill();
  // cold ash and two logs: nobody has lit this in days
  ctx.fillStyle = lit ? '#8d8578' : '#3c3640';
  ellipse(ctx, 180, 472, 58, 13); ctx.fill();
  ctx.strokeStyle = lit ? '#4e3720' : '#241c26';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(140, 466); ctx.lineTo(216, 452);
  ctx.moveTo(148, 450); ctx.lineTo(222, 468);
  ctx.stroke();
  // mantel clutter: clock, jug, framed photo
  ctx.fillStyle = lit ? '#7a5a38' : '#2e2630';
  roundRect(ctx, 92, 168, 52, 56, 8); ctx.fill();
  ctx.fillStyle = lit ? '#f2ecd8' : '#443c48';
  ellipse(ctx, 118, 194, 19, 19); ctx.fill();
  if (lit) {
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(118, 194); ctx.lineTo(118, 182);
    ctx.moveTo(118, 194); ctx.lineTo(128, 199);
    ctx.stroke();
  }
  ctx.fillStyle = lit ? '#31556e' : '#2a2c3a';
  ctx.beginPath();
  ctx.moveTo(196, 224);
  ctx.quadraticCurveTo(186, 190, 200, 178);
  ctx.lineTo(218, 178);
  ctx.quadraticCurveTo(232, 192, 224, 224);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#54402c' : '#2a222c';
  ctx.fillRect(240, 182, 40, 42);
  ctx.fillStyle = lit ? '#c9b896' : '#3a3440';
  ctx.fillRect(245, 187, 30, 32);
  if (lit) {
    ctx.fillStyle = '#8a6a4a';
    ellipse(ctx, 260, 200, 7, 8); ctx.fill();
    ctx.fillStyle = '#b23a3a';
    ctx.fillRect(252, 208, 16, 11);
  }
  void time;
}

function paintCottageDoor(ctx, lit) {
  const dx = 356;
  ctx.fillStyle = lit ? '#4a3520' : '#241c26';
  roundRect(ctx, dx - 8, 300, 104, 196, 44);
  ctx.fill();
  const door = ctx.createLinearGradient(dx, 0, dx + 88, 0);
  door.addColorStop(0, lit ? '#7a5a38' : '#38303e');
  door.addColorStop(1, lit ? '#5d4226' : '#2c2632');
  ctx.fillStyle = door;
  roundRect(ctx, dx, 308, 88, 188, 40);
  ctx.fill();
  // dusk light leaking round the edges
  ctx.strokeStyle = 'rgba(255,170,100,0.75)';
  ctx.lineWidth = 2.6;
  roundRect(ctx, dx + 2, 310, 84, 184, 38);
  ctx.stroke();
  ctx.fillStyle = '#2e2a33';
  ellipse(ctx, dx + 72, 408, 6.5, 6.5); ctx.fill();
  ctx.fillStyle = lit ? '#e8dcc0' : '#443c48';
  roundRect(ctx, dx + 22, 340, 44, 56, 20);
  ctx.fill();
  ctx.fillStyle = lit ? '#b45a6e' : '#4a3a44';
  roundRect(ctx, dx + 27, 345, 34, 46, 16);
  ctx.fill();
}

function paintTableAndLogbook(ctx, lit, time) {
  // round table
  ctx.fillStyle = 'rgba(10,8,24,0.3)';
  ellipse(ctx, 660, 512, 150, 18); ctx.fill();
  ctx.fillStyle = lit ? '#54402c' : '#2a222c';
  ctx.fillRect(646, 420, 28, 88);
  ellipse(ctx, 660, 510, 58, 11); ctx.fill();
  const top = ctx.createLinearGradient(0, 388, 0, 432);
  top.addColorStop(0, lit ? '#8a6a42' : '#3a3038');
  top.addColorStop(1, lit ? '#6d5136' : '#2e2630');
  ctx.fillStyle = top;
  ellipse(ctx, 660, 410, 158, 30); ctx.fill();
  ctx.strokeStyle = lit ? 'rgba(60,40,18,0.6)' : 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2.4;
  ellipse(ctx, 660, 410, 132, 23); ctx.stroke();
  ellipse(ctx, 660, 410, 96, 16); ctx.stroke();

  // the keeper's logbook, open
  ctx.save();
  ctx.translate(618, 398);
  ctx.rotate(-0.05);
  ctx.fillStyle = lit ? '#7a2e2e' : '#33262c';
  roundRect(ctx, -58, -8, 116, 34, 5); ctx.fill();
  ctx.fillStyle = lit ? '#f2ecd8' : '#4a4250';
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.quadraticCurveTo(-28, -13, -52, -6);
  ctx.lineTo(-52, 20);
  ctx.quadraticCurveTo(-28, 14, 0, 21);
  ctx.quadraticCurveTo(28, 14, 52, 20);
  ctx.lineTo(52, -6);
  ctx.quadraticCurveTo(28, -13, 0, -6);
  ctx.fill();
  if (lit) {
    ctx.strokeStyle = 'rgba(70,60,90,0.75)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-46, 1 + i * 7);
      ctx.lineTo(-8 - (i % 2) * 9, 0 + i * 7);
      ctx.moveTo(8, 0 + i * 7);
      ctx.lineTo(44 - (i % 2) * 12, 1 + i * 7);
      ctx.stroke();
    }
  }
  ctx.restore();

  // mug and spectacles
  ctx.fillStyle = lit ? '#b23a3a' : '#3a2a30';
  roundRect(ctx, 724, 382, 30, 26, 5); ctx.fill();
  ctx.strokeStyle = lit ? '#b23a3a' : '#3a2a30';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.arc(758, 395, 9, -1.2, 1.2);
  ctx.stroke();
  if (lit) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const px = 739 + Math.sin(t * 6 + time * 2) * 4;
      const py = 378 - t * 26;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // chair tipped back
  ctx.strokeStyle = lit ? '#54402c' : '#2a222c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(806, 512); ctx.lineTo(796, 446);
  ctx.moveTo(852, 512); ctx.lineTo(846, 448);
  ctx.moveTo(788, 448); ctx.lineTo(856, 448);
  ctx.stroke();
  ctx.fillStyle = lit ? '#6d5136' : '#2e2630';
  ctx.fillRect(786, 436, 72, 13);
}

function paintCabinetAndShelf(ctx, state, lit) {
  // drawer cabinet
  const cx = 884;
  ctx.fillStyle = 'rgba(10,8,24,0.3)';
  ellipse(ctx, cx + 66, 514, 84, 13); ctx.fill();
  ctx.fillStyle = lit ? '#6d5136' : '#2e2630';
  roundRect(ctx, cx, 356, 132, 152, 7); ctx.fill();
  ctx.fillStyle = lit ? '#7d5f3e' : '#352c38';
  roundRect(ctx, cx - 6, 344, 144, 17, 6); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const dy = 368 + i * 46;
    const open = i === 1 && state.drawerOpen;
    ctx.fillStyle = lit ? '#7a5a38' : '#332a36';
    roundRect(ctx, cx + 12, dy, 108, 38, 5); ctx.fill();
    ctx.strokeStyle = lit ? 'rgba(50,34,14,0.65)' : 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 2.4;
    roundRect(ctx, cx + 19, dy + 6, 94, 26, 4); ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ellipse(ctx, cx + 66, dy + 19, 5.5, 5.5); ctx.fill();
    if (open) {
      ctx.fillStyle = lit ? '#8a6a42' : '#3a303e';
      ctx.beginPath();
      ctx.moveTo(cx + 12, dy + 38);
      ctx.lineTo(cx - 26, dy + 62);
      ctx.lineTo(cx + 82, dy + 62);
      ctx.lineTo(cx + 120, dy + 38);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#17110c';
      ctx.beginPath();
      ctx.moveTo(cx + 16, dy + 40);
      ctx.lineTo(cx - 18, dy + 59);
      ctx.lineTo(cx + 78, dy + 59);
      ctx.lineTo(cx + 114, dy + 40);
      ctx.closePath();
      ctx.fill();
      if (!state.crankTaken) drawCrankHandle(ctx, cx + 30, dy + 50, 0.85, lit);
    }
  }
  // shelf above with jars and the oil can
  ctx.fillStyle = lit ? '#54402c' : '#2a222c';
  ctx.fillRect(856, 252, 196, 13);
  ctx.beginPath();
  ctx.moveTo(876, 265); ctx.lineTo(876, 292); ctx.lineTo(900, 265);
  ctx.moveTo(1028, 265); ctx.lineTo(1028, 292); ctx.lineTo(1004, 265);
  ctx.fill();
  const jar = (jx, col, h) => {
    ctx.fillStyle = col;
    roundRect(ctx, jx, 252 - h, 34, h, 7); ctx.fill();
    ctx.fillStyle = lit ? '#8a6a42' : '#352c38';
    ctx.fillRect(jx + 3, 246 - h, 28, 8);
    if (lit) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(jx + 6, 252 - h + 8, 6, h - 16);
    }
  };
  jar(866, lit ? '#7d9b6a' : '#2e3430', 52);
  jar(908, lit ? '#b8734a' : '#38302e', 42);
  if (!state.oilTaken) drawOilCan(ctx, 986, 252, 1.05, lit);
  jar(1016, lit ? '#5a7d9b' : '#2c3038', 48);
}

export function drawOilCan(ctx, x, y, scale, lit = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const body = ctx.createLinearGradient(-20, 0, 20, 0);
  body.addColorStop(0, lit ? '#8a4a2e' : '#33282c');
  body.addColorStop(0.5, lit ? '#c46a3a' : '#3e3236');
  body.addColorStop(1, lit ? '#7a3e24' : '#2c2226');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-19, 0);
  ctx.lineTo(-16, -44);
  ctx.quadraticCurveTo(0, -54, 16, -44);
  ctx.lineTo(19, 0);
  ctx.closePath();
  ctx.fill();
  // long spout and handle
  ctx.strokeStyle = lit ? '#a85a32' : '#352a2e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -46);
  ctx.lineTo(34, -72);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-20, -26, 11, Math.PI * 0.4, Math.PI * 1.55);
  ctx.stroke();
  ctx.fillStyle = lit ? '#e8dcc0' : '#443c48';
  roundRect(ctx, -13, -34, 26, 20, 3); ctx.fill();
  if (lit) {
    ctx.fillStyle = '#8a4a2e';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, -20);
  }
  ctx.restore();
}

export function drawCrankHandle(ctx, x, y, scale, lit = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = lit ? '#9aa2b2' : '#3c3644';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(6, 0);
  ctx.lineTo(6, -20);
  ctx.lineTo(30, -20);
  ctx.stroke();
  ctx.fillStyle = lit ? '#7a5a38' : '#332a36';
  roundRect(ctx, 22, -27, 22, 14, 6); ctx.fill();
  ctx.fillStyle = lit ? '#c9a227' : '#443c48';
  ellipse(ctx, -28, 0, 7, 7); ctx.fill();
  ctx.restore();
}

function paintStairArch(ctx, lit) {
  const ax = 1108;
  ctx.fillStyle = lit ? '#4a3520' : '#241c26';
  roundRect(ctx, ax - 8, 252, 140, 244, 62);
  ctx.fill();
  const hole = ctx.createLinearGradient(0, 260, 0, 496);
  hole.addColorStop(0, '#0d1024');
  hole.addColorStop(1, lit ? '#2c2438' : '#12101e');
  ctx.fillStyle = hole;
  roundRect(ctx, ax, 260, 124, 236, 56);
  ctx.fill();
  // spiral steps curling up inside
  ctx.fillStyle = lit ? '#5d4a38' : '#2c2632';
  for (let i = 0; i < 5; i++) {
    const sy = 478 - i * 40;
    const sx = ax + 8 + (i % 2) * 34;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 82, sy - 8);
    ctx.lineTo(sx + 82, sy + 6);
    ctx.lineTo(sx, sy + 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = lit ? '#c9a227' : '#3c3644';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ax + 16, 452);
  ctx.quadraticCurveTo(ax + 66, 372, ax + 104, 300);
  ctx.stroke();
  // little sign
  ctx.fillStyle = lit ? '#e8dcc0' : '#443c48';
  roundRect(ctx, ax + 30, 222, 64, 24, 5); ctx.fill();
  if (lit) {
    ctx.fillStyle = '#54402c';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LAMP ↑', ax + 62, 239);
  }
}

// ---------- Scene 3: the lamp room ----------

export function paintLampRoom(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, '#10173a');
  sky.addColorStop(0.6, '#27305e');
  sky.addColorStop(1, '#4a4478');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 400);
  paintStars(ctx, 150, 23, 300, time);
  paintMoon(ctx, 1130, 92);
  paintClouds(ctx, time, '#39406e');
  paintSea(ctx, 352, 470, time, 1130);
  // the ferry, closer now and feeling its way in
  const shipX = state.won ? 330 : 250 + Math.sin(time * 0.05) * 26;
  paintShip(ctx, shipX, 368, 0.95, time, true);
  if (state.won) {
    ctx.fillStyle = 'rgba(255,233,176,0.85)';
    ctx.font = 'italic 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('♪', shipX + 70, 300 + Math.sin(time * 2) * 4);
  }

  // glass panes and iron frame of the lamp room
  ctx.strokeStyle = '#232936';
  ctx.lineWidth = 13;
  for (const px of [6, 212, 418, 862, 1068, 1274]) {
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 452);
    ctx.stroke();
  }
  ctx.fillStyle = '#1d2434';
  ctx.fillRect(0, 0, 1280, 20);
  ctx.fillRect(0, 442, 1280, 16);
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#cfe0ff';
  ctx.beginPath();
  ctx.moveTo(240, 452);
  ctx.lineTo(430, 20);
  ctx.lineTo(520, 20);
  ctx.lineTo(330, 452);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(900, 452);
  ctx.lineTo(1040, 20);
  ctx.lineTo(1090, 20);
  ctx.lineTo(950, 452);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // gallery floor
  const floor = ctx.createLinearGradient(0, 458, 0, SCENE_H);
  floor.addColorStop(0, '#3d4356');
  floor.addColorStop(1, '#232936');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 458, 1280, SCENE_H - 458);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i <= 12; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 112, 458);
    ctx.lineTo(i * 112 - 46, SCENE_H);
    ctx.stroke();
  }
  // hatch down to the cottage stairs
  ctx.fillStyle = '#141a28';
  roundRect(ctx, 96, 500, 150, 62, 9);
  ctx.fill();
  ctx.strokeStyle = '#4a5268';
  ctx.lineWidth = 4;
  roundRect(ctx, 96, 500, 150, 62, 9);
  ctx.stroke();
  ctx.fillStyle = '#8d96ac';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STAIRS ↓', 171, 537);

  paintLamp(ctx, state, time);

  // oil reservoir tank left of the lamp
  ctx.save();
  ctx.translate(428, 512);
  ctx.fillStyle = 'rgba(10,8,24,0.4)';
  ellipse(ctx, 0, 4, 56, 11); ctx.fill();
  const tank = ctx.createLinearGradient(-46, 0, 46, 0);
  tank.addColorStop(0, '#5a4632');
  tank.addColorStop(0.5, '#96754e');
  tank.addColorStop(1, '#4e3a28');
  ctx.fillStyle = tank;
  roundRect(ctx, -46, -104, 92, 104, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,26,12,0.6)';
  ctx.lineWidth = 3;
  for (const ry of [-78, -44]) {
    ctx.beginPath();
    ctx.moveTo(-46, ry); ctx.lineTo(46, ry);
    ctx.stroke();
  }
  // sight glass showing the oil level
  ctx.fillStyle = '#1d2434';
  roundRect(ctx, -9, -92, 18, 76, 8);
  ctx.fill();
  if (state.oilPoured) {
    ctx.fillStyle = '#e8a83c';
    roundRect(ctx, -6, -52, 12, 33, 6);
    ctx.fill();
    glow(ctx, 0, -40, 42, 'rgba(255,190,90,0.8)', 0.35);
  }
  ctx.fillStyle = '#39415e';
  ellipse(ctx, 0, -106, 22, 8); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 0, -118);
  ctx.restore();

  // crank socket on its pedestal, right of the lamp
  ctx.save();
  ctx.translate(884, 512);
  ctx.fillStyle = 'rgba(10,8,24,0.4)';
  ellipse(ctx, 0, 4, 52, 11); ctx.fill();
  ctx.fillStyle = '#39415e';
  ctx.beginPath();
  ctx.moveTo(-38, 0);
  ctx.lineTo(-26, -96);
  ctx.lineTo(26, -96);
  ctx.lineTo(38, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c3350';
  roundRect(ctx, -34, -118, 68, 28, 9);
  ctx.fill();
  ctx.fillStyle = '#141a28';
  ellipse(ctx, 0, -104, 13, 13); ctx.fill();
  ctx.strokeStyle = '#8d96ac';
  ctx.lineWidth = 3.4;
  ellipse(ctx, 0, -104, 13, 13); ctx.stroke();
  if (state.crankFitted) {
    const ang = state.won ? time * 1.15 : -0.6;
    ctx.save();
    ctx.translate(0, -104);
    ctx.rotate(ang);
    drawCrankHandle(ctx, 6, 0, 1.25, true);
    ctx.restore();
  }
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WINDING GEAR', 0, -132);
  ctx.restore();

  if (state.won) {
    // the beam sweeping the water
    const a = Math.sin(time * 0.5) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#ffe2a0';
    ctx.beginPath();
    ctx.moveTo(640, 252);
    ctx.lineTo(640 + Math.cos(Math.PI + a) * 980, 252 + Math.sin(Math.PI + a) * 330 - 90);
    ctx.lineTo(640 + Math.cos(Math.PI + a) * 980, 252 + Math.sin(Math.PI + a) * 330 + 130);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(640, 252);
    ctx.lineTo(640 + Math.cos(a) * 980, 252 + Math.sin(a) * 330 - 90);
    ctx.lineTo(640 + Math.cos(a) * 980, 252 + Math.sin(a) * 330 + 130);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glow(ctx, 640, 252, 330, 'rgba(255,210,120,0.9)', 0.5);
  }
}

function paintLamp(ctx, state, time) {
  const cx = 640;
  const cy = 252;
  // pedestal and clockwork base
  ctx.fillStyle = 'rgba(10,8,24,0.4)';
  ellipse(ctx, cx, 514, 120, 16); ctx.fill();
  const base = ctx.createLinearGradient(cx - 80, 0, cx + 80, 0);
  base.addColorStop(0, '#2c3350');
  base.addColorStop(0.5, '#4a5268');
  base.addColorStop(1, '#232a42');
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(cx - 82, 512);
  ctx.lineTo(cx - 58, 396);
  ctx.lineTo(cx + 58, 396);
  ctx.lineTo(cx + 82, 512);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#39415e';
  roundRect(ctx, cx - 72, 378, 144, 26, 9);
  ctx.fill();
  // visible gears in the base
  for (const [gx, gy, gr, dir] of [[cx - 34, 452, 25, 1], [cx + 26, 466, 19, -1], [cx + 40, 428, 14, 1]]) {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate((state.won ? time * 0.9 : 0.4) * dir);
    ctx.fillStyle = '#c9a227';
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4, -gr - 5, 8, 10);
    }
    ellipse(ctx, 0, 0, gr, gr);
    ctx.fill();
    ctx.fillStyle = '#2c3350';
    ellipse(ctx, 0, 0, gr * 0.42, gr * 0.42);
    ctx.fill();
    ctx.restore();
  }

  // the great Fresnel lens: concentric prism rings
  const lit = state.won;
  const lens = ctx.createRadialGradient(cx, cy, 8, cx, cy, 128);
  if (lit) {
    lens.addColorStop(0, '#fff6d8');
    lens.addColorStop(0.35, '#ffd98a');
    lens.addColorStop(0.75, '#f0a83c');
    lens.addColorStop(1, '#c47a24');
  } else {
    lens.addColorStop(0, '#5a6a92');
    lens.addColorStop(0.5, '#3d4a70');
    lens.addColorStop(1, '#27304e');
  }
  ctx.fillStyle = lens;
  roundRect(ctx, cx - 104, cy - 126, 208, 252, 46);
  ctx.fill();
  ctx.save();
  roundRect(ctx, cx - 104, cy - 126, 208, 252, 46);
  ctx.clip();
  for (let i = 0; i < 9; i++) {
    const ry = cy - 112 + i * 28;
    ctx.strokeStyle = lit ? 'rgba(160,96,20,0.55)' : 'rgba(16,20,40,0.6)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 104, ry);
    ctx.quadraticCurveTo(cx, ry + 13, cx + 104, ry);
    ctx.stroke();
    ctx.strokeStyle = lit ? 'rgba(255,246,216,0.65)' : 'rgba(180,200,240,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 104, ry + 5);
    ctx.quadraticCurveTo(cx, ry + 18, cx + 104, ry + 5);
    ctx.stroke();
  }
  // central bullseye
  const bull = ctx.createRadialGradient(cx, cy, 2, cx, cy, 44);
  bull.addColorStop(0, lit ? '#ffffff' : '#8fa6c8');
  bull.addColorStop(1, lit ? 'rgba(255,190,90,0.15)' : 'rgba(90,106,146,0.15)');
  ctx.fillStyle = bull;
  ellipse(ctx, cx, cy, 46, 46);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#232936';
  ctx.lineWidth = 9;
  roundRect(ctx, cx - 104, cy - 126, 208, 252, 46);
  ctx.stroke();
  ctx.fillStyle = '#2c3350';
  ctx.fillRect(cx - 116, cy - 142, 232, 18);
  // flame at the heart of it, once lit
  if (lit) {
    const flicker = 1 + Math.sin(time * 9) * 0.08;
    ctx.save();
    ctx.translate(cx, cy + 16);
    ctx.scale(flicker, flicker * (1 + Math.sin(time * 13) * 0.06));
    const flame = ctx.createRadialGradient(0, -12, 2, 0, -8, 34);
    flame.addColorStop(0, 'rgba(255,255,240,0.95)');
    flame.addColorStop(0.5, 'rgba(255,205,110,0.85)');
    flame.addColorStop(1, 'rgba(240,140,40,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.quadraticCurveTo(17, -14, 11, 6);
    ctx.quadraticCurveTo(0, 16, -11, 6);
    ctx.quadraticCurveTo(-17, -14, 0, -46);
    ctx.fill();
    ctx.restore();
  }
  void drawBrassKey;
  void drawHandLantern;
}
