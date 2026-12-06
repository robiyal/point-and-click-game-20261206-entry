// world.js — deterministic scene geometry (seeded RNG, no Date/Math.random).
import { CONFIG } from './config.js';

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pointInRect(px, py, rect) {
  return (
    px >= rect.x &&
    px <= rect.x + rect.w &&
    py >= rect.y &&
    py <= rect.y + rect.h
  );
}

// Geometry the renderer consumes: wall gradient, window light, shelf with
// seeded parcels, desk, mailbox, drawer, clock (fixed at 11:58) and floor.
// Fully deterministic for a given seed: no Date, no Math.random.
export function buildScene(seed) {
  const rand = mulberry32(seed);
  const hs = CONFIG.hotspots;
  const parcelColors = ['#C49F63', '#A67C52', '#D9B380', '#8C6B4A'];
  const parcels = [];
  for (let s = 0; s < 3; s++) {
    const shelfY = 120 + s * 180;
    const n = 4 + Math.floor(rand() * 3);
    for (let j = 0; j < n; j++) {
      parcels.push({
        x: 220 + j * 200 + Math.floor(rand() * 30),
        y: shelfY - (60 + Math.floor(rand() * 30)),
        w: 80 + Math.floor(rand() * 40),
        h: 60 + Math.floor(rand() * 30),
        color: parcelColors[Math.floor(rand() * parcelColors.length)]
      });
    }
  }
  return {
    wallGradient: { top: '#FF9E4A', bottom: '#2C1B0E' },
    window: { x: 60, y: 60, w: 300, h: 260, lightColor: 'rgba(255,224,130,0.6)' },
    shelf: { x: 450, y: 100, w: 300, h: 20, count: 5 },
    shelves: [120, 300, 480],
    parcels,
    desk: { x: 420, y: 440, w: 440, h: 140 },
    mailbox: { x: hs.mailbox.x, y: hs.mailbox.y, w: hs.mailbox.w, h: hs.mailbox.h },
    drawer: { x: hs.drawer.x, y: hs.drawer.y, w: hs.drawer.w, h: hs.drawer.h },
    clock: { x: hs.wallClock.x + hs.wallClock.w / 2, y: hs.wallClock.y + hs.wallClock.h / 2, r: 70 },
    floor: { y: 620, height: 100 },
    cat: { x: 790, y: 400 }
  };
}
