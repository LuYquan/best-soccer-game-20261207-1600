// Aurora Cup — game loop, player control, screen flow.
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createMatch();
let lastT = 0;
let elapsed = 0;
setupInput(canvas);
function startMatch() {
  const fresh = createMatch();
  fresh.matchNo = state.matchNo + 1;
  fresh.rng = mulberry32(20261207 + fresh.matchNo);
  Object.assign(state, fresh);
  state.phase = 'play';
  resetPositions(state, 0);
  playWhistle(1);
}
function switchControlled() {
  const mates = state.players.filter((p) => p.team === 0 && p.role !== 'GK');
  mates.sort((a, b) => dist2(a.x, a.y, state.ball.x, state.ball.y) - dist2(b.x, b.y, state.ball.x, state.ball.y));
  const cur = mates.indexOf(state.controlled);
  state.controlled = mates[(cur + 1) % mates.length];
  playClick();
}
function handlePlayInput(dt) {
  const p = state.controlled;
  const ax = moveAxis();
  movePlayer(p, ax.dx, ax.dy, dt, isKeyDown('ShiftLeft') || isKeyDown('ShiftRight'));
  if (state.ball.owner === p) {
    if (wasKeyPressed('Space')) {
      const mates = state.players.filter((q) => q.team === 0);
      passBall(state.ball, p, mates, state.rng);
    }
    if (wasKeyPressed('KeyX')) shootBall(state.ball, p, state.rng);
    if (consumeClick()) {
      const d = Math.hypot(goalCenterX(0) - p.x, VIEW_H / 2 - p.y);
      if (Math.hypot(mousePos.x - p.x, mousePos.y - p.y) > 60) {
        kickBall(state.ball, mousePos.x, mousePos.y, SHOT_SPEED * 0.85, clampNum(100 + d * 0.2, 100, 240));
        state.ball.lastTouch = 0; state.ball.shooter = p;
      }
    }
  } else if (consumeClick()) {
    state.controlled = nearestTo(state.players, 0, mousePos.x, mousePos.y, null) || p;
  }
  if (wasKeyPressed('Tab')) switchControlled();
}
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, lastT ? (ts - lastT) / 1000 : 0.016);
  lastT = ts; elapsed += dt;
  if (state.phase === 'menu') {
    if (wasKeyPressed('Enter') || consumeClick()) startMatch();
  } else if (state.phase === 'full') {
    if (wasKeyPressed('KeyR')) startMatch();
    if (wasKeyPressed('KeyM')) { const m = createMatch(); m.matchNo = state.matchNo; Object.assign(state, m); }
  } else if (state.phase === 'play') {
    handlePlayInput(dt);
    stepMatch(state, dt);
  } else {
    stepMatch(state, dt);
  }
  drawGame(ctx, state, elapsed);
  endFrameInput();
}
window.__soccer = {
  state,
  start: startMatch,
  setBall(x, y, vx, vy, lift) {
    const b = state.ball;
    b.owner = null; b.x = x; b.y = y; b.z = 0; b.vx = vx || 0; b.vy = vy || 0; b.vz = lift || 0; b.cool = 0;
  },
  setClock(seconds) { state.clock = seconds; },
  giveBallTo(team, idx) {
    const p = state.players.find((q) => q.team === team && q.idx === idx);
    state.ball.owner = p || null;
    if (p) { state.ball.x = p.x; state.ball.y = p.y; }
  },
  scoreGoal(team) { onGoal(state, team); },
};
requestAnimationFrame(frame);
