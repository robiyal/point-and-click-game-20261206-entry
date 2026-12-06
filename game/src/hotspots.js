// hotspots.js — the three clickable spots of the post office: the mailbox,
// the wall clock, the desk drawer. Pure logic: hit-testing and used flags
// only, no canvas, no DOM. Each entry keeps both the flat x/y/w/h the
// renderer draws and the rect the hit-test reads, so the two can never
// drift apart. The look/use lines are flavor text for the spot.
import { CONFIG } from './config.js';
import { pointInRect } from './world.js';

const SPOT_TEXT = {
  mailbox: [
    'Kotak surat tua dari kayu jati. Ada sesuatu di dalamnya.',
    'Kamu membuka kotak surat.'
  ],
  wallClock: [
    'Jam dinding berhenti pukul 11:58.',
    'Jarum jam tak bergerak sejak surat terakhir ditulis.'
  ],
  drawer: [
    'Laci meja Pak Pos. Terkunci rapat.',
    'Kamu mencoba membuka laci.'
  ]
};

function buildEntry(spec) {
  const text = SPOT_TEXT[spec.id] || ['', ''];
  return {
    id: spec.id,
    label: spec.label,
    x: spec.x,
    y: spec.y,
    w: spec.w,
    h: spec.h,
    rect: { x: spec.x, y: spec.y, w: spec.w, h: spec.h },
    used: false,
    glow: false,
    lookText: text[0],
    useText: text[1]
  };
}

export class Hotspots {
  constructor() {
    const hs = CONFIG.hotspots;
    this.entries = [
      buildEntry(hs.mailbox),
      buildEntry(hs.wallClock),
      buildEntry(hs.drawer)
    ];
  }

  list() {
    return this.entries;
  }

  getById(id) {
    return this.entries.find((e) => e.id === id) || null;
  }

  hitAt(x, y) {
    return this.entries.find((e) => pointInRect(x, y, e.rect)) || null;
  }

  markUsed(id) {
    const entry = this.getById(id);
    if (entry) entry.used = true;
  }

  // Glow is a pose marker only (shots.js sets it for the staged frames);
  // the live hover glow is computed by main.js from the mouse position,
  // so this flag never changes what the renderer draws.
  setGlow(id) {
    for (const entry of this.entries) entry.glow = entry.id === id;
  }

  isUsed(id) {
    const entry = this.getById(id);
    return entry ? entry.used : false;
  }

  allUsed() {
    return this.entries.length === 3 && this.entries.every((e) => e.used);
  }
}
