// Aurora Cup — team AI: pressing, support runs, goalkeeping.
function nearestTo(players, team, x, y, exclude) {
  let best = null, bestD = 1e18;
  for (const p of players) {
    if (p.team !== team || p === exclude || p.role === 'GK') continue;
    const d = dist2(p.x, p.y, x, y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}
function steerPlayer(p, tx, ty, dt, sprint) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 6) { movePlayer(p, 0, 0, dt, false); return; }
  movePlayer(p, dx / d, dy / d, dt, sprint && d > 60);
}
function formationSpot(p, ball, attackDir) {
  const lean = clampNum((ball.x - VIEW_W / 2) / (VIEW_W / 2), -1, 1) * 0.35;
  const sx = p.homeX + attackDir * lean * 190;
  const sy = p.homeY + clampNum((ball.y - VIEW_H / 2) / (VIEW_H / 2), -1, 1) * 70;
  return { x: sx, y: sy };
}
function goalkeeperSpot(p, ball) {
  const gx = ownGoalX(p.team) + (p.team === 0 ? 26 : -26);
  const gy = VIEW_H / 2 + clampNum(ball.y - VIEW_H / 2, -110, 110) * 0.55;
  const distBall = Math.hypot(ball.x - gx, ball.y - gy);
  if ((!ball.owner || ball.owner.team !== p.team) && distBall < 130 && ball.z < 40) {
    return { x: ball.x, y: ball.y, rush: true };
  }
  return { x: gx, y: gy, rush: false };
}
function aiDecideWithBall(p, ball, players, dt, rng) {
  p.shootCd -= dt;
  if (p.role === 'GK') {
    if (p.shootCd <= 0) {
      const mates = players.filter((q) => q.team === p.team && q.role !== 'GK');
      passBall(ball, p, mates, rng);
      p.shootCd = 2.2;
    }
    return;
  }
  const gx = goalCenterX(p.team);
  const dGoal = Math.hypot(gx - p.x, VIEW_H / 2 - p.y);
  const presser = nearestTo(players, 1 - p.team, p.x, p.y, null);
  const pressed = presser && dist2(presser.x, presser.y, p.x, p.y) < 42 * 42;
  if (dGoal < 260 && p.shootCd <= 0 && rng() < dt * 0.7) { shootBall(ball, p, rng); p.shootCd = 3.0; return; }
  if (pressed && rng() < dt * 2.2) {
    const mates = players.filter((q) => q.team === p.team);
    if (passBall(ball, p, mates, rng)) { p.shootCd = 1.2; return; }
  }
  const dir = p.team === 0 ? 1 : -1;
  steerPlayer(p, p.x + dir * 120, VIEW_H / 2 + (p.y - VIEW_H / 2) * 0.4, dt, true);
}
function stepTeamAI(p, ball, players, controlled, dt, rng) {
  if (p === controlled) return;
  const dir = p.team === 0 ? 1 : -1;
  if (ball.owner === p) { aiDecideWithBall(p, ball, players, dt, rng); return; }
  if (p.role === 'GK') {
    const s = goalkeeperSpot(p, ball);
    steerPlayer(p, s.x, s.y, dt, s.rush);
    return;
  }
  const ownerTeam = ball.owner ? ball.owner.team : -1;
  if (ownerTeam === p.team) {
    const spot = formationSpot(p, ball, dir);
    steerPlayer(p, spot.x, spot.y, dt, false);
    return;
  }
  const chaser = nearestTo(players, p.team, ball.x, ball.y, null);
  if (p === chaser) { steerPlayer(p, ball.x, ball.y, dt, true); return; }
  if (ball.owner) {
    const spot = formationSpot(p, ball, -dir);
    steerPlayer(p, spot.x, spot.y, dt, false);
  } else {
    steerPlayer(p, ball.x + (p.homeX - ball.x) * 0.25, ball.y + (p.homeY - ball.y) * 0.25, dt, false);
  }
}
function stepAllAI(state, dt) {
  for (const p of state.players) stepTeamAI(p, state.ball, state.players, state.controlled, dt, state.rng);
}
