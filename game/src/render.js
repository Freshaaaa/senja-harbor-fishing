// All drawing: dusk harbor, layered water, species-shaped fish, HUD, screens.
import { W, H, WATER_Y, FLOOR_Y, LAYER_Y, creelCap, creelValue, upgradeCost } from './world.js';
import { SPECIES, RARITY, RARITY_COLOR, BAITS, SPOTS, UPGRADES } from './species.js';

const F = (s, w = 700) => `${w} ${s}px "Trebuchet MS", Verdana, sans-serif`;
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function panel(c, x, y, w, h, fill = 'rgba(10,26,40,0.82)') {
  rr(c, x, y, w, h, 14); c.fillStyle = fill; c.fill();
  c.strokeStyle = 'rgba(255,214,150,0.55)'; c.lineWidth = 2; c.stroke();
}
function text(c, s, x, y, size = 18, color = '#fff4e0', align = 'left', weight = 700) {
  c.font = F(size, weight); c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillText(s, x + 2, y + 2);
  c.fillStyle = color; c.fillText(s, x, y);
}

export function drawFish(c, sp, x, y, dir, scale, phase, alpha = 1) {
  c.save(); c.translate(x, y); c.scale(dir * scale, scale); c.globalAlpha = alpha;
  const wag = Math.sin(phase * 3.2) * 0.28;
  const len = sp.long ? 86 : sp.flat ? 62 : 56, hgt = sp.flat ? 15 : sp.id === 'puffer' ? 40 : 26;
  c.fillStyle = sp.fin;
  c.beginPath(); // tail
  c.moveTo(-len / 2 + 4, 0); c.lineTo(-len / 2 - 20, -15 + wag * 18); c.lineTo(-len / 2 - 17, 0);
  c.lineTo(-len / 2 - 20, 15 + wag * 18); c.closePath(); c.fill();
  if (sp.squid) {
    c.fillStyle = sp.body;
    c.beginPath(); c.ellipse(6, 0, 30, 17, 0, 0, 6.29); c.fill();
    c.strokeStyle = sp.fin; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.moveTo(-20, -10 + i * 5);
      c.quadraticCurveTo(-42, -12 + i * 6 + wag * 14, -56, -8 + i * 5 + wag * 22); c.stroke();
    }
  } else {
    const grad = c.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
    grad.addColorStop(0, sp.body); grad.addColorStop(1, sp.fin);
    c.fillStyle = grad;
    c.beginPath(); c.ellipse(0, 0, len / 2, hgt / 2, 0, 0, 6.29); c.fill();
    c.fillStyle = sp.fin; // dorsal fin
    c.beginPath(); c.moveTo(-8, -hgt / 2 + 3); c.lineTo(8, -hgt / 2 - 11); c.lineTo(18, -hgt / 2 + 4); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(2, hgt / 4, 11, 5, 0.7 + wag * 0.4, 0, 6.29); c.fill(); // pectoral
    if (sp.bill) { c.strokeStyle = sp.fin; c.lineWidth = 4; c.beginPath(); c.moveTo(len / 2, -2); c.lineTo(len / 2 + 34, -5); c.stroke(); }
    c.save(); c.beginPath(); c.ellipse(0, 0, len / 2, hgt / 2, 0, 0, 6.29); c.clip();
    if (sp.pattern === 'bars') { c.fillStyle = 'rgba(10,25,45,0.4)'; for (let i = -2; i < 3; i++) c.fillRect(i * 13 - 3, -hgt / 2, 6, hgt); }
    if (sp.pattern === 'stripe') { c.fillStyle = 'rgba(255,240,200,0.55)'; c.fillRect(-len / 2, -3, len, 6); }
    if (sp.pattern === 'dots') { c.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-22 + (i % 5) * 12, -8 + Math.floor(i / 5) * 14, 2.6, 0, 6.29); c.fill(); } }
    if (sp.pattern === 'blotch') { c.fillStyle = 'rgba(20,30,20,0.35)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-20 + i * 12, (i % 2 ? 6 : -6), 8, 5, 0.4, 0, 6.29); c.fill(); } }
    c.restore();
  }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(len / 2 - 13, -4, 4.6, 0, 6.29); c.fill();
  c.fillStyle = '#10202e'; c.beginPath(); c.arc(len / 2 - 12, -4, 2.4, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(10,25,40,0.6)'; c.lineWidth = 2;
  c.beginPath(); c.arc(len / 2 - 4, 3, 5, 0.3, 2.2); c.stroke();
  c.restore();
}

function drawSky(c, g) {
  const dayK = g.screen === 'play' ? g.timeLeft / 120 : 0.75;
  const grad = c.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, dayK > 0.45 ? '#2e5f8a' : '#1d2c52');
  grad.addColorStop(0.55, dayK > 0.45 ? '#e88a4e' : '#8a4a6e');
  grad.addColorStop(1, '#f7c873');
  c.fillStyle = grad; c.fillRect(0, 0, W, WATER_Y);
  const sunX = 1010, sunY = WATER_Y - 26 - dayK * 120;
  const glow = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,230,160,0.95)'); glow.addColorStop(0.25, 'rgba(255,180,90,0.5)'); glow.addColorStop(1, 'rgba(255,160,80,0)');
  c.fillStyle = glow; c.fillRect(sunX - 200, sunY - 200, 400, 400);
  c.fillStyle = '#fff0bc'; c.beginPath(); c.arc(sunX, sunY, 34, 0, 6.29); c.fill();
  c.fillStyle = 'rgba(70,50,90,0.75)'; // far mountains
  c.beginPath(); c.moveTo(0, WATER_Y);
  const peaks = [[0, 210], [150, 120], [300, 195], [470, 105], [640, 185], [800, 130], [960, 200], [1120, 120], [1280, 190], [1280, WATER_Y]];
  for (const [x, y] of peaks) c.lineTo(x, y);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,220,180,0.85)'; // snow caps
  for (const [x, y] of [[150, 120], [470, 105], [1120, 120]]) {
    c.beginPath(); c.moveTo(x - 22, y + 24); c.lineTo(x, y); c.lineTo(x + 22, y + 24); c.lineTo(x + 6, y + 17); c.lineTo(x - 4, y + 25); c.closePath(); c.fill();
  }
  // lighthouse on the point
  c.fillStyle = '#31435c'; c.beginPath(); c.moveTo(1150, WATER_Y); c.lineTo(1205, 238); c.lineTo(1280, 252); c.lineTo(1280, WATER_Y); c.closePath(); c.fill();
  c.fillStyle = '#f4ead8'; c.fillRect(1208, 168, 26, 78);
  c.fillStyle = '#c94f3d'; c.fillRect(1208, 186, 26, 14); c.fillRect(1208, 214, 26, 14);
  c.fillStyle = '#22344a'; c.beginPath(); c.moveTo(1202, 168); c.lineTo(1221, 146); c.lineTo(1240, 168); c.closePath(); c.fill();
  const beamA = Math.sin(g.t * 0.5) * 0.5;
  c.save(); c.translate(1221, 160); c.rotate(beamA);
  const beam = c.createLinearGradient(0, 0, -420, 0);
  beam.addColorStop(0, 'rgba(255,240,180,0.5)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
  c.fillStyle = beam; c.beginPath(); c.moveTo(0, 0); c.lineTo(-420, -34); c.lineTo(-420, 34); c.closePath(); c.fill(); c.restore();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(1221, 160, 7, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(30,40,60,0.8)'; c.lineWidth = 2.4; c.lineCap = 'round';
  for (const b of g.birds) {
    const flap = Math.sin(g.t * 9 + b.ph) * 6;
    c.beginPath(); c.moveTo(b.x - 11, b.y - flap); c.quadraticCurveTo(b.x - 3, b.y + 3, b.x, b.y);
    c.quadraticCurveTo(b.x + 3, b.y + 3, b.x + 11, b.y - flap); c.stroke();
  }
  if (g.weather.name === 'Warm Rain' && g.screen === 'play') {
    c.strokeStyle = 'rgba(200,225,255,0.5)'; c.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) {
      const x = (i * 173 + g.t * 420) % (W + 60) - 30, y = (i * 97 + g.t * 640) % H;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 15); c.stroke();
    }
  }
}

function drawWater(c, g) {
  const grad = c.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, '#2a7d9c'); grad.addColorStop(0.35, '#17607f'); grad.addColorStop(1, '#0a2e47');
  c.fillStyle = grad; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  c.fillStyle = 'rgba(255,205,120,0.35)';
  for (let i = 0; i < 42; i++) {
    const y = WATER_Y + 8 + i * 9, wob = Math.sin(g.t * 2.4 + i * 1.7) * (10 + i * 0.7);
    c.fillRect(1010 + wob - 26 - i, y, 52 + i * 2, 3);
  }
  // layer bands + labels
  const names = ['SURFACE', 'MID-WATER', 'DEEP'];
  for (let i = 0; i < 3; i++) {
    c.fillStyle = `rgba(255,255,255,${0.05 - i * 0.012})`;
    c.fillRect(400, LAYER_Y[i] - 52, W - 400, 104);
    text(c, names[i], 412, LAYER_Y[i] - 40, 13, 'rgba(210,240,255,0.75)', 'left', 800);
  }
  // kelp, coral, floor
  c.fillStyle = '#0d3d33'; c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W; x += 80) c.lineTo(x, FLOOR_Y + Math.sin(x * 0.02) * 9);
  c.lineTo(W, H); c.closePath(); c.fill();
  for (let i = 0; i < 15; i++) {
    const x = 430 + i * 58, sway = Math.sin(g.t * 1.3 + i * 1.9) * 9, hgt = 52 + (i % 4) * 17;
    c.strokeStyle = i % 3 ? '#1d7a5c' : '#c96a7a'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, FLOOR_Y + 6); c.quadraticCurveTo(x + sway, FLOOR_Y - hgt / 2, x + sway * 1.7, FLOOR_Y - hgt); c.stroke();
  }
  if (g.spot === 1) for (let i = 0; i < 8; i++) {
    const x = 520 + i * 92;
    c.fillStyle = ['#e87a8a', '#f2a541', '#b86ac9'][i % 3];
    for (let b = 0; b < 4; b++) { c.beginPath(); c.arc(x + (b - 1.5) * 13, FLOOR_Y - 8 - (b % 2) * 13, 11, 0, 6.29); c.fill(); }
  }
  // surface waves
  c.strokeStyle = 'rgba(220,245,255,0.85)'; c.lineWidth = 3; c.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = WATER_Y + Math.sin(x * 0.028 + g.t * 2.6) * 4 + Math.sin(x * 0.011 - g.t * 1.7) * 3;
    x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.stroke();
  // bubbles
  c.fillStyle = 'rgba(210,240,255,0.5)';
  for (let i = 0; i < 26; i++) {
    const x = 440 + ((i * 211) % 810), y = H - ((i * 137 + g.t * (16 + i % 5 * 6)) % 370);
    c.beginPath(); c.arc(x + Math.sin(g.t * 2 + i) * 5, y, 1.6 + (i % 3), 0, 6.29); c.fill();
  }
}

function drawPierAndFisher(c, g) {
  // pier planks + posts
  c.fillStyle = '#6e4a2f'; c.fillRect(0, 288, 392, 16);
  c.fillStyle = '#845c39'; for (let x = 6; x < 392; x += 46) c.fillRect(x, 288, 40, 5);
  c.fillStyle = '#54371f';
  for (const x of [36, 150, 264, 366]) c.fillRect(x, 300, 15, 150);
  // lantern post + crate + creel basket
  c.fillStyle = '#3c2a18'; c.fillRect(52, 196, 8, 94);
  const lampGlow = c.createRadialGradient(56, 188, 4, 56, 188, 74);
  lampGlow.addColorStop(0, 'rgba(255,220,140,0.9)'); lampGlow.addColorStop(1, 'rgba(255,200,100,0)');
  c.fillStyle = lampGlow; c.fillRect(-20, 112, 152, 152);
  c.fillStyle = '#ffd98a'; rr(c, 45, 176, 22, 26, 5); c.fill();
  c.strokeStyle = '#3c2a18'; c.lineWidth = 3; rr(c, 45, 176, 22, 26, 5); c.stroke();
  c.fillStyle = '#8a613c'; c.fillRect(96, 252, 52, 38);
  c.strokeStyle = '#5e3f22'; c.lineWidth = 3; c.strokeRect(96, 252, 52, 38);
  c.beginPath(); c.moveTo(96, 271); c.lineTo(148, 271); c.stroke();
  c.fillStyle = '#a5763f'; c.beginPath(); c.ellipse(196, 276, 30, 15, 0, 0, 6.29); c.fill();
  c.strokeStyle = '#6e4a24'; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(196 + i * 11, 264); c.lineTo(196 + i * 13, 288); c.stroke(); }
  if (g.creel.length) drawFish(c, g.creel[g.creel.length - 1].sp, 196, 262, 1, 0.62, g.t * 2);
  // fisher
  const fx = 262, fy = 288, lean = g.phase === 'reeling' ? -0.16 - g.tension * 0.14 : g.phase === 'aim' && g.power > 0 ? -g.power * 0.2 : 0.03;
  c.save(); c.translate(fx, fy); c.rotate(lean);
  c.strokeStyle = '#2c3e50'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -52); c.lineTo(-13, 0); c.moveTo(2, -52); c.lineTo(17, -2); c.stroke(); // legs
  c.fillStyle = '#d95f43'; rr(c, -15, -104, 32, 56, 10); c.fill(); // coat
  c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(3, -118, 14, 0, 6.29); c.fill(); // head
  c.fillStyle = '#e8b13c'; c.beginPath(); c.ellipse(3, -129, 24, 6, -0.08, 0, 6.29); c.fill(); // hat brim
  c.beginPath(); c.arc(3, -130, 13, Math.PI, 0); c.fill();
  c.strokeStyle = '#f2c49b'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(8, -92); c.lineTo(38, -72); c.stroke(); // arm to rod
  c.restore();
  // rod + line
  const handX = fx + 40, handY = fy - 74;
  const bend = g.phase === 'reeling' ? g.tension * 46 : g.power * 22;
  const tipX = 392, tipY = 196 + bend * 0.55;
  c.strokeStyle = '#4a3220'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(handX - 26, handY + 22);
  c.quadraticCurveTo(handX + 52, handY - 34, tipX, tipY); c.stroke();
  c.fillStyle = '#c9a227'; c.beginPath(); c.arc(handX + 6, handY + 8, 8, 0, 6.29); c.fill();
  let lineEnd = null;
  if (g.lure) lineEnd = { x: g.lure.x, y: g.lure.y };
  if (g.hooked) lineEnd = { x: g.hooked.x - 26, y: g.hooked.y };
  if (lineEnd) {
    c.strokeStyle = g.phase === 'reeling' && g.tension > 0.82 ? '#ff5a4e' : 'rgba(255,250,235,0.92)';
    c.lineWidth = g.phase === 'reeling' ? 2.6 : 1.8;
    const sag = g.phase === 'reeling' ? Math.max(0, 26 - g.tension * 30) : 34;
    c.beginPath(); c.moveTo(tipX, tipY);
    c.quadraticCurveTo((tipX + lineEnd.x) / 2, Math.max(tipY, lineEnd.y) + sag, lineEnd.x, lineEnd.y); c.stroke();
  } else if (g.phase === 'aim') {
    c.strokeStyle = 'rgba(255,250,235,0.7)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(tipX, tipY); c.quadraticCurveTo(tipX + 26, tipY + 52, tipX + 8, tipY + 92 + Math.sin(g.t * 3) * 4); c.stroke();
    drawLure(c, tipX + 8, tipY + 96 + Math.sin(g.t * 3) * 4, g);
  }
  if (g.lure && g.phase !== 'reeling') drawLure(c, g.lure.x, g.lure.y, g);
  return { tipX, tipY };
}
function drawLure(c, x, y, g) {
  if (g.bait === 2) {
    const glow = c.createRadialGradient(x, y, 2, x, y, 42);
    glow.addColorStop(0, 'rgba(140,255,200,0.85)'); glow.addColorStop(1, 'rgba(140,255,200,0)');
    c.fillStyle = glow; c.fillRect(x - 44, y - 44, 88, 88);
  }
  c.fillStyle = ['#e87a8a', '#f2a541', '#7dffb8'][g.bait];
  c.beginPath(); c.ellipse(x, y, 9, 6, 0.5, 0, 6.29); c.fill();
  c.strokeStyle = '#e8eef2'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(x + 5, y + 7, 6, -0.6, 2.4); c.stroke();
}

function drawHud(c, g) {
  panel(c, 14, 12, 1252, 58);
  const mins = Math.max(0, Math.floor(g.timeLeft / 60)), secs = Math.max(0, Math.floor(g.timeLeft % 60));
  text(c, `DAY ${g.day}/7`, 34, 41, 24, '#ffd98a');
  text(c, `${g.weather.name}`, 150, 32, 17, '#bfe6ff');
  text(c, g.weather.desc, 150, 54, 13, '#8fb8cc', 'left', 600);
  text(c, `⏳ ${mins}:${String(secs).padStart(2, '0')}`, 452, 41, 26, g.timeLeft < 20 ? '#ff7a6e' : '#fff4e0');
  // quota bar
  const val = creelValue(g), k = Math.min(1, val / g.quota);
  text(c, `QUOTA ${val}/${g.quota}`, 560, 30, 16, '#ffd98a');
  rr(c, 560, 44, 210, 13, 6); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fill();
  rr(c, 560, 44, 210 * k, 13, 6); c.fillStyle = k >= 1 ? '#7fd08a' : '#f2a541'; c.fill();
  text(c, `🪙 ${g.coins}`, 812, 41, 24, '#ffe9a8');
  text(c, `🧺 ${g.creel.length}/${creelCap(g)}`, 930, 41, 22);
  text(c, `🐟 ${g.totalCaught}`, 1032, 41, 22);
  text(c, `${SPOTS[g.spot].name}`, 1122, 32, 16, '#bfe6ff');
  text(c, `bait ${BAITS[g.bait].short}`, 1122, 54, 13, '#8fb8cc', 'left', 600);
  if (g.message && g.msgT > 0) {
    panel(c, 340, 82, 600, 42, 'rgba(20,40,30,0.85)');
    text(c, g.message, 640, 103, 19, '#eaffea', 'center');
  }
  // controls footer
  panel(c, 14, 676, 1252, 34, 'rgba(8,20,32,0.66)');
  text(c, 'MOUSE aim · HOLD+RELEASE cast · SPACE hook/reel · W/S lure depth · 1/2/3 spot · Q bait · L log · M mute', 640, 693, 15, '#cfe8f4', 'center', 600);
}

function drawGauges(c, g) {
  if (g.phase === 'aim') {
    // aim marker + power
    c.strokeStyle = 'rgba(255,230,160,0.9)'; c.lineWidth = 2.4;
    c.beginPath(); c.arc(g.aimX, WATER_Y + 6, 15 + Math.sin(g.t * 5) * 3, 0, 6.29); c.stroke();
    c.beginPath(); c.moveTo(g.aimX - 24, WATER_Y + 6); c.lineTo(g.aimX + 24, WATER_Y + 6); c.stroke();
    panel(c, 470, 596, 340, 62);
    text(c, g.power > 0 ? 'RELEASE TO CAST!' : 'HOLD mouse / SPACE to charge cast', 640, 614, 16, '#ffd98a', 'center');
    rr(c, 492, 630, 296, 16, 8); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fill();
    const grad = c.createLinearGradient(492, 0, 788, 0);
    grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.7, '#f2c541'); grad.addColorStop(1, '#ff5a4e');
    rr(c, 492, 630, 296 * g.power, 16, 8); c.fillStyle = grad; c.fill();
  }
  if (g.phase === 'waiting') {
    const biting = g.fish.some((f) => f.state === 'biting');
    panel(c, 470, 596, 340, 62, biting ? 'rgba(90,30,20,0.9)' : 'rgba(10,26,40,0.82)');
    text(c, biting ? '!! BITE — SPACE / CLICK !!' : 'Waiting... W/S change lure depth', 640, 614, biting ? 21 : 16, biting ? '#ffe08a' : '#cfe8f4', 'center', 900);
    const depthK = g.lure ? g.lure.depth / 2 : 0;
    rr(c, 492, 630, 296, 14, 7); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fill();
    rr(c, 492, 630, 296 * depthK, 14, 7); c.fillStyle = '#5ab8e8'; c.fill();
    text(c, ['SURFACE', 'MID', 'DEEP'][Math.round(g.lure?.depth ?? 1)], 640, 637, 12, '#06222e', 'center', 900);
  }
  if (g.phase === 'reeling' && g.hooked) {
    const f = g.hooked;
    panel(c, 380, 584, 520, 80, 'rgba(30,18,34,0.88)');
    text(c, f.running ? 'IT RUNS! EASE OFF!' : 'HOLD SPACE / mouse to reel', 640, 602, 18, f.running ? '#ff9a8a' : '#eaffea', 'center', 900);
    // tension bar with safe zone
    rr(c, 410, 620, 460, 20, 9); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
    rr(c, 410 + 460 * 0.18, 620, 460 * 0.52, 20, 9); c.fillStyle = 'rgba(127,208,138,0.4)'; c.fill();
    rr(c, 410 + 460 * 0.82, 620, 460 * 0.18, 20, 9); c.fillStyle = 'rgba(255,90,78,0.5)'; c.fill();
    const tx = 410 + 460 * Math.min(1, g.tension);
    c.fillStyle = '#fff'; rr(c, tx - 4, 614, 8, 32, 4); c.fill();
    text(c, 'TENSION', 410, 654, 12, '#cfe8f4', 'left', 800);
    text(c, `${Math.max(0, Math.round(g.lineDist / 10))} m out`, 870, 654, 13, '#ffd98a', 'right', 800);
    // distance progress
    rr(c, 560, 646, 240, 9, 5); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fill();
    rr(c, 560, 646, 240 * Math.max(0, 1 - g.lineDist / 900), 9, 5); c.fillStyle = '#5ab8e8'; c.fill();
  }
}

function drawCatchCard(c, g) {
  if (!g.catchCard) return;
  const card = g.catchCard, pop = Math.min(1, (3.2 - card.t) * 5);
  c.save(); c.translate(950, 210); c.scale(0.7 + pop * 0.3, 0.7 + pop * 0.3); c.rotate(-0.03);
  panel(c, -170, -104, 340, 208, 'rgba(16,36,30,0.94)');
  text(c, card.isNew ? '★ NEW SPECIES! ★' : 'CAUGHT!', 0, -80, 24, '#ffd98a', 'center', 900);
  drawFish(c, card.sp, 0, -26, 1, 1.5, g.t * 2.4);
  text(c, card.sp.name, 0, 26, 25, '#ffffff', 'center', 900);
  text(c, `${RARITY[card.sp.rarity]} · ${card.kg.toFixed(1)} kg`, 0, 56, 18, RARITY_COLOR[card.sp.rarity], 'center');
  text(c, `worth ${card.value} coins`, 0, 84, 19, '#ffe9a8', 'center');
  c.restore();
}

function drawTitle(c, g) {
  c.fillStyle = 'rgba(6,16,28,0.42)'; c.fillRect(0, 0, W, H);
  text(c, 'SENJA HARBOR', 640, 128, 84, '#fff0bc', 'center', 900);
  text(c, '— 7 DAYS OF TIDES —', 640, 182, 30, '#ffd98a', 'center', 800);
  panel(c, 340, 222, 600, 252);
  const lines = [
    'The harbor festival is in 7 days. Fish each dusk,',
    'meet the daily quota, upgrade your gear, and',
    'land the Old Leviathan before the final bell.',
    '',
    'MOUSE aim · HOLD + RELEASE to cast',
    'W/S lure depth · SPACE hook the bite',
    'HOLD to reel — ease off when it runs!',
    '1/2/3 fishing spots · Q bait · L collection log',
  ];
  lines.forEach((s, i) => text(c, s, 640, 258 + i * 27, 19, i < 3 ? '#eaffea' : '#bfe6ff', 'center', i < 3 ? 600 : 800));
  const pulse = 1 + Math.sin(g.t * 4) * 0.04;
  c.save(); c.translate(640, 540); c.scale(pulse, pulse);
  rr(c, -190, -34, 380, 68, 34); c.fillStyle = '#e8763a'; c.fill();
  c.strokeStyle = '#ffd98a'; c.lineWidth = 3; c.stroke();
  text(c, '▶  START DAY 1', 0, 2, 30, '#ffffff', 'center', 900);
  c.restore();
  text(c, '12 species · 3 spots · weather · shop · collection log', 640, 618, 17, '#cfe8f4', 'center', 600);
}

function drawShop(c, g) {
  c.fillStyle = 'rgba(6,16,28,0.55)'; c.fillRect(0, 0, W, H);
  panel(c, 240, 66, 800, 588, 'rgba(12,30,44,0.95)');
  const met = g.earnedToday >= g.quota;
  text(c, `DAY ${g.day} — THE CATCH IS SOLD`, 640, 108, 34, '#fff0bc', 'center', 900);
  text(c, `Sold for ${g.earnedToday} coins · quota ${g.quota} ${met ? '✓ MET!' : '✗ missed'} · purse 🪙 ${g.coins}`, 640, 146, 20, met ? '#7fd08a' : '#ff9a8a', 'center');
  // day log strip
  if (g.dayLog.length) {
    text(c, 'Today:', 292, 182, 16, '#ffd98a');
    g.dayLog.slice(0, 10).forEach((f, i) => drawFish(c, f.sp, 360 + i * 62, 182, 1, 0.72, i * 1.7));
  } else text(c, 'An empty creel. The harbor provides... tomorrow.', 640, 182, 17, '#cfe8f4', 'center', 600);
  UPGRADES.forEach((up, i) => {
    const x = 292 + (i % 2) * 368, y = 222 + Math.floor(i / 2) * 104, sel = g.shopSel === i;
    rr(c, x, y, 348, 90, 14);
    c.fillStyle = sel ? 'rgba(232,118,58,0.32)' : 'rgba(255,255,255,0.07)'; c.fill();
    c.strokeStyle = sel ? '#ffd98a' : 'rgba(255,255,255,0.25)'; c.lineWidth = sel ? 3 : 1.6; c.stroke();
    text(c, `${i + 1}. ${up.name}`, x + 18, y + 26, 20, '#ffffff');
    text(c, up.desc, x + 18, y + 54, 15, '#bfe6ff', 'left', 600);
    const lvl = g.gear[up.id];
    for (let p = 0; p < 3; p++) { c.fillStyle = p < lvl ? '#ffd98a' : 'rgba(255,255,255,0.2)'; c.beginPath(); c.arc(x + 24 + p * 20, y + 76, 6, 0, 6.29); c.fill(); }
    text(c, lvl >= 3 ? 'MAX' : `🪙 ${upgradeCost(g, up)}`, x + 330, y + 68, 19, lvl >= 3 ? '#7fd08a' : '#ffe9a8', 'right', 900);
  });
  const pulse = 1 + Math.sin(g.t * 4) * 0.03;
  c.save(); c.translate(640, 596); c.scale(pulse, pulse);
  rr(c, -230, -28, 460, 56, 28); c.fillStyle = '#2a9c6e'; c.fill();
  c.strokeStyle = '#b8ffd8'; c.lineWidth = 3; c.stroke();
  text(c, g.day >= 7 ? 'ENTER — FESTIVAL DAY ▶' : `ENTER — START DAY ${g.day + 1} ▶`, 0, 1, 24, '#ffffff', 'center', 900);
  c.restore();
  text(c, 'click an upgrade or press 1–6 · L collection log', 640, 640, 15, '#8fb8cc', 'center', 600);
}

function drawLog(c, g) {
  c.fillStyle = 'rgba(6,16,28,0.62)'; c.fillRect(0, 0, W, H);
  panel(c, 190, 56, 900, 608, 'rgba(12,30,44,0.96)');
  const found = Object.keys(g.log).length;
  text(c, `COLLECTION LOG — ${found}/12 species`, 640, 96, 32, '#fff0bc', 'center', 900);
  SPECIES.forEach((sp, i) => {
    const x = 238 + (i % 3) * 286, y = 140 + Math.floor(i / 3) * 122, e = g.log[sp.id];
    rr(c, x, y, 266, 106, 12);
    c.fillStyle = e ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.03)'; c.fill();
    c.strokeStyle = e ? RARITY_COLOR[sp.rarity] : 'rgba(255,255,255,0.18)'; c.lineWidth = 2; c.stroke();
    if (e) {
      drawFish(c, sp, x + 66, y + 44, 1, 0.95, i * 2.1);
      text(c, sp.name, x + 128, y + 30, 17, '#ffffff');
      text(c, `${RARITY[sp.rarity]} · ×${e.count}`, x + 128, y + 56, 14, RARITY_COLOR[sp.rarity], 'left', 600);
      text(c, `best ${e.best.toFixed(1)} kg`, x + 128, y + 80, 14, '#ffd98a', 'left', 600);
    } else {
      drawFish(c, sp, x + 66, y + 44, 1, 0.95, i * 2.1, 0.16);
      text(c, '???', x + 128, y + 34, 20, '#7a94a8');
      text(c, `${['Pier','Reef','Deep'][sp.spots[0]]} · ${BAITS[sp.bait].short}`, x + 128, y + 64, 13, '#7a94a8', 'left', 600);
    }
  });
  text(c, 'press L or click to close', 640, 640, 16, '#8fb8cc', 'center', 600);
}

function drawOver(c, g) {
  c.fillStyle = 'rgba(6,16,28,0.55)'; c.fillRect(0, 0, W, H);
  panel(c, 290, 120, 700, 470, 'rgba(14,34,40,0.95)');
  text(c, g.won ? '🏆 HARBOR CHAMPION!' : '🌅 THE FESTIVAL DAWNS', 640, 186, 42, '#fff0bc', 'center', 900);
  const found = Object.keys(g.log).length;
  const lines = [
    `Seven dusks fished · ${g.totalCaught} fish landed`,
    `${found}/12 species in the log · biggest ${g.bestKg.toFixed(1)} kg`,
    `Final purse: 🪙 ${g.coins} coins`,
    g.won ? 'The festival feast is yours. The harbor sings your name!'
          : 'The quota slipped away — but the tides always return.',
    g.log.levi ? '★ You landed the OLD LEVIATHAN. Legend. ★' : 'The Old Leviathan still circles the deep channel...',
  ];
  lines.forEach((s, i) => text(c, s, 640, 258 + i * 44, 22, i === 4 ? '#ffd98a' : '#eaffea', 'center', i === 4 ? 900 : 700));
  const pulse = 1 + Math.sin(g.t * 4) * 0.04;
  c.save(); c.translate(640, 516); c.scale(pulse, pulse);
  rr(c, -190, -32, 380, 64, 32); c.fillStyle = '#e8763a'; c.fill();
  c.strokeStyle = '#ffd98a'; c.lineWidth = 3; c.stroke();
  text(c, '↻  FISH AGAIN (R)', 0, 1, 26, '#ffffff', 'center', 900);
  c.restore();
}

export function render(c, g) {
  c.save();
  if (g.shake > 0) c.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  drawSky(c, g);
  drawWater(c, g);
  for (const f of g.fish) {
    if (f.state === 'hooked') continue;
    const scale = 0.55 + Math.min(1.5, f.kg / 14);
    drawFish(c, f.sp, f.x, f.y, f.dir, scale, f.phase, f.sp.rarity >= 3 ? 0.96 : 0.88);
    if (f.state === 'biting') {
      text(c, '!', f.x, f.y - 52, 44, '#ffe08a', 'center', 900);
    } else if (f.interest > 0.25 && g.phase === 'waiting') {
      text(c, '?', f.x, f.y - 40, 26, 'rgba(220,245,255,0.9)', 'center', 900);
    }
  }
  drawPierAndFisher(c, g);
  if (g.hooked) {
    const f = g.hooked, scale = 0.7 + Math.min(1.7, f.kg / 12);
    drawFish(c, f.sp, f.x, f.y, -1, scale, g.t * 9);
    if (f.running) text(c, '💨 RUN!', f.x, f.y - 58, 22, '#ff9a8a', 'center', 900);
  }
  for (const r of g.ripples) {
    c.strokeStyle = `rgba(220,245,255,${r.life * 0.7})`; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, 6.29); c.stroke();
  }
  c.fillStyle = 'rgba(225,248,255,0.95)';
  for (const p of g.particles) { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.29); c.fill(); }
  if (g.weather.name === 'Harbor Fog' && g.screen === 'play') {
    c.fillStyle = 'rgba(210,225,235,0.20)'; c.fillRect(0, 120, W, 300);
    c.fillStyle = 'rgba(210,225,235,0.14)'; c.fillRect(0, 300, W, 240);
  }
  c.restore();
  if (g.screen === 'play') { drawHud(c, g); drawGauges(c, g); drawCatchCard(c, g); }
  if (g.screen === 'title') drawTitle(c, g);
  if (g.screen === 'shop') { drawHud(c, g); drawShop(c, g); }
  if (g.screen === 'log') drawLog(c, g);
  if (g.screen === 'over') drawOver(c, g);
  if (g.message && g.msgT > 0 && g.screen === 'shop') {
    panel(c, 390, 676, 500, 36, 'rgba(20,40,30,0.9)');
    text(c, g.message, 640, 694, 16, '#eaffea', 'center');
  }
}
