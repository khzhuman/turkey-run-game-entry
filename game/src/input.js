// input.js — one job: keyboard + mouse, nothing else.
// Consumes keys as edge-triggered presses so the game loop never misses one.
export function createInput(canvas) {
  const pressed = new Set(); // keys pressed since last poll, cleared by take()
  const held = new Set();
  let mouse = null; // {x, y} of the last click, cleared by takeClick()

  function keyName(e) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
    return k;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if (!e.repeat) pressed.add(k);
    held.add(k);
  });
  window.addEventListener('keyup', (e) => held.delete(keyName(e)));
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse = {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  });

  return {
    take(key) {
      const hit = pressed.has(key);
      if (hit) pressed.delete(key);
      return hit;
    },
    isHeld(key) { return held.has(key); },
    takeClick() {
      const c = mouse;
      mouse = null;
      return c;
    },
    // drain everything (used when switching screens so stale presses do nothing)
    flush() { pressed.clear(); mouse = null; },
  };
}
