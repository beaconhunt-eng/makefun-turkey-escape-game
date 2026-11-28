// Gobble Dash — deterministic screenshot poses for ?shot=.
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
    game.farmer.y = GROUND_Y - 108;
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
    game.farmer.y = GROUND_Y - 108;
    game.farmer.state = 'corner';
    game.farmer.angry = true;
    game.farmer.stepPhase = 0.8;
    game.world.pickups.push(
      { kind: 'corn', x: game.turkey.x + 190, y: GROUND_Y - 52, taken: false },
      { kind: 'corn', x: game.turkey.x + 260, y: GROUND_Y - 52, taken: false },
      { kind: 'pie', x: game.turkey.x + 330, y: GROUND_Y - 52, taken: false },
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
    // sliding in, the farmer closing fast behind.
    game.world.obstacles.push(
      { kind: 'oven', x: game.turkey.x + 300, y: GROUND_Y - 96, w: 150, h: 96, vx: 0, hit: false, wobble: 0.4 },
      { kind: 'knife', x: game.turkey.x + 520, y: GROUND_Y - 26, w: 84, h: 26, vx: -90, hit: false, wobble: 1.1 },
    );
    game.world.pickups.push(
      { kind: 'corn', x: game.turkey.x + 210, y: GROUND_Y - 52, taken: false },
    );
    game.farmer.x = game.turkey.x - 170;
    game.farmer.y = GROUND_Y - 108;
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
  game.turkey.x = 1140;
  game.turkey.y = GROUND_Y - game.turkey.h;
  game.turkey.runPhase = 0.6;
  game.farmer.x = 60;
  game.farmer.y = GROUND_Y - 108;
  game.cameraX = 0;
}
