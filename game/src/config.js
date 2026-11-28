// Run, Gobble, Run! — shared tuning numbers and the autumn palette.
// One place holds every number that shapes how the game feels, so a
// balance change never means hunting through the other files.
export const GAME_TITLE = 'RUN, GOBBLE, RUN!';
export const GAME_SUBTITLE = 'The Great Turkey Escape';
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const GROUND_Y = 648;
export const GRAVITY = 2600;
export const JUMP_VELOCITY = -1150;
export const BASE_RUN_SPEED = 290;
export const FAST_RUN_SPEED = 375;
export const SLOW_RUN_SPEED = 170;
export const DASH_SPEED = 640;
export const DASH_TIME = 0.38;
export const DASH_COOLDOWN = 2.2;
export const ESCAPE_DISTANCE_M = 1500;
export const METERS_PER_PIXEL = 1 / 46;
export const START_LIVES = 3;
export const CORN_SCORE = 50;
export const GOLDEN_CORN_SCORE = 250;
export const PIE_SCORE = 120;
export const FEATHER_SCORE = 25;
export const HIT_INVINCIBLE_TIME = 1.6;
export const HIDE_SPOT_RADIUS = 90;

// The farmer starts this far behind the turkey, in pixels.
export const START_GAP = 280;
// Caught when the gap closes to this.
export const CAUGHT_GAP = 46;
// Hiding successfully resets the gap to this.
export const HIDDEN_RESET_GAP = 320;

// Stages along the escape route. The run starts in the farmyard, crosses
// the barn field, and ends inside the farmhouse kitchen.
export const STAGES = [
  { name: 'FARMYARD', fromM: 0, toM: 500, farmerSpeed: 238, spawnEveryM: 62 },
  { name: 'BARN FIELD', fromM: 500, toM: 1000, farmerSpeed: 256, spawnEveryM: 54 },
  { name: 'KITCHEN', fromM: 1000, toM: 1500, farmerSpeed: 274, spawnEveryM: 46 },
];

export function stageAt(distanceM) {
  for (const stage of STAGES) {
    if (distanceM < stage.toM) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export const PALETTE = {
  skyTop: '#f7b733',
  skyMid: '#fc8a3d',
  skyLow: '#e2603f',
  sun: '#ffe9a3',
  hillFar: '#b0703a',
  hillNear: '#8a5a2b',
  groundTop: '#c98a4b',
  ground: '#a06a35',
  groundDark: '#7d4f24',
  leafOrange: '#e2701d',
  leafRed: '#c0392b',
  leafGold: '#f1c40f',
  leafGreen: '#6b8e23',
  barnRed: '#a93226',
  barnCream: '#f5e6c8',
  woodDark: '#5d3a1a',
  woodLight: '#8b5a2b',
  turkeyBody: '#8d5a2b',
  turkeyDark: '#6b4226',
  turkeyLight: '#c08a4b',
  turkeyFeather: '#a0522d',
  featherTip: '#e67e22',
  beak: '#f39c12',
  wattle: '#c0392b',
  farmerShirt: '#2e86c1',
  farmerOveralls: '#1f618d',
  farmerSkin: '#f0c8a0',
  farmerHat: '#7e5109',
  hay: '#e9c46a',
  hayDark: '#c9a227',
  knifeBlade: '#d5dbdb',
  knifeHandle: '#4a235a',
  ovenBody: '#2c3e50',
  ovenHot: '#ff6b35',
  ovenGlow: '#ffb347',
  corn: '#f9d423',
  cornHusk: '#58a447',
  goldGlow: '#ffe45c',
  tileCream: '#f3e3c2',
  tileGrout: '#cbb28a',
  tileFloorA: '#c9a06c',
  tileFloorB: '#b78d57',
  jarGlass: 'rgba(255, 248, 220, 0.55)',
  panMetal: '#7f8c8d',
  pie: '#d35400',
  cream: '#ffffff',
  hudPanel: 'rgba(43, 24, 8, 0.72)',
  hudText: '#ffe9b0',
  danger: '#ff3b30',
  safe: '#7ed957',
};

export const CONTROLS_TEXT = [
  'ARROWS / WASD — run & steer',
  'SPACE — jump (hold W / UP too)',
  'SHIFT — dash burst when cornered',
  'DOWN / S near a haystack — hide',
  'Grab corn & pie for points',
  'P — pause · M — mute',
];
