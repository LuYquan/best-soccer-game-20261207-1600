// Aurora Cup — shared constants for the soccer game.
const VIEW_W = 1280;
const VIEW_H = 720;
const PITCH = { x: 96, y: 96, w: 1088, h: 528 };
const GOAL = { depth: 46, half: 84, bar: 34 };
const MATCH_SECONDS = 180;
const HALF_SECONDS = MATCH_SECONDS / 2;
const TEAM_DEFS = [
  { key: 'home', name: 'Aurora Rovers', short: 'AUR', color: '#2f6bff', dark: '#1c46b8', kit: '#eaf2ff' },
  { key: 'away', name: 'Ember Strikers', short: 'EMB', color: '#e8442e', dark: '#a92a1c', kit: '#ffe9e4' },
];
const FORMATION = [
  { role: 'GK', x: 0.05, y: 0.50 },
  { role: 'DF', x: 0.26, y: 0.26 },
  { role: 'DF', x: 0.26, y: 0.74 },
  { role: 'MF', x: 0.50, y: 0.50 },
  { role: 'FW', x: 0.72, y: 0.38 },
];
const PLAYER_NAMES = [
  ['Nils Berg', 'Mara Voss', 'Theo Lind', 'Jin Park', 'Ada Noor'],
  ['Rosa Hale', 'Kai Dunn', 'Ivy Chen', 'Leo Marsh', 'Sara Kim'],
];
const PLAYER_SPEED = 196;
const SPRINT_SPEED = 268;
const BALL_R = 9;
const PLAYER_R = 13;
const PASS_SPEED = 430;
const SHOT_SPEED = 640;
function clampNum(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function dist2(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
