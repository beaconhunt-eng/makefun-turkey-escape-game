// Run, Gobble, Run! — every picture in the game, drawn in code on one canvas.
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
    // Low autumn sun with a glow, drifting clouds, and birds crossing.
    const sunX = 1080 - (cameraX * 0.02) % 60;
    ctx.fillStyle = 'rgba(255, 233, 163, 0.35)';
    ellipse(ctx, sunX, 120, 84, 84);
    ctx.fill();
    ctx.fillStyle = P.sun;
    ellipse(ctx, sunX, 120, 52, 52);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 300 - cameraX * 0.06 + time * 8) % 1500 + 1500) % 1500 - 120;
      const cy = 70 + (i % 3) * 52;
      const s = i % 2 ? 1 : 0.7;
      ellipse(ctx, cx, cy, 74 * s, 22 * s);
      ctx.fill();
      ellipse(ctx, cx + 44 * s, cy + 8, 52 * s, 18 * s);
      ctx.fill();
    }
    // Birds: little dark chevrons drifting across the sky.
    ctx.strokeStyle = 'rgba(43, 24, 8, 0.7)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 290 - cameraX * 0.09 + time * 26) % 1500 + 1500) % 1500 - 100;
      const by = 150 + (i % 4) * 48;
      const flap = Math.sin(time * 6 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 12, by - flap);
      ctx.quadraticCurveTo(bx - 4, by + 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by + 4, bx + 12, by - flap);
      ctx.stroke();
    }
    // Rolling hills, a distant silo and a windmill, and a line of
    // autumn trees that are never twice the same shape.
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
    drawSilo(ctx, 1150 - (cameraX * 0.2) % 2400, 380);
    drawWindmill(ctx, 180 - (cameraX * 0.2) % 2400, 350, time);
    drawTreeLine(ctx, cameraX * 0.35, 470, ['#c0392b', '#e2701d', '#f1c40f', '#6b8e23']);
    // A wooden fence runs along the far edge of the field.
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 540);
    ctx.lineTo(VIEW_W, 528);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 556);
    ctx.lineTo(VIEW_W, 544);
    ctx.stroke();
    ctx.fillStyle = P.woodLight;
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 110 - cameraX * 0.35) % 1540 + 1540) % 1540 - 80;
      ctx.fillRect(fx, 522, 8, 42);
    }
    if (stage.name === 'FARMYARD') drawBarn(ctx, 900 - (cameraX * 0.35) % 2200, 400);
    if (stage.name === 'BARN FIELD') drawBarn(ctx, 300 - (cameraX * 0.35) % 2600, 410);
  } else {
    drawKitchenWall(ctx, cameraX);
  }

  // Ground.
  const ground = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  if (stage.name === 'KITCHEN') {
    ground.addColorStop(0, P.tileFloorA);
    ground.addColorStop(1, P.tileFloorB);
  } else {
    ground.addColorStop(0, P.groundTop);
    ground.addColorStop(1, P.groundDark);
  }
  ctx.fillStyle = ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  if (stage.name === 'KITCHEN') {
    // Kitchen floor: a checker of warm tiles with grout lines.
    ctx.strokeStyle = 'rgba(90, 50, 20, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const tx = ((i * 96 - cameraX) % 1536 + 1536) % 1536 - 80;
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y + 4);
      ctx.lineTo(tx, VIEW_H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 74);
    ctx.lineTo(VIEW_W, GROUND_Y + 74);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let i = 0; i < 8; i++) {
      const tx = ((i * 192 - cameraX) % 1536 + 1536) % 1536 - 80;
      ctx.fillRect(tx, GROUND_Y + 6, 96, 68);
      ctx.fillRect(tx + 96, GROUND_Y + 76, 96, 76);
    }
  } else {
    // Grass tufts, pumpkins and fallen leaves scrolling past.
    for (let i = 0; i < 30; i++) {
      const wx = i * 97 + 40;
      const sx = ((wx - cameraX) % 1400 + 1400) % 1400 - 60;
      ctx.strokeStyle = i % 3 ? P.leafGreen : P.leafOrange;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y + 26 + (i % 5) * 22);
      ctx.lineTo(sx + 6, GROUND_Y + 14 + (i % 5) * 22);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const px = ((i * 331 - cameraX) % 1400 + 1400) % 1400 - 60;
      const py = GROUND_Y + 96 + (i % 3) * 18;
      ctx.fillStyle = '#d35400';
      ellipse(ctx, px, py, 22, 15);
      ctx.fill();
      ctx.fillStyle = '#e67e22';
      ellipse(ctx, px - 7, py - 2, 8, 11);
      ctx.fill();
      ellipse(ctx, px + 7, py - 2, 8, 11);
      ctx.fill();
      ctx.strokeStyle = P.leafGreen;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, py - 13);
      ctx.quadraticCurveTo(px + 4, py - 22, px + 12, py - 20);
      ctx.stroke();
    }
    // A few leaves drift down through the air.
    for (let i = 0; i < 6; i++) {
      const lx = ((i * 240 - cameraX * 0.5 + time * 22) % 1400 + 1400) % 1400 - 60;
      const ly = 300 + ((i * 97 + time * 30) % 300);
      ctx.fillStyle = ['#e2701d', '#c0392b', '#f1c40f'][i % 3];
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(time * 2 + i) * 0.8);
      ellipse(ctx, 0, 0, 9, 5);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawSilo(ctx, x, y) {
  ctx.fillStyle = '#b8bfc4';
  ctx.fillRect(x, y, 64, 170);
  ctx.fillStyle = '#8d969c';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 32, y - 34, x + 64, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(43, 24, 8, 0.3)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + i * 32);
    ctx.lineTo(x + 64, y + i * 32);
    ctx.stroke();
  }
}

function drawWindmill(ctx, x, y, time) {
  ctx.fillStyle = '#8a6d4b';
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 200);
  ctx.lineTo(x - 8, y);
  ctx.lineTo(x + 8, y);
  ctx.lineTo(x + 18, y + 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x - 26, y - 12, 52, 14);
  const ang = time * 0.9;
  ctx.strokeStyle = '#f5e6c8';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = ang + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x + Math.cos(a) * 46, y - 5 + Math.sin(a) * 46);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d3a1a';
  ellipse(ctx, x, y - 5, 8, 8);
  ctx.fill();
}

function drawTreeLine(ctx, offset, baseY, colors) {
  for (let i = 0; i < 12; i++) {
    const x = ((i * 173 - offset) % 1500 + 1500) % 1500 - 100;
    const h = 56 + ((i * 37) % 4) * 22;
    const shape = i % 3;
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(x - 4, baseY - h * 0.4, 9, h * 0.4 + 26);
    ctx.fillStyle = colors[i % colors.length];
    if (shape === 0) {
      // Round canopy.
      ellipse(ctx, x, baseY - h * 0.55, 42, h * 0.5);
      ctx.fill();
      ellipse(ctx, x - 26, baseY - h * 0.35, 26, 22);
      ctx.fill();
      ellipse(ctx, x + 26, baseY - h * 0.35, 26, 22);
      ctx.fill();
    } else if (shape === 1) {
      // Tall poplar.
      ellipse(ctx, x, baseY - h * 0.7, 24, h * 0.62);
      ctx.fill();
    } else {
      // Bare branches: late-autumn tree, leaves already down.
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(x, baseY - h * 0.4);
        ctx.quadraticCurveTo(x + b * 16, baseY - h * 0.7, x + b * 26, baseY - h * 0.95);
        ctx.stroke();
      }
      ctx.fillStyle = colors[(i + 1) % colors.length];
      ellipse(ctx, x - 18, baseY - h * 0.8, 16, 12);
      ctx.fill();
      ellipse(ctx, x + 20, baseY - h * 0.72, 14, 10);
      ctx.fill();
    }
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
  // Cream subway tiles with grout, and a wood wainscot along the bottom.
  ctx.fillStyle = P.tileCream;
  ctx.fillRect(0, 0, VIEW_W, 470);
  ctx.strokeStyle = P.tileGrout;
  ctx.lineWidth = 2;
  for (let y = 0; y < 380; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let row = 0; row < 8; row++) {
    const off = (row % 2) * 48;
    for (let x = -48 + off; x < VIEW_W; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, row * 48);
      ctx.lineTo(x, row * 48 + 48);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#7b4b2a';
  ctx.fillRect(0, 380, VIEW_W, 90);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(0, 380, VIEW_W, 8);
  // A real window: sunset sky, hills and a tree outside, crossbars.
  const wx = 880 - (cameraX * 0.1) % 300;
  const win = ctx.createLinearGradient(0, 90, 0, 270);
  win.addColorStop(0, '#f7b733');
  win.addColorStop(0.6, '#fc8a3d');
  win.addColorStop(1, '#e2603f');
  ctx.fillStyle = '#2c3e50';
  roundRect(ctx, wx - 8, 82, 226, 196, 12);
  ctx.fill();
  ctx.fillStyle = win;
  roundRect(ctx, wx, 90, 210, 180, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a3';
  ellipse(ctx, wx + 160, 120, 22, 22);
  ctx.fill();
  ctx.fillStyle = '#b0703a';
  ctx.beginPath();
  ctx.moveTo(wx, 270);
  ctx.lineTo(wx + 60, 220);
  ctx.lineTo(wx + 120, 270);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, wx + 40, 218, 26, 18);
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(wx + 38, 232, 5, 26);
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wx + 105, 90);
  ctx.lineTo(wx + 105, 270);
  ctx.moveTo(wx, 180);
  ctx.lineTo(wx + 210, 180);
  ctx.stroke();
  // A shelf of proper glass jars: lids, contents and paper labels.
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(120, 300, 320, 16);
  const jars = [
    { color: '#e2701d', label: 'CORN' },
    { color: '#c0392b', label: 'BEANS' },
    { color: '#f1c40f', label: 'HONEY' },
    { color: '#6b8e23', label: 'PEAS' },
  ];
  for (let i = 0; i < 4; i++) {
    const jx = 140 + i * 76;
    ctx.fillStyle = '#8d969c';
    roundRect(ctx, jx + 8, 244, 32, 12, 4);
    ctx.fill();
    ctx.fillStyle = jars[i].color;
    roundRect(ctx, jx, 256, 48, 44, 8);
    ctx.fill();
    ctx.fillStyle = P.jarGlass;
    roundRect(ctx, jx, 256, 48, 44, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(jx + 6, 262, 6, 26);
    ctx.fillStyle = '#fff8dc';
    ctx.fillRect(jx + 8, 272, 32, 16);
    ctx.fillStyle = '#3b2f2f';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(jars[i].label, jx + 24, 284);
  }
  // A rail with hanging pots and pans.
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(560, 330, 260, 10);
  const pans = [620, 690, 760];
  for (const px of pans) {
    ctx.strokeStyle = '#3b2f2f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, 340);
    ctx.lineTo(px, 360);
    ctx.stroke();
    ctx.fillStyle = P.panMetal;
    ellipse(ctx, px, 392, 26, 26);
    ctx.fill();
    ctx.fillStyle = '#2c3e50';
    ellipse(ctx, px, 392, 19, 19);
    ctx.fill();
    ctx.strokeStyle = '#3b2f2f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px, 366);
    ctx.lineTo(px, 340);
    ctx.stroke();
  }
}

// --- characters -------------------------------------------------------

export function drawTurkey(ctx, x, y, runPhase, opts = {}) {
  const { hidden = false, dashing = false, invincible = false, blink = 0, scale = 1, mood = 'run' } = opts;
  if (hidden) return; // tucked inside the haystack
  if (invincible && Math.floor(blink * 14) % 2 === 0) return; // hurt flicker
  ctx.save();
  ctx.translate(x, y);
  // Scale about the feet so a bigger turkey still stands on the ground.
  ctx.translate(0, 76);
  ctx.scale(scale, scale);
  ctx.translate(0, -76);
  if (dashing) ctx.scale(1.12, 0.88);
  const legSwing = mood === 'celebrate' ? 0 : Math.sin(runPhase) * 14;
  const bob = mood === 'celebrate'
    ? -12 - Math.abs(Math.sin(runPhase * 2)) * 8
    : Math.abs(Math.sin(runPhase)) * -4;
  const tailDroop = mood === 'sad' ? 0.85 : 0;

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
    const ang = (-0.9 + i * 0.45) + tailDroop;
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

  // Wing: thrown up in celebration, drooped when caught.
  const wingAngle = mood === 'celebrate' ? -2.1 : mood === 'sad' ? 0.45
    : dashing ? -0.9 : Math.sin(runPhase) * 0.25 - 0.2;
  ctx.fillStyle = P.turkeyDark;
  ctx.save();
  ctx.translate(-2, 24 + bob);
  ctx.rotate(wingAngle);
  ellipse(ctx, -6, 0, 20, 12);
  ctx.fill();
  ctx.restore();

  // Neck and head. Sad: the head hangs low. Celebrating: it throws back.
  const headDrop = mood === 'sad' ? 16 : mood === 'celebrate' ? -8 : 0;
  ctx.fillStyle = P.turkeyBody;
  roundRect(ctx, 20, -18 + bob + headDrop, 14, 40, 7);
  ctx.fill();
  ctx.fillStyle = P.turkeyLight;
  ellipse(ctx, 28, -22 + bob + headDrop, 16, 15);
  ctx.fill();
  outline(ctx);
  // Beak, wattle and eye.
  ctx.fillStyle = P.beak;
  ctx.beginPath();
  ctx.moveTo(40, -26 + bob + headDrop);
  ctx.lineTo(56, -20 + bob + headDrop);
  ctx.lineTo(40, -15 + bob + headDrop);
  ctx.closePath();
  ctx.fill();
  if (mood === 'celebrate') {
    // Open beak: a happy gobble.
    ctx.beginPath();
    ctx.moveTo(40, -15 + bob + headDrop);
    ctx.lineTo(54, -8 + bob + headDrop);
    ctx.lineTo(40, -10 + bob + headDrop);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = P.wattle;
  ellipse(ctx, 36, -10 + bob + headDrop, 5, 9);
  ctx.fill();
  if (mood === 'sad') {
    // Closed eye: a sad little line.
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28, -26 + bob + headDrop);
    ctx.lineTo(36, -26 + bob + headDrop);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, 32, -26 + bob + headDrop, 3.4, 3.4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, 33, -27 + bob + headDrop, 1.2, 1.2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFarmer(ctx, x, y, stepPhase, angry, opts = {}) {
  const { scale = 1, tired = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  // Scale about the boots so a bigger farmer still stands on the ground.
  ctx.translate(0, 100);
  ctx.scale(scale, scale);
  ctx.translate(0, -100);
  const swing = tired ? 0 : Math.sin(stepPhase) * 12;
  if (tired) {
    // Beaten: bent double, hands on knees, hat slipping off.
    ctx.strokeStyle = P.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 62);
    ctx.lineTo(-10, 96);
    ctx.moveTo(10, 62);
    ctx.lineTo(12, 96);
    ctx.stroke();
    ctx.fillStyle = '#3b2f2f';
    ctx.fillRect(-18, 92, 18, 9);
    ctx.fillRect(4, 92, 18, 9);
    ctx.save();
    ctx.translate(0, 62);
    ctx.rotate(0.55);
    ctx.fillStyle = P.farmerShirt;
    roundRect(ctx, -20, -52, 44, 58, 10);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = P.farmerOveralls;
    ctx.fillRect(-16, -22, 36, 30);
    ctx.fillRect(-16, -48, 7, 30);
    ctx.fillRect(13, -48, 7, 30);
    // Arms hanging down toward the knees.
    ctx.strokeStyle = P.farmerSkin;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(18, -38);
    ctx.lineTo(30, -2);
    ctx.stroke();
    // Head low, hat tilted, tongue out.
    ctx.fillStyle = P.farmerSkin;
    ellipse(ctx, 2, -62, 16, 17);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = '#6e4a1f';
    ctx.fillRect(-10, -56, 24, 6);
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, 8, -66, 2.6, 2.6);
    ctx.fill();
    ctx.fillStyle = P.farmerHat;
    ctx.save();
    ctx.translate(2, -74);
    ctx.rotate(-0.35);
    ellipse(ctx, 0, 0, 24, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-8, -18);
    ctx.lineTo(14, -18);
    ctx.lineTo(8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ff8fa3';
    ellipse(ctx, 14, -48, 5, 8);
    ctx.fill();
    ctx.restore();
    // Sweat drops.
    ctx.fillStyle = '#aed6f1';
    ellipse(ctx, 34, -8, 5, 8);
    ctx.fill();
    ellipse(ctx, 44, 12, 4, 6);
    ctx.fill();
    ctx.restore();
    return;
  }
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

function drawFenceSection(ctx, ox, span = 40) {
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(ox, 18, 6, 56);
  ctx.fillRect(ox + span, 18, 6, 56);
  ctx.fillRect(ox - 6, 26, span + 12, 8);
  ctx.fillRect(ox - 6, 48, span + 12, 8);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(ox, 14, 6, 8);
  ctx.fillRect(ox + span, 14, 6, 8);
}

export function drawObstacle(ctx, o, time) {
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.kind === 'fence') {
    drawFenceSection(ctx, 0, 40);
  } else if (o.kind === 'doubleFence') {
    // Two fences with a landing gap between them.
    drawFenceSection(ctx, 0, 40);
    drawFenceSection(ctx, 100, 40);
    ctx.fillStyle = P.leafGold;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DOUBLE!', 70, 8);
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
    ctx.fillText('HIDE! ↓', 55, -28);
  } else if (o.kind === 'puddle') {
    ctx.fillStyle = '#5dade2';
    ellipse(ctx, 60, 10, 58, 9);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ellipse(ctx, 40, 8, 20, 4);
    ctx.fill();
  } else if (o.kind === 'knife') {
    // A big carving knife: long steel blade, dark handle, glint.
    // A falling one drops blade-down; a stuck one lies flat.
    const tilt = o.falling ? 1.35 : Math.sin(time * 6 + o.wobble) * 0.05;
    ctx.translate(85, 20);
    ctx.rotate(tilt);
    ctx.translate(-85, -20);
    ctx.fillStyle = P.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(18, 8);
    ctx.lineTo(138, 4);
    ctx.lineTo(168, 20);
    ctx.lineTo(138, 36);
    ctx.lineTo(18, 32);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, 12);
    ctx.lineTo(128, 10);
    ctx.stroke();
    ctx.fillStyle = P.knifeHandle;
    roundRect(ctx, -6, 8, 28, 24, 6);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(-2, 12, 4, 16);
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
    // A full kitchen range: stovetop with burners and a kettle, a big
    // glowing oven door with flames inside, knobs and a handle bar.
    ctx.fillStyle = '#3a3f44';
    roundRect(ctx, -4, -8, 138, 14, 6);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    for (const bx of [16, 52, 88]) {
      ellipse(ctx, bx + 10, -1, 13, 4);
      ctx.fill();
    }
    ctx.fillStyle = '#2c3e50';
    ellipse(ctx, 112, -14, 12, 10);
    ctx.fill();
    ctx.fillStyle = P.ovenBody;
    roundRect(ctx, 0, 6, 130, 94, 8);
    ctx.fill();
    outline(ctx);
    // Control strip with knobs.
    ctx.fillStyle = '#1c2833';
    ctx.fillRect(0, 6, 130, 16);
    for (const kx of [18, 46, 74, 102]) {
      ctx.fillStyle = '#ecf0f1';
      ellipse(ctx, kx, 14, 6, 6);
      ctx.fill();
      ctx.fillStyle = P.danger;
      ellipse(ctx, kx, 14, 2, 2);
      ctx.fill();
    }
    // The door: glowing window, flames, handle bar.
    ctx.fillStyle = `rgba(255, 107, 53, ${0.55 + glow * 0.4})`;
    roundRect(ctx, 14, 30, 102, 52, 6);
    ctx.fill();
    ctx.fillStyle = P.ovenGlow;
    ctx.beginPath();
    ctx.moveTo(28, 76);
    ctx.quadraticCurveTo(36, 44, 44, 76);
    ctx.quadraticCurveTo(52, 44, 60, 76);
    ctx.quadraticCurveTo(68, 44, 76, 76);
    ctx.quadraticCurveTo(84, 44, 92, 76);
    ctx.quadraticCurveTo(100, 44, 108, 76);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b8bfc4';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(10, 26);
    ctx.lineTo(120, 26);
    ctx.stroke();
    ctx.fillStyle = P.danger;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', 65, -16);
    // Heat shimmer and steam.
    ctx.strokeStyle = `rgba(255, 179, 71, ${0.5 * glow})`;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(30 + i * 30, -12);
      ctx.quadraticCurveTo(36 + i * 30, -24, 30 + i * 30, -34);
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
  if (p.kind === 'goldencorn') {
    // Rare and big: a glowing golden cob with sparkles, worth 250.
    const pulse = 0.75 + Math.sin(time * 5) * 0.25;
    ctx.fillStyle = `rgba(255, 228, 92, ${0.28 * pulse})`;
    ellipse(ctx, 0, 0, 46, 46);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 228, 92, ${0.2 * pulse})`;
    ellipse(ctx, 0, 0, 60, 60);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const a = time * 2 + (i * Math.PI) / 2;
      const sx = Math.cos(a) * 40;
      const sy = Math.sin(a) * 40;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a);
      ctx.fillRect(-1.5, -7, 3, 14);
      ctx.fillRect(-7, -1.5, 14, 3);
      ctx.restore();
    }
    ctx.fillStyle = P.cornHusk;
    ctx.beginPath();
    ctx.moveTo(-20, -8);
    ctx.lineTo(-32, 32);
    ctx.lineTo(-8, 18);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(20, -8);
    ctx.lineTo(32, 32);
    ctx.lineTo(8, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.goldGlow;
    roundRect(ctx, -19, -26, 38, 50, 17);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = '#d4ac0d';
    for (let r = -2; r <= 2; r++) {
      for (let c = -1; c <= 1; c++) {
        ellipse(ctx, c * 10, r * 9, 3, 3.6);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#7a5c00';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+250', 0, -44);
  } else if (p.kind === 'corn') {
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
  roundRect(ctx, 16, 14, 640, 96, 14);
  ctx.fill();
  ctx.fillStyle = P.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${hud.score}`, 34, 50);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`DIST ${Math.floor(hud.distanceM)} m / ${hud.escapeM} m`, 34, 84);
  // Lives as little hearts, inside the panel.
  for (let i = 0; i < hud.maxLives; i++) {
    const x = 520 + i * 42;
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
  ctx.fillText('FARMYARD', 380, VIEW_H - 42);
  ctx.fillText('FREEDOM!', 900, VIEW_H - 42);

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
    roundRect(ctx, 16, 126, 260, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${urgent ? 'FARMER CLOSE!' : 'FARMER'} ${Math.floor(hud.gap)} px`, 32, 155);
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

// A plain dark panel at an exact spot: title and end screens place
// their own panels so the scene stays visible around them.
export function drawPanel(ctx, x, y, w, h, accent) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.8)';
  roundRect(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 20);
  ctx.stroke();
}

// Confetti drawn from code: coloured paper bits that fall and spin.
// Positions come from a fixed hash of the piece index, so a frozen
// screenshot pose renders the same confetti every time.
const CONFETTI_COLORS = ['#ff5b5b', '#ffd76a', '#7ed957', '#58a6ff', '#ff9ff3', '#f1c40f'];

export function drawConfetti(ctx, time) {
  for (let i = 0; i < 90; i++) {
    const h1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const h2 = Math.sin(i * 269.5 + 183.3) * 28001.8383;
    const frac = (v) => v - Math.floor(v);
    const x = frac(h1) * VIEW_W;
    const fall = 90 + frac(h2) * 260;
    const y = ((frac(h1 * 1.7) * VIEW_H + time * fall) % (VIEW_H + 40)) - 20;
    const s = 5 + frac(h2 * 1.3) * 7;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * (1 + frac(h2) * 2) + i);
    ctx.fillStyle = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s, s);
      ctx.lineTo(-s, s);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-s / 2, -s / 4, s, s / 2);
    }
    ctx.restore();
  }
}

// The title screen's living farmyard: a big turkey mid-run with the
// farmer right on its tail, a hay bale, corn and a fence to jump.
export function drawTitleScene(ctx, time) {
  const runPhase = time * 7;
  drawFarmer(ctx, 190, GROUND_Y - 100, runPhase * 1.1, true, { scale: 1.55 });
  drawTurkey(ctx, 430, GROUND_Y - 78, runPhase, { scale: 2.0 });
  // A hay bale to hide in, golden corn to chase, a fence to clear.
  drawObstacle(ctx, { kind: 'haybale', x: 980, y: GROUND_Y - 62, w: 78, h: 62, wobble: 0 }, time);
  drawPickup(ctx, { kind: 'goldencorn', x: 880, y: GROUND_Y - 58 }, time);
  drawPickup(ctx, { kind: 'corn', x: 800, y: GROUND_Y - 52 }, time);
  drawObstacle(ctx, { kind: 'fence', x: 1080, y: GROUND_Y - 74, w: 46, h: 74, wobble: 0 }, time);
  // Speed lines behind the turkey, never across its body.
  ctx.strokeStyle = 'rgba(255, 233, 176, 0.8)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ly = GROUND_Y - 120 - i * 34;
    const lx = 250 + ((time * 160 + i * 90) % 100);
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + 40, ly);
    ctx.stroke();
  }
}
