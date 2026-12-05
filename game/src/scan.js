// Starfall Survey — the scanner. One job: turn "press E near a world" into a
// discovery, a log line, and the effect that discovery has on the next move.

import { SHIP } from './config.js';
import { bodyById, scannableBody } from './world.js';

export function createScan() {
  return {
    active: false,
    target: null,
    progress: 0, // 0..1 while a scan runs
    banner: null, // the discovery card on screen { title, text, until }
    log: [], // discovery log, newest first: { sol, title, text }
  };
}

export function startScan(scan, world, ship) {
  if (scan.active) return false;
  const target = scannableBody(world, ship, SHIP.scanRange);
  if (!target) return false;
  scan.active = true;
  scan.target = target;
  scan.progress = 0;
  return true;
}

// Advance a running scan. Returns the finished discovery, or null.
export function updateScan(scan, world, ship, dt, sol) {
  if (!scan.active || !scan.target) return null;
  const target = scan.target;
  // Walking away breaks the lock.
  const dx = ship.x - target.x;
  const dy = ship.y - target.y;
  if (Math.hypot(dx, dy) - target.r - 14 > SHIP.scanRange + 40) {
    scan.active = false;
    scan.target = null;
    scan.progress = 0;
    return null;
  }
  scan.progress += dt / SHIP.scanSeconds;
  if (scan.progress < 1) return null;

  scan.active = false;
  scan.target = null;
  scan.progress = 0;
  target.scanned = true;
  const discovery = target.discovery;
  scan.log.unshift({ sol, title: discovery.title, text: discovery.text, body: target.name });
  scan.banner = { title: discovery.title, text: discovery.text, body: target.name, until: world.time + 4.5 };

  // Discoveries change the next move.
  if (discovery.effect === 'efficientBurn') ship.efficientBurn = true;
  if (discovery.effect === 'salvageFuel') ship.fuel = Math.min(SHIP.maxFuel, ship.fuel + 30);
  if (discovery.effect === 'revealLumen') {
    const lumen = bodyById(world, 'lumen');
    if (lumen) lumen.revealed = true;
  }
  return discovery;
}

export function clearBanner(scan, now) {
  if (scan.banner && now > scan.banner.until) scan.banner = null;
}

export function discoveriesFound(world) {
  return world.bodies.filter((b) => b.discovery && b.scanned).length;
}
