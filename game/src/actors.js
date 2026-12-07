// The cast, drawn with canvas shapes: Mara the relief keeper, old Tomas
// the ferryman, and Biscuit the lighthouse cat. Feet sit at (x, y).

import { ellipse, glow } from './util.js';

function shadow(ctx, x, y, rx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,24,0.35)';
  ellipse(ctx, x, y + 4, rx, rx * 0.22);
  ctx.fill();
  ctx.restore();
}

// Mara: mustard raincoat, teal scarf, dark bob hair, boots. walkPhase
// advances while she walks; idle breathing when it is still.
export function drawMara(ctx, x, y, scale, facing, walkPhase, time, holdingLitLantern) {
  const s = scale;
  const bob = Math.abs(Math.sin(walkPhase)) * 5 * s + Math.sin(time * 1.6) * 1.2 * s;
  const swing = Math.sin(walkPhase) * 16 * s;
  shadow(ctx, x, y, 34 * s);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * s, s);

  // legs and boots
  ctx.strokeStyle = '#2c3550';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -62);
  ctx.lineTo(-6 + swing, -8);
  ctx.moveTo(8, -62);
  ctx.lineTo(8 - swing, -8);
  ctx.stroke();
  ctx.fillStyle = '#1d2438';
  ellipse(ctx, -4 + swing, -5, 11, 5); ctx.fill();
  ellipse(ctx, 10 - swing, -5, 11, 5); ctx.fill();

  // raincoat body, flared at the hem
  const coat = ctx.createLinearGradient(0, -150, 0, -50);
  coat.addColorStop(0, '#f2b63c');
  coat.addColorStop(1, '#d98a1f');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -148);
  ctx.quadraticCurveTo(0, -158, 18, -148);
  ctx.quadraticCurveTo(26, -100, 30, -54);
  ctx.quadraticCurveTo(0, -44, -30, -54);
  ctx.quadraticCurveTo(-25, -102, -17, -148);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,64,8,0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(2, -146);
  ctx.lineTo(3, -52);
  ctx.stroke();
  ctx.fillStyle = '#7a4a10';
  for (const by of [-128, -108, -88]) { ellipse(ctx, 3, by, 3, 3); ctx.fill(); }
  // belt and pocket
  ctx.fillStyle = '#8a5a16';
  ctx.fillRect(-24, -92, 50, 7);
  ctx.fillStyle = 'rgba(122,74,16,0.8)';
  ctx.fillRect(10, -78, 15, 13);

  // far arm
  ctx.strokeStyle = '#c97e1a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-15, -140);
  ctx.quadraticCurveTo(-26, -112, -20 - swing * 0.5, -86);
  ctx.stroke();
  ctx.fillStyle = '#f0c297';
  ellipse(ctx, -20 - swing * 0.5, -83, 6, 6); ctx.fill();

  // head, hair, face in three-quarter view
  ctx.fillStyle = '#f4c79b';
  ellipse(ctx, 2, -168, 17, 19); ctx.fill();
  ctx.fillStyle = '#33231d';
  ctx.beginPath();
  ctx.arc(0, -172, 19, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(20, -150, 14, -146);
  ctx.quadraticCurveTo(16, -162, 8, -170);
  ctx.quadraticCurveTo(-8, -178, -15, -164);
  ctx.quadraticCurveTo(-18, -150, -14, -145);
  ctx.quadraticCurveTo(-20, -156, -19, -172);
  ctx.fill();
  ctx.fillStyle = '#241a16';
  ellipse(ctx, 9, -166, 2.4, 3.2); ctx.fill();
  ctx.strokeStyle = '#a86a4a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(8, -157, 5, 0.25, 1.5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,130,110,0.5)';
  ellipse(ctx, 14, -160, 4.5, 3); ctx.fill();

  // scarf
  ctx.fillStyle = '#1f7a7d';
  ctx.beginPath();
  ctx.moveTo(-14, -150);
  ctx.quadraticCurveTo(2, -141, 18, -150);
  ctx.quadraticCurveTo(18, -139, 2, -134);
  ctx.quadraticCurveTo(-14, -139, -14, -150);
  ctx.fill();
  ctx.fillRect(-16, -142, 9, 26 + Math.sin(time * 2.2) * 2);

  // near arm: holds the lantern out when it is lit, swings otherwise
  ctx.strokeStyle = '#e09a26';
  ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(16, -140);
  if (holdingLitLantern) ctx.quadraticCurveTo(34, -122, 40, -102);
  else ctx.quadraticCurveTo(27, -112, 22 + swing * 0.5, -86);
  ctx.stroke();
  ctx.fillStyle = '#f0c297';
  if (holdingLitLantern) {
    ellipse(ctx, 41, -100, 6, 6); ctx.fill();
    drawHandLantern(ctx, 44, -96, time);
  } else {
    ellipse(ctx, 22 + swing * 0.5, -83, 6, 6); ctx.fill();
  }
  ctx.restore();
  if (holdingLitLantern) glow(ctx, x + facing * 44 * s, y - 108 * s, 120 * s, 'rgba(255,190,90,0.85)', 0.5);
}

export function drawHandLantern(ctx, x, y, time) {
  const flicker = 0.85 + Math.sin(time * 11) * 0.08 + Math.sin(time * 23) * 0.05;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -4, 7, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#454b58';
  ctx.fillRect(-9, -2, 18, 5);
  const glass = ctx.createRadialGradient(0, 12, 1, 0, 12, 13);
  glass.addColorStop(0, `rgba(255,236,180,${flicker})`);
  glass.addColorStop(0.55, `rgba(255,180,80,${0.85 * flicker})`);
  glass.addColorStop(1, 'rgba(200,110,40,0.9)');
  ctx.fillStyle = glass;
  ctx.fillRect(-8, 3, 16, 19);
  ctx.strokeStyle = '#333945';
  ctx.lineWidth = 2;
  ctx.strokeRect(-8, 3, 16, 19);
  ctx.beginPath();
  ctx.moveTo(0, 3); ctx.lineTo(0, 22);
  ctx.stroke();
  ctx.fillStyle = '#454b58';
  ctx.fillRect(-10, 22, 20, 5);
  ctx.restore();
}

// Tomas: tall, grey beard, navy peacoat, flat cap, pipe smoke curls.
export function drawFerryman(ctx, x, y, scale, time) {
  const s = scale;
  shadow(ctx, x, y, 36 * s);
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.3) * 1.4 * s);
  ctx.scale(s, s);
  ctx.strokeStyle = '#26304a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -66); ctx.lineTo(-10, -8);
  ctx.moveTo(10, -66); ctx.lineTo(13, -8);
  ctx.stroke();
  ctx.fillStyle = '#141a2a';
  ellipse(ctx, -8, -5, 12, 5); ctx.fill();
  ellipse(ctx, 15, -5, 12, 5); ctx.fill();

  const coat = ctx.createLinearGradient(0, -156, 0, -56);
  coat.addColorStop(0, '#31456e');
  coat.addColorStop(1, '#1f2c49');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-21, -152);
  ctx.quadraticCurveTo(0, -162, 22, -152);
  ctx.quadraticCurveTo(27, -104, 26, -58);
  ctx.quadraticCurveTo(0, -50, -26, -58);
  ctx.quadraticCurveTo(-26, -106, -21, -152);
  ctx.fill();
  ctx.fillStyle = '#c8a24a';
  for (const by of [-132, -114, -96]) { ellipse(ctx, -6, by, 2.8, 2.8); ctx.fill(); ellipse(ctx, 8, by, 2.8, 2.8); ctx.fill(); }

  // arms folded
  ctx.strokeStyle = '#28395e';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-20, -144);
  ctx.quadraticCurveTo(-30, -108, 8, -102);
  ctx.moveTo(21, -144);
  ctx.quadraticCurveTo(30, -110, -8, -94);
  ctx.stroke();

  // head, beard, cap
  ctx.fillStyle = '#e8b58c';
  ellipse(ctx, 1, -172, 16, 18); ctx.fill();
  ctx.fillStyle = '#cfd4da';
  ctx.beginPath();
  ctx.moveTo(-14, -166);
  ctx.quadraticCurveTo(-12, -136, 1, -130);
  ctx.quadraticCurveTo(15, -136, 15, -166);
  ctx.quadraticCurveTo(8, -156, 1, -156);
  ctx.quadraticCurveTo(-8, -156, -14, -166);
  ctx.fill();
  ctx.fillStyle = '#26304a';
  ctx.beginPath();
  ctx.arc(0, -182, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-19, -184, 38, 5);
  ctx.fillRect(8, -181, 17, 4);
  ctx.fillStyle = '#241a16';
  ellipse(ctx, 8, -170, 2.3, 3); ctx.fill();
  ctx.strokeStyle = '#b9bec7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(3, -177); ctx.lineTo(13, -176);
  ctx.stroke();
  // pipe with a lazy smoke curl
  ctx.strokeStyle = '#5a3d22';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(10, -158); ctx.lineTo(20, -154); ctx.lineTo(21, -146);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,226,238,0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const px = 21 + Math.sin(t * 7 + time * 1.8) * 5 * t;
    const py = -148 - t * 42;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

// Biscuit: ginger cat, sitting upright, tail curling, slow blinks.
// mood: 'proud' (holding the key), 'happy' (fed), 'sleepy'.
export function drawCat(ctx, x, y, scale, time, mood) {
  const s = scale;
  const blink = (time % 3.7) > 3.52;
  shadow(ctx, x, y, 26 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // tail curling round the side, tip flicking
  ctx.strokeStyle = '#d97e2b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.quadraticCurveTo(-38, -6, -34, -26 + Math.sin(time * 2.4) * 3);
  ctx.stroke();
  ctx.strokeStyle = '#b85f18';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-35, -20 + Math.sin(time * 2.4) * 3);
  ctx.lineTo(-34, -27 + Math.sin(time * 2.4) * 3);
  ctx.stroke();

  // body
  const fur = ctx.createLinearGradient(0, -58, 0, 0);
  fur.addColorStop(0, '#f09a3e');
  fur.addColorStop(1, '#d97e2b');
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(-19, -2);
  ctx.quadraticCurveTo(-23, -38, -12, -52);
  ctx.quadraticCurveTo(0, -60, 12, -52);
  ctx.quadraticCurveTo(23, -38, 19, -2);
  ctx.quadraticCurveTo(0, 3, -19, -2);
  ctx.fill();
  ctx.fillStyle = '#f7e3c3';
  ellipse(ctx, 0, -20, 10, 17); ctx.fill();
  // stripes
  ctx.strokeStyle = 'rgba(150,80,20,0.65)';
  ctx.lineWidth = 3;
  for (const sy of [-44, -36]) {
    ctx.beginPath();
    ctx.moveTo(-16, sy); ctx.quadraticCurveTo(-10, sy + 3, -5, sy + 1);
    ctx.moveTo(16, sy); ctx.quadraticCurveTo(10, sy + 3, 5, sy + 1);
    ctx.stroke();
  }
  // front paws
  ctx.fillStyle = '#f09a3e';
  ellipse(ctx, -8, -3, 6, 4.5); ctx.fill();
  ellipse(ctx, 8, -3, 6, 4.5); ctx.fill();
  if (mood === 'proud') drawBrassKey(ctx, 14, -12, 0.8, 0.5);

  // head
  ctx.fillStyle = '#f09a3e';
  ellipse(ctx, 0, -66, 17, 15); ctx.fill();
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 13, -76);
    ctx.lineTo(dir * 16, -92);
    ctx.lineTo(dir * 4, -82);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2a9a0';
    ctx.beginPath();
    ctx.moveTo(dir * 12, -78);
    ctx.lineTo(dir * 14, -87);
    ctx.lineTo(dir * 7, -81);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f09a3e';
  }
  ctx.fillStyle = '#f7e3c3';
  ellipse(ctx, 0, -59, 9, 7); ctx.fill();
  // eyes
  ctx.fillStyle = '#2c4a2e';
  if (blink || mood === 'sleepy') {
    ctx.strokeStyle = '#7a4a16';
    ctx.lineWidth = 2;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 9 - 4, -68);
      ctx.quadraticCurveTo(dir * 9, -65, dir * 9 + 4, -68);
      ctx.stroke();
    }
  } else {
    ellipse(ctx, -8, -68, 3.4, 4.6); ctx.fill();
    ellipse(ctx, 8, -68, 3.4, 4.6); ctx.fill();
    ctx.fillStyle = '#fff';
    ellipse(ctx, -7, -70, 1.2, 1.6); ctx.fill();
    ellipse(ctx, 9, -70, 1.2, 1.6); ctx.fill();
  }
  // nose, mouth, whiskers
  ctx.fillStyle = '#d96a6a';
  ctx.beginPath();
  ctx.moveTo(-3, -62); ctx.lineTo(3, -62); ctx.lineTo(0, -58);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-3, -57, 3.4, 0.2, 1.7);
  ctx.arc(3, -57, 3.4, 1.4, 2.9);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,230,0.75)';
  ctx.lineWidth = 1.3;
  for (const dir of [-1, 1]) {
    for (const dy of [-3, 0, 3]) {
      ctx.beginPath();
      ctx.moveTo(dir * 8, -60 + dy * 0.4);
      ctx.lineTo(dir * 24, -60 + dy * 1.6);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawBrassKey(ctx, x, y, scale, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4.5;
  ellipse(ctx, -12, 0, 8, 8); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 0); ctx.lineTo(20, 0);
  ctx.moveTo(14, 0); ctx.lineTo(14, 8);
  ctx.moveTo(20, 0); ctx.lineTo(20, 10);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,150,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, -1.6); ctx.lineTo(19, -1.6);
  ctx.stroke();
  ctx.restore();
}
