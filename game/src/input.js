// Aurora Cup — keyboard and mouse input.
const keysDown = {};
const keysPressed = {};
const mousePos = { x: VIEW_W / 2, y: VIEW_H / 2 };
let mouseClicked = false;
let mouseDownNow = false;
function setupInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (!keysDown[e.code]) keysPressed[e.code] = true;
    keysDown[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
    ensureAudio();
  });
  window.addEventListener('keyup', (e) => { keysDown[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in keysDown) keysDown[k] = false; });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mousePos.x = (e.clientX - r.left) * (VIEW_W / r.width);
    mousePos.y = (e.clientY - r.top) * (VIEW_H / r.height);
  });
  canvas.addEventListener('mousedown', (e) => { mouseClicked = true; mouseDownNow = true; ensureAudio(); });
  canvas.addEventListener('mouseup', () => { mouseDownNow = false; });
}
function isKeyDown(code) { return !!keysDown[code]; }
function wasKeyPressed(code) { return !!keysPressed[code]; }
function moveAxis() {
  let dx = 0, dy = 0;
  if (keysDown.KeyA || keysDown.ArrowLeft) dx -= 1;
  if (keysDown.KeyD || keysDown.ArrowRight) dx += 1;
  if (keysDown.KeyW || keysDown.ArrowUp) dy -= 1;
  if (keysDown.KeyS || keysDown.ArrowDown) dy += 1;
  if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }
  return { dx, dy };
}
function consumeClick() { const c = mouseClicked; mouseClicked = false; return c; }
function endFrameInput() {
  for (const k in keysPressed) delete keysPressed[k];
  mouseClicked = false;
}
