// character.js — movement and idle life for Pak Pos (the ghost postman)
// and the black cat. Pure logic: positions and timers only, no canvas.
// The postman walks to a target x at the configured speed and calls back
// on arrival; the cat sways its tail and blinks on its own clock.
import { CONFIG } from './config.js';

const BLINK_EVERY = 3; // seconds between cat blinks
const BLINK_HOLD = 0.15; // seconds the eyes stay shut
const TAIL_SPEED = 1; // radians per second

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
    if (x !== this.x) this.face = x > this.x ? 1 : -1;
  }

  update(dt) {
    if (!this.walking) return;
    const gap = this.targetX - this.x;
    const step = CONFIG.walkSpeed * dt;
    if (Math.abs(gap) <= step) {
      this.x = this.targetX;
      this.walking = false;
      this.tickBob(dt);
      const done = this.arrived;
      this.arrived = null;
      if (done) done();
    } else {
      this.x += Math.sign(gap) * step;
      this.face = Math.sign(gap);
      this.tickBob(dt);
    }
  }

  // Bob is a 0..1 phase, not pixels: the renderer adds it to its own sine
  // bob, so walking adds a small extra bounce without ever moving the
  // ghost off his feet.
  tickBob(dt) {
    this.bob = (this.bob + dt) % 1;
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
    this._blinkTimer = CONFIG.cat.blinkInterval ?? BLINK_EVERY;
  }

  update(dt) {
    this.tailPhase = (this.tailPhase + dt * TAIL_SPEED) % (Math.PI * 2);
    this._blinkTimer -= dt;
    if (this._blinkTimer > 0) return;
    this.blinking = !this.blinking;
    this._blinkTimer = this.blinking ? BLINK_HOLD : BLINK_EVERY;
  }
}
