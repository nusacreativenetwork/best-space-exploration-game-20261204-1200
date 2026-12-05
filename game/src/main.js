// Starfall Survey — the game loop and state machine. One job: own the frame,
// the states (title / play / over / complete) and the rules that bind them.

import { RATING_SOLS, SHIP, SOL_SECONDS, TOTAL_DISCOVERIES, VIEW_H, VIEW_W } from './config.js';
import { createShip, damageHull, isAdrift, isWrecked, refuel, updateShip } from './ship.js';
import { clearBanner, createScan, discoveriesFound, startScan, updateScan } from './scan.js';
import { createWorld, updateWorld, visibleBodies } from './world.js';
import { attachInput, consumeClick, consumePress, createInput, endFrame } from './input.js';
import { createCamera, render, updateCamera } from './render.js';
import { playClick, playDiscovery, playScanTick, playThud, unlockAudio } from './audio.js';
import { applyShot } from './shots.js';

export function startGame(canvas) {
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || 7);
  const shot = params.get('shot') || '';

  const game = {
    world: createWorld(seed),
    ship: createShip(),
    scan: createScan(),
    camera: createCamera(),
    input: createInput(),
    state: 'title',
    navTarget: null,
    sol: 1,
    foundCount: 0,
    rating: 'C',
    zoom: 1,
    frozen: false, // staged screenshot poses hold still when true
    lastTick: 0,
  };
  attachInput(game.input, canvas);

  // Exposed for automated play-testing only; the game never reads it.
  window.__game = game;

  if (shot) applyShot(game, shot);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(game, dt);
    updateCamera(game.camera, game.ship, game.zoom);
    render(ctx, game);
    endFrame(game.input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return game;
}

function update(game, dt) {
  const { input, world } = game;
  updateWorld(world, dt);
  game.sol = 1 + Math.floor(world.time / SOL_SECONDS);
  clearBanner(game.scan, world.time);

  // Staged screenshot poses hold still: the ship, scan and banner stay
  // exactly as the shot set them.
  if (game.frozen) return;

  if (game.state === 'title') {
    if (consumePress(input, 'Enter') || consumeClick(input)) {
      game.state = 'play';
      unlockAudio();
      playClick();
    }
    return;
  }

  if (game.state === 'over' || game.state === 'complete') {
    if (consumePress(input, 'KeyR') || consumeClick(input)) restart(game);
    return;
  }

  // Playing.
  if (consumePress(input, 'KeyE') || consumePress(input, 'Space')) {
    if (startScan(game.scan, world, game.ship)) playScanTick();
  }
  const click = consumeClick(input);
  if (click) handleClick(game, click);

  updateShip(game.ship, input.keys, dt);
  const found = updateScan(game.scan, world, game.ship, dt, game.sol);
  if (found) {
    playDiscovery();
    game.foundCount = discoveriesFound(world);
    if (game.foundCount >= TOTAL_DISCOVERIES) {
      game.state = 'complete';
      game.rating = ratingFor(game.sol);
    }
  }

  // Refuel at home station.
  const port = world.bodies.find((b) => b.id === 'port');
  if (port && Math.hypot(game.ship.x - port.x, game.ship.y - port.y) < port.r + 60) {
    refuel(game.ship, 40 * dt);
  }

  // Collisions: planets bounce, asteroids dent.
  for (const body of visibleBodies(world)) {
    if (body.kind === 'belt') continue;
    const dx = game.ship.x - body.x;
    const dy = game.ship.y - body.y;
    const d = Math.hypot(dx, dy);
    const min = body.r + SHIP.radius;
    if (d < min && d > 0.01) {
      const nx = dx / d;
      const ny = dy / d;
      game.ship.x = body.x + nx * min;
      game.ship.y = body.y + ny * min;
      const into = game.ship.vx * nx + game.ship.vy * ny;
      if (into < 0) {
        game.ship.vx -= 1.6 * into * nx;
        game.ship.vy -= 1.6 * into * ny;
        if (into < -60) {
          damageHull(game.ship, 6);
          playThud();
        }
      }
    }
  }
  for (const a of world.asteroids) {
    const dx = game.ship.x - a.x;
    const dy = game.ship.y - a.y;
    const d = Math.hypot(dx, dy);
    if (d < a.r + SHIP.radius && d > 0.01) {
      const nx = dx / d;
      const ny = dy / d;
      game.ship.x = a.x + nx * (a.r + SHIP.radius);
      game.ship.y = a.y + ny * (a.r + SHIP.radius);
      game.ship.vx = nx * 120;
      game.ship.vy = ny * 120;
      damageHull(game.ship, 5);
      playThud();
    }
  }

  if (isWrecked(game.ship) || (isAdrift(game.ship) && Math.hypot(game.ship.vx, game.ship.vy) < 4)) {
    game.state = 'over';
  }
}

function ratingFor(sol) {
  if (sol <= RATING_SOLS.S) return 'S';
  if (sol <= RATING_SOLS.A) return 'A';
  if (sol <= RATING_SOLS.B) return 'B';
  return 'C';
}

function handleClick(game, click) {
  // Clicks are in view space: undo the camera to reach world space.
  const wx = game.camera.x + click.x / game.camera.zoom;
  const wy = game.camera.y + click.y / game.camera.zoom;
  let best = null;
  let bestD = Infinity;
  for (const body of visibleBodies(game.world)) {
    const d = Math.hypot(wx - body.x, wy - body.y);
    if (d < body.r + 24 && d < bestD) {
      best = body;
      bestD = d;
    }
  }
  if (best) {
    game.navTarget = game.navTarget === best.id ? null : best.id;
    unlockAudio();
    playClick();
  }
}

function restart(game) {
  const seed = game.world.seed;
  game.world = createWorld(seed);
  game.ship = createShip();
  game.scan = createScan();
  game.state = 'play';
  game.navTarget = null;
  game.sol = 1;
  game.foundCount = 0;
  game.rating = 'C';
}
