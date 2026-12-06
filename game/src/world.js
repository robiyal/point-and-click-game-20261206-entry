// world.js — deterministic geometry of the post office: wall, window light,
// shelves with parcels, desk, mailbox, drawer, clock, floor. No DOM, no
// canvas, no clock: the same seed always builds the same room, so
// screenshots come out byte-identical run after run.
import { CONFIG } from './config.js';

// mulberry32 — tiny seeded PRNG. Every rand() call is counted, so the
// parcel layout below is a pure function of the seed.
function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PARCEL_COLORS = ['#C49F63', '#A67C52', '#D9B380', '#8C6B4A'];
const SHELF_ROWS = [120, 300, 480];

// One shelf row of parcels, scattered left to right with seeded jitter.
// Parcels sit on the shelf plank (drawn at x 200..1080) and are spaced
// 200 px apart so they never overlap. Consumes rand() in a fixed order
// (row count, then x / y / w / h / color per parcel) so the layout never
// drifts between runs.
function scatterParcels(rand, shelfY, out) {
  const count = 4 + Math.floor(rand() * 3);
  for (let i = 0; i < count; i++) {
    out.push({
      x: 220 + i * 200 + Math.floor(rand() * 30),
      y: shelfY - (60 + Math.floor(rand() * 30)),
      w: 80 + Math.floor(rand() * 40),
      h: 60 + Math.floor(rand() * 30),
      color: PARCEL_COLORS[Math.floor(rand() * PARCEL_COLORS.length)]
    });
  }
}

// Geometry the renderer consumes. Hotspot rects come straight from CONFIG
// so the painted mailbox / drawer / clock sit exactly where the clickable
// rects are; the clock is fixed at 11:58, the floor is only the bottom
// strip (y 620..720) so it never covers the desk.
export function buildScene(seed) {
  const rand = seededRandom(seed);
  const hs = CONFIG.hotspots;
  const parcels = [];
  for (const shelfY of SHELF_ROWS) scatterParcels(rand, shelfY, parcels);
  return {
    wallGradient: { top: '#FF9E4A', bottom: '#2C1B0E' },
    window: { x: 60, y: 60, w: 300, h: 260, lightColor: 'rgba(255,224,130,0.6)' },
    shelves: [...SHELF_ROWS],
    parcels,
    desk: { x: 420, y: 440, w: 440, h: 140 },
    mailbox: { x: hs.mailbox.x, y: hs.mailbox.y, w: hs.mailbox.w, h: hs.mailbox.h },
    drawer: { x: hs.drawer.x, y: hs.drawer.y, w: hs.drawer.w, h: hs.drawer.h },
    clock: { x: hs.wallClock.x + hs.wallClock.w / 2, y: hs.wallClock.y + hs.wallClock.h / 2, r: 70 },
    floor: { y: 620, height: 100 },
    cat: { x: CONFIG.cat.x, y: CONFIG.cat.y }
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
