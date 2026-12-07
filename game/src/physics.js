// Aurora Cup — ball physics, possession, passing and shooting.
function makeBall() {
  return { x: VIEW_W / 2, y: VIEW_H / 2, z: 0, vx: 0, vy: 0, vz: 0, owner: null, shooter: null, lastTouch: 0, cool: 0, trail: [] };
}
function makePlayer(team, idx, side) {
  const f = FORMATION[idx];
  const px = side === 0 ? PITCH.x + f.x * PITCH.w : PITCH.x + (1 - f.x) * PITCH.w;
  const py = PITCH.y + f.y * PITCH.h;
  return { team, idx, role: f.role, name: PLAYER_NAMES[team][idx], num: idx + 1,
    x: px, y: py, homeX: px, homeY: py, vx: 0, vy: 0, facing: side === 0 ? 0 : Math.PI,
    stamina: 100, sprinting: false, tackleT: 0, aiT: 0, shootCd: 0 };
}
function goalCenterX(team) { return team === 0 ? PITCH.x + PITCH.w : PITCH.x; }
function ownGoalX(team) { return team === 0 ? PITCH.x : PITCH.x + PITCH.w; }
function goalMouthY() { return { top: VIEW_H / 2 - GOAL.half, bot: VIEW_H / 2 + GOAL.half }; }
function movePlayer(p, dx, dy, dt, wantSprint) {
  const len = Math.hypot(dx, dy);
  let sp = PLAYER_SPEED;
  p.sprinting = false;
  if (wantSprint && len > 0.1 && p.stamina > 8) { sp = SPRINT_SPEED; p.sprinting = true; p.stamina -= 30 * dt; }
  else { p.stamina = Math.min(100, p.stamina + 16 * dt); }
  if (p.stamina <= 0) p.stamina = 0;
  if (len > 0.01) { p.x += (dx / len) * sp * dt; p.y += (dy / len) * sp * dt; p.facing = Math.atan2(dy, dx); }
  p.x = clampNum(p.x, PITCH.x - 30, PITCH.x + PITCH.w + 30);
  p.y = clampNum(p.y, PITCH.y - 30, PITCH.y + PITCH.h + 30);
}
function kickBall(ball, tx, ty, speed, lift) {
  const dx = tx - ball.x, dy = ty - ball.y;
  const len = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / len) * speed; ball.vy = (dy / len) * speed;
  ball.vz = lift || 0; ball.owner = null; ball.cool = 0.35;
  ball.trail.length = 0;
  playKick(Math.min(1, speed / SHOT_SPEED));
}
function passBall(ball, from, mates, rng) {
  let best = null, bestScore = -1e9;
  const fx = Math.cos(from.facing), fy = Math.sin(from.facing);
  for (const m of mates) {
    if (m === from) continue;
    const dx = m.x - from.x, dy = m.y - from.y;
    const d = Math.hypot(dx, dy) || 1;
    const align = (dx * fx + dy * fy) / d;
    const forward = m.team === 0 ? m.x : -m.x;
    const score = align * 2 - d / 400 + forward / 1200 + rng() * 0.15;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  if (!best) return false;
  const lead = 0.25;
  kickBall(ball, best.x + best.vx * lead, best.y + best.vy * lead, PASS_SPEED, 26);
  ball.lastTouch = from.team;
  ball.shooter = from;
  return true;
}
function shootBall(ball, from, rng) {
  const gx = goalCenterX(from.team);
  const spread = (rng() - 0.5) * 150;
  const gy = VIEW_H / 2 + spread;
  const d = Math.hypot(gx - from.x, gy - from.y);
  const lift = clampNum(120 + d * 0.25, 120, 260);
  kickBall(ball, gx, gy, SHOT_SPEED, lift);
  ball.lastTouch = from.team;
  ball.shooter = from;
}
function stepBall(ball, players, dt, rng) {
  if (ball.cool > 0) ball.cool -= dt;
  if (ball.owner) {
    const o = ball.owner;
    ball.x = o.x + Math.cos(o.facing) * 17;
    ball.y = o.y + Math.sin(o.facing) * 17;
    ball.z = 0; ball.vx = 0; ball.vy = 0; ball.vz = 0;
    tryTackle(ball, players, dt, rng);
    return null;
  }
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 10) ball.trail.shift();
  ball.x += ball.vx * dt; ball.y += ball.vy * dt;
  const damp = Math.pow(0.42, dt);
  ball.vx *= damp; ball.vy *= damp;
  if (ball.z > 0 || ball.vz > 0) {
    ball.vz -= 950 * dt; ball.z += ball.vz * dt;
    if (ball.z <= 0) { ball.z = 0; if (Math.abs(ball.vz) > 60) playBounce(); ball.vz = Math.abs(ball.vz) > 60 ? -ball.vz * 0.45 : 0; }
  }
  const m = goalMouthY();
  const inMouth = ball.y > m.top && ball.y < m.bot;
  if (ball.x < PITCH.x - GOAL.depth && inMouth && ball.z < GOAL.bar) return 'goal-away';
  if (ball.x > PITCH.x + PITCH.w + GOAL.depth && inMouth && ball.z < GOAL.bar) return 'goal-home';
  if (ball.x < PITCH.x - GOAL.depth) { ball.x = PITCH.x - GOAL.depth; ball.vx = Math.abs(ball.vx) * 0.5; }
  if (ball.x > PITCH.x + PITCH.w + GOAL.depth) { ball.x = PITCH.x + PITCH.w + GOAL.depth; ball.vx = -Math.abs(ball.vx) * 0.5; }
  if (ball.y < PITCH.y - 26) { ball.y = PITCH.y - 26; ball.vy = Math.abs(ball.vy) * 0.5; }
  if (ball.y > PITCH.y + PITCH.h + 26) { ball.y = PITCH.y + PITCH.h + 26; ball.vy = -Math.abs(ball.vy) * 0.5; }
  tryGoalkeeperSave(ball, players, rng);
  tryPickup(ball, players);
  return null;
}
function tryPickup(ball, players) {
  if (ball.cool > 0 || ball.z > 26) return;
  let best = null, bestD = 1e9;
  for (const p of players) {
    const r = p.role === 'GK' ? 36 : 26;
    const d = dist2(p.x, p.y, ball.x, ball.y);
    if (d < r * r && d < bestD) { bestD = d; best = p; }
  }
  if (best) { ball.owner = best; ball.lastTouch = best.team; ball.vx = 0; ball.vy = 0; ball.vz = 0; if (best.role === 'GK') best.shootCd = 1.0; }
}
function tryTackle(ball, players, dt, rng) {
  const o = ball.owner; if (!o) return;
  for (const p of players) {
    if (p.team === o.team || p === o) continue;
    if (dist2(p.x, p.y, o.x, o.y) < 22 * 22) {
      p.tackleT += dt;
      if (p.tackleT > 0.32) {
        p.tackleT = 0;
        if (rng() < 0.75) { ball.owner = p; ball.lastTouch = p.team; ball.cool = 0.3; }
      }
    } else { p.tackleT = 0; }
  }
}
function separatePlayers(players) {
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i], b = players[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy), min = PLAYER_R * 2 - 2;
      if (d > 0.01 && d < min) {
        const push = (min - d) / 2, nx = dx / d, ny = dy / d;
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
      }
    }
  }
}
function tryGoalkeeperSave(ball, players, rng) {
  if (ball.owner || ball.cool > 0 || ball.z > 50) return;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed < 240) return;
  for (const gk of players) {
    if (gk.role !== 'GK') continue;
    const towardOwn = gk.team === 0 ? ball.vx < 0 : ball.vx > 0;
    if (!towardOwn) continue;
    if (dist2(gk.x, gk.y, ball.x, ball.y) < 48 * 48) {
      ball.vx = -ball.vx * 0.4;
      ball.vy = (rng() - 0.5) * 320;
      ball.vz = 130;
      ball.cool = 0.35;
      ball.lastTouch = gk.team;
      playBounce();
      return;
    }
  }
}
