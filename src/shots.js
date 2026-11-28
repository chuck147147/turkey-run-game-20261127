import { STEP } from './config.js';

// No invulnerability or scene-specific physics: this driver uses normal input.
export function autopilot(world, lookAhead = 0.38) {
  const bird = world.turkey;
  const hazard = world.hazards.find(h => !h.cleared && !h.hit && h.x + h.width / 2 > bird.x - 20 && h.x - bird.x < bird.speed * lookAhead + h.width / 2);
  const duck = hazard && ['knife', 'lowHay'].includes(hazard.type);
  return { jump: bird.y === 0 && !!hazard && !duck, dash: world.farmer.state === 'LUNGE', duck: !!duck, axis: 0 };
}

export function stageShot(name, world) {
  if (name === 'start') { world.time = 3; return 'TITLE'; }
  const steps = 60 * 180;
  for (let i = 0; i < steps && !world.result; i++) {
    world.update(STEP, autopilot(world, name === 'end' ? 0.015 : 0.38));
    if (name === 'play' && world.time >= 20) break;
    if (name === 'barn' && world.distance >= 450) break;
    if (name === 'kitchen' && world.distance >= 700) break;
  }
  return world.result ? 'OVER' : 'PLAY';
}
