const directions = new Map([
  ['KeyA', [-1, 0]], ['ArrowLeft', [-1, 0]],
  ['KeyD', [1, 0]], ['ArrowRight', [1, 0]],
  ['KeyW', [0, -1]], ['ArrowUp', [0, -1]],
  ['KeyS', [0, 1]], ['ArrowDown', [0, 1]],
]);

export function connectInput(canvas, onAction) {
  const keys = new Set();
  window.addEventListener('keydown', event => {
    const { code } = event;
    if (directions.has(code) || ['Space', 'KeyP', 'Escape'].includes(code)) {
      event.preventDefault();
      keys.add(code);
      if (!event.repeat && code === 'Space') onAction('launch');
      if (!event.repeat && (code === 'KeyP' || code === 'Escape')) onAction('pause');
    }
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      keys.clear();
      onAction('hide');
    }
  });
  canvas.addEventListener('click', event => onAction('click', event));
  return () => {
    let x = 0;
    let y = 0;
    for (const code of keys) {
      const direction = directions.get(code);
      if (direction) {
        x += direction[0];
        y += direction[1];
      }
    }
    return { x: Math.sign(x), y: Math.sign(y), scan: keys.has('Space') };
  };
}
