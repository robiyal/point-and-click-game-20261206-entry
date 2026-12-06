// hotspots.js — the three usable hotspots: mailbox, wall clock, drawer.
// Pure logic: hit-testing, used/glow state. No canvas, no DOM.
import { CONFIG } from './config.js';

const TEXTS = {
  mailbox: {
    lookText: 'Kotak surat tua dari kayu jati. Ada sesuatu di dalamnya.',
    useText: 'Kamu membuka kotak surat.'
  },
  wallClock: {
    lookText: 'Jam dinding berhenti pukul 11:58.',
    useText: 'Jarum jam tak bergerak sejak surat terakhir ditulis.'
  },
  drawer: {
    lookText: 'Laci meja Pak Pos. Terkunci rapat.',
    useText: 'Kamu mencoba membuka laci.'
  }
};

export class Hotspots {
  constructor() {
    this.hotspots = Object.values(CONFIG.hotspots).map((hotspot) => ({
      id: hotspot.id,
      label: hotspot.label,
      x: hotspot.x,
      y: hotspot.y,
      w: hotspot.w,
      h: hotspot.h,
      rect: { x: hotspot.x, y: hotspot.y, w: hotspot.w, h: hotspot.h },
      used: false,
      glow: false,
      lookText: TEXTS[hotspot.id].lookText,
      useText: TEXTS[hotspot.id].useText
    }));
  }

  list() {
    return this.hotspots;
  }

  getById(id) {
    return this.hotspots.find((item) => item.id === id) || null;
  }

  hitAt(x, y) {
    return (
      this.hotspots.find(
        (hotspot) =>
          x >= hotspot.rect.x &&
          x <= hotspot.rect.x + hotspot.rect.w &&
          y >= hotspot.rect.y &&
          y <= hotspot.rect.y + hotspot.rect.h
      ) || null
    );
  }

  markUsed(id) {
    const hotspot = this.getById(id);
    if (hotspot) hotspot.used = true;
  }

  setGlow(id) {
    for (const hotspot of this.hotspots) {
      hotspot.glow = hotspot.id === id;
    }
  }

  isUsed(id) {
    const hotspot = this.getById(id);
    return hotspot ? hotspot.used : false;
  }

  allUsed() {
    return this.hotspots.length === 3 && this.hotspots.every((hotspot) => hotspot.used);
  }
}
