// Gobble Dash — every picture in the game, drawn in code on one canvas.
// The turkey, the farmer, the farmyard, the barn field and the kitchen
// are all original shapes painted here: autumn colours, thick comic
// outlines and a little squash-and-stretch so the run feels alive.
// Nothing is loaded from a file; the art is the code.
import { VIEW_W, VIEW_H, GROUND_Y, PALETTE as P, stageAt } from './config.js';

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

function outline(ctx) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(43, 24, 8, 0.85)';
  ctx.stroke();
}

// --- background -------------------------------------------------------

export function drawBackground(ctx, cameraX, distanceM, time) {
  const stage = stageAt(distanceM);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (stage.name === 'KITCHEN') {
    sky.addColorStop(0, '#3d2b1f');
    sky.addColorStop(0.55, '#6b4226');
    sky.addColorStop(1, '#8a5a2b');
  } else {
    sky.addColorStop(0, P.skyTop);
    sky.addColorStop(0.5, P.skyMid);
    sky.addColorStop(1, P.skyLow);
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (stage.name !== 'KITCHEN') {
    // Low autumn sun and drifting clouds.
    ctx.fillStyle = P.sun;
    ellipse(ctx, 1080 - (cameraX * 0.02) % 60, 120, 52, 52);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 - cameraX * 0.06 + time * 8) % 1500 + 1500) % 1500 - 120;
      const cy = 90 + i * 46;
      ellipse(ctx, cx, cy, 74, 22);
      ctx.fill();
      ellipse(ctx, cx + 44, cy + 8, 52, 18);
      ctx.fill();
    }
    // Rolling hills and a line of autumn trees.
    ctx.fillStyle = P.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let x = 0; x <= VIEW_W; x += 80) {
      const wx = x + cameraX * 0.15;
      ctx.lineTo(x, 500 + Math.sin(wx * 0.004) * 34);
    }
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();
    drawTreeLine(ctx, cameraX * 0.35, 470, ['#c0392b', '#e2701d', '#f1c40f']);
    if (stage.name === 'FARMYARD') drawBarn(ctx, 900 - (cameraX * 0.35) % 2200, 400);
    if (stage.name === 'BARN FIELD') drawBarn(ctx, 300 - (cameraX * 0.35) % 2600, 410);
  } else {
    drawKitchenWall(ctx, cameraX);
  }

  // Ground.
  const ground = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  if (stage.name === 'KITCHEN') {
    ground.addColorStop(0, '#b08968');
    ground.addColorStop(1, '#6f4e37');
  } else {
    ground.addColorStop(0, P.groundTop);
    ground.addColorStop(1, P.groundDark);
  }
  ctx.fillStyle = ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  if (stage.name === 'KITCHEN') {
    // Kitchen floor: grout lines over the wood, no floating slabs.
    ctx.strokeStyle = 'rgba(255, 235, 200, 0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 15; i++) {
      const tx = ((i * 96 - cameraX) % 1440 + 1440) % 1440 - 80;
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y + 4);
      ctx.lineTo(tx, VIEW_H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 74);
    ctx.lineTo(VIEW_W, GROUND_Y + 74);
    ctx.stroke();
  } else {
    // Grass tufts and fallen leaves scrolling past.
    for (let i = 0; i < 26; i++) {
      const wx = i * 97 + 40;
      const sx = ((wx - cameraX) % 1400 + 1400) % 1400 - 60;
      ctx.strokeStyle = i % 3 ? P.leafGreen : P.leafOrange;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y + 26 + (i % 5) * 22);
      ctx.lineTo(sx + 6, GROUND_Y + 14 + (i % 5) * 22);
      ctx.stroke();
    }
  }
}

function drawTreeLine(ctx, offset, baseY, colors) {
  for (let i = 0; i < 12; i++) {
    const x = ((i * 173 - offset) % 1500 + 1500) % 1500 - 100;
    const h = 64 + (i % 3) * 18;
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(x - 4, baseY - h * 0.4, 9, h * 0.4 + 26);
    ctx.fillStyle = colors[i % colors.length];
    ellipse(ctx, x, baseY - h * 0.55, 42, h * 0.5);
    ctx.fill();
    ellipse(ctx, x - 26, baseY - h * 0.35, 26, 22);
    ctx.fill();
    ellipse(ctx, x + 26, baseY - h * 0.35, 26, 22);
    ctx.fill();
  }
}

function drawBarn(ctx, x, y) {
  ctx.fillStyle = P.barnRed;
  ctx.fillRect(x, y, 190, 150);
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 95, y - 62);
  ctx.lineTo(x + 202, y);
  ctx.closePath();
  ctx.fillStyle = P.woodDark;
  ctx.fill();
  ctx.fillStyle = P.barnCream;
  ctx.fillRect(x + 70, y + 78, 52, 72);
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 70, y + 78);
  ctx.lineTo(x + 122, y + 150);
  ctx.moveTo(x + 122, y + 78);
  ctx.lineTo(x + 70, y + 150);
  ctx.stroke();
  ctx.fillStyle = P.barnCream;
  ctx.fillRect(x + 24, y + 30, 34, 34);
  ctx.fillRect(x + 134, y + 30, 34, 34);
}

function drawKitchenWall(ctx, cameraX) {
  ctx.fillStyle = '#7b4b2a';
  ctx.fillRect(0, 0, VIEW_W, 470);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 0; y < 470; y += 64) ctx.fillRect(0, y, VIEW_W, 8);
  // A window with the farmyard outside, and a shelf of jars.
  const wx = 880 - (cameraX * 0.1) % 300;
  ctx.fillStyle = '#2c3e50';
  roundRect(ctx, wx, 90, 210, 180, 12);
  ctx.fill();
  ctx.fillStyle = '#f7b733';
  roundRect(ctx, wx + 12, 102, 186, 156, 8);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, wx + 100, 220, 60, 34);
  ctx.fill();
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wx + 105, 102);
  ctx.lineTo(wx + 105, 258);
  ctx.moveTo(wx + 12, 180);
  ctx.lineTo(wx + 198, 180);
  ctx.stroke();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(120, 300, 320, 16);
  const jarColors = ['#e2701d', '#c0392b', '#f1c40f', '#6b8e23'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = jarColors[i];
    roundRect(ctx, 140 + i * 72, 252, 48, 48, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(148 + i * 72, 258, 10, 30);
  }
}

// --- characters -------------------------------------------------------

export function drawTurkey(ctx, x, y, runPhase, opts = {}) {
  const { hidden = false, dashing = false, invincible = false, blink = 0 } = opts;
  if (hidden) return; // tucked inside the haystack
  if (invincible && Math.floor(blink * 14) % 2 === 0) return; // hurt flicker
  ctx.save();
  ctx.translate(x, y);
  if (dashing) ctx.scale(1.12, 0.88);
  const legSwing = Math.sin(runPhase) * 14;
  const bob = Math.abs(Math.sin(runPhase)) * -4;

  // Legs.
  ctx.strokeStyle = P.beak;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 58 + bob);
  ctx.lineTo(-8 + legSwing, 76);
  ctx.moveTo(10, 58 + bob);
  ctx.lineTo(10 - legSwing, 76);
  ctx.stroke();

  // Tail fan.
  for (let i = -2; i <= 2; i++) {
    const ang = (-0.9 + i * 0.45);
    ctx.save();
    ctx.translate(-26, 20 + bob);
    ctx.rotate(ang);
    ctx.fillStyle = i % 2 ? P.turkeyFeather : P.turkeyDark;
    ellipse(ctx, 0, -26, 11, 30);
    ctx.fill();
    ctx.fillStyle = P.featherTip;
    ellipse(ctx, 0, -50, 7, 12);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = P.turkeyBody;
  ellipse(ctx, 0, 26 + bob, 34, 32);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = P.turkeyLight;
  ellipse(ctx, 6, 34 + bob, 20, 18);
  ctx.fill();

  // Wing.
  ctx.fillStyle = P.turkeyDark;
  ctx.save();
  ctx.translate(-2, 24 + bob);
  ctx.rotate(dashing ? -0.9 : Math.sin(runPhase) * 0.25 - 0.2);
  ellipse(ctx, -6, 0, 20, 12);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = P.turkeyBody;
  roundRect(ctx, 20, -18 + bob, 14, 40, 7);
  ctx.fill();
  ctx.fillStyle = P.turkeyLight;
  ellipse(ctx, 28, -22 + bob, 16, 15);
  ctx.fill();
  outline(ctx);
  // Beak, wattle and eye.
  ctx.fillStyle = P.beak;
  ctx.beginPath();
  ctx.moveTo(40, -26 + bob);
  ctx.lineTo(56, -20 + bob);
  ctx.lineTo(40, -15 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.wattle;
  ellipse(ctx, 36, -10 + bob, 5, 9);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 32, -26 + bob, 3.4, 3.4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, 33, -27 + bob, 1.2, 1.2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, x, y, stepPhase, angry) {
  ctx.save();
  ctx.translate(x, y);
  const swing = Math.sin(stepPhase) * 12;
  // Legs and boots.
  ctx.strokeStyle = P.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 62);
  ctx.lineTo(-6 + swing, 96);
  ctx.moveTo(8, 62);
  ctx.lineTo(8 - swing, 96);
  ctx.stroke();
  ctx.fillStyle = '#3b2f2f';
  ctx.fillRect(-14 + swing, 92, 18, 9);
  ctx.fillRect(0 - swing, 92, 18, 9);
  // Body: shirt and overalls.
  ctx.fillStyle = P.farmerShirt;
  roundRect(ctx, -20, 8, 44, 58, 10);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = P.farmerOveralls;
  ctx.fillRect(-16, 40, 36, 30);
  ctx.fillRect(-16, 14, 7, 30);
  ctx.fillRect(13, 14, 7, 30);
  // Arm reaching forward, pitchfork in hand.
  ctx.strokeStyle = P.farmerSkin;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(18, 22);
  ctx.lineTo(38, 34 + Math.sin(stepPhase) * 3);
  ctx.stroke();
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(40, -6);
  ctx.lineTo(52, 78);
  ctx.stroke();
  ctx.strokeStyle = '#d5dbdb';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(40 + i * 7, -6);
    ctx.lineTo(44 + i * 7, -24);
    ctx.stroke();
  }
  // Head, moustache and straw hat.
  ctx.fillStyle = P.farmerSkin;
  ellipse(ctx, 4, -8, 16, 17);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = '#6e4a1f';
  ctx.fillRect(-8, -2, 24, 6);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 10, -12, 2.6, 2.6);
  ctx.fill();
  ctx.fillStyle = angry ? P.danger : P.farmerHat;
  ellipse(ctx, 4, -20, 24, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, -20);
  ctx.lineTo(-4, -38);
  ctx.lineTo(18, -38);
  ctx.lineTo(12, -20);
  ctx.closePath();
  ctx.fill();
  if (angry) {
    ctx.fillStyle = P.danger;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 4, -52);
  }
  ctx.restore();
}

// --- obstacles, treats and hiding spots -------------------------------

export function drawObstacle(ctx, o, time) {
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.kind === 'fence') {
    ctx.fillStyle = P.woodLight;
    ctx.fillRect(0, 18, 6, 56);
    ctx.fillRect(40, 18, 6, 56);
    ctx.fillRect(-6, 26, 58, 8);
    ctx.fillRect(-6, 48, 58, 8);
    ctx.fillStyle = P.woodDark;
    ctx.fillRect(0, 14, 6, 8);
    ctx.fillRect(40, 14, 6, 8);
  } else if (o.kind === 'haybale') {
    ctx.fillStyle = P.hayDark;
    ellipse(ctx, 39, 40, 40, 26);
    ctx.fill();
    ctx.fillStyle = P.hay;
    ellipse(ctx, 39, 34, 38, 24);
    ctx.fill();
    ctx.strokeStyle = P.hayDark;
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(39, 34, 20 + i * 6, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
  } else if (o.kind === 'haystack') {
    ctx.fillStyle = P.hayDark;
    ctx.beginPath();
    ctx.moveTo(0, 108);
    ctx.quadraticCurveTo(10, 20, 55, 6);
    ctx.quadraticCurveTo(100, 20, 110, 108);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.hay;
    ctx.beginPath();
    ctx.moveTo(8, 108);
    ctx.quadraticCurveTo(18, 32, 55, 18);
    ctx.quadraticCurveTo(92, 32, 102, 108);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.hayDark;
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(20 + i * 14, 100);
      ctx.lineTo(26 + i * 12, 44 + (i % 2) * 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d3a1a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE! ↓', 55, 128);
  } else if (o.kind === 'puddle') {
    ctx.fillStyle = '#5dade2';
    ellipse(ctx, 60, 10, 58, 9);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ellipse(ctx, 40, 8, 20, 4);
    ctx.fill();
  } else if (o.kind === 'knife') {
    const tilt = Math.sin(time * 6 + o.wobble) * 0.08;
    ctx.translate(42, 14);
    ctx.rotate(tilt);
    ctx.fillStyle = P.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-40, -8);
    ctx.lineTo(18, -10);
    ctx.lineTo(40, 0);
    ctx.lineTo(18, 10);
    ctx.lineTo(-40, 8);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = P.knifeHandle;
    roundRect(ctx, -46, -9, 18, 18, 4);
    ctx.fill();
  } else if (o.kind === 'barrel') {
    ctx.fillStyle = P.woodLight;
    roundRect(ctx, 0, 0, 62, 84, 10);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = P.woodDark;
    ctx.fillRect(0, 16, 62, 6);
    ctx.fillRect(0, 60, 62, 6);
  } else if (o.kind === 'oven') {
    const glow = 0.6 + Math.sin(time * 5 + o.wobble) * 0.4;
    ctx.fillStyle = P.ovenBody;
    roundRect(ctx, 0, 0, 150, 96, 10);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = `rgba(255, 107, 53, ${0.55 + glow * 0.4})`;
    roundRect(ctx, 16, 22, 70, 46, 6);
    ctx.fill();
    ctx.fillStyle = P.ovenGlow;
    ctx.beginPath();
    ctx.moveTo(30, 60);
    ctx.quadraticCurveTo(38, 34, 46, 60);
    ctx.quadraticCurveTo(54, 34, 62, 60);
    ctx.quadraticCurveTo(70, 34, 78, 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ecf0f1';
    ctx.fillRect(100, 26, 34, 10);
    ctx.fillStyle = P.danger;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', 75, -8);
    // Heat shimmer lines.
    ctx.strokeStyle = `rgba(255, 179, 71, ${0.5 * glow})`;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(30 + i * 22, -2);
      ctx.quadraticCurveTo(36 + i * 22, -14, 30 + i * 22, -24);
      ctx.stroke();
    }
  } else if (o.kind === 'pot') {
    ctx.fillStyle = '#2c3e50';
    roundRect(ctx, 4, 10, 62, 48, 10);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = '#aed6f1';
    ellipse(ctx, 35, 12, 30, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ellipse(ctx, 28 + Math.sin(time * 3) * 8, -4, 10, 8);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPickup(ctx, p, time) {
  const bobY = Math.sin(time * 4 + p.x * 0.05) * 5;
  ctx.save();
  ctx.translate(p.x, p.y + bobY);
  if (p.kind === 'corn') {
    ctx.fillStyle = P.cornHusk;
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.lineTo(-22, 22);
    ctx.lineTo(-6, 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(22, 22);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.corn;
    roundRect(ctx, -13, -18, 26, 34, 12);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = '#d4ac0d';
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        ellipse(ctx, c * 7, r * 9, 2, 2.6);
        ctx.fill();
      }
    }
  } else if (p.kind === 'pie') {
    ctx.fillStyle = P.pie;
    ctx.beginPath();
    ctx.moveTo(-20, 6);
    ctx.lineTo(20, 6);
    ctx.lineTo(14, -14);
    ctx.lineTo(-14, -14);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = P.cream;
    ellipse(ctx, 0, -14, 12, 6);
    ctx.fill();
  } else {
    // Feather: light, floats high, worth a jump.
    ctx.fillStyle = P.featherTip;
    ctx.save();
    ctx.rotate(Math.sin(time * 2) * 0.3);
    ellipse(ctx, 0, 0, 7, 18);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, 0, -8, 3, 10);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// --- HUD and screens ----------------------------------------------------

export function drawHud(ctx, hud) {
  ctx.fillStyle = P.hudPanel;
  roundRect(ctx, 16, 14, 470, 96, 14);
  ctx.fill();
  ctx.fillStyle = P.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${hud.score}`, 34, 50);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`DIST ${Math.floor(hud.distanceM)} m / ${hud.escapeM} m`, 34, 84);
  // Lives as little hearts.
  for (let i = 0; i < hud.maxLives; i++) {
    const x = 512 + i * 40;
    ctx.fillStyle = i < hud.lives ? '#ff5b5b' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, 44);
    ctx.bezierCurveTo(x - 12, 30, x - 26, 44, x, 62);
    ctx.bezierCurveTo(x + 26, 44, x + 12, 30, x, 44);
    ctx.fill();
  }
  // Stage and dash meter.
  ctx.fillStyle = P.hudPanel;
  roundRect(ctx, VIEW_W - 316, 14, 300, 96, 14);
  ctx.fill();
  ctx.fillStyle = P.hudText;
  ctx.textAlign = 'right';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(hud.stageName, VIEW_W - 34, 50);
  ctx.font = '16px sans-serif';
  ctx.fillText(hud.dashReady ? 'DASH READY — SHIFT' : 'DASH recharging…', VIEW_W - 34, 80);
  ctx.fillStyle = hud.dashReady ? P.safe : '#f39c12';
  ctx.fillRect(VIEW_W - 282, 92, 232 * hud.dashFill, 8);
  // Distance progress bar.
  ctx.fillStyle = 'rgba(43, 24, 8, 0.72)';
  roundRect(ctx, 340, VIEW_H - 34, 600, 16, 8);
  ctx.fill();
  ctx.fillStyle = P.leafGold;
  roundRect(ctx, 340, VIEW_H - 34, 600 * Math.min(1, hud.distanceM / hud.escapeM), 16, 8);
  ctx.fill();
  ctx.fillStyle = P.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏠 FARMYARD', 380, VIEW_H - 42);
  ctx.fillText('🦃 ESCAPE!', 900, VIEW_H - 42);

  if (hud.alert) {
    ctx.fillStyle = 'rgba(255, 59, 48, 0.92)';
    roundRect(ctx, VIEW_W / 2 - 210, 130, 420, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(hud.alert, VIEW_W / 2, 168);
  }
  // The farmer is usually just off the left edge: show how close he is
  // so the chase is felt even when he cannot be seen.
  if (typeof hud.gap === 'number' && hud.gap < 520) {
    const urgent = hud.gap < 220;
    ctx.fillStyle = urgent ? 'rgba(255, 59, 48, 0.95)' : 'rgba(255, 149, 0, 0.9)';
    roundRect(ctx, 16, 126, 250, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${urgent ? '⚠ FARMER!' : '👨‍🌾 farmer'} ${Math.floor(hud.gap)} px`, 32, 155);
  }
  if (hud.hint) {
    ctx.fillStyle = 'rgba(43, 24, 8, 0.75)';
    roundRect(ctx, VIEW_W / 2 - 240, VIEW_H - 118, 480, 40, 10);
    ctx.fill();
    ctx.fillStyle = P.hudText;
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(hud.hint, VIEW_W / 2, VIEW_H - 91);
  }
}

export function drawCenterPanel(ctx, lines, accent) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.78)';
  roundRect(ctx, VIEW_W / 2 - 430, 150, 860, 480, 24);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  roundRect(ctx, VIEW_W / 2 - 430, 150, 860, 480, 24);
  ctx.stroke();
  ctx.textAlign = 'center';
  let y = 240;
  for (const line of lines) {
    ctx.fillStyle = line.color || P.hudText;
    ctx.font = line.font || '24px sans-serif';
    ctx.fillText(line.text, VIEW_W / 2, y);
    y += line.gap || 44;
  }
  return y;
}
