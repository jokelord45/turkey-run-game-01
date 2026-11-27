// Every pixel of Gobble Dash is drawn here in code: the turkey, the farmer, the
// farmyard, the barn, the kitchen, the oven, the knives and the HUD. No images.
import { FARMER, GROUND_Y, RUN, TURKEY, VIEW } from './config.js';
import { KIND_BUSH, KIND_FENCE, KIND_HAY, KIND_OVEN, KIND_PUDDLE, KIND_PUMPKIN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const HEART = '♥';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    const width = Math.max(1, Math.floor(window.innerWidth * window.devicePixelRatio));
    const height = Math.max(1, Math.floor(window.innerHeight * window.devicePixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    const offsetX = (window.innerWidth - VIEW.width * scale) / 2;
    const offsetY = (window.innerHeight - VIEW.height * scale) / 2;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
  }

  function drawSky(state) {
    const stage = RUN.stages[state.stageIndex];
    const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    gradient.addColorStop(0, stage.sky[0]);
    gradient.addColorStop(0.62, stage.sky[1]);
    gradient.addColorStop(1, '#7a4a28');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // Low autumn sun.
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, 830, 84, 34, 34);
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ellipse(ctx, 830, 84, 52, 52);
    // Drifting clouds, parallaxed by distance.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (let i = 0; i < 5; i += 1) {
      const cx = ((i * 260 - state.distance * 6) % 1100 + 1100) % 1100 - 70;
      const cy = 46 + (i % 3) * 42;
      ellipse(ctx, cx, cy, 42, 14);
      ellipse(ctx, cx + 26, cy + 5, 30, 11);
      ellipse(ctx, cx - 28, cy + 6, 26, 10);
    }
  }

  function drawBackdrop(state) {
    const stage = RUN.stages[state.stageIndex];
    // Rolling hills, two layers.
    ctx.fillStyle = stage.hill;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.width; x += 60) {
      const hillX = x - ((state.distance * 8) % 120);
      ctx.lineTo(hillX, GROUND_Y - 46 - Math.sin((x + state.distance * 2) * 0.01) * 16);
    }
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Stage scenery: fence posts in the farmyard, the barn, kitchen windows.
    if (state.stageIndex === 0) {
      ctx.fillStyle = '#6b4423';
      for (let i = 0; i < 12; i += 1) {
        const fx = ((i * 160 - state.distance * 20) % 1150 + 1150) % 1150 - 90;
        ctx.fillRect(fx, GROUND_Y - 66, 8, 66);
        ctx.fillRect(fx - 8, GROUND_Y - 58, 90, 6);
        ctx.fillRect(fx - 8, GROUND_Y - 38, 90, 6);
      }
    } else if (state.stageIndex === 1) {
      // The big red barn, sliding past slowly.
      const bx = 700 - ((state.distance * 4) % 1400);
      ctx.fillStyle = '#a83c2a';
      ctx.fillRect(bx, GROUND_Y - 190, 220, 190);
      ctx.beginPath();
      ctx.moveTo(bx - 14, GROUND_Y - 190);
      ctx.lineTo(bx + 110, GROUND_Y - 250);
      ctx.lineTo(bx + 234, GROUND_Y - 190);
      ctx.closePath();
      ctx.fillStyle = '#7a2a1e';
      ctx.fill();
      ctx.fillStyle = '#e8d9b0';
      ctx.fillRect(bx + 82, GROUND_Y - 120, 56, 120);
      ctx.strokeStyle = '#7a2a1e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx + 82, GROUND_Y - 120);
      ctx.lineTo(bx + 138, GROUND_Y);
      ctx.moveTo(bx + 138, GROUND_Y - 120);
      ctx.lineTo(bx + 82, GROUND_Y);
      ctx.stroke();
    } else {
      // Kitchen windows and hanging pots over the wall.
      ctx.fillStyle = '#3d2b1a';
      for (let i = 0; i < 3; i += 1) {
        const wx = 120 + i * 320 - ((state.distance * 3) % 320);
        ctx.fillRect(wx, 60, 150, 120);
        ctx.fillStyle = '#ffe9b0';
        ctx.fillRect(wx + 10, 70, 130, 100);
        ctx.fillStyle = '#3d2b1a';
        ctx.fillRect(wx + 70, 70, 8, 100);
        ctx.fillRect(wx + 10, 115, 130, 8);
      }
      ctx.fillStyle = '#2e2e2e';
      for (let i = 0; i < 4; i += 1) {
        const px = 80 + i * 230 - ((state.distance * 5) % 230);
        ctx.beginPath();
        ctx.arc(px, 210, 22, 0, Math.PI);
        ctx.fill();
        ctx.fillRect(px - 3, 188, 6, 22);
      }
    }
    // The ground.
    const stageGround = RUN.stages[state.stageIndex].ground;
    ctx.fillStyle = stageGround;
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
    ctx.fillStyle = state.stageIndex === 2 ? '#c9b18a' : '#7fae4e';
    for (let i = 0; i < 24; i += 1) {
      const gx = ((i * 97 - state.distance * 20) % 1050 + 1050) % 1050 - 40;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 14);
      ctx.lineTo(gx + 4, GROUND_Y + 2);
      ctx.lineTo(gx + 8, GROUND_Y + 14);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawTurkey(state, x, groundY, scale, opts = {}) {
    const t = state.turkey;
    const ducking = opts.ducking ?? t.ducking;
    const airborne = opts.airborne ?? t.y < GROUND_Y - TURKEY.height - 1;
    const blink = t.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
    ctx.save();
    // The figure spans about -35..+22 in its own units; plant its feet on the ground.
    ctx.translate(x, groundY - 22 * scale);
    ctx.scale(scale, scale * (ducking ? 0.62 : 1));
    if (blink) ctx.globalAlpha = 0.35;
    const legSwing = airborne ? 0.5 : Math.sin(t.runCycle) * 0.7;
    // Tail fan: five autumn feathers.
    const tailColours = ['#b5651d', '#d98a2b', '#8a4a12', '#e8a33d', '#a85a1a'];
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.translate(-16, -18);
      ctx.rotate(angle);
      ctx.fillStyle = tailColours[i];
      ctx.beginPath();
      ctx.ellipse(0, -16, 7, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d2f0e';
      ctx.beginPath();
      ctx.ellipse(0, -26, 3.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 8);
    ctx.lineTo(-4 + legSwing * 10, 22);
    ctx.moveTo(6, 8);
    ctx.lineTo(6 - legSwing * 10, 22);
    ctx.stroke();
    // Body.
    const bodyH = ducking ? 26 : 40;
    ctx.fillStyle = '#7a4a1e';
    ellipse(ctx, 0, 0, 26, bodyH / 2 + 4);
    ctx.fillStyle = '#8f5a26';
    ellipse(ctx, 0, -4, 20, bodyH / 2);
    // Wing.
    ctx.fillStyle = '#5d3a14';
    ctx.save();
    ctx.translate(-2, -2);
    ctx.rotate(airborne ? -0.7 : Math.sin(t.runCycle) * 0.25);
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Head, beak, wattle and eye.
    ctx.fillStyle = '#7a4a1e';
    ellipse(ctx, 20, -24, 12, 11);
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(30, -27);
    ctx.lineTo(42, -23);
    ctx.lineTo(30, -19);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d23c2e';
    ctx.beginPath();
    ctx.ellipse(27, -14, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ellipse(ctx, 24, -27, 2.5, 2.5);
    ctx.restore();
  }

  function drawFarmer(state) {
    const gap = state.farmerGap;
    const x = TURKEY.x - gap;
    if (x < -110) return;
    const bob = Math.sin(state.time * 14) * 3;
    const legSwing = Math.sin(state.time * 14) * 0.6;
    ctx.save();
    ctx.translate(x, GROUND_Y + bob * 0.3);
    // Pitchfork, raised and ready.
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -58);
    ctx.lineTo(-26, -96);
    ctx.stroke();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, -96);
    ctx.lineTo(-32, -108);
    ctx.moveTo(-26, -96);
    ctx.lineTo(-26, -110);
    ctx.moveTo(-26, -96);
    ctx.lineTo(-20, -108);
    ctx.stroke();
    // Legs: blue overalls, running hard.
    ctx.strokeStyle = '#3a5a8a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -34);
    ctx.lineTo(-2 + legSwing * 12, 0);
    ctx.moveTo(8, -34);
    ctx.lineTo(8 - legSwing * 12, 0);
    ctx.stroke();
    // Body and arms.
    ctx.fillStyle = '#4a6a9a';
    roundRect(ctx, -12, -66, 30, 36, 8);
    ctx.fill();
    ctx.fillStyle = '#e8b88a';
    ellipse(ctx, 2, -74, 11, 10);
    // Straw hat.
    ctx.fillStyle = '#d9b45a';
    ellipse(ctx, 2, -82, 18, 5);
    ctx.fillRect(-8, -94, 20, 12);
    // Angry eyes and moustache.
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, -78);
    ctx.lineTo(12, -76);
    ctx.moveTo(14, -78);
    ctx.lineTo(8, -76);
    ctx.stroke();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(2, -68, 14, 3);
    ctx.restore();
    // "!" when he is about to throw a knife.
    if (gap < FARMER.knifeAtGap && state.knifeTimer < 0.7 && !state.hidden) {
      ctx.fillStyle = '#d23c2e';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x + 10, GROUND_Y - 118);
    }
  }

  function drawObstacle(obstacle) {
    const x = obstacle.x;
    const top = GROUND_Y - obstacle.height;
    if (obstacle.kind === KIND_FENCE) {
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(x, top, 7, obstacle.height);
      ctx.fillRect(x + 19, top, 7, obstacle.height);
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 4, top + 8, 34, 7);
      ctx.fillRect(x - 4, top + 30, 34, 7);
    } else if (obstacle.kind === KIND_HAY) {
      ctx.fillStyle = '#d9a83d';
      ellipse(ctx, x + 29, top + 36, 30, 30);
      ctx.strokeStyle = '#b5852a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 29, top + 36, 20, 0.3, Math.PI * 1.6);
      ctx.arc(x + 29, top + 36, 11, 0.8, Math.PI * 1.9);
      ctx.stroke();
    } else if (obstacle.kind === KIND_PUDDLE) {
      ctx.fillStyle = '#5a9ad9';
      ellipse(ctx, x + 37, GROUND_Y - 4, 38, 8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ellipse(ctx, x + 24, GROUND_Y - 6, 14, 3);
    } else if (obstacle.kind === KIND_PUMPKIN) {
      ctx.fillStyle = '#e8781a';
      ellipse(ctx, x + 21, top + 22, 21, 20);
      ctx.strokeStyle = '#b85a10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 21, top + 3);
      ctx.quadraticCurveTo(x + 8, top + 22, x + 21, top + 41);
      ctx.moveTo(x + 21, top + 3);
      ctx.quadraticCurveTo(x + 34, top + 22, x + 21, top + 41);
      ctx.stroke();
      ctx.fillStyle = '#4a7a2e';
      ctx.fillRect(x + 18, top - 4, 6, 8);
    } else if (obstacle.kind === KIND_OVEN) {
      ctx.fillStyle = '#5a5a5a';
      roundRect(ctx, x, top, 92, obstacle.height, 6);
      ctx.fill();
      ctx.fillStyle = '#2e2e2e';
      roundRect(ctx, x + 10, top + 14, 72, 44, 4);
      ctx.fill();
      ctx.fillStyle = '#ff7a1a';
      roundRect(ctx, x + 18, top + 22, 56, 28, 3);
      ctx.fill();
      ctx.fillStyle = '#ffd94a';
      roundRect(ctx, x + 26, top + 28, 40, 16, 2);
      ctx.fill();
      ctx.fillStyle = '#c9c9c9';
      for (let i = 0; i < 3; i += 1) ellipse(ctx, x + 24 + i * 22, top + 8, 4, 4);
      if (obstacle.flame) {
        const flicker = Math.sin(performance.now() / 60) * 6;
        ctx.fillStyle = '#ff5a00';
        ctx.beginPath();
        ctx.moveTo(x + 14, top);
        ctx.quadraticCurveTo(x + 30, top - 52 - flicker, x + 46, top);
        ctx.quadraticCurveTo(x + 62, top - 52 + flicker, x + 78, top);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd94a';
        ctx.beginPath();
        ctx.moveTo(x + 28, top);
        ctx.quadraticCurveTo(x + 40, top - 30, x + 52, top);
        ctx.quadraticCurveTo(x + 58, top - 26, x + 64, top);
        ctx.closePath();
        ctx.fill();
      }
    } else if (obstacle.kind === KIND_BUSH) {
      ctx.fillStyle = '#3d7a2e';
      ellipse(ctx, x + 26, top + 34, 28, 26);
      ellipse(ctx, x + 56, top + 30, 30, 28);
      ellipse(ctx, x + 42, top + 20, 28, 24);
      ctx.fillStyle = '#d23c2e';
      ellipse(ctx, x + 22, top + 26, 4, 4);
      ellipse(ctx, x + 58, top + 20, 4, 4);
      ellipse(ctx, x + 44, top + 38, 4, 4);
    }
  }

  function drawPickups(state) {
    for (const pickup of state.pickups) {
      if (pickup.kind === 'corn') {
        ctx.save();
        ctx.translate(pickup.x + 11, pickup.y + 11);
        ctx.rotate(Math.sin(state.time * 3 + pickup.x * 0.02) * 0.15);
        ctx.fillStyle = '#ffd94a';
        ellipse(ctx, 0, 0, 7, 11);
        ctx.fillStyle = '#e8b800';
        for (let i = -1; i <= 1; i += 1) {
          ctx.beginPath();
          ctx.arc(i * 4, -4, 1.6, 0, Math.PI * 2);
          ctx.arc(i * 4, 2, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#4a7a2e';
        ctx.beginPath();
        ctx.moveTo(-6, 8);
        ctx.lineTo(0, 14);
        ctx.lineTo(6, 8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(pickup.x + 13, pickup.y + 13);
        ctx.rotate(Math.sin(state.time * 4) * 0.3);
        ctx.fillStyle = '#ff9d2e';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 13, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.ellipse(2, -6, 3, 6, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawKnives(state) {
    for (const knife of state.knives) {
      ctx.save();
      ctx.translate(knife.x + 17, knife.y + 6);
      ctx.rotate(knife.spin);
      ctx.fillStyle = '#d9d9d9';
      ctx.beginPath();
      ctx.moveTo(-16, -4);
      ctx.lineTo(8, -4);
      ctx.lineTo(16, 0);
      ctx.lineTo(8, 4);
      ctx.lineTo(-16, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-22, -5, 8, 10);
      ctx.restore();
    }
  }

  function drawParticles(state) {
    for (const particle of state.particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.max);
      ctx.fillStyle = particle.colour;
      ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(state, best, muted) {
    ctx.fillStyle = 'rgba(43, 26, 16, 0.72)';
    roundRect(ctx, 10, 10, VIEW.width - 20, 52, 10);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 24, 36);
    ctx.fillText(`${Math.floor(state.distance)} m`, 240, 36);
    ctx.fillStyle = '#ffd94a';
    ctx.fillText(RUN.stages[state.stageIndex].name, 380, 36);
    ctx.fillStyle = '#ff8a8a';
    ctx.font = 'bold 22px sans-serif';
    let hearts = '';
    for (let i = 0; i < state.lives; i += 1) hearts += HEART;
    ctx.fillText(hearts || '—', 560, 36);
    // The farmer gap: how close the farmer is.
    const gapRatio = Math.max(0, Math.min(1, state.farmerGap / FARMER.maxGap));
    ctx.fillStyle = '#3d2b1a';
    roundRect(ctx, 660, 24, 190, 14, 7);
    ctx.fill();
    ctx.fillStyle = gapRatio > 0.4 ? '#7fae4e' : gapRatio > 0.2 ? '#ffd94a' : '#d23c2e';
    roundRect(ctx, 660, 24, 190 * gapRatio, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FARMER', 755, 48);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(muted ? 'MUTED (M)' : `BEST ${best}`, 946, 36);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    // Hidden hint.
    if (state.hidden) {
      ctx.fillStyle = '#b8e88a';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN IN THE BUSH — the farmer lost your trail!', VIEW.width / 2, 92);
      ctx.textAlign = 'left';
    }
  }

  function panel(title, lines, accent) {
    ctx.fillStyle = 'rgba(43, 26, 16, 0.82)';
    roundRect(ctx, VIEW.width / 2 - 300, 96, 600, 330, 16);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, VIEW.width / 2, 168);
    ctx.fillStyle = '#fff3c4';
    ctx.font = '20px sans-serif';
    lines.forEach((line, index) => {
      ctx.fillText(line, VIEW.width / 2, 214 + index * 32);
    });
    ctx.textAlign = 'left';
  }

  function drawTitle(state, best) {
    drawSky(state);
    drawBackdrop(state);
    for (const obstacle of state.obstacles) drawObstacle(obstacle);
    // A warm spotlight so the big turkey reads against the autumn field.
    const glow = ctx.createRadialGradient(760, 380, 20, 760, 380, 190);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.5)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(560, 180, 400, 400);
    drawTurkey(state, 760, GROUND_Y, 2.2, { ducking: false, airborne: false });
    drawFarmer(state);
    ctx.fillStyle = 'rgba(43, 26, 16, 0.42)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 76px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE DASH', VIEW.width / 2, 130);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText("A turkey's great Thanksgiving escape", VIEW.width / 2, 172);
    ctx.font = '20px sans-serif';
    ctx.fillText('The farmer wants you for dinner. Run through the farmyard,', VIEW.width / 2, 226);
    ctx.fillText('the barn and the kitchen — and reach the forest gate!', VIEW.width / 2, 254);
    ctx.fillStyle = '#b8e88a';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('SPACE / CLICK — jump (twice for a double jump)    ↓ — duck & hide in bushes', VIEW.width / 2, 312);
    ctx.fillText('SHIFT / X — dash away from the farmer    P — pause    M — mute', VIEW.width / 2, 340);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Press SPACE or click to run!', VIEW.width / 2, 396);
    if (best > 0) {
      ctx.fillStyle = '#fff3c4';
      ctx.font = '20px sans-serif';
      ctx.fillText(`Best score: ${best}`, VIEW.width / 2, 434);
    }
    ctx.fillStyle = '#fff3c4';
    ctx.font = '16px sans-serif';
    ctx.fillText('Dodge fences, hay bales, pumpkins and the oven. Duck the carving knives.', VIEW.width / 2, 486);
    ctx.fillText('Grab corn to pull ahead — a golden feather is worth 50.', VIEW.width / 2, 510);
    ctx.textAlign = 'left';
  }

  function drawOver(state, best) {
    drawSky(state);
    drawBackdrop(state);
    const escaped = state.over === 'escaped';
    if (escaped) {
      // The forest gate: green arch, open road beyond.
      ctx.fillStyle = '#2e5a2e';
      ctx.fillRect(620, GROUND_Y - 190, 200, 190);
      ctx.fillStyle = '#b8e88a';
      ctx.beginPath();
      ctx.arc(720, GROUND_Y - 60, 70, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#7fae4e';
      ctx.fillRect(650, GROUND_Y - 60, 140, 60);
      drawTurkey(state, 720, GROUND_Y, 1.6, { ducking: false, airborne: false });
    } else {
      drawFarmer({ ...state, farmerGap: 34, knifeTimer: 99, hidden: false, time: state.time });
      // The caught turkey, cowering just right of the panel where it can be seen.
      drawTurkey(state, 845, GROUND_Y, 1.2, { ducking: true, airborne: false });
    }
    ctx.fillStyle = 'rgba(43, 26, 16, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(
      escaped ? 'ESCAPED!' : 'CAUGHT!',
      escaped
        ? [
            'You made it to the forest gate — free at last!',
            `Score ${Math.floor(state.score)}   •   Distance ${Math.floor(state.distance)} m`,
            `Corn ${state.cornCollected}   •   Feathers ${state.feathersCollected}   •   Best ${best}`,
            'Thanksgiving dinner will have to wait.',
            '',
            'Press SPACE or click to run again',
          ]
        : [
            'The farmer caught you… Thanksgiving dinner it is.',
            `Score ${Math.floor(state.score)}   •   Distance ${Math.floor(state.distance)} m`,
            `Corn ${state.cornCollected}   •   Feathers ${state.feathersCollected}   •   Best ${best}`,
            'The forest gate was so close. Gobble again!',
            '',
            'Press SPACE or click to run again',
          ],
      escaped ? '#7fae4e' : '#d23c2e',
    );
  }

  return {
    draw(state, screen, best, muted) {
      fitCanvas();
      if (screen === SCREEN_TITLE) {
        drawTitle(state, best);
        return;
      }
      if (screen === SCREEN_OVER) {
        drawOver(state, best);
        return;
      }
      drawSky(state);
      drawBackdrop(state);
      for (const obstacle of state.obstacles) drawObstacle(obstacle);
      drawPickups(state);
      drawKnives(state);
      drawFarmer(state);
      drawTurkey(state, TURKEY.x + 27, GROUND_Y, 1, {});
      drawParticles(state);
      drawHud(state, best, muted);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(43, 26, 16, 0.6)';
        ctx.fillRect(0, 0, VIEW.width, VIEW.height);
        panel('PAUSED', ['Take a breath, Giblet.', '', 'Press P or click to keep running'], '#ffd94a');
      }
    },
  };
}
