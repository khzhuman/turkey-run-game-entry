// main.js — one job: the loop, the screens and the score.
// Wires input + world + render + audio together; owns no drawing or AI itself.
import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, startRun, updateWorld } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot');

const world = createWorld(seed);
world.best = 0;
let shotMode = false;
if (shot) shotMode = applyShot(world, shot);

function playSounds() {
  for (const e of world.events) {
    if (e === 'pickup') audio.pickup();
    else if (e === 'dash') audio.dash();
    else if (e === 'spotted') audio.spotted();
    else if (e === 'hit') audio.hit();
    else if (e === 'hide') audio.hide();
    else if (e === 'caught') audio.caught();
    else if (e === 'escaped') audio.escaped();
    else if (e === 'stage') audio.stageClear();
  }
  world.events.length = 0;
}

function inBox(c, b) {
  return b && c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h;
}

function step() {
  const click = input.takeClick();
  if (input.take('m')) {
    world.muted = audio.toggleMute();
  }

  if (world.screen === 'title') {
    if (input.take('Enter') || input.take(' ') || inBox(click || {}, world._startBtn)) {
      audio.unlock();
      startRun(world);
      input.flush();
    }
  } else if (world.screen === 'caught' || world.screen === 'escaped') {
    if (input.take('r') || input.take('Enter') || inBox(click || {}, world._restartBtn)) {
      audio.unlock();
      startRun(world);
      input.flush();
    }
  } else {
    const act = {
      laneUp: input.take('ArrowUp') || input.take('w'),
      laneDown: input.take('ArrowDown') || input.take('s'),
      dash: input.take(' ') || input.take('Spacebar'),
      hide: input.take('h'),
    };
    updateWorld(world, 1 / 60, act);
    playSounds();
  }
  render(ctx, world);
}

if (shotMode) {
  // screenshot staging: render one deterministic frame and stop.
  render(ctx, world);
  document.title = `Turkey Run — shot:${shot}`;
} else {
  setInterval(step, 1000 / 60);
}
