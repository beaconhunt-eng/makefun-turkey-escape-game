// Run, Gobble, Run! — the farmer who hunts the turkey.
// The farmer has three moods, and the player can read all of them:
//   CHASE  — runs after the turkey, faster the further behind he is, and
//            faster still in later stages, so dawdling is punished.
//   SEARCH — when the turkey ducks into a haystack, the farmer slows,
//            walks to the stack, and roots around it looking for a beak.
//   CORNER — when the turkey is nearly caught he breaks into a sprint,
//            which is when the dash burst matters most.
// The gap between farmer and turkey is the real health bar of the run:
// every stumble lets him close in, every dash and clean jump opens it up.
import { stageAt, START_GAP, CAUGHT_GAP, HIDDEN_RESET_GAP } from './config.js';

export const FARMER_STATES = {
  CHASE: 'chase',
  SEARCH: 'search',
  CORNER: 'corner',
};

export class Farmer {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.state = FARMER_STATES.CHASE;
    this.searchTimer = 0;
    this.searchTargetX = 0;
    this.stepPhase = 0;
    this.speed = 0;
    this.angry = false;
    // Set by the end screen's pose: beaten, hands on knees.
    this.tired = false;
  }

  reset(turkeyX, groundY) {
    this.x = turkeyX - START_GAP;
    this.y = groundY - 108;
    this.state = FARMER_STATES.CHASE;
    this.searchTimer = 0;
    this.angry = false;
    this.tired = false;
    this.speed = 0;
  }

  // Called when the turkey hides: the farmer stops chasing and walks to
  // the haystack to search it.
  startSearch(haystackX, groundY) {
    if (this.state === FARMER_STATES.SEARCH) return;
    this.state = FARMER_STATES.SEARCH;
    this.searchTargetX = haystackX;
    this.searchTimer = 2.6;
    this.y = groundY - 108;
  }

  // Called when the turkey pops out of hiding right under his nose.
  spotTurkey() {
    this.state = FARMER_STATES.CORNER;
    this.angry = true;
    this.searchTimer = 0;
  }

  update(dt, turkey, distanceM, turkeyHidden) {
    const stage = stageAt(distanceM);
    let targetSpeed = stage.farmerSpeed;

    if (this.state === FARMER_STATES.SEARCH) {
      // Walk toward the haystack, then poke around it.
      const dir = Math.sign(this.searchTargetX - this.x) || 1;
      targetSpeed = 120;
      this.x += dir * targetSpeed * dt;
      this.stepPhase += dt * 7;
      if (Math.abs(this.searchTargetX - this.x) < 24) {
        this.searchTimer -= dt;
        this.x += Math.sin(this.searchTimer * 9) * 14 * dt;
        if (this.searchTimer <= 0) {
          // Gave up: he wanders back behind the turkey, and the run
          // opens up again — the hide paid off.
          this.state = FARMER_STATES.CHASE;
          this.angry = false;
          this.x = turkey.x - HIDDEN_RESET_GAP;
        }
      }
      this.speed = targetSpeed;
      return;
    }

    if (this.state === FARMER_STATES.CORNER) {
      targetSpeed = stage.farmerSpeed + 150;
    } else {
      // The further behind he falls, the harder he runs to catch up:
      // dawdle and he gains, but a clean fast run still keeps him off.
      const gap = turkey.x - this.x;
      if (gap > 420) targetSpeed += 70;
      if (gap > 560) targetSpeed += 60;
    }

    // He never quite matches the turkey's top dash speed, so a well
    // timed dash always buys real room.
    this.speed = targetSpeed;
    this.x += this.speed * dt;
    this.stepPhase += dt * (this.state === FARMER_STATES.CORNER ? 14 : 10);

    const gap = turkey.x - this.x;
    if (this.state === FARMER_STATES.CORNER && gap > 320) {
      this.state = FARMER_STATES.CHASE;
      this.angry = false;
    }
    if (gap < 130 && this.state === FARMER_STATES.CHASE) {
      this.state = FARMER_STATES.CORNER;
      this.angry = true;
    }
    if (gap < 200 && turkeyHidden) {
      // He is close enough to hear the haystack rustle.
      this.startSearch(turkey.x, turkey.groundY);
    }
  }

  // True when his hands are on the turkey.
  hasCaught(turkey) {
    return turkey.x - this.x <= CAUGHT_GAP;
  }

  gapTo(turkey) {
    return Math.max(0, turkey.x - this.x);
  }
}
