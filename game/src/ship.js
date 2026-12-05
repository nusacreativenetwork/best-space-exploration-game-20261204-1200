// Starfall Survey — the survey ship. One job: thrust, drift, brake, fuel and
// hull, so the flight model lives in exactly one place.

import { SHIP, WORLD_H, WORLD_W } from './config.js';

export function createShip() {
  return {
    x: 300,
    y: 740,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2, // pointing up, away from Port Meridian
    fuel: SHIP.startFuel,
    hull: SHIP.maxHull,
    thrusting: false,
    efficientBurn: false,
    trail: [], // exhaust particles, newest last
  };
}

// `keys` is the live input state { left, right, thrust, brake }.
export function updateShip(ship, keys, dt) {
  if (keys.left) ship.angle -= SHIP.turnRate * dt;
  if (keys.right) ship.angle += SHIP.turnRate * dt;

  ship.thrusting = false;
  if (keys.thrust && ship.fuel > 0) {
    const burn = SHIP.burnPerSecond * (ship.efficientBurn ? 0.7 : 1) * dt;
    ship.fuel = Math.max(0, ship.fuel - burn);
    ship.vx += Math.cos(ship.angle) * SHIP.thrustAccel * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrustAccel * dt;
    ship.thrusting = true;
    spawnExhaust(ship);
  }

  // Light drag keeps drift visible without letting speed run away.
  const drag = Math.exp(-SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  if (keys.brake) {
    const b = Math.exp(-SHIP.brake * dt);
    ship.vx *= b;
    ship.vy *= b;
  }

  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // The map has edges: bounce softly, lose a little hull on a hard hit.
  if (ship.x < 20 || ship.x > WORLD_W - 20) {
    ship.vx *= -0.4;
    ship.x = Math.max(20, Math.min(WORLD_W - 20, ship.x));
    damageHull(ship, 2);
  }
  if (ship.y < 20 || ship.y > WORLD_H - 20) {
    ship.vy *= -0.4;
    ship.y = Math.max(20, Math.min(WORLD_H - 20, ship.y));
    damageHull(ship, 2);
  }

  for (const p of ship.trail) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  ship.trail = ship.trail.filter((p) => p.life > 0);
}

function spawnExhaust(ship) {
  const back = ship.angle + Math.PI;
  ship.trail.push({
    x: ship.x + Math.cos(back) * 16,
    y: ship.y + Math.sin(back) * 16,
    vx: Math.cos(back) * 90 + (Math.random() - 0.5) * 30,
    vy: Math.sin(back) * 90 + (Math.random() - 0.5) * 30,
    life: 0.45,
    size: 3 + Math.random() * 3,
  });
  if (ship.trail.length > 90) ship.trail.shift();
}

export function damageHull(ship, amount) {
  ship.hull = Math.max(0, ship.hull - amount);
}

export function refuel(ship, amount) {
  ship.fuel = Math.min(SHIP.maxFuel, ship.fuel + amount);
}

export function isAdrift(ship) {
  return ship.fuel <= 0;
}

export function isWrecked(ship) {
  return ship.hull <= 0;
}
