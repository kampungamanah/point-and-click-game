// The interface layer: verb buttons, inventory strip with drawn item
// icons, dialogue box, hotspot markers, title and ending cards.

import { ellipse, glow, roundRect, wrapText } from './util.js';
import { drawBrassKey, drawHandLantern } from './actors.js';
import { drawCrankHandle, drawOilCan } from './paint.js';
import { ITEMS } from './story.js';

export const PANEL_Y = 584;
export const VERBS = [
  { id: 'look', label: 'Look', key: '1' },
  { id: 'talk', label: 'Talk', key: '2' },
  { id: 'use', label: 'Use', key: '3' },
];
export const verbRect = (i) => ({ x: 24 + i * 102, y: 642, w: 92, h: 46 });
export const slotRect = (i) => ({ x: 348 + i * 66, y: 630, w: 60, h: 64 });
export const hintRect = { x: 1036, y: 642, w: 104, h: 46 };
export const soundRect = { x: 1152, y: 642, w: 104, h: 46 };
export const playRect = { x: 490, y: 468, w: 300, h: 64 };
export const againRect = { x: 490, y: 486, w: 300, h: 60 };

const SPEAKER_COLORS = {
  Mara: '#ffd98a',
  Tomas: '#9fc3e8',
  Biscuit: '#f0a860',
  Notebook: '#b8e0c8',
};

function button(ctx, rect, label, active, hover) {
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  if (active) {
    g.addColorStop(0, '#8a5f1e');
    g.addColorStop(1, '#6d4a14');
  } else {
    g.addColorStop(0, hover ? '#3d4763' : '#2e3650');
    g.addColorStop(1, hover ? '#2c3450' : '#222a42');
  }
  ctx.fillStyle = g;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 11);
  ctx.fill();
  ctx.strokeStyle = active ? '#ffd98a' : 'rgba(190,205,240,0.4)';
  ctx.lineWidth = active ? 2.6 : 1.8;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 11);
  ctx.stroke();
  ctx.fillStyle = active ? '#ffe9b8' : '#dbe4f5';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export function drawPanel(ctx, view) {
  const g = ctx.createLinearGradient(0, PANEL_Y, 0, 720);
  g.addColorStop(0, '#1c2338');
  g.addColorStop(1, '#12172a');
  ctx.fillStyle = g;
  ctx.fillRect(0, PANEL_Y, 1280, 720 - PANEL_Y);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, PANEL_Y, 1280, 3);

  // the sentence line: what a click will do
  ctx.font = 'italic 23px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = view.sentence ? '#ffe9b8' : 'rgba(200,212,238,0.55)';
  ctx.fillText(view.sentence || 'Click to walk · hover to inspect · H for hints', 640, PANEL_Y + 34);

  VERBS.forEach((verb, i) => {
    button(ctx, verbRect(i), verb.label, view.verb === verb.id, view.hoverVerb === verb.id);
  });
  button(ctx, hintRect, 'Hint', view.hintsOn, view.hoverButton === 'hint');
  button(ctx, soundRect, view.muted ? 'Muted' : 'Sound', !view.muted, view.hoverButton === 'sound');

  // inventory strip
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(200,212,238,0.6)';
  ctx.fillText('INVENTORY', 350, PANEL_Y + 40);
  for (let i = 0; i < 8; i++) {
    const r = slotRect(i);
    const id = view.inventory[i];
    const selected = id && view.selectedItem === id;
    ctx.fillStyle = selected ? '#4a3a16' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(190,205,240,0.28)';
    ctx.lineWidth = selected ? 2.6 : 1.6;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    if (id) drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 30, view.time);
  }
}

export function drawItemIcon(ctx, id, cx, cy, time) {
  ctx.save();
  ctx.translate(cx, cy);
  switch (id) {
    case 'matches': {
      ctx.fillStyle = '#b23a3a';
      roundRect(ctx, -21, -13, 42, 27, 4);
      ctx.fill();
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(-21, -4, 42, 9);
      ctx.fillStyle = '#7a2e2e';
      ctx.font = 'bold 8.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('STORM', 0, 3.5);
      ctx.strokeStyle = '#d9b878';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(8, -13); ctx.lineTo(19, -27);
      ctx.stroke();
      ctx.fillStyle = '#e85a3c';
      ellipse(ctx, 20, -28, 4.4, 5.4);
      ctx.fill();
      break;
    }
    case 'notebook': {
      ctx.fillStyle = '#31556e';
      roundRect(ctx, -17, -23, 34, 46, 4);
      ctx.fill();
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(-11, -17, 24, 34);
      ctx.strokeStyle = 'rgba(70,60,90,0.7)';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-7, -10 + i * 8);
        ctx.lineTo(9 - (i % 2) * 5, -10 + i * 8);
        ctx.stroke();
      }
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(-17, -23, 5, 46);
      break;
    }
    case 'fish': {
      ctx.rotate(-0.35);
      const body = ctx.createLinearGradient(0, -13, 0, 13);
      body.addColorStop(0, '#d7e4f2');
      body.addColorStop(0.55, '#9fb8d4');
      body.addColorStop(1, '#6d8ab0');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.quadraticCurveTo(-6, -15, 16, -6);
      ctx.quadraticCurveTo(26, 0, 16, 7);
      ctx.quadraticCurveTo(-6, 15, -24, 0);
      ctx.fill();
      ctx.fillStyle = '#7d9bbd';
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-36, -13);
      ctx.quadraticCurveTo(-31, 0, -36, 13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#20242e';
      ellipse(ctx, 15, -3, 2.8, 2.8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(70,100,140,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(7, 0, 8, -1.1, 1.1);
      ctx.stroke();
      break;
    }
    case 'lantern':
    case 'litLantern': {
      if (id === 'litLantern') glow(ctx, 0, 2, 34, 'rgba(255,190,90,0.9)', 0.55);
      ctx.scale(1.25, 1.25);
      if (id === 'litLantern') {
        drawHandLantern(ctx, 0, -14, time);
      } else {
        ctx.strokeStyle = '#8d96ac';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, -18, 7, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#5a6274';
        ctx.fillRect(-9, -16, 18, 5);
        ctx.fillStyle = 'rgba(190,205,235,0.5)';
        ctx.fillRect(-8, -11, 16, 19);
        ctx.strokeStyle = '#454b58';
        ctx.lineWidth = 2;
        ctx.strokeRect(-8, -11, 16, 19);
        ctx.fillStyle = '#5a6274';
        ctx.fillRect(-10, 8, 20, 5);
      }
      break;
    }
    case 'key':
      drawBrassKey(ctx, 0, 2, 1.25, -0.25);
      break;
    case 'oil':
      drawOilCan(ctx, -4, 26, 0.72, true);
      break;
    case 'crank':
      drawCrankHandle(ctx, -4, 8, 1.05, true);
      break;
    default:
      break;
  }
  ctx.restore();
  // item name under the icon, inside the slot
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(230,238,252,0.92)';
  ctx.fillText(ITEMS[id].name, cx, cy + 28);
}

// Dialogue: speaker name in colour, typewriter text, click to advance.
export function drawDialogue(ctx, line, shownChars, time) {
  if (!line) return;
  const [who, text] = line;
  const boxW = 880;
  const boxX = (1280 - boxW) / 2;
  ctx.font = '26px Georgia, serif';
  const lines = wrapText(ctx, text, boxW - 56);
  const boxH = 44 + lines.length * 33;
  const boxY = PANEL_Y - boxH - 16;
  ctx.save();
  ctx.fillStyle = 'rgba(13,16,32,0.88)';
  roundRect(ctx, boxX, boxY, boxW, boxH, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,39,0.75)';
  ctx.lineWidth = 2.2;
  roundRect(ctx, boxX, boxY, boxW, boxH, 16);
  ctx.stroke();
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = SPEAKER_COLORS[who] || '#ffffff';
  ctx.fillText(who.toUpperCase(), boxX + 28, boxY + 30);
  ctx.font = '26px Georgia, serif';
  ctx.fillStyle = '#f4f0e2';
  let remaining = shownChars;
  lines.forEach((ln, i) => {
    const part = ln.slice(0, Math.max(0, remaining));
    remaining -= ln.length + 1;
    ctx.fillText(part, boxX + 28, boxY + 66 + i * 33);
  });
  if (shownChars >= text.length) {
    const bobY = Math.sin(time * 4) * 3;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(boxX + boxW - 42, boxY + boxH - 24 + bobY);
    ctx.lineTo(boxX + boxW - 24, boxY + boxH - 24 + bobY);
    ctx.lineTo(boxX + boxW - 33, boxY + boxH - 11 + bobY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Pulsing markers over usable hotspots (hint mode and screenshots).
export function drawHotspotMarkers(ctx, hotspots, time, hoverId) {
  ctx.save();
  for (const hs of hotspots) {
    const cx = hs.x + hs.w / 2;
    const cy = hs.y + hs.h / 2;
    const pulse = 1 + Math.sin(time * 3.2 + cx * 0.01) * 0.14;
    const r = (hoverId === hs.id ? 17 : 13) * pulse;
    glow(ctx, cx, cy, r * 2.6, 'rgba(255,205,110,0.85)', 0.5);
    ctx.strokeStyle = 'rgba(255,233,184,0.95)';
    ctx.lineWidth = 2.6;
    ellipse(ctx, cx, cy, r, r);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b8';
    ellipse(ctx, cx, cy, 3.6, 3.6);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHoverOutline(ctx, hs) {
  if (!hs) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,217,138,0.85)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([9, 7]);
  roundRect(ctx, hs.x + 3, hs.y + 3, hs.w - 6, hs.h - 6, 14);
  ctx.stroke();
  ctx.restore();
}

export function drawTitleCard(ctx, time, hoverPlay) {
  ctx.save();
  const shade = ctx.createLinearGradient(0, 0, 0, 720);
  shade.addColorStop(0, 'rgba(10,12,30,0.42)');
  shade.addColorStop(0.55, 'rgba(10,12,30,0.25)');
  shade.addColorStop(1, 'rgba(10,12,30,0.72)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('a point-and-click mystery in three rooms', 640, 168);
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillStyle = '#f7efda';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  ctx.fillText("The Keeper's Cat", 640, 258);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.font = '25px Georgia, serif';
  ctx.fillStyle = '#e6ecfa';
  const blurb = [
    'The lamp is out, the ferry is coming in blind,',
    'and Biscuit the cat has stolen the lighthouse key.',
  ];
  blurb.forEach((ln, i) => ctx.fillText(ln, 640, 316 + i * 36));
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = 'rgba(220,230,250,0.85)';
  ctx.fillText('Click to walk and use · Look / Talk / Use verbs · click an item, then its target', 640, 414);
  ctx.fillText('Keys 1-3 pick a verb · H shows hotspots · M mutes', 640, 444);
  const pulse = 1 + Math.sin(time * 2.6) * 0.015;
  ctx.translate(640, playRect.y + playRect.h / 2);
  ctx.scale(pulse, pulse);
  ctx.translate(-640, -(playRect.y + playRect.h / 2));
  button(ctx, playRect, '▶  Light the lamp', true, hoverPlay);
  ctx.restore();
}

export function drawEndCard(ctx, time, hoverAgain) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,12,30,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 5;
  ctx.fillText('The lamp burns again', 640, 240);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.font = '27px Georgia, serif';
  ctx.fillStyle = '#eef2fc';
  const lines = [
    'The ferry slides past the rocks, safe in the beam.',
    'Mara keeps the light. Biscuit keeps the pier.',
    'And the key? The key stays on a hook from now on.',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, 640, 306 + i * 40));
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('— THE END —', 640, 452);
  button(ctx, againRect, '↻  Play again', true, hoverAgain);
  void time;
  ctx.restore();
}
