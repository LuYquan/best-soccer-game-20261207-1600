// Aurora Cup — match state: clock, halves, goals, kickoff.
function createMatch() {
  const players = [];
  for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) players.push(makePlayer(t, i, t));
  const rng = mulberry32(20261207);
  const crowd = [];
  for (let i = 0; i < 260; i++) {
    const side = i % 4;
    let x, y;
    if (side === 0) { x = PITCH.x + rng() * PITCH.w; y = PITCH.y - 62 + rng() * 34; }
    else if (side === 1) { x = PITCH.x + rng() * PITCH.w; y = PITCH.y + PITCH.h + 28 + rng() * 34; }
    else if (side === 2) { x = PITCH.x - 66 + rng() * 30; y = PITCH.y + rng() * PITCH.h; }
    else { x = PITCH.x + PITCH.w + 36 + rng() * 30; y = PITCH.y + rng() * PITCH.h; }
    crowd.push({ x, y, c: ['#ffd166', '#ef476f', '#06d6a0', '#f8f9fa', '#ff9f1c'][i % 5], ph: rng() * 6.28 });
  }
  return {
    players, ball: makeBall(), rng, crowd,
    phase: 'menu', clock: 0, half: 1, score: [0, 0], scorers: [],
    controlled: players[4], banner: null, bannerT: 0, pauseT: 0,
    excitement: 0, confetti: [], kickoffTeam: 0, result: null, matchNo: 1,
  };
}
function resetPositions(state, kickoffTeam) {
  for (const p of state.players) {
    p.x = p.homeX; p.y = p.homeY; p.vx = 0; p.vy = 0;
    p.facing = p.team === 0 ? 0 : Math.PI; p.stamina = 100; p.tackleT = 0;
  }
  const b = state.ball;
  b.x = VIEW_W / 2; b.y = VIEW_H / 2; b.z = 0; b.vx = 0; b.vy = 0; b.vz = 0; b.cool = 0.5;
  const kicker = state.players.find((p) => p.team === kickoffTeam && p.role === 'FW');
  b.owner = kicker || null;
  if (kicker) { kicker.x = VIEW_W / 2 - (kickoffTeam === 0 ? 24 : -24); kicker.y = VIEW_H / 2; }
  state.kickoffTeam = kickoffTeam;
  state.controlled = nearestTo(state.players, 0, b.x, b.y, null) || state.players[4];
}
function clockText(state) {
  const mins = Math.floor(state.clock * 90 / MATCH_SECONDS);
  const secs = Math.floor((state.clock * 90 / MATCH_SECONDS - mins) * 60);
  return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}
function halfText(state) { return state.half === 1 ? '1st HALF' : '2nd HALF'; }
function spawnConfetti(state, gx) {
  for (let i = 0; i < 130; i++) {
    state.confetti.push({ x: gx, y: VIEW_H / 2 + (state.rng() - 0.5) * 200,
      vx: (state.rng() - 0.5) * 320, vy: -120 - state.rng() * 260,
      c: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#f8f9fa'][i % 5], life: 1.6 + state.rng() });
  }
}
function onGoal(state, scoringTeam) {
  state.score[scoringTeam]++;
  const shooter = state.ball.shooter;
  const who = shooter && shooter.team === scoringTeam ? shooter.name : (scoringTeam === 0 ? 'Aurora Rovers' : 'Ember Strikers');
  state.scorers.push({ team: scoringTeam, name: who, at: clockText(state) });
  state.banner = { kind: 'goal', team: scoringTeam, text: 'GOAL!' };
  state.bannerT = 2.6;
  state.excitement = 1;
  spawnConfetti(state, scoringTeam === 0 ? PITCH.x + PITCH.w : PITCH.x);
  playCheer(); playWhistle(1);
  state.phase = 'goal';
  state.pauseT = 2.6;
}
function stepMatch(state, dt) {
  if (state.bannerT > 0) state.bannerT -= dt;
  if (state.excitement > 0) state.excitement = Math.max(0, state.excitement - dt * 0.25);
  for (const c of state.confetti) { c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 420 * dt; c.life -= dt; }
  state.confetti = state.confetti.filter((c) => c.life > 0 && c.y < VIEW_H + 20);
  if (state.phase === 'goal' || state.phase === 'half') {
    state.pauseT -= dt;
    if (state.pauseT <= 0) {
      if (state.phase === 'goal') { resetPositions(state, 1 - state.kickoffTeam); state.phase = 'play'; }
      else { state.half = 2; resetPositions(state, 1); state.phase = 'play'; playWhistle(1); }
    }
    return;
  }
  if (state.phase !== 'play') return;
  state.clock += dt;
  if (state.clock >= HALF_SECONDS && state.half === 1) {
    state.phase = 'half'; state.pauseT = 3.5;
    state.banner = { kind: 'half', text: 'HALF TIME' }; state.bannerT = 3.5;
    playWhistle(2);
    return;
  }
  if (state.clock >= MATCH_SECONDS) {
    state.phase = 'full';
    state.result = state.score[0] > state.score[1] ? 'win' : state.score[0] < state.score[1] ? 'loss' : 'draw';
    playWhistle(3);
    return;
  }
  const goal = stepBall(state.ball, state.players, dt, state.rng);
  if (goal === 'goal-home') onGoal(state, 0);
  else if (goal === 'goal-away') onGoal(state, 1);
  stepAllAI(state, dt);
  separatePlayers(state.players);
  if (state.ball.owner && state.ball.owner.team === 0 && state.ball.owner !== state.controlled) {
    state.controlled = state.ball.owner;
  }
}
