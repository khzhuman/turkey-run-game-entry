// shots.js — one job: deterministic staging for the 4 judging screenshots.
// ?shot=title|play|final|end (plus &seed=) puts the game in a fixed, dense,
// readable state and renders exactly one frame. No editing, no compositing.
import { CONFIG } from './config.js';
import { startRun } from './world.js';

function fillPlayfield(w, dense) {
  const lanes = [0, 1, 2];
  // knives falling in two lanes, oven burning in the third
  w.hazards = [
    { kind: 'knife', lane: 0, x: 700, y: 120, vy: 320, rot: 0.3, w: 26 },
    { kind: 'knife', lane: 2, x: 880, y: 60, vy: 340, rot: -0.2, w: 26 },
    { kind: 'oven', lane: 1, x: 1050, y: CONFIG.lanes[1], vy: 0, rot: 0, w: 64 },
    { kind: 'gravy', lane: 0, x: 520, y: CONFIG.lanes[0] + 26, vy: 0, rot: 0, w: 70 },
  ];
  w.pickups = [
    { kind: 'corn', lane: 1, x: 520, y: CONFIG.lanes[1] - 30 },
    { kind: 'corn', lane: 2, x: 620, y: CONFIG.lanes[2] - 30 },
    { kind: 'feather', lane: 0, x: 980, y: CONFIG.lanes[0] - 46 },
  ];
  w.hays = [{ lane: 2, x: 420 }];
  if (dense) {
    w.hazards.push(
      { kind: 'knife', lane: 1, x: 1180, y: 30, vy: 360, rot: 0.5, w: 26 },
      { kind: 'trap', lane: 1, x: 760, y: CONFIG.lanes[1], vy: 0, rot: 0, w: 70 },
      { kind: 'oven', lane: 2, x: 1220, y: CONFIG.lanes[2], vy: 0, rot: 0, w: 64 },
    );
    w.pickups.push({ kind: 'corn', lane: 0, x: 1120, y: CONFIG.lanes[0] - 30 });
  }
  w.leaves = [];
  for (let i = 0; i < 14; i++) {
    w.leaves.push({ x: (i * 97) % 1280, y: (i * 53) % 600, vy: 40, sway: i, rot: i * 0.7 });
  }
}

export function applyShot(w, mode) {
  if (!mode) return false;
  if (mode === 'title') {
    w.screen = 'title';
    w.best = 1250;
    return true;
  }
  if (mode === 'play') {
    startRun(w);
    w.distance = 212;
    w.totalDistance = 212;
    w.score = 487;
    w.best = 1250;
    w.corn = 5;
    w.feathers = 2;
    w.laneUse = [4, 9, 3]; // middle lane is the favourite already
    w.favLane = 1;
    w.farmer.x = 60;
    w.farmer.gap = 170;
    w.farmer.mode = 'CHASE';
    w.farmer.lastSeenLane = 1;
    w.turkey.lane = 1;
    w.turkey.y = CONFIG.lanes[1];
    fillPlayfield(w, false);
    w.banner = { text: 'SPOTTED!', sub: 'The farmer sees you — RUN!', t: 9 };
    return true;
  }
  if (mode === 'final') {
    // COVER: stage 3 kitchen, boss, densest frame
    startRun(w);
    w.stageIndex = 2;
    w.stage = CONFIG.stages[2];
    w.distance = 588;
    w.totalDistance = 1788;
    w.score = 2140;
    w.best = 2140;
    w.corn = 4;
    w.feathers = 3;
    w.lives = 2;
    w.laneUse = [3, 11, 5];
    w.favLane = 1;
    w.farmer.x = 120;
    w.farmer.gap = 110;
    w.farmer.mode = 'CHASE';
    w.farmer.lastSeenLane = 1;
    w.turkey.lane = 0;
    w.turkey.y = CONFIG.lanes[0];
    w.turkey.dashT = 0.3;
    fillPlayfield(w, true);
    w.banner = { text: 'FARMER REMEMBERS!', sub: 'HE WAITS IN THE MIDDLE LANE — AVOID IT!', t: 9 };
    return true;
  }
  if (mode === 'end') {
    startRun(w);
    w.stageIndex = 2;
    w.stage = CONFIG.stages[2];
    w.distance = 700;
    w.totalDistance = 1800;
    w.score = 2680;
    w.best = 2680;
    w.corn = 6;
    w.feathers = 4;
    w.lives = 2;
    w.screen = 'escaped';
    w.banner = null; // no play banner bleeding through the end screen
    return true;
  }
  return false;
}
