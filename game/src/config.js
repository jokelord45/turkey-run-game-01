// Tuning for Gobble Dash: one logical playfield (960x540) scaled to the window.
// Distances are in metres; the world scrolls in pixels (20 px per metre).
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 462;
export const PX_PER_METRE = 20;
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-dash-best';

// The turkey: a fixed screen x, the world runs past it.
export const TURKEY = {
  x: 170,
  width: 54,
  height: 46,
  duckHeight: 30,
  runSpeed: 250,
  maxSpeed: 520,
  speedPerMetre: 0.16,
  gravity: 2600,
  jumpVelocity: -940,
  doubleJumpVelocity: -820,
  dashTime: 0.55,
  dashMultiplier: 1.65,
  dashCooldown: 1.6,
};

// The farmer on Giblet's tail: gap is the pixel distance behind the turkey.
// A stumble shrinks it, corn and dashes stretch it, it slowly closes on its own.
export const FARMER = {
  startGap: 140,
  maxGap: 170,
  caughtAt: 26,
  stumbleLoss: 48,
  decayPerSecond: 2.2,
  cornGain: 5,
  featherGain: 18,
  dashGain: 14,
  stageBonus: 45,
  hideGainPerSecond: 10,
  knifeAtGap: 95,
  knifeEverySeconds: 2.6,
};

// The run: three stages, then the forest gate. Escaping means reaching the gate.
export const RUN = {
  escapeDistance: 1500,
  stages: [
    { name: 'FARMYARD', until: 500, sky: ['#ffd98a', '#ff9d5c'], hill: '#c98a3d', ground: '#8a5a2b' },
    { name: 'THE BARN', until: 1000, sky: ['#e8a06a', '#b45a3a'], hill: '#7a4a28', ground: '#6b4423' },
    { name: 'THE KITCHEN', until: 1500, sky: ['#f7c873', '#d97b4f'], hill: '#8a5a30', ground: '#5d3a1e' },
  ],
};

export const SCORE = { perMetre: 1, corn: 10, feather: 50, stage: 250 };
export const LIVES = 3;
export const INVULNERABLE_SECONDS = 1.4;
