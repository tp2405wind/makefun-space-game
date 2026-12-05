import { asteroid, flight, height, sites, station, step, width } from './config.js';
import { seededRandom } from './random.js';

export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const elapsed = world => world.ticks * step;
export const nearStation = ship => distance(ship, station) <= station.radius + flight.dockReach;
export const scanSite = world => world.sites.find(site =>
  !site.charted && distance(world.ship, site) <= site.radius + flight.scanReach);

export function createWorld(seed) {
  const random = seededRandom(seed);
  const signed = range => (random() * 2 - 1) * range;
  const rocks = Array.from({ length: asteroid.count }, () => {
    const bearing = random() * Math.PI * 2;
    const orbit = asteroid.orbitStart + random() * asteroid.orbitSpan;
    return {
      x: station.x + Math.cos(bearing) * orbit,
      y: station.y + Math.sin(bearing) * orbit * asteroid.flatten,
      vx: signed(asteroid.drift), vy: signed(asteroid.drift),
      radius: asteroid.minRadius + random() * asteroid.radiusSpan,
      spin: signed(asteroid.spin), angle: random() * Math.PI * 2,
    };
  });
  return {
    ship: {
      x: station.x, y: station.y + flight.launchOffset, vx: 0, vy: 0,
      fuel: flight.fuelCapacity, hull: flight.hullCapacity, angle: -Math.PI / 2,
      immunity: 0, thrust: 0,
    },
    rocks, sites: sites.map(site => ({ ...site, charted: false })),
    ticks: 0, charted: 0, cargo: 0, credits: 0, scanTicks: 0,
    scanning: null, target: null, result: null, discovery: '',
    log: ['Launched from Lantern Station. Survey all 6 sites.'],
  };
}

function record(world, message) {
  world.log.unshift(message);
  world.log.length = Math.min(world.log.length, 5);
}

export function moveAsteroids(world) {
  const margin = asteroid.margin;
  const wrap = (position, size) =>
    (position + margin + size + 2 * margin) % (size + 2 * margin) - margin;
  for (const rock of world.rocks) {
    rock.x = wrap(rock.x + rock.vx * step, width);
    rock.y = wrap(rock.y + rock.vy * step, height);
    rock.angle += rock.spin * step;
  }
}

export function steer(ship, target, speed = flight.topSpeed) {
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const range = Math.hypot(dx, dy);
  const desired = Math.min(speed, Math.sqrt(flight.acceleration * range), range * 3);
  if (range === 0) return { x: -ship.vx / 55, y: -ship.vy / 55 };
  return { x: (dx / range * desired - ship.vx) / 55,
    y: (dy / range * desired - ship.vy) / 55 };
}

function fly(world, controls) {
  const ship = world.ship;
  let { x, y } = controls;
  if (world.target && distance(ship, world.target) < flight.targetReach) world.target = null;
  if (!x && !y && world.target) ({ x, y } = steer(ship, world.target));
  const magnitude = Math.hypot(x, y);
  ship.thrust = ship.fuel > 0 ? Math.min(magnitude, 1) : 0;
  if (ship.thrust) {
    const impulse = flight.acceleration * step * ship.thrust / magnitude;
    ship.vx += x * impulse;
    ship.vy += y * impulse;
    ship.fuel = Math.max(0, ship.fuel - flight.burn * ship.thrust * step);
  } else {
    ship.vx *= flight.drag ** step;
    ship.vy *= flight.drag ** step;
  }
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > flight.topSpeed) {
    ship.vx *= flight.topSpeed / speed;
    ship.vy *= flight.topSpeed / speed;
  }
  ship.x += ship.vx * step;
  ship.y += ship.vy * step;
  const edge = flight.shipRadius;
  if (ship.x < edge || ship.x > width - edge) {
    ship.x = Math.max(edge, Math.min(width - edge, ship.x));
    ship.vx *= -flight.bounce;
  }
  if (ship.y < edge || ship.y > height - edge) {
    ship.y = Math.max(edge, Math.min(height - edge, ship.y));
    ship.vy *= -flight.bounce;
  }
  if (speed > 0.01) ship.angle = Math.atan2(ship.vy, ship.vx);
}

function collide(world) {
  const { ship } = world;
  ship.immunity = Math.max(0, ship.immunity - step);
  if (ship.immunity > 0) return;
  for (const rock of world.rocks) {
    if (distance(ship, rock) >= rock.radius + flight.shipRadius) continue;
    const direction = Math.atan2(ship.y - rock.y, ship.x - rock.x);
    ship.hull = Math.max(0, ship.hull - asteroid.damage);
    ship.immunity = asteroid.invincible;
    ship.vx = Math.cos(direction) * asteroid.knockback;
    ship.vy = Math.sin(direction) * asteroid.knockback;
    ship.angle = direction;
    record(world, 'Hull hit! Asteroid impact (-18 hull).');
    break;
  }
}

function survey(world, held) {
  const site = held && world.ship.fuel > 0 ? scanSite(world) : null;
  if (site !== world.scanning) world.scanTicks = 0;
  world.scanning = site;
  if (!site || ++world.scanTicks * step < flight.scanSeconds) return;
  site.charted = true;
  world.charted++;
  world.cargo += site.cargo;
  world.credits += site.credits;
  world.discovery = `Found: ${site.cargo} ${site.resource} at ${site.name} (+${site.credits} cr).`;
  record(world, world.discovery);
  world.scanning = null;
  world.scanTicks = 0;
  if (world.charted === world.sites.length) {
    const bonus = Math.max(0, flight.timeBonus - Math.floor(elapsed(world)));
    world.credits += bonus;
    record(world, `All 6 sites charted! Time bonus +${bonus} cr.`);
    world.result = 'win';
  }
}

export function advance(world, controls) {
  if (world.result) return;
  world.ticks++;
  moveAsteroids(world);
  fly(world, controls);
  collide(world);
  const { ship } = world;
  if (ship.hull === 0) {
    record(world, 'Ship destroyed. Mission failed.');
    world.result = 'loss';
  } else if (nearStation(ship)) {
    ship.fuel = Math.min(flight.fuelCapacity, ship.fuel + flight.refill * step);
  } else if (ship.fuel === 0 && Math.hypot(ship.vx, ship.vy) < flight.driftLimit) {
    record(world, 'Out of fuel, adrift. Mission failed.');
    world.result = 'loss';
  }
  if (!world.result) survey(world, controls.scan);
}
