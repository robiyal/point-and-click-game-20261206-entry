// character.js — GhostPostman (walks to hotspots, bobs) and Cat (tail sway,
// blink). Pure logic: positions and timers only, no canvas.
import { CONFIG } from './config.js';

export class GhostPostman {
  constructor() {
    this.x = CONFIG.postman.startX;
    this.y = CONFIG.postman.startY;
    this.targetX = this.x;
    this.walking = false;
    this.face = 1;
    this.bob = 0;
    this.arrived = null;
  }

  walkTo(x, onArrive) {
    this.targetX = x;
    this.walking = true;
    this.arrived = onArrive || null;
    if (x !== this.x) {
      this.face = x > this.x ? 1 : -1;
    }
  }

  update(dt) {
    if (!this.walking) return;

    const dx = this.targetX - this.x;
    const step = CONFIG.walkSpeed * dt;

    if (Math.abs(dx) <= step) {
      this.x = this.targetX;
      this.walking = false;
      this.bob = (this.bob + dt) % 1;
      const cb = this.arrived;
      this.arrived = null;
      if (cb) cb();
    } else {
      this.x += Math.sign(dx) * step;
      this.face = Math.sign(dx);
      this.bob = (this.bob + dt) % 1;
    }
  }

  height() {
    return CONFIG.postman.height;
  }
}

export class Cat {
  constructor() {
    this.x = CONFIG.cat.startX ?? CONFIG.cat.x ?? 0;
    this.y = CONFIG.cat.startY ?? CONFIG.cat.y ?? 0;
    this.tailPhase = CONFIG.cat.tailPhase ?? 0;
    this.blinking = CONFIG.cat.blinking ?? false;
    this._blinkTimer = CONFIG.cat.blinkInterval ?? 3;
  }

  update(dt) {
    const tailSpeed = CONFIG.cat.tailSpeed ?? 1;
    this.tailPhase = (this.tailPhase + dt * tailSpeed) % (Math.PI * 2);

    const interval = CONFIG.cat.blinkInterval ?? 3;
    const duration = CONFIG.cat.blinkDuration ?? 0.15;

    this._blinkTimer -= dt;
    if (this._blinkTimer <= 0) {
      this.blinking = !this.blinking;
      this._blinkTimer = this.blinking ? duration : interval;
    }
  }
}
