// Starfall Survey — the star map itself. One job: build the world (bodies,
// asteroids, starfield, nebulae) from a seed and answer "what is near the ship".

import { ASTEROID_COUNT, ASTEROID_SPEED, BODIES, WORLD_H, WORLD_W } from './config.js';
import { mulberry32, range } from './random.js';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const bodies = BODIES.map((b) => ({
    ...b,
    scanned: false,
    revealed: !b.hidden,
    angle: rng() * Math.PI * 2,
  }));
  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    asteroids.push({
      x: range(rng, 80, WORLD_W - 80),
      y: range(rng, 80, WORLD_H - 80),
      r: range(rng, 6, 16),
      vx: range(rng, -ASTEROID_SPEED, ASTEROID_SPEED),
      vy: range(rng, -ASTEROID_SPEED, ASTEROID_SPEED),
      spin: range(rng, -0.6, 0.6),
      rot: rng() * Math.PI * 2,
    });
  }
  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: range(rng, 0, WORLD_W),
      y: range(rng, 0, WORLD_H),
      r: range(rng, 0.6, 2.1),
      tw: range(rng, 0, Math.PI * 2),
      warm: rng() < 0.25,
    });
  }
  const nebulae = [];
  for (let i = 0; i < 9; i++) {
    nebulae.push({
      x: range(rng, 0, WORLD_W),
      y: range(rng, 0, WORLD_H),
      r: range(rng, 220, 460),
      hue: Math.floor(range(rng, 200, 300)),
      alpha: range(rng, 0.05, 0.1),
    });
  }
  return { seed, bodies, asteroids, stars, nebulae, time: 0 };
}

export function visibleBodies(world) {
  return world.bodies.filter((b) => b.revealed);
}

export function bodyById(world, id) {
  return world.bodies.find((b) => b.id === id);
}

export function distanceToBodyEdge(ship, body) {
  const dx = ship.x - body.x;
  const dy = ship.y - body.y;
  return Math.hypot(dx, dy) - body.r - 14;
}

// The nearest unscanned body the ship can scan right now, or null.
export function scannableBody(world, ship, range) {
  let best = null;
  let bestD = Infinity;
  for (const body of visibleBodies(world)) {
    if (!body.discovery || body.scanned) continue;
    const d = distanceToBodyEdge(ship, body);
    if (d <= range && d < bestD) {
      best = body;
      bestD = d;
    }
  }
  return best;
}

export function updateWorld(world, dt) {
  world.time += dt;
  for (const a of world.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rot += a.spin * dt;
    if (a.x < 40) a.x = WORLD_W - 40;
    if (a.x > WORLD_W - 40) a.x = 40;
    if (a.y < 40) a.y = WORLD_H - 40;
    if (a.y > WORLD_H - 40) a.y = 40;
  }
  // The comet drifts on a slow loop around the belt.
  const comet = bodyById(world, 'ilya');
  if (comet) {
    comet.angle += dt * 0.045;
    comet.x = 1240 + Math.cos(comet.angle) * 330;
    comet.y = 820 + Math.sin(comet.angle) * 200;
  }
}
