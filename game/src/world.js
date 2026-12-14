// Game state and simulation: casting, bites, the reel fight, days, shop, log.
import { SPECIES, WEATHERS, UPGRADES, fishValue } from './species.js';
import { sfx } from './audio.js';

export const W = 1280, H = 720, WATER_Y = 300, FLOOR_Y = 690;
export const LAYER_Y = [360, 500, 630];
let seed = 1;
export function setSeed(s) { seed = s >>> 0 || 1; }
export function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const rr = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

export function newGame() {
  return {
    screen: 'title', day: 1, coins: 40, quota: 120, earnedToday: 0,
    timeLeft: 120, weather: WEATHERS[0], spot: 0, bait: 0,
    gear: { rod: 0, line: 0, reel: 0, creel: 0, bait: 0, lamp: 0 },
    creel: [], log: {}, totalCaught: 0, bestKg: 0, message: '', msgT: 0,
    phase: 'aim', power: 0, powerDir: 1, aimX: 820,
    lure: null, fish: [], particles: [], ripples: [], birds: [],
    hooked: null, tension: 0, lineDist: 0, slackT: 0, strainT: 0,
    biteT: 0, waitT: 0, catchCard: null, shopSel: 0, t: 0, shake: 0,
    dayLog: [], won: false,
  };
}
export function creelCap(g) { return 6 + g.gear.creel * 4; }
export function creelValue(g) { return g.creel.reduce((s, f) => s + f.value, 0); }

export function startDay(g) {
  g.screen = 'play'; g.phase = 'aim'; g.timeLeft = 120; g.earnedToday = 0;
  g.creel = []; g.dayLog = []; g.hooked = null; g.lure = null; g.catchCard = null;
  g.weather = WEATHERS[Math.floor(rnd() * WEATHERS.length)];
  g.quota = 120 + (g.day - 1) * 110;
  spawnFish(g);
  say(g, `Day ${g.day} — ${g.weather.name}. Quota ${g.quota} coins before dark!`);
}
function say(g, text) { g.message = text; g.msgT = 4; }

function spawnFish(g) {
  g.fish = [];
  for (let i = 0; i < 16; i++) g.fish.push(makeFish(g));
}
function makeFish(g) {
  const pool = SPECIES.filter((s) => s.spots.includes(g.spot));
  const weighted = [];
  for (const s of pool) { const w = [26, 14, 6, 2.2, 0.7][s.rarity]; weighted.push([s, w]); }
  let total = weighted.reduce((a, x) => a + x[1], 0), roll = rnd() * total, sp = pool[0];
  for (const [s, w] of weighted) { roll -= w; if (roll <= 0) { sp = s; break; } }
  const kg = rr(sp.kg[0], sp.kg[1]);
  return {
    sp, kg, x: rr(420, 1240), y: LAYER_Y[sp.layer] + rr(-34, 34),
    dir: rnd() < 0.5 ? -1 : 1, speed: rr(14, 34) * (1.2 - sp.strength * 0.18),
    phase: rr(0, 6.28), interest: 0, state: 'swim', fleeT: 0,
  };
}

export function castLure(g) {
  const power = g.power;
  const targetX = 430 + (g.aimX - 430) * (0.45 + power * 0.65);
  g.lure = { x: 300, y: 238, tx: Math.min(1240, targetX), t: 0, depth: g.bait === 2 ? 2 : g.bait, sinking: false, bob: 0 };
  g.phase = 'casting'; sfx.cast();
}
function lureLands(g) {
  const l = g.lure; l.x = l.tx; l.y = WATER_Y + 6; l.sinking = true;
  g.phase = 'waiting'; g.waitT = 0; g.biteT = 0;
  splash(g, l.x, WATER_Y, 16); sfx.splash();
  for (const f of g.fish) if (Math.abs(f.x - l.x) < 90) { f.state = 'flee'; f.fleeT = 0.7; f.dir = f.x < l.x ? -1 : 1; }
}
export function splash(g, x, y, n) {
  for (let i = 0; i < n; i++) g.particles.push({ x, y, vx: rr(-70, 70), vy: rr(-190, -40), life: rr(0.3, 0.8), r: rr(1.5, 3.5), kind: 'drop' });
  g.ripples.push({ x, y: WATER_Y + 4, r: 6, life: 1 });
}

function biteChance(g, f) {
  let c = 0.16 * g.weather.bite;
  if (f.sp.bait === g.bait) c *= 2.6; else c *= 0.45;
  if (g.weather.name === 'Harbor Fog' && g.bait === 2) c *= 1.8;
  if (g.weather.name === 'Sea Wind' && f.sp.layer === 0) c *= 0.5;
  c *= 1 + g.gear.lamp * 0.22;
  c *= [1, 0.75, 0.45, 0.25, 0.12][f.sp.rarity];
  return c;
}

export function hookFish(g) {
  const f = g.fish.find((x) => x.state === 'biting');
  if (!f) return false;
  f.state = 'hooked'; g.hooked = f; g.phase = 'reeling';
  g.tension = 0.35; g.lineDist = Math.max(150, Math.abs(f.x - 300) * 0.6); g.slackT = 0; g.strainT = 0;
  f.stamina = 1; f.runT = rr(0.6, 1.4); f.running = false;
  splash(g, f.x, WATER_Y, 22); sfx.hook(); g.shake = 5;
  say(g, `Hooked! Something ${f.sp.rarity >= 2 ? 'BIG' : 'lively'} is on the line!`);
  return true;
}

function landFish(g) {
  const f = g.hooked, value = fishValue(f.sp, f.kg);
  const rec = { sp: f.sp, kg: f.kg, value };
  g.creel.push(rec); g.dayLog.push(rec); g.totalCaught++;
  g.bestKg = Math.max(g.bestKg, f.kg);
  const entry = g.log[f.sp.id] || { count: 0, best: 0 };
  entry.count++; entry.best = Math.max(entry.best, f.kg); g.log[f.sp.id] = entry;
  g.catchCard = { ...rec, t: 3.2, isNew: entry.count === 1 };
  g.fish = g.fish.filter((x) => x !== f);
  g.fish.push(makeFish(g));
  g.hooked = null; g.lure = null; g.phase = 'aim'; g.power = 0;
  splash(g, 340, WATER_Y, 26); sfx.catch(f.sp.rarity >= 2); g.shake = 3;
  if (g.creel.length >= creelCap(g)) say(g, 'Creel full! The day ends — sell the catch.');
}
function loseFish(g, why) {
  if (g.hooked) { g.hooked.state = 'flee'; g.hooked.fleeT = 2; g.hooked.dir = 1; }
  g.hooked = null; g.lure = null; g.phase = 'aim'; g.power = 0;
  say(g, why); g.shake = 4;
}

export function endDay(g) {
  const sold = creelValue(g);
  g.coins += sold; g.earnedToday = sold;
  g.screen = 'shop'; g.shopSel = 0; g.message = ''; g.msgT = 0; sfx.bell(); if (sold > 0) sfx.coin();
}
export function nextDay(g) {
  if (g.day >= 7) {
    g.screen = 'over';
    g.won = g.earnedToday >= g.quota;
    return;
  }
  g.day++; startDay(g);
}
export function upgradeCost(g, up) { return Math.round(up.base * Math.pow(1.75, g.gear[up.id])); }
export function buyUpgrade(g, idx) {
  const up = UPGRADES[idx], cost = upgradeCost(g, up);
  if (g.gear[up.id] >= 3) { say(g, 'Already the finest in the harbor.'); sfx.deny(); return; }
  if (g.coins < cost) { say(g, `Need ${cost} coins for ${up.name}.`); sfx.deny(); return; }
  g.coins -= cost; g.gear[up.id]++; sfx.coin();
  say(g, `${up.name} level ${g.gear[up.id]} — ${up.desc}.`);
}

export function update(g, dt, input) {
  g.t += dt;
  if (g.msgT > 0) g.msgT -= dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 14);
  if (g.catchCard) { g.catchCard.t -= dt; if (g.catchCard.t <= 0) g.catchCard = null; }
  for (const p of g.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; }
  g.particles = g.particles.filter((p) => p.life > 0);
  for (const r of g.ripples) { r.r += 46 * dt; r.life -= dt * 0.9; }
  g.ripples = g.ripples.filter((r) => r.life > 0);
  if (rnd() < dt * 0.25) g.birds.push({ x: -30, y: rr(40, 130), v: rr(36, 60), ph: rr(0, 6) });
  for (const b of g.birds) b.x += b.v * dt;
  g.birds = g.birds.filter((b) => b.x < W + 40);
  if (g.screen !== 'play') { swimFish(g, dt, true); return; }

  g.timeLeft -= dt;
  if (g.timeLeft <= 0 || g.creel.length >= creelCap(g)) { endDay(g); return; }

  if (g.phase === 'aim') {
    if (input.hold) {
      g.power += g.powerDir * dt * 1.15;
      if (g.power > 1) { g.power = 1; g.powerDir = -1; }
      if (g.power < 0) { g.power = 0; g.powerDir = 1; }
    }
  } else if (g.phase === 'casting') {
    const l = g.lure; l.t += dt * 1.5;
    const k = Math.min(1, l.t);
    l.x = 300 + (l.tx - 300) * k;
    l.y = 238 + (WATER_Y - 238) * k - Math.sin(k * Math.PI) * 130;
    if (k >= 1) lureLands(g);
  } else if (g.phase === 'waiting') {
    const l = g.lure; g.waitT += dt;
    if (input.up) l.depth = Math.max(0, l.depth - dt * 1.6);
    if (input.down) l.depth = Math.min(2, l.depth + dt * 1.6);
    const targetY = LAYER_Y[Math.round(l.depth)];
    l.y += (targetY - l.y) * Math.min(1, dt * 2.2);
    l.bob += dt * 6;
    let biting = null;
    for (const f of g.fish) {
      if (f.state === 'biting') biting = f;
      if (f.state !== 'swim') continue;
      const near = Math.abs(f.x - l.x) < 200 && Math.abs(f.y - l.y) < 115;
      if (near) {
        f.interest += dt * biteChance(g, f) * 5.2;
        f.dir = f.x < l.x ? 1 : -1;
        f.x += f.dir * dt * 26;
        if (f.interest > 1 && !biting) {
          f.state = 'biting'; f.biteWindow = 0.85; biting = f;
          splash(g, l.x, WATER_Y, 10); sfx.bite();
          say(g, 'BITE! Press SPACE / click to hook!');
        }
      } else f.interest = Math.max(0, f.interest - dt * 0.4);
    }
    if (biting) {
      biting.biteWindow -= dt; biting.x = l.x + Math.sin(g.t * 22) * 7; biting.y = l.y + 16;
      if (biting.biteWindow <= 0) {
        biting.state = 'flee'; biting.fleeT = 1.6; biting.interest = 0;
        say(g, 'It slipped the hook... cast again.'); sfx.escape();
      }
    }
    if (g.waitT > 26) { say(g, 'Nothing down there. Reel in and try another spot.'); g.lure = null; g.phase = 'aim'; }
  } else if (g.phase === 'reeling') {
    const f = g.hooked;
    f.runT -= dt;
    if (f.runT <= 0) { f.running = !f.running && rnd() < 0.75; f.runT = f.running ? rr(0.5, 1.1) : rr(0.7, 1.6); }
    const strength = f.sp.strength * (0.7 + f.kg / f.sp.kg[1] * 0.6);
    const runPull = f.running ? strength * 0.55 : strength * 0.13;
    if (input.hold) {
      g.tension += dt * (0.25 + runPull) / (1 + g.gear.rod * 0.22);
      const reelSpeed = (80 + g.gear.reel * 26) * (1 - Math.min(0.75, g.tension * 0.55));
      g.lineDist -= reelSpeed * dt * (f.running ? 0.25 : 1);
      if (rnd() < dt * 22) sfx.reel();
      f.stamina -= dt * 0.045;
    } else {
      g.tension -= dt * 0.5;
      g.lineDist += dt * (f.running ? 34 * strength : 7);
      f.stamina = Math.min(1, f.stamina + dt * 0.02);
    }
    g.tension = Math.max(0, Math.min(1.25, g.tension));
    f.x = 300 + g.lineDist;
    f.y += ((WATER_Y + 60 + Math.sin(g.t * 3.1) * 46) - f.y) * Math.min(1, dt * 2.4);
    if (rnd() < dt * 7) splash(g, f.x, WATER_Y, 4);
    const snapAt = 1 + g.gear.line * 0.14;
    if (g.tension >= snapAt) g.strainT += dt; else g.strainT = Math.max(0, g.strainT - dt * 2);
    if (g.tension < 0.07) g.slackT += dt; else g.slackT = Math.max(0, g.slackT - dt * 2);
    if (g.strainT > 0.55) { sfx.snap(); loseFish(g, 'SNAP! The line broke — ease off during runs.'); return; }
    if (g.slackT > 1.5) { sfx.escape(); loseFish(g, 'Too much slack — it shook free.'); return; }
    if (g.lineDist <= 46) { landFish(g); return; }
    if (g.lineDist > 980) { sfx.escape(); loseFish(g, 'It ran to the deep channel and was gone.'); return; }
  }
  swimFish(g, dt, false);
}
function swimFish(g, dt, ambient) {
  for (const f of g.fish) {
    if (f.state === 'hooked' || f.state === 'biting') continue;
    if (f.state === 'flee') { f.fleeT -= dt; f.x += f.dir * dt * 150; if (f.fleeT <= 0) f.state = 'swim'; }
    else if (!(g.phase === 'waiting' && f.interest > 0.05)) {
      f.x += f.dir * f.speed * dt;
      f.y += Math.sin(g.t * 1.7 + f.phase) * dt * 9;
      const home = LAYER_Y[f.sp.layer];
      f.y += (home - f.y) * dt * 0.25;
    }
    if (f.x < 410) { f.x = 410; f.dir = 1; }
    if (f.x > 1252) { f.x = 1252; f.dir = -1; }
    f.phase += dt * (2 + f.speed * 0.06);
  }
  if (ambient && g.fish.length === 0) spawnFish(g);
}
export function changeSpot(g, spot) {
  if (g.phase !== 'aim' || g.spot === spot) return;
  g.spot = spot; spawnFish(g);
  say(g, `Moved to the ${['Old Pier', 'Coral Reef', 'Deep Channel'][spot]}.`);
}
export function cycleBait(g) {
  const max = g.gear.bait; // 0 worm only, 1 +shrimp, 2+ +glow
  g.bait = (g.bait + 1) % (Math.min(2, max) + 1);
  say(g, `Bait: ${['Earthworm', 'River Shrimp', 'Glow Lure'][g.bait]}.`);
}
