// render.js — one job: draw everything on the canvas. No game logic here.
import { CONFIG, LANE_NAMES } from './config.js';
import { laneName } from './world.js';

const AUTUMN = ['#e07b39', '#c96f2e', '#d9a441', '#8a5a2b', '#a63d2f'];
const W = CONFIG.width;
const H = CONFIG.height;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.fillStyle = 'rgba(43,26,14,0.82)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#d9a441';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + 12, y + 8);
  }
  ctx.restore();
}

function text(ctx, s, x, y, size, color, align, bold) {
  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${bold ? 'Verdana, sans-serif' : 'Georgia, serif'}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color || '#fff';
  ctx.fillText(s, x, y);
  ctx.restore();
}

function drawBackground(ctx, w) {
  const stage = w.stage.bg;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  if (stage === 'kitchen') { sky.addColorStop(0, '#7a3b1e'); sky.addColorStop(1, '#c96f2e'); }
  else if (stage === 'barn') { sky.addColorStop(0, '#e8a34c'); sky.addColorStop(1, '#f7cf7d'); }
  else { sky.addColorStop(0, '#f7b733'); sky.addColorStop(1, '#fbe3a1'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 470);
  // sun (kept clear of the HUD panels)
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(1150, 200, 40, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(1150, 200, 30, 0, 7); ctx.fill();

  if (stage === 'farmyard') {
    // farmhouse + fence + pumpkins
    ctx.fillStyle = '#a63d2f'; ctx.fillRect(60, 300, 220, 130);
    ctx.fillStyle = '#7a2c1e';
    ctx.beginPath(); ctx.moveTo(40, 302); ctx.lineTo(170, 220); ctx.lineTo(300, 302); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.fillRect(150, 350, 40, 50);
    ctx.fillStyle = '#8a5a2b';
    for (let x = 0; x < W; x += 64) { ctx.fillRect(x, 400, 10, 34); ctx.fillRect(x, 408, 64, 8); }
    for (let i = 0; i < 5; i++) {
      const px = 980 + i * 56;
      ctx.fillStyle = '#e07b39';
      ctx.beginPath(); ctx.ellipse(px, 428, 22, 18, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a5a2b'; ctx.beginPath(); ctx.moveTo(px, 412); ctx.lineTo(px + 4, 398); ctx.stroke();
    }
  } else if (stage === 'barn') {
    ctx.fillStyle = '#8a3b22'; ctx.fillRect(80, 220, 300, 210);
    ctx.fillStyle = '#6e2c18';
    ctx.beginPath(); ctx.moveTo(60, 224); ctx.lineTo(230, 120); ctx.lineTo(400, 224); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b1a0e';
    ctx.beginPath(); ctx.arc(230, 360, 62, Math.PI, 0); ctx.fill();
    ctx.fillRect(168, 360, 124, 70);
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(168, 360); ctx.lineTo(292, 430); ctx.moveTo(292, 360); ctx.lineTo(168, 430); ctx.stroke();
    ctx.fillStyle = '#d9a441';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(900 + i * 60, 420, 30, 16, 0, 0, 7); ctx.fill(); }
  } else {
    // kitchen: tiles, window (the escape!), big oven
    ctx.fillStyle = '#f3e2c7'; ctx.fillRect(0, 0, W, 470);
    ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 2;
    for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 470); ctx.stroke(); }
    for (let y = 0; y < 470; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // the window — the way out (below the HUD panels)
    ctx.fillStyle = '#7ec8e3'; rr(ctx, 990, 130, 200, 150, 10); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 10; rr(ctx, 990, 130, 200, 150, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1090, 130); ctx.lineTo(1090, 280); ctx.moveTo(990, 205); ctx.lineTo(1190, 205); ctx.stroke();
    text(ctx, 'THE WINDOW!', 1090, 305, 18, '#2b5a2b', 'center', true);
    // big oven, flames licking
    ctx.fillStyle = '#5a5a5a'; rr(ctx, 60, 240, 260, 190, 12); ctx.fill();
    ctx.fillStyle = '#1e1e1e'; rr(ctx, 90, 270, 200, 110, 8); ctx.fill();
    ctx.fillStyle = '#ff7b1c';
    for (let i = 0; i < 5; i++) {
      const fx = 110 + i * 36;
      ctx.beginPath();
      ctx.moveTo(fx, 372); ctx.quadraticCurveTo(fx + 8, 322, fx + 18, 372); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffd94d';
    for (let i = 0; i < 4; i++) {
      const fx = 122 + i * 38;
      ctx.beginPath();
      ctx.moveTo(fx, 372); ctx.quadraticCurveTo(fx + 7, 340, fx + 14, 372); ctx.closePath(); ctx.fill();
    }
    text(ctx, 'OVEN', 190, 415, 20, '#fff', 'center', true);
  }

  // ground + lane guides
  const g = ctx.createLinearGradient(0, 430, 0, H);
  g.addColorStop(0, stage === 'kitchen' ? '#b98a5a' : '#c98f4e');
  g.addColorStop(1, '#8a5a2b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 430, W, H - 430);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 18]);
  for (const y of [470, 550]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.setLineDash([]);
  // falling leaves
  for (const l of w.leaves) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot + Math.sin(l.sway) * 0.5);
    ctx.fillStyle = AUTUMN[Math.floor(l.sway) % AUTUMN.length];
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
}

function drawTurkey(ctx, w) {
  const t = w.turkey;
  const spotted = w.farmer.mode === 'CHASE';
  const blink = t.iframes > 0 && Math.floor(w.time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  ctx.translate(t.x, t.y);
  if (t.hiddenT > 0) ctx.globalAlpha = 0.45; // peeking out of the hay
  const run = Math.sin(t.bob) * 4;
  // tail feathers fan
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.beginPath(); ctx.ellipse(-26, -34, 9, 26, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c96f2e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.beginPath(); ctx.ellipse(-24, -30, 5, 18, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  // legs (running)
  ctx.strokeStyle = '#e8a34c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-10 + run, 0); ctx.moveTo(8, -6); ctx.lineTo(12 - run, 0); ctx.stroke();
  // body
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(0, -22, 34, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath(); ctx.ellipse(6, -16, 26, 16, 0, 0, 7); ctx.fill();
  // wing
  ctx.fillStyle = '#6e4520';
  ctx.beginPath(); ctx.ellipse(-4, -20, 18, 12, -0.3, 0, 7); ctx.fill();
  // neck + head
  ctx.fillStyle = '#c96f2e';
  ctx.beginPath(); ctx.ellipse(28, -52, 9, 20, 0.25, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.arc(34, -70, 13, 0, 7); ctx.fill();
  // panicked eye when spotted
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(38, -73, spotted ? 6 : 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#1e1e1e';
  ctx.beginPath(); ctx.arc(39, -73, spotted ? 3 : 2, 0, 7); ctx.fill();
  // beak + wattle
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath(); ctx.moveTo(44, -70); ctx.lineTo(58, -66); ctx.lineTo(44, -62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a63d2f';
  ctx.beginPath(); ctx.ellipse(42, -58, 4, 8, 0.2, 0, 7); ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, w) {
  const f = w.farmer;
  if (f.x < -60) return;
  const y = CONFIG.lanes[f.lastSeenLane] || CONFIG.lanes[1];
  const run = Math.sin(w.time * 16) * 5;
  ctx.save();
  ctx.translate(f.x, y);
  if (f.slipT > 0) { ctx.rotate(-0.9); ctx.translate(0, 10); } // flat on his back in the gravy
  // legs
  ctx.strokeStyle = '#3b4a6b'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(-14 + run, 0); ctx.moveTo(8, -34); ctx.lineTo(14 - run, 0); ctx.stroke();
  // overalls
  ctx.fillStyle = '#3b4a6b'; rr(ctx, -18, -78, 36, 48, 8); ctx.fill();
  // shirt
  ctx.fillStyle = '#a63d2f'; rr(ctx, -20, -96, 40, 26, 8); ctx.fill();
  // arms reaching forward (he wants that turkey)
  ctx.strokeStyle = '#a63d2f'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(14, -88); ctx.lineTo(38, -72 + run * 0.4); ctx.stroke();
  // pitchfork
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(38, -72); ctx.lineTo(52, -116); ctx.stroke();
  ctx.strokeStyle = '#c9c9c9'; ctx.lineWidth = 3;
  for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(52 + dx, -116); ctx.lineTo(52 + dx, -132); ctx.stroke(); }
  // head + moustache + straw hat
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(6, -108, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3a1e';
  ctx.beginPath(); ctx.ellipse(6, -100, 12, 4, 0, 0, 7); ctx.fill(); // moustache
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(6, -120, 26, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, -124, 14, 8, 0, 0, 7); ctx.fill();
  // angry eyes
  ctx.fillStyle = '#1e1e1e';
  ctx.beginPath(); ctx.arc(12, -110, 2, 0, 7); ctx.fill();
  ctx.restore();
  // mode label above him, clamped on-screen
  const labelX = Math.max(80, Math.min(W - 80, f.x));
  text(ctx, `FARMER: ${f.mode}`, labelX, y - 152, 14, f.mode === 'CHASE' ? '#ff5a3c' : '#fff', 'center', true);
}

function drawHazards(ctx, w) {
  for (const h of w.hazards) {
    if (h.kind === 'knife') {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rot);
      ctx.fillStyle = '#d9dee6';
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(10, 6); ctx.lineTo(-10, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a3a1e'; rr(ctx, -8, 6, 16, 14, 4); ctx.fill();
      ctx.restore();
    } else if (h.kind === 'oven') {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.fillStyle = '#5a5a5a'; rr(ctx, -32, -30, 64, 52, 8); ctx.fill();
      ctx.fillStyle = '#ff7b1c';
      ctx.beginPath(); ctx.moveTo(-18, 18); ctx.quadraticCurveTo(-12, -12, -6, 18); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(2, 18); ctx.quadraticCurveTo(8, -16, 14, 18); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (h.kind === 'trap') {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.fillStyle = '#a63d2f';
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(22, 14); ctx.lineTo(-22, 14); ctx.closePath(); ctx.fill();
      text(ctx, '!', 0, -4, 22, '#fff', 'center', true);
      ctx.restore();
    } else if (h.kind === 'gravy') {
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath(); ctx.ellipse(h.x, h.y, 38, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#a06a35';
      ctx.beginPath(); ctx.ellipse(h.x - 8, h.y - 2, 20, 6, 0, 0, 7); ctx.fill();
    }
  }
  for (const p of w.pickups) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.kind === 'corn') {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8a34c';
      for (let i = -1; i <= 1; i++) { ctx.fillRect(i * 5 - 1, -12, 2, 24); }
      ctx.fillStyle = '#4a7a2b';
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(-8, -26); ctx.lineTo(8, -26); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 16, 0.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  for (const h of w.hays) {
    ctx.save();
    ctx.translate(h.x, CONFIG.lanes[h.lane] + 8);
    ctx.fillStyle = '#d9a441';
    rr(ctx, -34, -34, 68, 44, 12); ctx.fill();
    ctx.strokeStyle = '#a67c2e'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-30, i * 8 - 4); ctx.lineTo(30, i * 8 - 4); ctx.stroke(); }
    ctx.restore();
  }
}

function drawHUD(ctx, w) {
  const t = w.turkey;
  // score / distance / lives
  panel(ctx, 16, 14, 300, 96, 'TURKEY');
  text(ctx, `SCORE  ${w.score}`, 28, 48, 20, '#fff', 'left', true);
  text(ctx, `DISTANCE  ${Math.floor(w.totalDistance)} m`, 28, 74, 15, '#ffe9b0', 'left');
  let hearts = '';
  for (let i = 0; i < CONFIG.maxLives; i++) hearts += i < w.lives ? '♥ ' : '♡ ';
  text(ctx, hearts, 28, 98, 18, '#ff6b5e', 'left');

  // stage progress
  panel(ctx, 340, 14, 300, 96, w.stage.name);
  const prog = Math.min(1, w.distance / w.stage.goal);
  ctx.fillStyle = '#5a3a1e'; rr(ctx, 352, 48, 276, 18, 9); ctx.fill();
  ctx.fillStyle = '#7ec850'; rr(ctx, 352, 48, 276 * prog, 18, 9); ctx.fill();
  text(ctx, `${Math.floor(w.distance)} / ${w.stage.goal} m  —  STAGE ${w.stageIndex + 1} OF 3`, 352, 84, 14, '#fff', 'left');
  text(ctx, w.stageIndex === 2 ? 'BOSS: THE KITCHEN!' : 'Next: ' + CONFIG.stages[w.stageIndex + 1].name, 352, 102, 12, '#d9a441', 'left');

  // enemy panel: the farmer
  panel(ctx, 664, 14, 280, 96, 'ENEMY — THE FARMER');
  text(ctx, `MODE: ${w.farmer.mode}`, 676, 48, 16, w.farmer.mode === 'CHASE' ? '#ff5a3c' : '#fff', 'left', true);
  text(ctx, `GAP: ${Math.max(0, Math.floor(w.farmer.gap))} px`, 676, 72, 14, '#ffe9b0', 'left');
  text(ctx, `Remembers: ${laneName(w.favLane)}`, 676, 94, 13, '#d9a441', 'left');

  // items panel
  panel(ctx, 968, 14, 296, 96, 'ITEMS');
  text(ctx, `🌽 CORN ${w.corn}    🪶 FEATHER ${w.feathers}`, 980, 48, 16, '#fff', 'left', true);
  text(ctx, `BEST SCORE ${w.best}`, 980, 74, 14, '#ffe9b0', 'left');
  text(ctx, w.muted ? 'SOUND: MUTED (M)' : 'SOUND: ON (M)', 980, 96, 13, '#d9a441', 'left');

  // ability bar
  panel(ctx, 16, 640, 520, 66, 'ABILITIES');
  const dashReady = t.dashCd <= 0;
  ctx.fillStyle = dashReady ? '#7ec850' : '#5a5a5a';
  rr(ctx, 28, 664, 150, 30, 8); ctx.fill();
  text(ctx, 'DASH [SPACE]', 103, 680, 13, '#fff', 'center', true);
  text(ctx, 'cost 1 corn', 190, 680, 12, '#ffe9b0', 'left');
  ctx.fillStyle = '#7ec850';
  rr(ctx, 280, 664, 120, 30, 8); ctx.fill();
  text(ctx, 'HIDE [H]', 340, 680, 13, '#fff', 'center', true);
  text(ctx, 'in hay bale', 408, 680, 12, '#ffe9b0', 'left');
  if (t.hiddenT > 0) text(ctx, `HIDDEN ${t.hiddenT.toFixed(1)}s`, 560, 680, 15, '#7ec850', 'left', true);
  if (t.dashT > 0) text(ctx, 'DASH!', 560, 680, 15, '#ffd94d', 'left', true);

  // lane hint
  text(ctx, 'UP / DOWN switch lane', 1240, 678, 13, 'rgba(255,255,255,0.75)', 'right');
}

function drawBanner(ctx, w) {
  if (!w.banner) return;
  const b = w.banner;
  ctx.save();
  ctx.globalAlpha = Math.min(1, b.t * 2);
  // dark pill behind the banner so it reads on any background
  ctx.fillStyle = 'rgba(43,26,14,0.72)';
  rr(ctx, W / 2 - 340, 158, 680, b.sub ? 108 : 76, 16);
  ctx.fill();
  // stroke first, then fill on top (stroke over fill smears the letters)
  ctx.font = 'bold 44px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#a63d2f';
  ctx.strokeText(b.text, W / 2, 200);
  ctx.fillStyle = '#fff';
  ctx.fillText(b.text, W / 2, 200);
  if (b.sub) text(ctx, b.sub, W / 2, 244, 20, '#ffe9b0', 'center');
  ctx.restore();
}

function button(ctx, x, y, w, h, label) {
  ctx.save();
  ctx.fillStyle = '#a63d2f'; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 14); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 22, '#fff', 'center', true);
  ctx.restore();
  return { x, y, w, h };
}

export function render(ctx, w) {
  ctx.clearRect(0, 0, W, H);
  if (w.screen === 'title') {
    drawBackground(ctx, w);
    // a calm turkey on the title screen, farmer lurking far behind
    ctx.save(); ctx.globalAlpha = 0.95; drawTurkey(ctx, w); ctx.restore();
    ctx.fillStyle = 'rgba(43,26,14,0.55)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'TURKEY RUN', W / 2, 170, 84, '#ffd94d', 'center', true);
    text(ctx, '— The Great Thanksgiving Escape —', W / 2, 240, 28, '#fff', 'center');
    text(ctx, 'You are the turkey. The farmer is coming. The oven is hot.', W / 2, 300, 20, '#ffe9b0', 'center');
    text(ctx, 'The farmer REMEMBERS your favourite lane — and waits there next stage.', W / 2, 332, 20, '#ff9b7a', 'center');
    text(ctx, 'UP / DOWN lanes   •   SPACE dash (1 corn)   •   H hide in hay   •   3 stages: Farmyard → Barn → Kitchen', W / 2, 400, 18, '#fff', 'center');
    w._startBtn = button(ctx, W / 2 - 160, 450, 320, 64, '▶  PRESS ENTER TO RUN');
    text(ctx, `BEST SCORE ${w.best}`, W / 2, 560, 18, '#d9a441', 'center');
    return;
  }

  drawBackground(ctx, w);
  drawHazards(ctx, w);
  drawFarmer(ctx, w);
  drawTurkey(ctx, w);
  drawHUD(ctx, w);
  drawBanner(ctx, w);

  if (w.flash > 0) {
    ctx.fillStyle = `rgba(200,30,20,${Math.min(0.45, w.flash)})`;
    ctx.fillRect(0, 0, W, H);
  }

  if (w.screen === 'caught') {
    ctx.fillStyle = 'rgba(43,26,14,0.72)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'CAUGHT!', W / 2, 220, 80, '#ff5a3c', 'center', true);
    text(ctx, 'The farmer got you… Thanksgiving dinner it is.', W / 2, 300, 22, '#fff', 'center');
    text(ctx, `SCORE ${w.score}   •   DISTANCE ${Math.floor(w.totalDistance)} m   •   BEST ${w.best}`, W / 2, 360, 22, '#ffe9b0', 'center');
    text(ctx, `The farmer remembered the ${laneName(w.favLane)} — vary your lanes next run!`, W / 2, 400, 18, '#ff9b7a', 'center');
    w._restartBtn = button(ctx, W / 2 - 160, 450, 320, 64, '↻  PRESS R TO RUN AGAIN');
    return;
  }

  if (w.screen === 'escaped') {
    ctx.fillStyle = 'rgba(20,60,20,0.6)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'ESCAPED!', W / 2, 200, 84, '#7ec850', 'center', true);
    text(ctx, 'Out the kitchen window — no Thanksgiving dinner this year!', W / 2, 280, 22, '#fff', 'center');
    text(ctx, `SCORE ${w.score}   •   DISTANCE ${Math.floor(w.totalDistance)} m   •   BEST ${w.best}`, W / 2, 340, 22, '#ffe9b0', 'center');
    text(ctx, 'You outran the farmer, the oven and the carving knife.', W / 2, 380, 18, '#fff', 'center');
    w._restartBtn = button(ctx, W / 2 - 160, 440, 320, 64, '↻  PRESS R TO RUN AGAIN');
    return;
  }
}
