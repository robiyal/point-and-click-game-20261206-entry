// inventory.js — the two-slot inventory strip (PERANGKO, KUNCI LACI).
// Pure logic: add/has/remove. Rendered by render.js drawInventory.
import { CONFIG } from './config.js';

export class Inventory {
  constructor() {
    this.slots = [];
  }

  add(itemId) {
    if (this.has(itemId) || this.slots.length >= 2) return false;

    const item = CONFIG.items[itemId];
    if (!item) return false;

    this.slots.push(item);
    return true;
  }

  has(itemId) {
    return this.slots.some((item) => item.id === itemId);
  }

  remove(itemId) {
    const index = this.slots.findIndex((item) => item.id === itemId);
    if (index === -1) return false;

    this.slots.splice(index, 1);
    return true;
  }

  names() {
    return this.slots.map((item) => item.name);
  }

  count() {
    return this.slots.length;
  }
}
