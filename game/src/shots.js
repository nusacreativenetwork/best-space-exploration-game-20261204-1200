// Starfall Survey — staged states for screenshots. One job: put the game in a
// fixed, readable pose for each ?shot= value, so the screenshots are real
// renders of the running game, not mock-ups.

import { SHIP } from './config.js';
import { bodyById } from './world.js';

function markScanned(game, ids) {
  for (const id of ids) {
    const body = bodyById(game.world, id);
    if (!body || !body.discovery) continue;
    body.scanned = true;
    game.scan.log.unshift({
      sol: 1,
      title: body.discovery.title,
      text: body.discovery.text,
      body: body.name,
    });
  }
  game.foundCount = game.scan.log.length;
}

export function applyShot(game, shot) {
  const { ship, world } = game;
  if (shot === 'start') {
    game.state = 'title';
    game.zoom = 0.62;
    ship.x = 1200;
    ship.y = 800;
    return;
  }
  if (shot === 'play') {
    // Mid-flight between Vesper and Thalassa, thrust on, three finds logged,
    // a course charted to Kestrel. The cover: ship, map, worlds, fuel, log.
    game.state = 'play';
    game.frozen = true;
    game.zoom = 0.72;
    markScanned(game, ['vesper', 'thalassa', 'belt']);
    ship.x = 830;
    ship.y = 380;
    ship.vx = 130;
    ship.vy = -40;
    ship.angle = -0.5;
    ship.fuel = 62;
    ship.hull = 88;
    ship.thrusting = true;
    ship.trail = [
      { x: 812, y: 392, vx: -80, vy: 30, life: 0.4, size: 5 },
      { x: 800, y: 400, vx: -80, vy: 30, life: 0.3, size: 4 },
      { x: 788, y: 408, vx: -80, vy: 30, life: 0.2, size: 3 },
    ];
    game.navTarget = 'kestrel';
    world.time = 74;
    return;
  }
  if (shot === 'discovery') {
    // A scan closing in on Kestrel, the Helium-3 banner up, log at four.
    game.state = 'play';
    game.frozen = true;
    game.zoom = 0.9;
    markScanned(game, ['vesper', 'thalassa', 'belt', 'pyra']);
    const kestrel = bodyById(world, 'kestrel');
    ship.x = kestrel.x - kestrel.r - 120;
    ship.y = kestrel.y + 40;
    ship.angle = 0.1;
    ship.fuel = 48;
    ship.hull = 81;
    world.time = 150;
    game.scan.active = true;
    game.scan.target = kestrel;
    game.scan.progress = 0.72;
    game.scan.banner = {
      title: 'Helium-3 Clouds',
      text: 'Rich He-3 in the upper clouds. Engines burn 30% cleaner from now on.',
      body: 'KESTREL',
      until: world.time + 4.5,
    };
    return;
  }
  if (shot === 'complete') {
    // Every world charted, the survey-complete screen with its rating.
    game.state = 'complete';
    game.frozen = true;
    game.zoom = 0.62;
    for (const body of world.bodies) {
      if (body.discovery) {
        body.scanned = true;
        body.revealed = true;
      }
    }
    game.scan.log = world.bodies
      .filter((b) => b.discovery)
      .map((b) => ({ sol: 2, title: b.discovery.title, text: b.discovery.text, body: b.name }));
    game.foundCount = game.scan.log.length;
    game.sol = 3;
    game.rating = 'S';
    ship.x = 1200;
    ship.y = 800;
    ship.fuel = 41;
    ship.hull = 76;
    world.time = 200;
    return;
  }
  // Unknown ?shot=: play normally from the title screen.
  game.state = 'title';
}
