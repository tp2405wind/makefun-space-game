import { colors as c, flight, font, height, station, step, width } from './config.js';
import { seededRandom } from './random.js';
import { elapsed, nearStation } from './world.js';

const random = seededRandom(183);
const stars = Array.from({ length: 160 }, () => ({
  x: random() * width, y: random() * height, light: 0.18 + random() * 0.68,
  size: 0.65 + random() ** 3 * 1.7,
}));
const tau = Math.PI * 2;

function text(g, value, x, y, size, color = c.text, align = 'left', weight = 500) {
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(value, x, y);
}

function circle(g, x, y, radius, stroke, fill, lineWidth = 1) {
  g.beginPath();
  g.arc(x, y, radius, 0, tau);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lineWidth;
    g.stroke();
  }
}

function line(g, points, color, weight = 1) {
  g.beginPath();
  g.moveTo(...points[0]);
  for (const point of points.slice(1)) g.lineTo(...point);
  g.strokeStyle = color;
  g.lineWidth = weight;
  g.stroke();
}

function panel(g, x, y, w, h, accent = c.cyan) {
  g.fillStyle = c.panel;
  g.fillRect(x, y, w, h);
  g.strokeStyle = c.border;
  g.lineWidth = 1;
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  g.fillStyle = accent;
  g.fillRect(x, y, 3, h);
}

function drawMap(g) {
  g.fillStyle = c.space;
  g.fillRect(0, 0, width, height);
  const nebula = g.createRadialGradient(590, 390, 30, 590, 390, 750);
  nebula.addColorStop(0, '#192c51');
  nebula.addColorStop(0.53, '#111d36');
  nebula.addColorStop(1, '#070a1400');
  g.fillStyle = nebula;
  g.fillRect(0, 0, width, height);
  for (let x = 40; x < width; x += 40) line(g, [[x + 0.5, 64], [x + 0.5, height]], '#607daa14');
  for (let y = 80; y < height; y += 40) line(g, [[0, y + 0.5], [width, y + 0.5]], '#607daa14');
  for (const radius of [145, 271, 429, 558]) circle(g, station.x, station.y, radius, '#7b9bcc30');
  for (const star of stars) {
    g.globalAlpha = star.light;
    circle(g, star.x, star.y, star.size, null, c.star);
  }
  g.globalAlpha = 1;
  line(g, [[20, 106], [20, 81], [46, 81]], '#7fd4ff60');
  line(g, [[1234, 81], [1260, 81], [1260, 106]], '#7fd4ff60');
}

function drawStation(g, world, showName) {
  const { x, y, radius, name } = station;
  const docked = nearStation(world.ship);
  g.setLineDash([3, 7]);
  circle(g, x, y, radius + flight.dockReach, docked ? '#f2c94caa' : '#f2c94c55');
  g.setLineDash([]);
  circle(g, x, y, radius + 8, '#f2c94c50');
  circle(g, x, y, radius, c.hull, '#252333', 2);
  line(g, [[x - 35, y], [x + 35, y]], '#f2c94c90', 2);
  line(g, [[x, y - 35], [x, y + 35]], '#f2c94c90', 2);
  circle(g, x, y, 10, c.hull, '#b59033');
  circle(g, x, y, 4, null, c.hull);
  if (showName) {
    text(g, name, x, y - 61, 17, c.hull, 'center', 750);
    text(g, docked ? 'REFUELING' : 'FREE REFUEL', x, y + 51, 12, c.hull, 'center', 700);
  }
}

function drawPlanet(g, site) {
  const { x, y, radius, color, charted } = site;
  const glow = g.createRadialGradient(x, y, radius * 0.75, x, y, radius + 24);
  glow.addColorStop(0, color + '62');
  glow.addColorStop(1, color + '00');
  circle(g, x, y, radius + 24, null, glow);
  if (!charted) g.setLineDash([3, 7]);
  circle(g, x, y, radius + 14, charted ? '#59d68a66' : '#7fd4ffb0');
  g.setLineDash([]);
  const surface = g.createRadialGradient(x - radius * 0.44, y - radius * 0.55, 1, x, y, radius * 1.24);
  surface.addColorStop(0, '#f4f1df');
  surface.addColorStop(0.29, color);
  surface.addColorStop(1, '#0d172e');
  circle(g, x, y, radius, color, surface);
  g.save();
  g.clip();
  const terrain = seededRandom(x + y);
  for (let i = 0; i < 8; i++) {
    const dx = (terrain() - 0.5) * radius * 1.9;
    const dy = (terrain() - 0.5) * radius * 1.9;
    g.beginPath();
    g.ellipse(x + dx, y + dy, radius * (0.15 + terrain() * 0.29), radius * 0.15, -0.42, 0, tau);
    g.fillStyle = i % 2 ? '#07152e30' : '#fff1d028';
    g.fill();
  }
  g.restore();
}

function drawPlanetLabels(g, site) {
  const { x, y, radius, name, resource, charted } = site;
  g.save();
  g.shadowColor = c.space;
  g.shadowBlur = 5;
  if (y - radius - 22 < 73) {
    line(g, [[x + radius + 10, y - 4], [x + radius + 29, y - 12]], '#7fd4ff80');
    text(g, name, x + radius + 37, y - 13, 17, charted ? c.muted : c.text, 'left', 750);
  } else {
    text(g, name, x, y - radius - 22, 17, charted ? c.muted : c.text, 'center', 750);
  }
  if (x > 964 && y + radius + 23 > 536) {
    line(g, [[x - radius - 10, y + 9], [x - radius - 35, y + 9], [957, y + 28]], '#7fd4ff80');
    text(g, charted ? '✓ charted' : resource, 949, y + 29, 15, charted ? c.fuel : c.cyan, 'right', 650);
  } else {
    text(g, charted ? '✓ charted' : resource, x, y + radius + 21, 15, charted ? c.fuel : c.cyan, 'center', 650);
  }
  g.restore();
}

function drawRock(g, rock) {
  g.save();
  g.translate(rock.x, rock.y);
  g.rotate(rock.angle);
  g.beginPath();
  for (let i = 0; i < 7; i++) {
    const angle = i * tau / 7;
    const reach = rock.radius * (0.89 + (i % 3) * 0.055);
    const point = [Math.cos(angle) * reach, Math.sin(angle) * reach];
    if (i === 0) g.moveTo(...point);
    else g.lineTo(...point);
  }
  g.closePath();
  g.fillStyle = c.rock;
  g.fill();
  g.strokeStyle = '#a2adc275';
  g.stroke();
  line(g, [[-rock.radius * 0.65, -rock.radius * 0.35], [0, -2], [rock.radius * 0.7, 2]], '#20283f8d', 2);
  g.restore();
}

function drawShip(g, world) {
  const { ship, target, scanning } = world;
  if (target) {
    circle(g, target.x, target.y, 11, c.cyan);
    line(g, [[target.x - 6, target.y], [target.x + 6, target.y]], c.cyan);
    line(g, [[target.x, target.y - 6], [target.x, target.y + 6]], c.cyan);
  }
  if (scanning) {
    const progress = world.scanTicks * step / flight.scanSeconds;
    circle(g, ship.x, ship.y, 30, '#7fd4ff70', '#7fd4ff1a', 2);
    g.beginPath();
    g.arc(ship.x, ship.y, 30, -tau / 4, tau * (progress - 0.25));
    g.lineWidth = 4;
    g.strokeStyle = c.cyan;
    g.stroke();
    panel(g, 466, 684, 348, 30);
    text(g, `Surveying ${scanning.name}... ${Math.floor(progress * 100)}%`, 640, 696, 17, c.cyan, 'center', 750);
  }
  if (ship.hull === 0 || Math.floor(ship.immunity * 10) % 2) return;
  g.save();
  g.translate(ship.x, ship.y);
  g.rotate(ship.angle);
  if (ship.thrust && ship.fuel > 0) {
    g.beginPath();
    g.moveTo(-10, -5);
    g.lineTo(-21 - 11 * ship.thrust, 0);
    g.lineTo(-10, 5);
    g.fillStyle = c.fire;
    g.fill();
  }
  g.beginPath();
  g.moveTo(18, 0);
  g.lineTo(-12, 12);
  g.lineTo(-8, 0);
  g.lineTo(-12, -12);
  g.closePath();
  g.fillStyle = c.ship;
  g.fill();
  g.strokeStyle = '#335379';
  g.lineWidth = 1.5;
  g.stroke();
  line(g, [[-3, 0], [7, 0]], '#329fdb', 4);
  g.restore();
}

function meter(g, label, value, x, color) {
  text(g, label, x, 18, 14, c.muted, 'left', 700);
  text(g, Math.ceil(value), x + 130, 18, 15, color, 'right', 800);
  g.fillStyle = c.track;
  g.fillRect(x, 32, 130, 9);
  g.fillStyle = color;
  g.fillRect(x, 32, value * 1.3, 9);
}

function readout(g, label, value, x) {
  text(g, label, x, 17, 13, c.muted, 'left', 700);
  text(g, value, x, 39, 21, c.text, 'left', 750);
}

function drawHud(g, world) {
  g.fillStyle = '#101727ef';
  g.fillRect(0, 0, width, 64);
  line(g, [[0, 63.5], [width, 63.5]], c.border);
  for (const x of [182, 305, 494, 680, 858, 1060]) line(g, [[x, 12], [x, 51]], c.border);
  text(g, 'DRIFTLIGHT', 20, 24, 23, c.text, 'left', 850);
  text(g, 'KEPLER SYSTEM', 22, 46, 11, c.cyan, 'left', 750);
  readout(g, 'SITES CHARTED', `${world.charted} / 6`, 200);
  meter(g, 'Fuel', world.ship.fuel, 330, world.ship.fuel < flight.lowFuel ? c.danger : c.fuel);
  meter(g, 'Hull', world.ship.hull, 520, c.hull);
  readout(g, 'CARGO', `${world.cargo} units`, 740);
  readout(g, 'CREDITS', `${world.credits} cr`, 900);
  const seconds = Math.floor(elapsed(world));
  readout(g, 'FLIGHT TIME', `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, 1120);
}

function drawLog(g, messages) {
  panel(g, 964, 536, 300, 168);
  text(g, '— DISCOVERY LOG —', 982, 572, 14, c.cyan, 'left', 800);
  line(g, [[982, 584], [1246, 584]], c.border);
  messages.forEach((message, index) => {
    g.font = `${index ? 500 : 650} 12px ${font}`;
    let count = Math.min(42, message.length);
    const excerpt = () => message.slice(0, count) + (count < message.length ? '…' : '');
    while (g.measureText(excerpt()).width > 264) count--;
    text(g, excerpt(), 982, 599 + index * 21, 12, index ? c.log : c.text, 'left', index ? 500 : 650);
  });
}

function drawScreen(g, world, screen, best) {
  const highScore = best === null ? 'Your first survey pays for the fuel.' : `Best haul  •  ${best} credits`;
  const copy = {
    title: ['DRIFTLIGHT', [
      'Chart all 6 sites in the Kepler system and bring the cargo home.',
      'Fly with WASD or arrow keys — or click anywhere to autopilot there.',
      'Hold SPACE near a ringed planet to survey it. Watch your fuel:',
      'Lantern Station, at the centre, refuels you for free.',
      'Asteroids hurt. Surveying pays cargo and credits.',
      highScore,
    ], 'Press Space or click to launch.'],
    pause: ['Paused', ['The asteroids will wait for you.'], 'Press P to resume.'],
    loss: ['Mission failed', [
      `${world.charted} / 6 sites charted.`, `${world.credits} credits earned.`,
    ], 'Press Space or click to try again.'],
    win: ['System charted!', [
      'All 6 sites charted. The Kepler system is yours.',
      `${world.cargo} cargo  •  ${world.credits} credits`, best === null ? '' : highScore,
    ], 'Press Space or click to fly again.'],
  };
  const [title, lines, prompt] = copy[screen];
  const accent = screen === 'win' ? c.fuel : screen === 'loss' ? c.danger : c.cyan;
  const h = 146 + lines.length * 30;
  const top = (height - h) / 2 + 8;
  g.fillStyle = '#070a1444';
  g.fillRect(0, 64, width, height - 64);
  g.save();
  g.shadowColor = '#000a';
  g.shadowBlur = 32;
  panel(g, 300, top, 680, h, accent);
  g.restore();
  text(g, title, 640, top + 48, screen === 'title' ? 49 : 44, screen === 'title' ? c.text : accent, 'center', 850);
  line(g, [[350, top + 83], [930, top + 83]], c.border);
  lines.forEach((value, index) => {
    const highlighted = (screen === 'title' && index === 5) || (screen === 'win' && index === 1);
    text(g, value, 640, top + 105 + index * 30, 17, highlighted ? accent : c.text, 'center', highlighted ? 750 : 500);
  });
  g.fillStyle = '#22334a';
  g.fillRect(408, top + h - 49, 464, 34);
  text(g, prompt, 640, top + h - 31, 16, accent, 'center', 750);
}

export function draw(g, world, screen, best) {
  drawMap(g);
  drawLog(g, world.log);
  drawStation(g, world, screen === 'play' || screen === 'pause');
  for (const rock of world.rocks) drawRock(g, rock);
  for (const site of world.sites) drawPlanet(g, site);
  drawShip(g, world);
  for (const site of world.sites) drawPlanetLabels(g, site);
  drawHud(g, world);
  if (world.ship.fuel < flight.lowFuel && screen === 'play') {
    panel(g, 462, 398, 356, 64, c.danger);
    text(g, 'LOW FUEL', 640, 417, 19, c.danger, 'center', 850);
    text(g, 'Return to Lantern Station to refuel.', 640, 442, 15, c.text, 'center');
  }
  if (screen !== 'play') drawScreen(g, world, screen, best);
}
