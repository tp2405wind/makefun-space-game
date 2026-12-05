import { bestKey, height, maxFrame, step, width } from './config.js';
import { connectInput } from './input.js';
import { draw } from './render.js';
import { shotNames, stageShot } from './shots.js';
import { advance, createWorld, moveAsteroids } from './world.js';

const canvas = document.querySelector('canvas');
const context = canvas.getContext('2d');
const status = document.querySelector('#status');
const params = new URLSearchParams(location.search);
const seed = params.has('seed') ? Number(params.get('seed')) >>> 0 : 1;
const shot = params.get('shot');
let world = createWorld(seed);
let screen = 'title';
let best = null;
let previous = null;
let carry = 0;
let scale = 1;
let offsetX = 0;
let offsetY = 0;

function paint() {
  const pixelRatio = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * pixelRatio);
  const h = Math.round(canvas.clientHeight * pixelRatio);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  scale = Math.min(w / width, h / height) || 1;
  offsetX = (w - width * scale) / 2;
  offsetY = (h - height * scale) / 2;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, w, h);
  context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  draw(context, world, screen, best);
}

function changeScreen(next) {
  screen = next;
  carry = 0;
  previous = null;
  status.textContent = {
    title: 'Driftlight. Press Space or click to launch.',
    play: 'Mission in progress. Survey all six sites.',
    pause: 'Paused. Press P to resume.',
    loss: 'Mission failed. Press Space or click to try again.',
    win: 'System charted! Press Space or click to fly again.',
  }[next];
}

function act(action, event) {
  if ((action === 'launch' || action === 'click') && ['title', 'win', 'loss'].includes(screen)) {
    world = createWorld(seed);
    changeScreen('play');
  } else if (screen === 'play' && (action === 'pause' || action === 'hide')) {
    changeScreen('pause');
  } else if (screen === 'pause' && action === 'pause') {
    changeScreen('play');
  } else if (screen === 'play' && action === 'click') {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * canvas.width / rect.width - offsetX) / scale;
    const y = ((event.clientY - rect.top) * canvas.height / rect.height - offsetY) / scale;
    if (x >= 0 && x <= width && y >= 0 && y <= height) world.target = { x, y };
  }
}

function finish() {
  if (best === null || world.credits > best) {
    best = world.credits;
    try { localStorage.setItem(bestKey, String(best)); } catch { /* Storage may be unavailable. */ }
  }
  const discovery = world.discovery;
  changeScreen(world.result);
  if (world.result === 'win') status.textContent = `${discovery} ${status.textContent}`;
}

function startGame() {
  try {
    const stored = localStorage.getItem(bestKey);
    if (stored !== null && /^\d+$/.test(stored)) best = Number(stored);
  } catch { /* The game can run without persistent storage. */ }
  const controls = connectInput(canvas, act);
  changeScreen('title');
  function frame(now) {
    if (previous !== null) carry += Math.min((now - previous) / 1000, maxFrame);
    previous = now;
    while (carry >= step) {
      carry -= step;
      if (screen === 'title') moveAsteroids(world);
      if (screen !== 'play') continue;
      const oldDiscovery = world.discovery;
      advance(world, controls());
      if (oldDiscovery !== world.discovery) status.textContent = world.discovery;
      if (world.result) finish();
    }
    paint();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shotNames.includes(shot)) {
  ({ world, screen, best } = stageShot(shot, seed));
  changeScreen(screen);
  paint();
  requestAnimationFrame(() => {
    paint();
    window.shotReady = true;
  });
} else {
  startGame();
}
