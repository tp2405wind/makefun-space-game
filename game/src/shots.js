import { flight, station, step } from './config.js';
import { advance, createWorld, distance, moveAsteroids, nearStation, scanSite, steer } from './world.js';

function autopilot(world) {
  const { ship } = world;
  const scanning = scanSite(world);
  if (scanning) return { ...steer(ship, scanning), scan: true };
  if (ship.fuel < 35 || (ship.fuel < 95 && nearStation(ship))) {
    return steer(ship, station);
  }
  const pending = world.sites.filter(site => !site.charted);
  const target = world.charted
    ? pending.reduce((nearest, site) => distance(ship, site) < distance(ship, nearest) ? site : nearest)
    : pending[0];
  // Approach the last two sites more slowly with the loaded survey ship.
  return steer(ship, target, pending.length <= 2 ? 90 : flight.topSpeed);
}

export const shotNames = ['start', 'play', 'survey', 'end'];

export function stageShot(name, seed) {
  const world = createWorld(seed);
  if (name === 'start') {
    for (let tick = 0; tick < 5 / step; tick++) moveAsteroids(world);
    return { world, screen: 'title', best: 0 };
  }
  const limit = (name === 'play' ? 20 : 600) / step;
  let firstDiscovery = null;
  while (world.ticks < limit && !world.result) {
    advance(world, autopilot(world));
    if (world.charted && firstDiscovery === null) firstDiscovery = world.ticks;
    if (name === 'survey' && firstDiscovery !== null && world.ticks >= firstDiscovery + 4 / step) break;
  }
  return { world, screen: world.result ?? 'play', best: world.result ? world.credits : null };
}
