// config.js — tuning + stage definitions. One job: numbers, no logic.
export const CONFIG = {
  width: 1280,
  height: 720,
  groundY: 620,
  lanes: [430, 510, 590], // lane centre y (feet of the turkey)
  turkeyX: 230,
  baseSpeed: 260, // px/s world scroll at stage 1
  dashSpeed: 620,
  dashTime: 0.45,
  dashCostCorn: 1,
  dashCooldown: 0.9,
  maxLives: 3,
  startCorn: 2,
  hideTime: 2.2, // seconds safely hidden inside a hay bale
  spotRadius: 260, // inside this gap the farmer is in full CHASE; outside it he CORNERS
  catchGap: 46, // farmer x gap at which the turkey is caught
  stages: [
    {
      name: 'STAGE 1 — FARMYARD',
      goal: 500, // metres to reach the barn
      speed: 260,
      spawnEvery: 1.15, // seconds between hazard spawns
      knifeChance: 0.45,
      farmerSpeed: 300, // his own running speed; world scroll is 260, so he closes +40 px/s in CHASE
      bg: 'farmyard',
    },
    {
      name: 'STAGE 2 — BARN',
      goal: 600,
      speed: 300,
      spawnEvery: 0.95,
      knifeChance: 0.55,
      farmerSpeed: 340,
      bg: 'barn',
    },
    {
      name: 'STAGE 3 — KITCHEN',
      goal: 700,
      speed: 340,
      spawnEvery: 0.7,
      knifeChance: 0.65,
      farmerSpeed: 380,
      bg: 'kitchen',
    },
  ],
  score: { metre: 1, corn: 25, feather: 50, stageClear: 200 },
};

export const LANE_NAMES = ['TOP LANE', 'MIDDLE LANE', 'BOTTOM LANE'];
