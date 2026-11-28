// Gobble Dash — the escape route: obstacles, hiding spots and food.
// The world is a stream of chunks placed ahead of the turkey as it runs.
// Each chunk is one obstacle or treat, chosen from the pool of the stage
// the turkey is currently in, so the farmyard, the barn field and the
// kitchen each feel different and the kitchen is the hardest stretch.
import { GROUND_Y, stageAt, CORN_SCORE, PIE_SCORE, FEATHER_SCORE } from './config.js';
import { pick, range, chance } from './random.js';

const FARM_OBSTACLES = ['fence', 'haybale', 'puddle', 'knife', 'haystack'];
const BARN_OBSTACLES = ['fence', 'haybale', 'puddle', 'knife', 'haystack', 'barrel'];
const KITCHEN_OBSTACLES = ['oven', 'knife', 'oven', 'puddle', 'haystack', 'pot'];

const OBSTACLE_SIZE = {
  fence: { w: 46, h: 74 },
  haybale: { w: 78, h: 62 },
  puddle: { w: 120, h: 18 },
  knife: { w: 84, h: 26 },
  barrel: { w: 62, h: 84 },
  oven: { w: 150, h: 96 },
  pot: { w: 70, h: 58 },
  haystack: { w: 110, h: 108 },
};

export class World {
  constructor(rng) {
    this.rng = rng;
    this.obstacles = [];
    this.pickups = [];
    // Distance in meters where the next chunk appears.
    this.nextSpawnM = 32;
    this.spawnedFar = 0;
  }

  poolFor(stageName) {
    if (stageName === 'KITCHEN') return KITCHEN_OBSTACLES;
    if (stageName === 'BARN FIELD') return BARN_OBSTACLES;
    return FARM_OBSTACLES;
  }

  // Lay down chunks ahead of the turkey up to the given distance.
  generateUpTo(distanceM) {
    while (this.nextSpawnM < distanceM + 60) {
      const stage = stageAt(this.nextSpawnM);
      const kind = pick(this.rng, this.poolFor(stage.name));
      const size = OBSTACLE_SIZE[kind];
      const x = this.nextSpawnM / (1 / 46);
      const obstacle = {
        kind,
        x,
        y: GROUND_Y - size.h,
        w: size.w,
        h: size.h,
        // Knives slide along the ground; ovens glow and stay put.
        vx: kind === 'knife' ? -range(this.rng, 60, 130) : 0,
        hit: false,
        wobble: this.rng() * Math.PI * 2,
      };
      this.obstacles.push(obstacle);
      this.spawnedFar = this.nextSpawnM;

      // A treat often rides just before or above an obstacle.
      if (chance(this.rng, 0.55)) {
        const treat = chance(this.rng, 0.22) ? 'pie' : chance(this.rng, 0.3) ? 'feather' : 'corn';
        this.pickups.push({
          kind: treat,
          x: x - range(this.rng, 90, 190),
          y: GROUND_Y - (treat === 'feather' ? range(this.rng, 150, 210) : 52),
          taken: false,
        });
      }
      if (chance(this.rng, 0.3)) {
        this.pickups.push({
          kind: 'corn',
          x: x + range(this.rng, 120, 220),
          y: GROUND_Y - 52,
          taken: false,
        });
      }
      this.nextSpawnM += stage.spawnEveryM * range(this.rng, 0.75, 1.3);
    }
  }

  // Drop chunks far behind the turkey so the lists stay short.
  prune(behindX) {
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > behindX);
    this.pickups = this.pickups.filter((p) => !p.taken && p.x > behindX);
  }

  // The nearest haystack the turkey could duck into, if any.
  haystackNear(x, radius) {
    for (const o of this.obstacles) {
      if (o.kind === 'haystack' && Math.abs(o.x + o.w / 2 - x) < radius) return o;
    }
    return null;
  }

  // Simple box overlap, with a small forgiveness margin on the turkey.
  static overlaps(a, b) {
    return (
      a.x + 14 < b.x + b.w &&
      a.x + a.w - 14 > b.x &&
      a.y + 8 < b.y + b.h &&
      a.y + a.h > b.y
    );
  }
}

export function pickupScore(kind) {
  if (kind === 'pie') return PIE_SCORE;
  if (kind === 'feather') return FEATHER_SCORE;
  return CORN_SCORE;
}
