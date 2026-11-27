// The run itself: Giblet the turkey auto-runs right, the world scrolls left.
// Obstacles, corn, feathers, the farmer's knives and the oven's flames all live
// here; rendering and sound only read the state and the events this returns.
import {
  FARMER, GROUND_Y, INVULNERABLE_SECONDS, LIVES, PX_PER_METRE, RUN, SCORE, TURKEY,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_STAGE = 4;
export const EVENT_CORN = 8;
export const EVENT_FEATHER = 16;
export const EVENT_KNIFE = 32;
export const EVENT_PUDDLE = 64;
export const EVENT_DASH = 128;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_PUDDLE = 'puddle';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_OVEN = 'oven';
export const KIND_BUSH = 'bush';

const OBSTACLE_SIZE = {
  [KIND_FENCE]: { width: 26, height: 54 },
  [KIND_HAY]: { width: 58, height: 66 },
  [KIND_PUDDLE]: { width: 74, height: 12 },
  [KIND_PUMPKIN]: { width: 42, height: 42 },
  [KIND_OVEN]: { width: 92, height: 78 },
  [KIND_BUSH]: { width: 86, height: 62 },
};

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      time: 0,
      distance: 0,
      score: 0,
      lives: LIVES,
      speed: TURKEY.runSpeed,
      turkey: {
        y: GROUND_Y - TURKEY.height,
        vy: 0,
        jumps: 0,
        ducking: false,
        dashTimer: 0,
        dashCooldown: 0,
        invulnerable: 0,
        slowTimer: 0,
        runCycle: 0,
      },
      farmerGap: FARMER.startGap,
      knifeTimer: 2.0,
      obstacles: [],
      pickups: [],
      knives: [],
      particles: [],
      stageIndex: 0,
      over: null,
      hidden: false,
      nextSpawnIn: 420,
      cornCollected: 0,
      feathersCollected: 0,
      stumbles: 0,
    };
  }

  function turkeyBox() {
    const t = state.turkey;
    const height = t.ducking ? TURKEY.duckHeight : TURKEY.height;
    // t.y is the turkey's top edge: on the ground it sits at GROUND_Y - height,
    // in the air it rises with the jump, and a duck shrinks the box from the top.
    return { x: TURKEY.x, y: t.y + (TURKEY.height - height), width: TURKEY.width, height };
  }

  function addCornArc(x, baseY) {
    for (let i = 0; i < 5; i += 1) {
      const arc = Math.sin((i / 4) * Math.PI);
      state.pickups.push({
        kind: 'corn', x: x + i * 34, y: baseY - 30 - arc * 90, width: 22, height: 22, taken: false,
      });
    }
  }

  function addCornLine(x, count) {
    for (let i = 0; i < count; i += 1) {
      state.pickups.push({
        kind: 'corn', x: x + i * 36, y: GROUND_Y - 26, width: 22, height: 22, taken: false,
      });
    }
  }

  function spawnPattern() {
    const stage = state.stageIndex;
    const roll = random.next();
    const ahead = 980;
    if (roll < 0.16) {
      // A bush to hide in, with a couple of corn behind it.
      state.obstacles.push({ kind: KIND_BUSH, x: ahead, ...OBSTACLE_SIZE[KIND_BUSH] });
      addCornLine(ahead + 130, 3);
    } else if (roll < 0.3) {
      const kind = random.pick(stage >= 1 ? [KIND_FENCE, KIND_HAY, KIND_PUMPKIN] : [KIND_FENCE, KIND_HAY]);
      state.obstacles.push({ kind, x: ahead, ...OBSTACLE_SIZE[kind] });
      addCornArc(ahead - 20, GROUND_Y - TURKEY.height);
    } else if (roll < 0.42 && stage >= 2) {
      // The oven: jump it while its flame is down.
      state.obstacles.push({
        kind: KIND_OVEN, x: ahead, ...OBSTACLE_SIZE[KIND_OVEN], flame: 0, flameTimer: random.range(0.4, 1.4),
      });
      addCornArc(ahead - 20, GROUND_Y - TURKEY.height);
    } else if (roll < 0.52) {
      state.obstacles.push({ kind: KIND_PUDDLE, x: ahead, ...OBSTACLE_SIZE[KIND_PUDDLE] });
      addCornLine(ahead + 120, 2);
    } else if (roll < 0.62 && stage >= 1) {
      state.obstacles.push({ kind: KIND_PUMPKIN, x: ahead, ...OBSTACLE_SIZE[KIND_PUMPKIN] });
      addCornArc(ahead - 20, GROUND_Y - TURKEY.height);
    } else if (roll < 0.72) {
      state.obstacles.push({ kind: KIND_FENCE, x: ahead + 90, ...OBSTACLE_SIZE[KIND_FENCE] });
      state.obstacles.push({ kind: KIND_HAY, x: ahead, ...OBSTACLE_SIZE[KIND_HAY] });
      addCornArc(ahead - 20, GROUND_Y - TURKEY.height);
    } else if (roll < 0.8) {
      addCornLine(ahead, 4);
    } else if (roll < 0.86) {
      state.pickups.push({
        kind: 'feather', x: ahead, y: GROUND_Y - 170, width: 26, height: 26, taken: false,
      });
      addCornArc(ahead - 40, GROUND_Y - TURKEY.height);
    } else {
      state.obstacles.push({ kind: KIND_FENCE, x: ahead, ...OBSTACLE_SIZE[KIND_FENCE] });
    }
  }

  function throwKnife() {
    const fromX = TURKEY.x - state.farmerGap;
    state.knives.push({
      x: fromX + 30, y: GROUND_Y - 44, vx: state.speed + 300, width: 34, height: 12, spin: 0,
    });
    state.knifeTimer = FARMER.knifeEverySeconds * random.range(0.85, 1.25);
    return EVENT_KNIFE;
  }

  function burst(x, y, count, colour) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        x, y, vx: random.range(-90, 90), vy: random.range(-190, -40),
        life: random.range(0.3, 0.7), max: 0.7, colour, size: random.range(2, 5),
      });
    }
  }

  function stumble(events) {
    const t = state.turkey;
    state.lives -= 1;
    state.stumbles += 1;
    state.farmerGap = Math.max(FARMER.caughtAt, state.farmerGap - FARMER.stumbleLoss);
    t.invulnerable = INVULNERABLE_SECONDS;
    burst(TURKEY.x + 20, GROUND_Y - 30, 14, '#8a5a2b');
    if (state.lives <= 0) {
      state.over = 'caught';
      return events | EVENT_HIT | EVENT_OVER;
    }
    return events | EVENT_HIT;
  }

  return {
    state,

    reset() {
      Object.assign(state, freshState());
    },

    // Advance one fixed step. `controls` is { jump, dash, ducking }.
    // `attract` runs the title-screen demo: the turkey runs, nothing can hurt it.
    step(dt, controls, attract = false) {
      let events = EVENT_NONE;
      const t = state.turkey;
      state.time += dt;

      // Speed grows with distance; dash and puddles bend it for a moment.
      const target = Math.min(TURKEY.maxSpeed, TURKEY.runSpeed + state.distance * TURKEY.speedPerMetre);
      state.speed = target;
      if (t.dashTimer > 0) {
        state.speed *= TURKEY.dashMultiplier;
        t.dashTimer -= dt;
      }
      if (t.slowTimer > 0) {
        state.speed *= 0.55;
        t.slowTimer -= dt;
      }
      if (t.dashCooldown > 0) t.dashCooldown -= dt;
      if (t.invulnerable > 0) t.invulnerable -= dt;

      const scroll = state.speed * dt;
      state.distance += scroll / PX_PER_METRE;
      state.score += scroll / PX_PER_METRE * SCORE.perMetre;
      t.runCycle += scroll * 0.045;

      // The farmer slowly closes in unless Giblet earns room.
      if (!attract) {
        state.farmerGap -= FARMER.decayPerSecond * dt;
        if (state.hidden) state.farmerGap += FARMER.hideGainPerSecond * dt;
        state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap);
        if (state.farmerGap <= FARMER.caughtAt) {
          state.over = 'caught';
          return events | EVENT_OVER;
        }
      }

      // Jump / double jump / dash.
      if (controls.jump && !attract) {
        if (t.y >= GROUND_Y - TURKEY.height - 0.5) {
          t.vy = TURKEY.jumpVelocity;
          t.jumps = 1;
        } else if (t.jumps < 2) {
          t.vy = TURKEY.doubleJumpVelocity;
          t.jumps = 2;
          burst(TURKEY.x + 27, GROUND_Y - 10, 6, '#ffffff');
        }
      }
      if (controls.dash && t.dashCooldown <= 0 && !attract) {
        t.dashTimer = TURKEY.dashTime;
        t.dashCooldown = TURKEY.dashCooldown;
        state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.dashGain);
        events |= EVENT_DASH;
      }
      t.ducking = controls.ducking && t.y >= GROUND_Y - TURKEY.height - 0.5;

      t.vy += TURKEY.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y - TURKEY.height) {
        if (t.vy > 500) burst(TURKEY.x + 27, GROUND_Y - 4, 5, '#c9a06a');
        t.y = GROUND_Y - TURKEY.height;
        t.vy = 0;
        t.jumps = 0;
      }

      // Stage changes: farmyard -> barn -> kitchen, each harder than the last.
      if (state.stageIndex < RUN.stages.length - 1 && state.distance >= RUN.stages[state.stageIndex].until) {
        state.stageIndex += 1;
        state.score += SCORE.stage;
        state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.stageBonus);
        events |= EVENT_STAGE;
      }
      if (!attract && state.distance >= RUN.escapeDistance) {
        state.over = 'escaped';
        state.score += 500;
        return events | EVENT_OVER;
      }

      // Spawning ahead of the turkey.
      state.nextSpawnIn -= scroll;
      if (state.nextSpawnIn <= 0) {
        spawnPattern();
        const density = Math.max(300, 520 - state.distance * 0.08);
        state.nextSpawnIn = random.range(density * 0.75, density * 1.25);
      }

      // Move the world left; pumpkins roll toward the turkey too.
      for (const obstacle of state.obstacles) {
        obstacle.x -= scroll;
        if (obstacle.kind === KIND_PUMPKIN) obstacle.x -= state.speed * 0.45 * dt;
        if (obstacle.kind === KIND_OVEN) {
          obstacle.flameTimer -= dt;
          if (obstacle.flameTimer <= 0) {
            obstacle.flame = obstacle.flame ? 0 : 1;
            obstacle.flameTimer = obstacle.flame ? 1.1 : random.range(1.0, 1.7);
          }
        }
      }
      state.obstacles = state.obstacles.filter((o) => o.x + o.width > -120);
      for (const pickup of state.pickups) pickup.x -= scroll;
      state.pickups = state.pickups.filter((p) => p.x + p.width > -60 && !p.taken);
      for (const knife of state.knives) {
        knife.x += knife.vx * dt;
        knife.spin += dt * 14;
      }
      state.knives = state.knives.filter((k) => k.x < 1060);
      for (const particle of state.particles) {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 500 * dt;
        particle.life -= dt;
      }
      state.particles = state.particles.filter((p) => p.life > 0);

      if (attract) return events;

      // Hiding: ducking inside a bush makes the farmer lose the trail.
      const box = turkeyBox();
      state.hidden = false;
      for (const obstacle of state.obstacles) {
        if (obstacle.kind !== KIND_BUSH) continue;
        const bushBox = { x: obstacle.x, y: GROUND_Y - obstacle.height, width: obstacle.width, height: obstacle.height };
        if (t.ducking && overlaps(box, bushBox)) state.hidden = true;
      }

      // Obstacle hits.
      for (const obstacle of state.obstacles) {
        if (obstacle.kind === KIND_BUSH) continue;
        const obstacleBox = { x: obstacle.x, y: GROUND_Y - obstacle.height, width: obstacle.width, height: obstacle.height };
        if (obstacle.kind === KIND_OVEN && obstacle.flame) {
          obstacleBox.y -= 46;
          obstacleBox.height += 46;
        }
        if (obstacle.kind === KIND_PUDDLE) {
          if (t.y >= GROUND_Y - TURKEY.height - 0.5 && overlaps(box, obstacleBox) && t.slowTimer <= 0) {
            t.slowTimer = 0.9;
            state.farmerGap = Math.max(FARMER.caughtAt, state.farmerGap - 12);
            events |= EVENT_PUDDLE;
          }
          continue;
        }
        if (t.invulnerable <= 0 && overlaps(box, obstacleBox)) {
          events = stumble(events);
          obstacle.x = -9999;
          if (events & EVENT_OVER) return events;
        }
      }

      // Pickups.
      for (const pickup of state.pickups) {
        if (pickup.taken) continue;
        const pickupBox = { x: pickup.x, y: pickup.y, width: pickup.width, height: pickup.height };
        if (overlaps(box, pickupBox)) {
          pickup.taken = true;
          if (pickup.kind === 'corn') {
            state.score += SCORE.corn;
            state.cornCollected += 1;
            state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.cornGain);
            burst(pickup.x + 11, pickup.y + 11, 6, '#ffd94a');
            events |= EVENT_CORN;
          } else {
            state.score += SCORE.feather;
            state.feathersCollected += 1;
            state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.featherGain);
            burst(pickup.x + 13, pickup.y + 13, 10, '#ff9d2e');
            events |= EVENT_FEATHER;
          }
        }
      }

      // The farmer throws a carving knife when he is close enough to reach.
      state.knifeTimer -= dt;
      if (state.farmerGap < FARMER.knifeAtGap && state.knifeTimer <= 0 && !state.hidden) {
        events |= throwKnife();
      }
      for (const knife of state.knives) {
        const knifeBox = { x: knife.x, y: knife.y, width: knife.width, height: knife.height };
        if (t.invulnerable <= 0 && overlaps(box, knifeBox)) {
          events = stumble(events);
          knife.x = 9999;
          if (events & EVENT_OVER) return events;
        }
      }

      return events;
    },
  };
}
