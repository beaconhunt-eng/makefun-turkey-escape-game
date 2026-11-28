// Run, Gobble, Run! — the game itself: states, the run, the chase, the win.
// Title → run → caught or escaped, with restart. The turkey runs right
// on its own; the player steers speed, jumps, dashes and hides. The
// farmer closes in on every stumble, and the kitchen is the last,
// hottest stretch before freedom.
import {
  VIEW_W, VIEW_H, GROUND_Y, GRAVITY, JUMP_VELOCITY,
  BASE_RUN_SPEED, FAST_RUN_SPEED, SLOW_RUN_SPEED,
  DASH_SPEED, DASH_TIME, DASH_COOLDOWN,
  ESCAPE_DISTANCE_M, METERS_PER_PIXEL, START_LIVES,
  START_GAP, HIDE_SPOT_RADIUS, GAME_TITLE, GAME_SUBTITLE, stageAt,
} from './config.js';
import { makeRng } from './random.js';
import { Input, buttonHit } from './input.js';
import { SoundBank } from './audio.js';
import { World, pickupScore } from './world.js';
import { Farmer } from './farmer.js';
import {
  drawBackground, drawTurkey, drawFarmer, drawObstacle,
  drawPickup, drawHud, drawCenterPanel, drawPanel,
  drawConfetti, drawTitleScene,
} from './render.js';
import { applyShot } from './shots.js';

const TURKEY_W = 64;
const TURKEY_H = 78;

function readBest() {
  try {
    return Number(window.localStorage.getItem('gobbleDashBest') || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem('gobbleDashBest', String(score));
  } catch {
    // Storage is a nicety, never a requirement.
  }
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.state = 'title';
    this.time = 0;
    this.shotMode = false;
    this.best = readBest();
    this.startButton = { x: VIEW_W / 2 - 170, y: 706, w: 340, h: 56 };
    this.restartButton = { x: VIEW_W / 2 - 170, y: 440, w: 340, h: 56 };
    this.resetRun(1);
  }

  resetRun(seed) {
    this.rng = makeRng(seed);
    this.world = new World(this.rng);
    this.farmer = new Farmer();
    this.turkey = {
      x: 200, y: GROUND_Y - TURKEY_H, w: TURKEY_W, h: TURKEY_H,
      vy: 0, onGround: true, runPhase: 0, hidden: false,
      dashTime: 0, dashCooldown: 0, invincible: 0, gap: START_GAP,
      groundY: GROUND_Y,
    };
    this.farmer.reset(this.turkey.x, GROUND_Y);
    this.score = 0;
    this.pickupScore = 0;
    this.lives = START_LIVES;
    this.distanceM = 0;
    this.cameraX = 0;
    this.alert = '';
    this.alertTimer = 0;
    this.hint = '';
    this.hintTimer = 0;
    this.runTime = 0;
    this.hideSpot = null;
    this.shownHideHint = false;
  }

  startRun() {
    this.resetRun((Date.now() % 2147483647) || 7);
    this.state = 'playing';
    this.sounds.ensure();
    this.sounds.gobble();
    this.sounds.startMusic();
    this.showHint('RUN! The farmer is coming — grab the corn!');
  }

  showAlert(text, seconds = 1.6) {
    this.alert = text;
    this.alertTimer = seconds;
  }

  showHint(text, seconds = 4) {
    this.hint = text;
    this.hintTimer = seconds;
  }

  loseLife(reason) {
    this.lives -= 1;
    this.sounds.hurt();
    this.turkey.invincible = 1.6;
    this.turkey.x = Math.max(200, this.turkey.x - 60);
    if (reason === 'caught') {
      this.farmer.x = this.turkey.x - 420;
    } else {
      this.farmer.x += 130;
    }
    if (this.lives <= 0) {
      this.endRun('caught');
    } else {
      this.showAlert(reason === 'caught' ? 'CAUGHT — but you slipped away!' : 'OUCH! The farmer closes in!');
    }
  }

  endRun(how) {
    this.state = how;
    this.sounds.stopMusic();
    if (how === 'escaped') {
      this.sounds.escapeFanfare();
      this.sounds.gobble();
    } else {
      this.sounds.caught();
    }
    if (this.score > this.best) {
      this.best = this.score;
      saveBest(this.score);
    }
  }

  update(dt) {
    this.time += dt;
    if (this.alertTimer > 0) {
      this.alertTimer -= dt;
      if (this.alertTimer <= 0) this.alert = '';
    }
    if (this.hintTimer > 0) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0) this.hint = '';
    }
    if (this.state !== 'playing') return;
    this.runTime += dt;

    const t = this.turkey;
    const input = this.input;
    const distanceM = t.x * METERS_PER_PIXEL;
    this.distanceM = distanceM;

    this.world.generateUpTo(distanceM);
    this.world.prune(t.x - 700);

    // --- hiding ------------------------------------------------------
    const nearHay = this.world.haystackNear(t.x + t.w / 2, HIDE_SPOT_RADIUS);
    if (nearHay && !this.shownHideHint) {
      this.shownHideHint = true;
      this.showHint('Haystack! Press DOWN / S to hide!');
    }
    if (!t.hidden && nearHay && input.wasPressed('ArrowDown', 'KeyS')) {
      t.hidden = true;
      this.hideSpot = nearHay;
      this.sounds.hideRustle();
      this.showHint('Hidden… stay still until he passes!');
      this.farmer.startSearch(nearHay.x + nearHay.w / 2, GROUND_Y);
    } else if (t.hidden) {
      if (input.wasPressed('Space', 'ArrowUp', 'KeyW', 'ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD')) {
        t.hidden = false;
        this.hideSpot = null;
        const gap = this.farmer.gapTo(t);
        if (gap < 300) {
          this.farmer.spotTurkey();
          this.sounds.alarm();
          this.showAlert('SPOTTED! RUN!');
        }
      }
    }

    // --- movement ----------------------------------------------------
    if (!t.hidden) {
      let speed = BASE_RUN_SPEED;
      if (input.held('ArrowRight', 'KeyD')) speed = FAST_RUN_SPEED;
      if (input.held('ArrowLeft', 'KeyA')) speed = SLOW_RUN_SPEED;
      if (t.dashCooldown > 0) t.dashCooldown -= dt;
      if (input.wasPressed('ShiftLeft', 'ShiftRight') && t.dashCooldown <= 0) {
        t.dashTime = DASH_TIME;
        t.dashCooldown = DASH_COOLDOWN;
        this.sounds.dash();
      }
      if (t.dashTime > 0) {
        t.dashTime -= dt;
        speed = DASH_SPEED;
        t.invincible = Math.max(t.invincible, 0.1);
      }
      // A muddy puddle drags the turkey down.
      for (const o of this.world.obstacles) {
        if (o.kind === 'puddle' && World.overlaps(t, o)) speed *= 0.55;
      }
      t.x += speed * dt;
      t.runPhase += dt * (speed / 26);

      if (input.wasPressed('Space', 'ArrowUp', 'KeyW') && t.onGround) {
        t.vy = JUMP_VELOCITY;
        t.onGround = false;
        this.sounds.jump();
      }
      t.vy += GRAVITY * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y - TURKEY_H) {
        t.y = GROUND_Y - TURKEY_H;
        t.vy = 0;
        t.onGround = true;
      }
      if (t.invincible > 0) t.invincible -= dt;
    }

    // Sliding knives creep toward the turkey; aimed ones plunge
    // blade-down from above and stick in the floor.
    for (const o of this.world.obstacles) {
      if (o.kind === 'knife' && o.falling) {
        o.vy += 2600 * dt;
        o.y += o.vy * dt;
        if (o.y >= GROUND_Y - o.h) {
          o.y = GROUND_Y - o.h;
          o.falling = false;
          o.vy = 0;
          o.vx = 0;
        }
      } else if (o.kind === 'knife') {
        o.x += o.vx * dt;
      }
    }

    // --- farmer ------------------------------------------------------
    this.farmer.update(dt, t, distanceM, t.hidden);
    t.gap = this.farmer.gapTo(t);

    // --- obstacle hits ----------------------------------------------
    // A double fence and a plunging knife collide as the boxes
    // World.obstacleBoxes gives them, never as one wide rectangle.
    if (t.invincible <= 0 && !t.hidden) {
      for (const o of this.world.obstacles) {
        if (o.hit || o.kind === 'puddle' || o.kind === 'haystack') continue;
        let hit = false;
        for (const box of World.obstacleBoxes(o)) {
          if (World.overlaps(t, box)) { hit = true; break; }
        }
        if (hit) {
          o.hit = true;
          this.loseLife(o.kind === 'oven' ? 'oven' : 'hit');
          if (this.state !== 'playing') break;
        }
      }
    }

    // --- treats -------------------------------------------------------
    for (const p of this.world.pickups) {
      if (p.taken) continue;
      const box = { x: p.x - 22, y: p.y - 22, w: 44, h: 44 };
      if (World.overlaps(t, box)) {
        p.taken = true;
        this.pickupScore += pickupScore(p.kind);
        this.farmer.x -= 26;
        this.sounds.pickup();
      }
    }

    // --- caught or escaped -------------------------------------------
    // A fresh knockback buys a moment: the farmer cannot grab the turkey
    // again while it is still flashing invincible. And a hidden turkey
    // cannot be caught at all: the farmer walking up to the haystack
    // to search it is the hide working, not a capture.
    if (this.state === 'playing' && !t.hidden && t.invincible <= 0 && this.farmer.hasCaught(t)) {
      this.loseLife('caught');
    }
    if (this.state === 'playing' && distanceM >= ESCAPE_DISTANCE_M) {
      this.pickupScore += 500;
      this.score = this.pickupScore + Math.floor(distanceM) * 2;
      this.endRun('escaped');
    }

    // Score is distance points plus everything picked up.
    this.score = this.pickupScore + Math.floor(distanceM) * 2;
    this.cameraX = Math.max(0, t.x - 300);
  }

  render() {
    const ctx = this.ctx;
    const t = this.turkey;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    drawBackground(ctx, this.cameraX, this.distanceM, this.time);

    // World objects, back to front.
    for (const p of this.world.pickups) {
      if (!p.taken) drawPickup(ctx, { ...p, x: p.x - this.cameraX }, this.time);
    }
    for (const o of this.world.obstacles) {
      if (o.x - this.cameraX > -200 && o.x - this.cameraX < VIEW_W + 200) {
        drawObstacle(ctx, { ...o, x: o.x - this.cameraX }, this.time);
      }
    }
    // The title screen draws its own posed chase (drawTitleScene);
    // the end screens keep the world turkey and farmer where they are.
    if (this.state !== 'title') {
      drawFarmer(ctx, this.farmer.x - this.cameraX, GROUND_Y - 100, this.farmer.stepPhase, this.farmer.angry,
        { scale: 1.3, tired: this.farmer.tired });
      const endMood = this.state === 'escaped' ? 'celebrate' : this.state === 'caught' ? 'sad' : 'run';
      drawTurkey(ctx, t.x - this.cameraX, t.y, t.runPhase, {
        hidden: t.hidden,
        dashing: t.dashTime > 0,
        invincible: t.invincible > 0,
        blink: this.time,
        scale: 1.35,
        mood: endMood,
      });
    }
    if (t.hidden && this.hideSpot) {
      // The hide reads: tail feathers and a foot poke out of the hay.
      const hx = this.hideSpot.x - this.cameraX + 55;
      const hy = this.hideSpot.y + 16;
      ctx.fillStyle = '#a0522d';
      for (let i = -1; i <= 1; i++) {
        ctx.save();
        ctx.translate(hx + i * 14, hy);
        ctx.rotate(i * 0.3 - 0.2);
        ctx.beginPath();
        ctx.ellipse(0, -14, 7, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(255, 233, 176, 0.9)';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('…hidden…', hx, this.hideSpot.y - 12);
    }

    if (this.state === 'playing' || this.state === 'paused') {
      drawHud(ctx, {
        score: this.score,
        distanceM: this.distanceM,
        escapeM: ESCAPE_DISTANCE_M,
        lives: this.lives,
        maxLives: START_LIVES,
        stageName: stageAt(this.distanceM).name,
        dashReady: this.turkey.dashCooldown <= 0,
        dashFill: 1 - Math.max(0, this.turkey.dashCooldown) / DASH_COOLDOWN,
        alert: this.alert,
        hint: this.hint,
        gap: this.farmer.gapTo(this.turkey),
      });
    }

    if (this.state === 'title') this.renderTitle();
    if (this.state === 'paused') this.renderPaused();
    if (this.state === 'caught') this.renderEnd(false);
    if (this.state === 'escaped') this.renderEnd(true);
  }

  renderTitle() {
    const ctx = this.ctx;
    // The title lives on the sky, big and outlined, and the farmyard
    // scene fills the frame below it — no giant dark box anymore.
    ctx.textAlign = 'center';
    ctx.font = 'bold 88px sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(43, 24, 8, 0.9)';
    ctx.strokeText(GAME_TITLE, VIEW_W / 2, 128);
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(GAME_TITLE, VIEW_W / 2, 128);
    ctx.font = 'bold 34px sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(GAME_SUBTITLE, VIEW_W / 2, 182);
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(GAME_SUBTITLE, VIEW_W / 2, 182);
    ctx.font = 'bold 23px sans-serif';
    ctx.fillStyle = '#4a2c10';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW_W / 2, 224);
    drawTitleScene(ctx, this.time);
    if (this.best > 0) {
      ctx.fillStyle = 'rgba(43, 24, 8, 0.72)';
      ctx.beginPath();
      ctx.roundRect(VIEW_W - 230, 16, 214, 44, 12);
      ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`BEST ${this.best}`, VIEW_W - 34, 46);
    }
    // A slim strip at the bottom: the controls, then START.
    drawPanel(ctx, VIEW_W / 2 - 430, 660, 860, 126, '#ffd76a');
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ARROWS / WASD move · SPACE jump · SHIFT dash · DOWN hide in hay · golden corn +250', VIEW_W / 2, 692);
    const b = this.startButton;
    ctx.fillStyle = '#e2701d';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('START THE ESCAPE', VIEW_W / 2, b.y + 38);
  }

  renderPaused() {
    drawCenterPanel(this.ctx, [
      { text: 'PAUSED', font: 'bold 54px sans-serif', color: '#ffd76a', gap: 64 },
      { text: 'The turkey is catching its breath.', font: '24px sans-serif', gap: 44 },
      { text: 'Press P to keep running', font: '22px sans-serif' },
    ], '#ffd76a');
  }

  renderEnd(escaped) {
    const ctx = this.ctx;
    const accent = escaped ? '#7ed957' : '#ff6b5e';
    // The celebration (or the catch) stays visible around a small panel:
    // confetti from code, the turkey celebrating, the farmer beaten.
    if (escaped) drawConfetti(ctx, this.time);
    const title = escaped ? 'ESCAPED!' : 'CAUGHT!';
    const line = escaped
      ? 'You made it 1500 m — no Thanksgiving dinner today!'
      : 'The farmer got you… but every turkey deserves a rematch.';
    drawPanel(ctx, VIEW_W / 2 - 380, 180, 760, 320, accent);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = 'bold 62px sans-serif';
    ctx.fillText(title, VIEW_W / 2, 258);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '24px sans-serif';
    ctx.fillText(line, VIEW_W / 2, 312);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`Score: ${this.score}    Distance: ${Math.floor(this.distanceM)} m    Best: ${this.best}`, VIEW_W / 2, 366);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '22px sans-serif';
    ctx.fillText('Click RUN AGAIN or press SPACE to run again', VIEW_W / 2, 414);
    const b = this.restartButton;
    ctx.fillStyle = escaped ? '#58a447' : '#e2701d';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RUN AGAIN', VIEW_W / 2, b.y + 38);
  }

  handleMenus() {
    const input = this.input;
    if (input.wasPressed('KeyM')) {
      this.sounds.toggleMute();
    }
    if (this.state === 'title') {
      if (input.wasPressed('Space', 'Enter') || buttonHit(input.clicks, this.startButton)) {
        this.startRun();
      }
    } else if (this.state === 'playing') {
      if (input.wasPressed('KeyP')) {
        this.state = 'paused';
        this.sounds.stopMusic();
      }
    } else if (this.state === 'paused') {
      if (input.wasPressed('KeyP', 'Space', 'Enter')) {
        this.state = 'playing';
        this.sounds.startMusic();
      }
    } else if (this.state === 'caught' || this.state === 'escaped') {
      if (input.wasPressed('Space', 'Enter') || buttonHit(input.clicks, this.restartButton)) {
        this.startRun();
      }
    }
  }

  frame(dt) {
    this.handleMenus();
    if (!this.shotMode) this.update(dt);
    this.render();
    this.input.endFrame();
  }
}

// --- boot ---------------------------------------------------------------

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const game = new Game(canvas);
window.__game = game;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  game.shotMode = true;
  const seed = Number(params.get('seed') || 1);
  applyShot(game, shotName, seed);
  game.render();
  window.__shotReady = true;
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;
    game.frame(dt);
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);
}
