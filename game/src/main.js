// Senja Harbor — boot, input, main loop, screenshot scenes.
import { W, H, newGame, startDay, update, castLure, hookFish, changeSpot, cycleBait, buyUpgrade, nextDay, setSeed, splash } from './world.js';
import { render, drawFish } from './render.js';
import { SPECIES } from './species.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let g = newGame();
const input = { hold: false, up: false, down: false };
let muted = false, logFrom = 'play';
const params = new URLSearchParams(location.search);
setSeed(parseInt(params.get('seed') || '7', 10));

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
}
addEventListener('resize', resize); resize();
function toGame(e) {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  const ox = (canvas.width - W * scale) / 2, oy = (canvas.height - H * scale) / 2;
  return { x: (e.clientX * (canvas.width / innerWidth) - ox) / scale, y: (e.clientY * (canvas.height / innerHeight) - oy) / scale };
}

function press() {
  ensureAudio();
  if (g.screen === 'title') { startDay(g); return; }
  if (g.screen === 'over') { g = newGame(); startDay(g); return; }
  if (g.screen === 'log') { g.screen = logFrom; return; }
  if (g.screen === 'shop') return;
  if (g.phase === 'waiting' && hookFish(g)) return;
  input.hold = true;
}
function release() {
  if (g.screen === 'play' && g.phase === 'aim' && input.hold && g.power > 0.04) castLure(g);
  input.hold = false;
}
canvas.addEventListener('pointerdown', (e) => {
  const p = toGame(e);
  if (g.screen === 'shop') {
    ensureAudio();
    for (let i = 0; i < 6; i++) {
      const x = 292 + (i % 2) * 368, y = 222 + Math.floor(i / 2) * 104;
      if (p.x > x && p.x < x + 348 && p.y > y && p.y < y + 90) { g.shopSel = i; buyUpgrade(g, i); return; }
    }
    if (p.y > 560) { nextDay(g); return; }
    return;
  }
  press();
});
addEventListener('pointerup', release);
canvas.addEventListener('pointermove', (e) => {
  const p = toGame(e);
  g.aimX = Math.max(450, Math.min(1240, p.x));
});
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') {
    e.preventDefault();
    if (g.screen === 'shop' && k === 'enter') { ensureAudio(); nextDay(g); return; }
    if (g.screen === 'over' && k === 'enter') { g = newGame(); startDay(g); return; }
    press();
  }
  if (k === 'w' || k === 'arrowup') input.up = true;
  if (k === 's' || k === 'arrowdown') input.down = true;
  if (g.screen === 'play') {
    if (k === '1') changeSpot(g, 0);
    if (k === '2') changeSpot(g, 1);
    if (k === '3') changeSpot(g, 2);
    if (k === 'q') cycleBait(g);
    if (k === 'r' && g.phase === 'waiting') { g.lure = null; g.phase = 'aim'; }
  }
  if (g.screen === 'shop' && k >= '1' && k <= '6') { g.shopSel = +k - 1; buyUpgrade(g, +k - 1); }
  if (k === 'l' && (g.screen === 'play' || g.screen === 'shop')) { logFrom = g.screen; g.screen = 'log'; }
  else if (k === 'l' && g.screen === 'log') g.screen = logFrom;
  if (k === 'm') { muted = !muted; }
  if (k === 'r' && g.screen === 'over') { g = newGame(); startDay(g); }
});
addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === ' ') release();
  if (k === 'w' || k === 'arrowup') input.up = false;
  if (k === 's' || k === 'arrowdown') input.down = false;
});

// Deterministic scenes for screenshots (?shot=cover|title|shop|log) — real game state, posed.
function shotScene(name) {
  setSeed(42);
  g = newGame(); startDay(g);
  g.day = 3; g.quota = 340; g.coins = 386; g.timeLeft = 74; g.spot = 1; g.bait = 1;
  g.gear = { rod: 1, line: 1, reel: 1, creel: 1, bait: 2, lamp: 1 };
  const mk = (id, kg) => { const sp = SPECIES.find((s) => s.id === id); return { sp, kg, value: Math.round(sp.price * (0.6 + kg / sp.kg[1])) }; };
  g.creel = [mk('snapper', 3.8), mk('mackerel', 1.1), mk('squid', 2.2), mk('koi', 2.9)];
  g.totalCaught = 23;
  for (const [id, n, best] of [['sardine', 9, 0.5], ['mackerel', 7, 1.4], ['puffer', 3, 1.6], ['snapper', 5, 4.4], ['grouper', 2, 8.1], ['squid', 4, 2.7], ['koi', 1, 2.9], ['eel', 2, 3.0], ['tuna', 1, 19.5]])
    g.log[id] = { count: n, best };
  if (name === 'title') { g.screen = 'title'; }
  if (name === 'shop') {
    g.dayLog = [...g.creel, mk('grouper', 7.6), mk('tuna', 18.2)];
    g.earnedToday = g.dayLog.reduce((s, f) => s + f.value, 0);
    g.quota = 340; g.screen = 'shop'; g.shopSel = 2;
  }
  if (name === 'log') { g.screen = 'log'; }
  if (name === 'cover') {
    // mid-fight with a Crown Marlin, catch card up, line taut
    const marlin = SPECIES.find((s) => s.id === 'marlin');
    const f = g.fish[0];
    Object.assign(f, { sp: marlin, kg: 54, x: 880, y: 392, state: 'hooked', stamina: 0.6, running: true, runT: 9 });
    g.hooked = f; g.phase = 'reeling'; g.tension = 0.68; g.lineDist = 580;
    g.catchCard = { ...mk('koi', 2.9), t: 3, isNew: true };
    g.message = 'IT RUNS! EASE OFF!'; g.msgT = 9;
    splash(g, 880, 300, 30);
  }
  for (let i = 0; i < 40; i++) update(g, 1 / 30, { hold: false, up: false, down: false });
  if (name === 'cover') { g.tension = 0.68; g.hooked.x = 880; g.hooked.y = 392; g.lineDist = 580; }
}
const shot = params.get('shot');
if (shot) shotScene(shot);
window.__game = () => g;
window.__drawFish = drawFish;

let last = performance.now(), statusT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(g, dt, input);
  else g.t += dt;
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b1c2c'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  render(ctx, g);
  statusT -= dt;
  if (statusT <= 0) {
    statusT = 1;
    status.textContent = g.screen === 'play'
      ? `Day ${g.day}, ${Math.ceil(g.timeLeft)} seconds left, creel ${g.creel.length} fish, phase ${g.phase}`
      : `Senja Harbor, ${g.screen} screen`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
