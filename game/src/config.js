// Starfall Survey — tuning and world data. One job: every number and name
// the game balances on, so a tweak never means hunting through logic.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 2400;
export const WORLD_H = 1600;

// Ship and flight model.
export const SHIP = {
  radius: 14,
  turnRate: 3.4, // radians per second
  thrustAccel: 170, // world units per second squared
  maxSpeed: 300,
  drag: 0.12, // per second, gentle drift so thrust stays visible
  brake: 2.2, // velocity damping per second while braking
  burnPerSecond: 2.4, // fuel burned while the main engine fires
  startFuel: 100,
  maxFuel: 100,
  maxHull: 100,
  scanRange: 170, // distance from a body's edge inside which scanning works
  scanSeconds: 1.6,
};

// Mission clock: one sol is 90 real seconds. Survey rating is set by sols used.
export const SOL_SECONDS = 90;
export const RATING_SOLS = { S: 3, A: 4, B: 6 }; // at or under: S, A, B, else C

// Colours of the fiction: deep space, gold instruments, one accent per world.
export const PALETTE = {
  spaceTop: '#050914',
  spaceBottom: '#0a1230',
  panel: 'rgba(8, 14, 34, 0.82)',
  panelEdge: 'rgba(120, 170, 255, 0.35)',
  gold: '#ffd94d',
  goldDim: 'rgba(255, 217, 77, 0.55)',
  text: '#e8f0ff',
  textDim: '#9db4dd',
  danger: '#ff6b5e',
  good: '#7dffa8',
  scanRing: '#7de3ff',
};

// Planets and sites. `discovery` is what a scan reveals; `effect` is how the
// find changes the next move. `hidden` bodies appear only after their trigger.
export const BODIES = [
  {
    id: 'port', kind: 'station', name: 'PORT MERIDIAN', x: 300, y: 800, r: 40,
    colours: ['#c8d2e0', '#7d8aa0', '#ffd94d'],
    blurb: 'Home station. Refuel here.',
    discovery: null, // the start point is already known
  },
  {
    id: 'vesper', kind: 'planet', name: 'VESPER', x: 560, y: 430, r: 46,
    colours: ['#c96a4a', '#8a3d2c', '#e8a06a'],
    blurb: 'Rust-red rock world, thin air.',
    discovery: { title: 'Crystal Caverns', text: 'Singing quartz caves under Vesper’s dust.', effect: 'none' },
  },
  {
    id: 'thalassa', kind: 'planet', name: 'THALASSA', x: 1080, y: 320, r: 58,
    colours: ['#3a7bd5', '#1c4d8f', '#7de3ff'],
    blurb: 'Endless ocean, no land at all.',
    discovery: { title: 'Abyssal Vents', text: 'Hot vents on the ocean floor feed strange kelp.', effect: 'none' },
  },
  {
    id: 'kestrel', kind: 'planet', name: 'KESTREL', x: 1680, y: 520, r: 84,
    colours: ['#d8b06a', '#a87c3f', '#f2d89a'],
    blurb: 'Banded gas giant with a bright ring.',
    discovery: { title: 'Helium-3 Clouds', text: 'Rich He-3 in the upper clouds. Engines burn 30% cleaner from now on.', effect: 'efficientBurn' },
  },
  {
    id: 'pyra', kind: 'planet', name: 'PYRA', x: 1380, y: 1180, r: 52,
    colours: ['#d84a2a', '#7a1e10', '#ffb14d'],
    blurb: 'Volcanic world, rivers of lava.',
    discovery: { title: 'Magma Forges', text: 'Natural foundries. The old charts never mentioned them.', effect: 'none' },
  },
  {
    id: 'glacies', kind: 'planet', name: 'GLACIES', x: 720, y: 1300, r: 50,
    colours: ['#cfe8ff', '#8fb8dd', '#ffffff'],
    blurb: 'Ice world, white to the horizon.',
    discovery: { title: 'Subsurface Ocean', text: 'Liquid water sleeps under 40 km of ice.', effect: 'none' },
  },
  {
    id: 'umbra', kind: 'planet', name: 'UMBRA', x: 2080, y: 1260, r: 44,
    colours: ['#5a5470', '#2e2a44', '#9d8fd0'],
    blurb: 'Dark world at the map’s far edge.',
    discovery: { title: 'Ancient Beacon', text: 'A beacon older than the station. It points at a small moon nearby.', effect: 'revealLumen' },
  },
  {
    id: 'lumen', kind: 'moon', name: 'LUMEN', x: 2220, y: 980, r: 22, hidden: true,
    colours: ['#e8e0c8', '#a89a78', '#fff6d8'],
    blurb: 'A moon the beacon was pointing at.',
    discovery: { title: 'Beacon Archive', text: 'Star charts of a vanished survey, still readable.', effect: 'none' },
  },
  {
    id: 'halcyon', kind: 'derelict', name: 'ISV HALCYON', x: 1920, y: 900, r: 30,
    colours: ['#9aa4b8', '#5d6678', '#ffd94d'],
    blurb: 'A derelict survey ship, dark for decades.',
    discovery: { title: 'Salvage Cache', text: 'Sealed fuel drums in the cargo hold. +30 fuel.', effect: 'salvageFuel' },
  },
  {
    id: 'belt', kind: 'belt', name: 'THE SHATTERED BELT', x: 1240, y: 820, r: 90,
    colours: ['#b8a88f', '#7a6a55', '#e8d8b8'],
    blurb: 'A broken planet’s bones, drifting.',
    discovery: { title: 'Nickel-Iron Lode', text: 'The richest ore field in the sector.', effect: 'none' },
  },
  {
    id: 'ilya', kind: 'comet', name: 'COMET ILYA', x: 900, y: 950, r: 18,
    colours: ['#bfe8ff', '#6aa8d8', '#ffffff'],
    blurb: 'A comet on a slow loop through the sector.',
    discovery: { title: 'Comet Ice', text: 'Pure water ice, older than the planets.', effect: 'none' },
  },
];

// Drifting rocks that can dent the hull.
export const ASTEROID_COUNT = 26;
export const ASTEROID_SPEED = 14;

// How many discoveries the survey needs for a complete chart.
export const TOTAL_DISCOVERIES = BODIES.filter((b) => b.discovery).length;
