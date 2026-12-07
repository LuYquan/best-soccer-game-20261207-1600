// Aurora Cup — all drawing: pitch, players, ball, crowd, HUD.
function drawPitch(ctx, state, t) {
  ctx.fillStyle = '#0d5c2e';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) continue;
    ctx.fillStyle = '#0f6a35';
    ctx.fillRect(PITCH.x + (i * PITCH.w) / 8, PITCH.y, PITCH.w / 8, PITCH.h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath(); ctx.moveTo(VIEW_W / 2, PITCH.y); ctx.lineTo(VIEW_W / 2, PITCH.y + PITCH.h); ctx.stroke();
  ctx.beginPath(); ctx.arc(VIEW_W / 2, VIEW_H / 2, 72, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(VIEW_W / 2, VIEW_H / 2, 5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  for (const side of [0, 1]) {
    const bx = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(bx, bx + dir * 150), VIEW_H / 2 - 150, 150, 300);
    ctx.strokeRect(Math.min(bx, bx + dir * 56), VIEW_H / 2 - 84, 56, 168);
    ctx.beginPath(); ctx.arc(bx, VIEW_H / 2, 8, 0, Math.PI * 2); ctx.stroke();
  }
}
function drawGoals(ctx) {
  const m = goalMouthY();
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x - GOAL.depth : PITCH.x + PITCH.w;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(Math.min(gx, PITCH.x + (side === 0 ? 0 : PITCH.w)), m.top, GOAL.depth, m.bot - m.top);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    ctx.strokeRect(Math.min(gx, PITCH.x + (side === 0 ? 0 : PITCH.w)), m.top, GOAL.depth, m.bot - m.top);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1;
    for (let x = gx + 8; x < gx + GOAL.depth - 4 || x > gx - GOAL.depth + 4; x += 10) {
      if (side === 0 && x > PITCH.x - 6) break;
      if (side === 1 && x > PITCH.x + PITCH.w + GOAL.depth - 6) break;
      ctx.beginPath(); ctx.moveTo(x, m.top); ctx.lineTo(x, m.bot); ctx.stroke();
    }
  }
}
function drawCrowd(ctx, state, t) {
  for (const c of state.crowd) {
    const jump = state.excitement * Math.abs(Math.sin(t * 9 + c.ph)) * 9;
    ctx.fillStyle = c.c;
    ctx.beginPath(); ctx.arc(c.x, c.y - jump, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARBOR LIGHTS STADIUM', VIEW_W / 2, PITCH.y - 8);
}
function drawPlayer(ctx, p, isControlled, t) {
  const team = TEAM_DEFS[p.team];
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 12, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (isControlled) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R + 6 + Math.sin(t * 5) * 1.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - PLAYER_R - 16); ctx.lineTo(p.x - 6, p.y - PLAYER_R - 26); ctx.lineTo(p.x + 6, p.y - PLAYER_R - 26); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = team.color;
  ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = team.dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = team.kit;
  ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), p.x, p.y + 0.5);
  ctx.strokeStyle = team.kit; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(p.facing) * 18, p.y + Math.sin(p.facing) * 18); ctx.stroke();
  if (p.role === 'GK') {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText('GK', p.x, p.y - PLAYER_R - 8);
  }
}
function drawBall(ctx, ball) {
  for (let i = ball.trail.length - 1; i >= 0; i--) {
    const s = ball.trail[i];
    ctx.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.02 * i) + ')';
    ctx.beginPath(); ctx.arc(s.x, s.y - s.z, BALL_R - 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(ball.x, ball.y + 6, 10 - Math.min(5, ball.z * 0.03), 4, 0, 0, Math.PI * 2); ctx.fill();
  const bx = ball.x, by = ball.y - ball.z;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(bx, by, BALL_R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(bx - 2, by - 1, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(bx + 4, by + 3, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(bx + 2, by - 5, 2, 0, Math.PI * 2); ctx.fill();
}
function drawConfetti(ctx, state) {
  for (const c of state.confetti) {
    ctx.globalAlpha = Math.min(1, c.life);
    ctx.fillStyle = c.c;
    ctx.fillRect(c.x - 3, c.y - 2, 6, 4);
  }
  ctx.globalAlpha = 1;
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function drawHUD(ctx, state) {
  ctx.fillStyle = 'rgba(8,20,12,0.85)';
  roundRect(ctx, VIEW_W / 2 - 260, 8, 520, 66, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7db4ff'; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('AUR', VIEW_W / 2 - 205, 34);
  ctx.fillStyle = '#ff8a76';
  ctx.fillText('EMB', VIEW_W / 2 + 205, 34);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(state.score[0] + '  -  ' + state.score[1], VIEW_W / 2, 32);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(clockText(state), VIEW_W / 2, 60);
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('AURORA ROVERS', VIEW_W / 2 - 205, 60);
  ctx.fillText('EMBER STRIKERS', VIEW_W / 2 + 205, 60);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(halfText(state), VIEW_W / 2 - 330, 34);
  ctx.fillText('AURORA CUP', VIEW_W / 2 + 330, 34);
}
function drawStamina(ctx, state) {
  const p = state.controlled;
  ctx.fillStyle = 'rgba(8,20,12,0.8)';
  roundRect(ctx, 16, VIEW_H - 64, 250, 48, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(p.name + '  ·  #' + p.num, 28, VIEW_H - 48);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 28, VIEW_H - 34, 200, 8, 4); ctx.fill();
  ctx.fillStyle = p.stamina > 25 ? '#06d6a0' : '#ef476f';
  roundRect(ctx, 28, VIEW_H - 34, 200 * (p.stamina / 100), 8, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('STAMINA', 232, VIEW_H - 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('WASD move · SHIFT sprint · SPACE pass · X / CLICK shoot · TAB switch player', VIEW_W - 16, VIEW_H - 20);
}
function drawBanner(ctx, state) {
  if (!state.banner || state.bannerT <= 0) return;
  const b = state.banner;
  const pop = 1 + Math.max(0, state.bannerT - 2.3) * 0.25;
  ctx.save();
  ctx.translate(VIEW_W / 2, VIEW_H / 2 - 40);
  ctx.scale(pop, pop);
  ctx.fillStyle = 'rgba(8,20,12,0.55)';
  roundRect(ctx, -260, -58, 520, 116, 14); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = b.kind === 'goal' ? '#ffd166' : '#ffffff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(b.text, 0, -6);
  if (b.kind === 'goal') {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px system-ui, sans-serif';
    const last = state.scorers[state.scorers.length - 1];
    ctx.fillText(TEAM_DEFS[b.team].name + (last ? '  ·  ' + last.name + '  ' + last.at : ''), 0, 34);
  }
  ctx.restore();
}
function drawMenu(ctx, state) {
  ctx.fillStyle = 'rgba(4,18,9,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('HARBOR LIGHTS STADIUM  ·  5-A-SIDE', VIEW_W / 2, 150);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('AURORA CUP', VIEW_W / 2, 225);
  ctx.fillStyle = '#7db4ff'; ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('Aurora Rovers  vs  Ember Strikers', VIEW_W / 2, 285);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('You control the ringed Rover — the player nearest the ball. Pass, sprint, shoot, win the Cup.', VIEW_W / 2, 340);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('WASD / Arrows — move     SHIFT — sprint (stamina)     SPACE — pass', VIEW_W / 2, 400);
  ctx.fillText('X or mouse CLICK — shoot at goal     TAB — switch player', VIEW_W / 2, 434);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press ENTER or CLICK to kick off  ·  90-minute match in 3 minutes', VIEW_W / 2, 510);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('An original game — all art, names and sounds made for this match. No network, no downloads.', VIEW_W / 2, 560);
}
function drawFullTime(ctx, state) {
  ctx.fillStyle = 'rgba(4,18,9,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('FULL TIME  ·  AURORA CUP', VIEW_W / 2, 140);
  const res = state.result === 'win' ? 'AURORA ROVERS WIN THE CUP!' : state.result === 'loss' ? 'EMBER STRIKERS TAKE IT' : 'ALL SQUARE — A DRAW';
  ctx.fillStyle = '#fff'; ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText(res, VIEW_W / 2, 200);
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('AUR  ' + state.score[0] + '  -  ' + state.score[1] + '  EMB', VIEW_W / 2, 285);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '20px system-ui, sans-serif';
  if (state.scorers.length === 0) {
    ctx.fillText('No goals — a goalless stalemate under the Harbor Lights.', VIEW_W / 2, 350);
  } else {
    ctx.fillText('Goals', VIEW_W / 2, 350);
    state.scorers.forEach((s, i) => {
      ctx.fillStyle = TEAM_DEFS[s.team].color === '#2f6bff' ? '#9dbfff' : '#ff9d8a';
      ctx.fillText(s.at + '   ' + s.name + '  (' + TEAM_DEFS[s.team].short + ')', VIEW_W / 2, 384 + i * 28);
    });
  }
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Press R for a rematch  ·  M for the menu', VIEW_W / 2, 560);
}
function drawGame(ctx, state, t) {
  drawPitch(ctx, state, t);
  drawGoals(ctx);
  drawCrowd(ctx, state, t);
  for (const p of state.players) drawPlayer(ctx, p, state.phase === 'play' && p === state.controlled, t);
  drawBall(ctx, state.ball);
  drawConfetti(ctx, state);
  drawHUD(ctx, state);
  if (state.phase === 'play' || state.phase === 'goal' || state.phase === 'half') drawStamina(ctx, state);
  drawBanner(ctx, state);
  if (state.phase === 'menu') drawMenu(ctx, state);
  if (state.phase === 'full') drawFullTime(ctx, state);
}
