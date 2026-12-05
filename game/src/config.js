export const width = 1280;
export const height = 720;
export const step = 1 / 60;
export const maxFrame = 0.25;
export const bestKey = 'driftlight.best';
export const font = 'system-ui, sans-serif';
export const station = { name: 'Lantern Station', x: 640, y: 360, radius: 26 };

export const colors = {
  space: '#070a14', star: '#dfe8ff', panel: '#121828', border: '#2a3550',
  text: '#eef1f5', muted: '#93a0b8', cyan: '#7fd4ff', fuel: '#59d68a',
  danger: '#ff5a4e', hull: '#f2c94c', ship: '#e8ecf4', fire: '#ffb347',
  log: '#a9c6e8', rock: '#6b7280', track: '#1c2436',
};

export const sites = [
  ['Vesta Reef', 'Titanium', 40, 120, 1050, 150, 34, '#c98f5f'],
  ["Kepler's Tear", 'Helium-3', 30, 180, 220, 130, 30, '#7fd4ff'],
  ['The Quiet Garden', 'Xenoflora', 25, 220, 150, 560, 30, '#8fe08a'],
  ['Rust Harbor', 'Salvage', 55, 90, 640, 90, 36, '#d8b25a'],
  ['Ember Deep', 'Plasma ore', 35, 160, 1090, 520, 32, '#ff7a59'],
  ['Hollow Moon', 'Water ice', 45, 110, 640, 620, 34, '#cfd8e3'],
].map(([name, resource, cargo, credits, x, y, radius, color]) =>
  ({ name, resource, cargo, credits, x, y, radius, color }));

export const flight = {
  acceleration: 320, topSpeed: 200, drag: 0.55, burn: 3.2, shipRadius: 14,
  fuelCapacity: 100, hullCapacity: 100, launchOffset: 90, bounce: 0.5,
  dockReach: 46, refill: 22, lowFuel: 25, driftLimit: 4, targetReach: 24,
  scanReach: 52, scanSeconds: 2.5, timeBonus: 600,
};

export const asteroid = {
  count: 7, orbitStart: 90, orbitSpan: 420, flatten: 0.8, drift: 13,
  minRadius: 10, radiusSpan: 16, spin: 0.6, margin: 30,
  damage: 18, invincible: 1.5, knockback: 180,
};
