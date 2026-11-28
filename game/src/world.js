// world.js — one job: the game state, the farmer AI, hazards and pickups.
// No drawing here (render.js) and no loop here (main.js).
import { CONFIG, LANE_NAMES } from './config.js';
import { mulberry32, pick, range } from './random.js';

export function laneName(i) { return LANE_NAMES[i] || 'MIDDLE LANE'; }

export function createWorld(seed) {
  const rng = mulberry32(seed || 20261129);
  return {
    rng,
    screen: 'title', // title | play | caught | escaped
    stageIndex: 0,
    stage: CONFIG.stages[0],
    distance: 0, // metres run inside the current stage
    totalDistance: 0,
    score: 0,
    best: 0,
    lives: CONFIG.maxLives,
    corn: CONFIG.startCorn,
    feathers: 0,
    turkey: { lane: 1, x: CONFIG.turkeyX, y: CONFIG.lanes[1], dashT: 0, dashCd: 0, iframes: 0, hiddenT: 0, bob: 0 },
    farmer: { x: -140, mode: 'CHASE', gap: 420, lastSeenLane: 1, slipT: 0 },
    laneUse: [0, 0, 0], // MEMORY FARMER: how often each lane was used
    favLane: 1,
    hazards: [], // {kind:'knife'|'oven'|'trap', lane, x, y, vy, rot, w}
    pickups: [], // {kind:'corn'|'feather', lane, x, y}
    hays: [], // {lane, x} hay bales to hide in
    leaves: [], // ambient falling leaves {x,y,vy,sway,rot}
    spawnT: 0,
    banner: null, // {text, sub, t}
    flash: 0, // red hit-flash timer
    time: 0,
    muted: false,
    events: [], // one-frame event flags read by main.js: 'spotted' | 'hit' | 'pickup' | 'dash' | 'hide' | 'caught' | 'escaped' | 'stage'
  };
}

// Favourite lane so far — the one the farmer remembers.
export function favouriteLane(w) {
  let best = 0;
  for (let i = 1; i < 3; i++) if (w.laneUse[i] > w.laneUse[best]) best = i;
  return best;
}

function setBanner(w, text, sub, dur) {
  w.banner = { text, sub: sub || '', t: dur || 2.4 };
}

function spawnHazard(w) {
  const r = w.rng;
  const lane = Math.floor(r() * 3);
  const roll = r();
  if (roll < w.stage.knifeChance) {
    // carving knife falls from the sky into a lane
    w.hazards.push({ kind: 'knife', lane, x: CONFIG.width + 40, y: -30, vy: range(r, 260, 380), rot: range(r, -0.4, 0.4), w: 26 });
  } else if (roll < w.stage.knifeChance + 0.22) {
    // oven / hot patch sitting on the ground of a lane
    w.hazards.push({ kind: 'oven', lane, x: CONFIG.width + 40, y: CONFIG.lanes[lane], vy: 0, rot: 0, w: 64 });
  } else {
    // a gravy puddle — the farmer slips on it, the turkey does not
    w.hazards.push({ kind: 'gravy', lane, x: CONFIG.width + 40, y: CONFIG.lanes[lane] + 26, vy: 0, rot: 0, w: 70 });
  }
  // corn trail, often in a safe lane
  if (r() < 0.55) {
    const safe = pick(r, [0, 1, 2].filter((l) => l !== lane));
    w.pickups.push({ kind: 'corn', lane: safe, x: CONFIG.width + 40, y: CONFIG.lanes[safe] - 30 });
    if (r() < 0.25) w.pickups.push({ kind: 'feather', lane: safe, x: CONFIG.width + 120, y: CONFIG.lanes[safe] - 46 });
  }
  if (r() < 0.3) w.hays.push({ lane: Math.floor(r() * 3), x: CONFIG.width + 200 });
}

function startStage(w, index, first) {
  const stage = CONFIG.stages[index];
  w.stageIndex = index;
  w.stage = stage;
  w.distance = 0;
  w.hazards = [];
  w.pickups = [];
  w.hays = [];
  w.spawnT = 0.6;
  w.farmer.x = -140;
  w.farmer.gap = 420;
  w.farmer.mode = 'CHASE';
  w.farmer.slipT = 0;
  if (!first) {
    // MEMORY FARMER: he waited in your favourite lane. A trap is already there.
    w.favLane = favouriteLane(w);
    w.hazards.push({ kind: 'trap', lane: w.favLane, x: CONFIG.width - 260, y: CONFIG.lanes[w.favLane], vy: 0, rot: 0, w: 70 });
    w.hazards.push({ kind: 'knife', lane: w.favLane, x: CONFIG.width - 120, y: -30, vy: 320, rot: 0.2, w: 26 });
    setBanner(w, 'FARMER REMEMBERS!', `HE WAITS IN THE ${laneName(w.favLane)} — AVOID IT!`, 3.0);
    w.events.push('stage');
  }
}

export function startRun(w) {
  const fresh = createWorld(20261129 + Math.floor(Math.random() * 100000));
  Object.assign(w, fresh, { best: w.best });
  w.screen = 'play';
  w.laneUse = [0, 0, 0];
  startStage(w, 0, true);
  setBanner(w, 'RUN, TURKEY, RUN!', 'Thanksgiving dinner is coming for you…', 2.2);
}

function hurtTurkey(w, why) {
  if (w.turkey.iframes > 0 || w.turkey.hiddenT > 0 || w.turkey.dashT > 0) return;
  w.lives -= 1;
  w.turkey.iframes = 1.6;
  w.flash = 0.5;
  w.events.push('hit');
  setBanner(w, why === 'oven' ? 'TOO HOT! OVEN BURN!' : 'OUCH! CARVING KNIFE!', `${w.lives} ${w.lives === 1 ? 'LIFE' : 'LIVES'} LEFT`, 1.4);
  if (w.lives <= 0) {
    w.screen = 'caught';
    w.events.push('caught');
  }
}

export function updateWorld(w, dt, act) {
  // act: {laneUp, laneDown, dash, hide} edge-triggered actions from main.js
  w.time += dt;
  if (w.banner) { w.banner.t -= dt; if (w.banner.t <= 0) w.banner = null; }
  if (w.flash > 0) w.flash -= dt;

  // ambient leaves drift everywhere, all screens
  if (w.leaves.length < 26 && w.rng() < 0.3) {
    w.leaves.push({ x: range(w.rng, 0, CONFIG.width), y: -12, vy: range(w.rng, 24, 60), sway: range(w.rng, 0, 6.28), rot: range(w.rng, 0, 6.28) });
  }
  for (const l of w.leaves) { l.y += l.vy * dt; l.sway += dt; l.x += Math.sin(l.sway * 2) * 18 * dt; }
  w.leaves = w.leaves.filter((l) => l.y < CONFIG.height + 16);
  if (w.screen !== 'play') return;

  const t = w.turkey;
  const st = w.stage;
  const speed = st.speed + (t.dashT > 0 ? CONFIG.dashSpeed : 0);

  // --- turkey lane moves (counted for the farmer's memory) ---
  if (act.laneUp && t.lane > 0) { t.lane--; w.laneUse[t.lane]++; }
  if (act.laneDown && t.lane < 2) { t.lane++; w.laneUse[t.lane]++; }
  const targetY = CONFIG.lanes[t.lane];
  t.y += (targetY - t.y) * Math.min(1, dt * 14);
  // dash surges the turkey forward on screen — that is what buys distance
  const targetX = t.dashT > 0 ? 430 : CONFIG.turkeyX;
  t.x += (targetX - t.x) * Math.min(1, dt * 8);
  t.bob += dt * (t.dashT > 0 ? 26 : 12);

  // --- dash: costs 1 corn, brief invulnerability ---
  if (t.dashCd > 0) t.dashCd -= dt;
  if (act.dash && t.dashCd <= 0 && t.dashT <= 0) {
    if (w.corn >= CONFIG.dashCostCorn) {
      w.corn -= CONFIG.dashCostCorn;
      t.dashT = CONFIG.dashTime;
      t.dashCd = CONFIG.dashCooldown;
      w.events.push('dash');
    } else {
      setBanner(w, 'NO CORN FOR DASH!', 'Grab yellow corn first — dash costs 1 corn.', 1.2);
    }
  }
  if (t.dashT > 0) t.dashT -= dt;
  if (t.iframes > 0) t.iframes -= dt;

  // --- hide: stand in a hay bale, farmer loses you ---
  if (t.hiddenT > 0) {
    t.hiddenT -= dt;
    if (t.hiddenT <= 0) w.farmer.mode = 'SEARCH';
  } else if (act.hide) {
    const bale = w.hays.find((h) => Math.abs(h.x - t.x) < 70 && h.lane === t.lane);
    if (bale) {
      t.hiddenT = CONFIG.hideTime;
      w.farmer.mode = 'SEARCH';
      w.events.push('hide');
      setBanner(w, 'HIDDEN!', 'The farmer lost your scent…', 1.4);
    }
  }

  // --- progress + score ---
  const metres = (speed * dt) / 14;
  w.distance += metres;
  w.totalDistance += metres;
  w.score += Math.round(metres * CONFIG.score.metre);
  if (w.distance >= st.goal) {
    if (w.stageIndex >= 2) {
      w.screen = 'escaped';
      w.score += 500;
      w.events.push('escaped');
      if (w.score > w.best) w.best = w.score;
      return;
    }
    w.score += CONFIG.score.stageClear;
    startStage(w, w.stageIndex + 1, false);
    return;
  }

  // --- spawns ---
  w.spawnT -= dt;
  if (w.spawnT <= 0) { spawnHazard(w); w.spawnT = st.spawnEvery * range(w.rng, 0.8, 1.25); }

  // --- move the world left ---
  for (const h of w.hazards) {
    h.x -= speed * dt;
    if (h.kind === 'knife') { h.y += h.vy * dt; h.rot += dt * 2; }
  }
  for (const p of w.pickups) p.x -= speed * dt;
  for (const h of w.hays) h.x -= speed * dt;
  w.hazards = w.hazards.filter((h) => h.x > -120 && h.y < CONFIG.height + 40);
  w.pickups = w.pickups.filter((p) => p.x > -60);
  w.hays = w.hays.filter((h) => h.x > -120);

  // --- farmer AI: CHASE / SEARCH / CORNER ---
  // The farmer runs in world space at his own speed (`farmerSpeed`), while
  // the scrolling world drags everything back at `speed`. Net screen motion
  // is run - speed — so dashing (faster scroll) genuinely buys distance,
  // hiding makes him fall well behind, and a gravy slip costs him ~200 px.
  // CHASE/CORNER close slowly on purpose: a narrow escape stays fair.
  const f = w.farmer;
  const hidden = t.hiddenT > 0;
  const gap = t.x - f.x;
  f.gap = gap;
  if (f.slipT > 0) {
    f.slipT -= dt; // slipped on gravy: comic pause, he slides backwards
    f.x += (140 - speed) * dt;
    f.mode = 'SEARCH';
  } else if (hidden) {
    f.mode = 'SEARCH';
    f.x += (120 - speed) * dt; // wanders, sniffing — falls well behind
    f.lastSeenLane = t.lane;
  } else {
    const closing = gap < CONFIG.spotRadius;
    f.mode = closing ? 'CHASE' : 'CORNER';
    const run = closing ? st.farmerSpeed : st.farmerSpeed - 28;
    f.x += (run - speed) * dt;
    if (closing) {
      if (!f._spotted) { w.events.push('spotted'); setBanner(w, 'SPOTTED!', 'The farmer sees you — RUN!', 1.2); f._spotted = true; }
    } else {
      // CORNER: he cuts across to your favourite lane ahead of you
      f._spotted = false;
      f.lastSeenLane = favouriteLane(w);
    }
  }
  if (f.x < -160) f.x = -160; // never drifts clean off-screen

  // gravy slip: farmer runs over a puddle in HIS lane (he follows your trail)
  for (const h of w.hazards) {
    if (h.kind === 'gravy' && h.lane === f.lastSeenLane && Math.abs(h.x - f.x) < 50 && f.slipT <= 0) {
      f.slipT = 0.7;
      setBanner(w, 'GRAVY SLIP!', 'The farmer went flying — comic timing!', 1.4);
      w.hazards.splice(w.hazards.indexOf(h), 1);
      break;
    }
  }

  // caught?
  if (gap <= CONFIG.catchGap) {
    w.screen = 'caught';
    w.events.push('caught');
    if (w.score > w.best) w.best = w.score;
    return;
  }

  // --- collisions: turkey vs hazards / pickups ---
  for (const h of [...w.hazards]) {
    const dx = Math.abs(h.x - t.x);
    if (h.kind === 'knife') {
      if (dx < 34 && Math.abs(h.y - t.y) < 46) { hurtTurkey(w, 'knife'); w.hazards.splice(w.hazards.indexOf(h), 1); }
    } else if (h.kind === 'oven' || h.kind === 'trap') {
      if (dx < 52 && h.lane === t.lane) hurtTurkey(w, 'oven');
    }
  }
  for (const p of [...w.pickups]) {
    if (Math.abs(p.x - t.x) < 44 && Math.abs(p.y - (t.y - 20)) < 52) {
      if (p.kind === 'corn') { w.corn += 1; w.score += CONFIG.score.corn; }
      else { w.feathers += 1; w.score += CONFIG.score.feather; }
      w.events.push('pickup');
      w.pickups.splice(w.pickups.indexOf(p), 1);
    }
  }
}
