// Starfall Survey — everything the eye sees. One job: draw the world, the ship
// and the whole interface on one canvas, so a screenshot always shows the game.

import { PALETTE, SHIP, SOL_SECONDS, TOTAL_DISCOVERIES, VIEW_H, VIEW_W, WORLD_H, WORLD_W } from './config.js';
import { visibleBodies } from './world.js';

const LOG_W = 268;
const MAP_W = 196;
const MAP_H = 128;

export function createCamera() {
  return { x: 0, y: 0, zoom: 1 };
}

export function updateCamera(camera, ship, zoom) {
  camera.zoom = zoom;
  const vw = VIEW_W / zoom;
  const vh = VIEW_H / zoom;
  camera.x = Math.max(0, Math.min(WORLD_W - vw, ship.x - vw / 2));
  camera.y = Math.max(0, Math.min(WORLD_H - vh, ship.y - vh / 2));
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function text(ctx, str, x, y, size, colour, weight = '600', align = 'left') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function render(ctx, game) {
  const { world, ship, scan, camera, state, sol } = game;
  const t = world.time;

  // Deep space.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, PALETTE.spaceTop);
  sky.addColorStop(1, PALETTE.spaceBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  // Nebulae, far behind everything.
  for (const n of world.nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    g.addColorStop(0, `hsla(${n.hue}, 70%, 55%, ${n.alpha})`);
    g.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stars, twinkling slowly.
  for (const s of world.stars) {
    const a = 0.45 + 0.4 * Math.sin(t * 1.4 + s.tw);
    ctx.fillStyle = s.warm ? `rgba(255, 230, 180, ${a})` : `rgba(220, 235, 255, ${a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBodies(ctx, world, t);
  drawAsteroids(ctx, world);
  drawNavLine(ctx, game);
  drawShipTrail(ctx, ship);
  drawShip(ctx, ship, t);
  drawScanRing(ctx, game);
  ctx.restore();

  drawHud(ctx, game);
  if (state === 'title') drawTitle(ctx, game);
  if (state === 'over') drawGameOver(ctx, game);
  if (state === 'complete') drawComplete(ctx, game);
  if (scan.banner) drawBanner(ctx, scan.banner, world.time);
}

function drawBodies(ctx, world, t) {
  for (const body of visibleBodies(world)) {
    const [base, dark, light] = body.colours;
    // Atmosphere glow.
    const glow = ctx.createRadialGradient(body.x, body.y, body.r * 0.7, body.x, body.y, body.r * 1.7);
    glow.addColorStop(0, base + '44');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(body.x, body.y, body.r * 1.7, 0, Math.PI * 2);
    ctx.fill();

    // The Shattered Belt is a ring of broken rock, not a solid world.
    if (body.kind === 'belt') {
      ctx.strokeStyle = 'rgba(232, 216, 184, 0.4)';
      ctx.setLineDash([4, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(body.x, body.y, body.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#a89a80';
      for (let i = 0; i < 46; i++) {
        const a = i * 2.39996; // golden angle: even, deterministic scatter
        const rr = body.r * (0.55 + 0.45 * ((i * 0.37) % 1));
        const rx = body.x + Math.cos(a) * rr;
        const ry = body.y + Math.sin(a) * rr;
        const rs = 3 + ((i * 7) % 5);
        ctx.beginPath();
        ctx.arc(rx, ry, rs, 0, Math.PI * 2);
        ctx.fill();
      }
      // Scanned worlds wear a gold ring.
      if (body.scanned) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(body.x, body.y, body.r + 8, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(5, 9, 20, 0.6)';
      const label = body.scanned ? `${body.name}  ✓` : body.name;
      ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
      const w = ctx.measureText(label).width + 14;
      roundRect(ctx, body.x - w / 2, body.y + body.r + 8, w, 20, 6);
      ctx.fill();
      text(ctx, label, body.x, body.y + body.r + 22, 13, body.scanned ? PALETTE.gold : PALETTE.text, '600', 'center');
      continue;
    }

    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(body.x, body.y, body.r, 0, Math.PI * 2);
    ctx.fill();

    if (body.kind === 'planet') {
      // Bands and shading make each world read as a place.
      ctx.save();
      ctx.beginPath();
      ctx.arc(body.x, body.y, body.r, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = dark;
      for (let i = 0; i < 3; i++) {
        const by = body.y - body.r * 0.55 + i * body.r * 0.55;
        ctx.fillRect(body.x - body.r, by, body.r * 2, body.r * 0.16);
      }
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(body.x - body.r * 0.3, body.y - body.r * 0.35, body.r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.arc(body.x + body.r * 0.25, body.y + body.r * 0.3, body.r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (body.id === 'kestrel') {
        ctx.strokeStyle = 'rgba(242, 216, 154, 0.85)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(body.x, body.y, body.r * 1.55, body.r * 0.34, -0.28, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (body.kind === 'station' || body.kind === 'derelict') {
      ctx.strokeStyle = light;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(body.x, body.y, body.r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = dark;
      ctx.fillRect(body.x - 4, body.y - body.r * 0.62, 8, body.r * 1.24);
      ctx.fillStyle = body.kind === 'derelict' ? '#5d6678' : PALETTE.gold;
      ctx.beginPath();
      ctx.arc(body.x, body.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (body.kind === 'comet') {
      const tail = ctx.createLinearGradient(body.x, body.y, body.x - 130, body.y - 60);
      tail.addColorStop(0, 'rgba(191, 232, 255, 0.55)');
      tail.addColorStop(1, 'rgba(191, 232, 255, 0)');
      ctx.strokeStyle = tail;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(body.x, body.y);
      ctx.lineTo(body.x - 130, body.y - 60);
      ctx.stroke();
    }
    // Scanned worlds wear a gold ring; the next target gets a marker.
    if (body.scanned) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(body.x, body.y, body.r + 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Name label under every world.
    ctx.fillStyle = 'rgba(5, 9, 20, 0.6)';
    const label = body.scanned ? `${body.name}  ✓` : body.name;
    ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
    const w = ctx.measureText(label).width + 14;
    roundRect(ctx, body.x - w / 2, body.y + body.r + 8, w, 20, 6);
    ctx.fill();
    text(ctx, label, body.x, body.y + body.r + 22, 13, body.scanned ? PALETTE.gold : PALETTE.text, '600', 'center');
  }
}

function drawAsteroids(ctx, world) {
  ctx.fillStyle = '#8f8578';
  for (const a of world.asteroids) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    ctx.beginPath();
    ctx.moveTo(-a.r, -a.r * 0.4);
    ctx.lineTo(-a.r * 0.3, -a.r);
    ctx.lineTo(a.r * 0.7, -a.r * 0.5);
    ctx.lineTo(a.r, a.r * 0.4);
    ctx.lineTo(a.r * 0.2, a.r);
    ctx.lineTo(-a.r * 0.8, a.r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawNavLine(ctx, game) {
  const { ship, navTarget, world } = game;
  if (!navTarget) return;
  const body = world.bodies.find((b) => b.id === navTarget);
  if (!body || !body.revealed) return;
  ctx.strokeStyle = 'rgba(125, 227, 255, 0.5)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ship.x, ship.y);
  ctx.lineTo(body.x, body.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const d = Math.hypot(body.x - ship.x, body.y - ship.y);
  const mx = (ship.x + body.x) / 2;
  const my = (ship.y + body.y) / 2;
  text(ctx, `${Math.round(d)}u`, mx, my - 8, 13, '#7de3ff', '700', 'center');
}

function drawShipTrail(ctx, ship) {
  for (const p of ship.trail) {
    ctx.fillStyle = `rgba(255, ${140 + Math.floor(80 * p.life)}, 60, ${p.life * 1.4})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShip(ctx, ship, t) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  // Engine flame while thrusting.
  if (ship.thrusting) {
    const flick = 16 + Math.sin(t * 42) * 5;
    const flame = ctx.createLinearGradient(0, 12, 0, 12 + flick + 14);
    flame.addColorStop(0, '#ffe08a');
    flame.addColorStop(0.5, '#ff8a3d');
    flame.addColorStop(1, 'rgba(255, 80, 40, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 12 + flick + 14);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
  }
  // The ship: a swept survey dart, gold-trimmed, readable at a glance.
  ctx.fillStyle = '#dfe8f5';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(11, 12);
  ctx.lineTo(4, 8);
  ctx.lineTo(0, 12);
  ctx.lineTo(-4, 8);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(5, 6);
  ctx.lineTo(-5, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7de3ff';
  ctx.beginPath();
  ctx.arc(0, -4, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScanRing(ctx, game) {
  const { scan, ship } = game;
  if (!scan.active || !scan.target) return;
  const target = scan.target;
  const p = scan.progress;
  ctx.strokeStyle = PALETTE.scanRing;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(target.x, target.y, target.r + 14 + (1 - p) * 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(125, 227, 255, ${0.25 + 0.5 * p})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ship.x, ship.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  text(ctx, `SCANNING… ${Math.round(p * 100)}%`, target.x, target.y - target.r - 26, 14, PALETTE.scanRing, '700', 'center');
}

function drawHud(ctx, game) {
  const { ship, scan, world, sol, state } = game;
  if (state === 'title') return;
  const found = world.bodies.filter((b) => b.discovery && b.scanned).length;

  // Top bar: fuel, hull, time, discoveries.
  panel(ctx, 16, 14, 560, 54);
  text(ctx, 'FUEL', 30, 36, 13, PALETTE.textDim, '700');
  const fuelW = 170;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, 82, 24, fuelW, 14, 7);
  ctx.fill();
  const fuelFrac = ship.fuel / SHIP.maxFuel;
  ctx.fillStyle = fuelFrac < 0.25 ? PALETTE.danger : PALETTE.gold;
  if (fuelFrac > 0) {
    roundRect(ctx, 82, 24, fuelW * fuelFrac, 14, 7);
    ctx.fill();
  }
  text(ctx, `${Math.round(ship.fuel)}`, 260, 37, 15, PALETTE.text, '700');
  text(ctx, 'HULL', 296, 36, 13, PALETTE.textDim, '700');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, 348, 24, 90, 14, 7);
  ctx.fill();
  ctx.fillStyle = ship.hull < 30 ? PALETTE.danger : PALETTE.good;
  if (ship.hull > 0) {
    roundRect(ctx, 348, 24, 90 * (ship.hull / SHIP.maxHull), 14, 7);
    ctx.fill();
  }
  text(ctx, `SOL ${sol}  ·  ${fmtClock(world.time)}`, 452, 37, 14, PALETTE.text, '600');
  text(ctx, `DISCOVERIES  ${found}/${TOTAL_DISCOVERIES}`, 16 + 560 - 14, 56, 13, PALETTE.gold, '700', 'right');

  // Discovery log, right side.
  const lx = VIEW_W - LOG_W - 16;
  panel(ctx, lx, 14, LOG_W, 300);
  text(ctx, 'DISCOVERY LOG', lx + 14, 38, 14, PALETTE.gold, '700');
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.moveTo(lx + 14, 48);
  ctx.lineTo(lx + LOG_W - 14, 48);
  ctx.stroke();
  if (scan.log.length === 0) {
    text(ctx, 'No discoveries yet.', lx + 14, 76, 13, PALETTE.textDim);
    text(ctx, 'Fly to a world and', lx + 14, 96, 13, PALETTE.textDim);
    text(ctx, 'press E to scan it.', lx + 14, 116, 13, PALETTE.textDim);
  } else {
    let y = 74;
    for (const entry of scan.log.slice(0, 5)) {
      text(ctx, `SOL ${entry.sol} — ${entry.title}`, lx + 14, y, 13, PALETTE.text, '700');
      wrapText(ctx, entry.text, lx + 14, y + 18, LOG_W - 28, 12, PALETTE.textDim);
      y += 52;
    }
  }

  // Minimap, bottom right.
  const mx = VIEW_W - MAP_W - 16;
  const my = VIEW_H - MAP_H - 16;
  panel(ctx, mx, my, MAP_W, MAP_H);
  text(ctx, 'STAR MAP', mx + 10, my + 18, 11, PALETTE.textDim, '700');
  const sx = MAP_W / WORLD_W;
  const sy = MAP_H / WORLD_H;
  for (const body of visibleBodies(world)) {
    ctx.fillStyle = body.scanned ? PALETTE.gold : body.colours[0];
    ctx.beginPath();
    ctx.arc(mx + body.x * sx, my + body.y * sy, body.kind === 'planet' ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.save();
  ctx.translate(mx + ship.x * sx, my + ship.y * sy);
  ctx.rotate(ship.angle + Math.PI / 2);
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(4, 4);
  ctx.lineTo(-4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Controls hint + scan prompt, bottom left.
  text(ctx, 'W/↑ thrust   A/D turn   S brake   E scan   Click a world to chart a course', 16, VIEW_H - 20, 13, PALETTE.textDim, '600');
  const target = scanTargetHint(game);
  if (target && state === 'play') {
    ctx.fillStyle = 'rgba(125, 227, 255, 0.16)';
    roundRect(ctx, 16, VIEW_H - 78, 300, 40, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.scanRing;
    ctx.stroke();
    text(ctx, `◉  Press E to scan ${target.name}`, 30, VIEW_H - 52, 15, PALETTE.scanRing, '700');
  }
}

function scanTargetHint(game) {
  const { world, ship } = game;
  if (game.scan.active) return null;
  let best = null;
  let bestD = Infinity;
  for (const body of visibleBodies(world)) {
    if (!body.discovery || body.scanned) continue;
    const d = Math.hypot(ship.x - body.x, ship.y - body.y) - body.r - 14;
    if (d <= SHIP.scanRange && d < bestD) {
      best = body;
      bestD = d;
    }
  }
  return best;
}

function wrapText(ctx, str, x, y, maxW, size, colour) {
  ctx.fillStyle = colour;
  ctx.font = `400 ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += 15;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function fmtClock(seconds) {
  const solSeconds = seconds % SOL_SECONDS;
  const mins = Math.floor(solSeconds / 60);
  const secs = Math.floor(solSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function drawBanner(ctx, banner, now) {
  const alpha = Math.min(1, (banner.until - now) / 1.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  const w = 620;
  const x = (VIEW_W - w) / 2;
  panel(ctx, x, 84, w, 96);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x + 34, 132, 16, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '★', x + 34, 138, 18, '#0a1230', '700', 'center');
  text(ctx, `DISCOVERY — ${banner.title.toUpperCase()}`, x + 60, 122, 17, PALETTE.gold, '700');
  text(ctx, banner.text, x + 60, 148, 14, PALETTE.text, '400');
  text(ctx, banner.body, x + 60, 168, 12, PALETTE.textDim, '600');
  ctx.restore();
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'STARFALL SURVEY', VIEW_W / 2, 210, 64, PALETTE.text, '800', 'center');
  text(ctx, 'Chart ten wonders of the Meridian Sector — and bring the ship home.', VIEW_W / 2, 252, 19, PALETTE.gold, '600', 'center');
  text(ctx, 'Thrust is fuel. Fuel is the route. Every scan changes the next move.', VIEW_W / 2, 282, 15, PALETTE.textDim, '400', 'center');
  panel(ctx, VIEW_W / 2 - 260, 330, 520, 150);
  text(ctx, 'W / ↑  thrust      A / D  turn      S  brake', VIEW_W / 2, 366, 16, PALETTE.text, '600', 'center');
  text(ctx, 'E  scan a world in range      Click a world to chart a course', VIEW_W / 2, 398, 16, PALETTE.text, '600', 'center');
  text(ctx, 'Refuel at Port Meridian. Salvage the derelict. Watch the asteroids.', VIEW_W / 2, 430, 16, PALETTE.text, '600', 'center');
  text(ctx, 'Press ENTER or click to launch', VIEW_W / 2, 452, 14, PALETTE.textDim, '600', 'center');
  text(ctx, 'CLICK OR PRESS ENTER', VIEW_W / 2, 540, 22, PALETTE.gold, '700', 'center');
}

function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const title = game.ship.hull <= 0 ? 'SHIP LOST' : 'ADRIFT';
  const sub = game.ship.hull <= 0
    ? 'The hull gave out among the rocks.'
    : 'The tanks are dry. A rescue tug is on its way.';
  text(ctx, title, VIEW_W / 2, 300, 56, PALETTE.danger, '800', 'center');
  text(ctx, sub, VIEW_W / 2, 342, 18, PALETTE.text, '400', 'center');
  text(ctx, `Discoveries charted: ${game.foundCount}/${TOTAL_DISCOVERIES}`, VIEW_W / 2, 392, 16, PALETTE.gold, '600', 'center');
  text(ctx, 'Press R to fly again', VIEW_W / 2, 440, 16, PALETTE.textDim, '600', 'center');
}

function drawComplete(ctx, game) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'SURVEY COMPLETE', VIEW_W / 2, 220, 56, PALETTE.gold, '800', 'center');
  text(ctx, 'Every wonder of the Meridian Sector is on the chart.', VIEW_W / 2, 262, 18, PALETTE.text, '400', 'center');
  panel(ctx, VIEW_W / 2 - 250, 300, 500, 170);
  text(ctx, `SURVEY RATING  ${game.rating}`, VIEW_W / 2, 342, 24, PALETTE.gold, '800', 'center');
  text(ctx, `Discoveries  ${game.foundCount}/${TOTAL_DISCOVERIES}`, VIEW_W / 2, 382, 16, PALETTE.text, '600', 'center');
  text(ctx, `Finished on SOL ${game.sol}  ·  Fuel left ${Math.round(game.ship.fuel)}  ·  Hull ${Math.round(game.ship.hull)}%`, VIEW_W / 2, 412, 16, PALETTE.text, '600', 'center');
  text(ctx, 'Press R to survey again', VIEW_W / 2, 448, 14, PALETTE.textDim, '600', 'center');
}
