// inventory.js — the two-slot bag behind the TAS strip: the stamp and the
// drawer key. Each item is used exactly once, in order, and the strip never
// holds more than two. Unknown ids and duplicates are refused. Pure logic,
// no canvas.
import { CONFIG } from './config.js';

const MAX_SLOTS = 2;

export class Inventory {
  constructor() {
    this.slots = [];
  }

  add(id) {
    const item = CONFIG.items[id];
    if (!item) return false;
    if (this.has(id)) return false;
    if (this.slots.length >= MAX_SLOTS) return false;
    // Slots hold the shared CONFIG item objects (read-only: only id/name
    // are ever read), so the strip and the game can never disagree on a
    // name.
    this.slots.push(item);
    return true;
  }

  has(id) {
    return this.slots.some((s) => s.id === id);
  }

  remove(id) {
    const at = this.slots.findIndex((s) => s.id === id);
    if (at < 0) return false;
    this.slots.splice(at, 1);
    return true;
  }

  names() {
    return this.slots.map((s) => s.name);
  }

  count() {
    return this.slots.length;
  }
}
