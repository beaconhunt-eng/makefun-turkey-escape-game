// Run, Gobble, Run! — deterministic screenshot poses for ?shot=.
// Each pose builds the same scene from the same seed, so the four
// screenshots can be retaken byte-identical any time. The posed game is
// frozen: the main loop never advances it, it is rendered once, and
// window.__shotReady tells the screenshot tool the frame is done.
import { GROUND_Y, ESCAPE_DISTANCE_M } from './config.js';
import { makeRng } from './random.js';

function placeRun(game, seed, distanceM) {
  game.rng = makeRng(seed);
  game.world.rng = game.rng;
  game.resetRun(seed);
  const turkey = game.turkey;
  turkey.x = distanceM * 46;
  turkey.y = GROUND_Y - turkey.h;
  turkey.onGround = true;
  turkey.runPhase = 1.2;
  game.distanceM = distanceM;
  game.world.generateUpTo(distanceM);
  game.world.prune(turkey.x - 700);
  game.cameraX = Math.max(0, turkey.x - 300);
  game.time = 2.4;
}

export function applyShot(game, name, seed) {
  if (name === 'start') {
    game.state = 'title';
    game.time = 1.5;
    game.turkey.x = 300;
    game.turkey.y = GROUND_Y - game.turkey.h;
    game.farmer.x = 90;
    game.farmer.y = GROUND_Y - 100;
    game.farmer.state = 'chase';
    game.cameraX = 0;
    game.distanceM = 0;
    return;
  }

  if (name === 'play') {
    placeRun(game, seed, 260);
    game.state = 'playing';
    game.score = 340;
    game.lives = 3;
    // The farmer is right on the turkey's tail, corn just ahead.
    game.farmer.x = game.turkey.x - 150;
    game.farmer.y = GROUND_Y - 100;
    game.farmer.state = 'corner';
    game.farmer.angry = true;
    game.farmer.stepPhase = 0.8;
    game.world.pickups.push(
      { kind: 'goldencorn', x: game.turkey.x + 150, y: GROUND_Y - 58, taken: false },
      { kind: 'corn', x: game.turkey.x + 260, y: GROUND_Y - 52, taken: false },
      { kind: 'pie', x: game.turkey.x + 330, y: GROUND_Y - 52, taken: false },
    );
    // A double fence to clear and a haystack to hide in, just ahead.
    game.world.obstacles.push(
      { kind: 'doubleFence', x: game.turkey.x + 470, y: GROUND_Y - 74, w: 140, h: 74, vx: 0, vy: 0, falling: false, hit: false, wobble: 0.2 },
      { kind: 'haystack', x: game.turkey.x + 700, y: GROUND_Y - 108, w: 110, h: 108, vx: 0, vy: 0, falling: false, hit: false, wobble: 0.5 },
    );
    game.showAlert('SPOTTED! RUN!', 99);
    game.showHint('SPACE jump · SHIFT dash · DOWN hide in hay', 99);
    return;
  }

  if (name === 'danger') {
    placeRun(game, seed, 1180);
    game.state = 'playing';
    game.score = 1980;
    game.lives = 2;
    // The kitchen at its hottest: a glowing oven to jump, a knife
    // sliding in, one more plunging blade-down from above, and the
    // farmer closing fast behind.
    game.world.obstacles.push(
      { kind: 'oven', x: game.turkey.x + 300, y: GROUND_Y - 100, w: 130, h: 100, vx: 0, vy: 0, falling: false, hit: false, wobble: 0.4 },
      { kind: 'knife', x: game.turkey.x + 520, y: GROUND_Y - 40, w: 170, h: 40, vx: -90, vy: 0, falling: false, hit: false, wobble: 1.1 },
      { kind: 'knife', x: game.turkey.x + 430, y: GROUND_Y - 340, w: 170, h: 40, vx: 0, vy: 0, falling: true, hit: false, wobble: 0.7 },
    );
    game.world.pickups.push(
      { kind: 'goldencorn', x: game.turkey.x + 210, y: GROUND_Y - 58, taken: false },
    );
    game.farmer.x = game.turkey.x - 170;
    game.farmer.y = GROUND_Y - 100;
    game.farmer.state = 'corner';
    game.farmer.angry = true;
    game.turkey.runPhase = 2.6;
    game.showAlert('HOT OVEN! JUMP!', 99);
    return;
  }

  // 'end' — the escape, the happy ending, full score panel.
  game.state = 'escaped';
  game.score = 3420;
  game.distanceM = ESCAPE_DISTANCE_M;
  game.lives = 2;
  game.best = 3420;
  game.time = 3.1;
  game.turkey.x = 1060;
  game.turkey.y = GROUND_Y - game.turkey.h;
  game.turkey.runPhase = 0.6;
  // The farmer is beaten and bent double, left of the small panel.
  game.farmer.x = 110;
  game.farmer.y = GROUND_Y - 100;
  game.farmer.tired = true;
  game.cameraX = 0;
}
