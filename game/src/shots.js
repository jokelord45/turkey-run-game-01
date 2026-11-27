// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world, steered by an autopilot, so the frame is what a real
// game looks like and the same seed always gives the same frame.
import { GROUND_Y, STEP, TURKEY } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 40;
const END_LIMIT_SECONDS = 120;
const SAMPLE = 1 / 30;

/** The nearest thing ahead of the turkey that can hurt it, if any. */
function nearestThreat(state) {
  let threat = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.kind === 'bush' || obstacle.kind === 'puddle') continue;
    if (obstacle.x + obstacle.width < TURKEY.x) continue;
    if (threat === null || obstacle.x < threat.x) threat = obstacle;
  }
  let knife = null;
  for (const k of state.knives) {
    if (k.x + k.width < TURKEY.x) continue;
    if (knife === null || k.x < knife.x) knife = k;
  }
  return { threat, knife };
}

/**
 * A careful player: jump in good time for fences, hay, pumpkins and ovens,
 * duck under a knife, dash when the farmer is breathing down Giblet's neck.
 */
function autopilot(state) {
  const t = state.turkey;
  const onGround = t.y >= GROUND_Y - TURKEY.height - 0.5;
  const { threat, knife } = nearestThreat(state);
  let jump = false;
  let dash = false;
  let ducking = false;
  if (threat) {
    const gap = threat.x - (TURKEY.x + TURKEY.width);
    const closing = state.speed + (threat.kind === 'pumpkin' ? state.speed * 0.45 : 0);
    const timeToReach = gap / Math.max(1, closing);
    // The jump's arc clears a fence, a hay bale, a pumpkin and even the oven's
    // flame (124 px at its tallest) at its peak. Jump once, on the ground, in
    // good time; spend the double jump only as a last resort, when a second
    // obstacle is nearly here and the turkey is still too low to clear it.
    if (onGround && timeToReach < 0.5) {
      jump = true;
    } else if (!onGround && t.jumps < 2 && timeToReach < 0.28) {
      const top = threat.height + (threat.kind === 'oven' && threat.flame ? 46 : 0);
      const height = (GROUND_Y - TURKEY.height) - t.y;
      if (height < top + 10) jump = true;
    }
  }
  if (knife) {
    const gap = knife.x - (TURKEY.x + TURKEY.width);
    if (gap < 130 && onGround) ducking = true;
  }
  if (state.farmerGap < 60 && t.dashCooldown <= 0) dash = true;
  return { jump, dash, ducking };
}

/** A hurried player: jumps far too late, never ducks, never dashes. */
function lazyPilot(state) {
  const t = state.turkey;
  const onGround = t.y >= GROUND_Y - TURKEY.height - 0.5;
  const { threat } = nearestThreat(state);
  let jump = false;
  if (threat) {
    const gap = threat.x - (TURKEY.x + TURKEY.width);
    if (gap < 12 && onGround) jump = true;
  }
  return { jump, dash: false, ducking: false };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, { jump: false, dash: false, ducking: false }, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const pilot = name === 'end' ? lazyPilot : autopilot;
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  let over = false;
  for (let index = 0; index < limit / STEP; index += 1) {
    if (world.step(STEP, pilot(world.state), false) & EVENT_OVER) {
      over = true;
      break;
    }
  }
  // The end scene must show a caught turkey: if the lazy pilot somehow survived
  // its 120 seconds, keep running it until the farmer closes in. The play
  // scene ends after its 24 seconds however it stands — a survivor is the
  // point, a mid-run frame with the HUD up.
  if (name === 'end') {
    let guard = 0;
    while (!over && guard < 6000) {
      if (world.step(STEP, lazyPilot(world.state), false) & EVENT_OVER) over = true;
      guard += 1;
    }
  }
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
}
