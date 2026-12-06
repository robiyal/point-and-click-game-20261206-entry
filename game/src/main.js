// main.js — wiring for KANTOR POS HANTU: owns the game object, the
// fixed-step loop, and the input dispatch. Clicks are classified first
// (dialogue box / hotspot / Pak Pos / nothing) and then acted on, so the
// random-click guard lives in one place. The puzzle chain itself lives in
// the logic files: the mailbox hands out the stamp, Pak Pos remembers the
// stamp and hands out the drawer key, the drawer ends the game. ?shot=
// poses render one frozen frame for screenshots.
import { buildScene, pointInRect } from './world.js';
import { Hotspots } from './hotspots.js';
import { Dialogue } from './dialogue.js';
import { Inventory } from './inventory.js';
import { GhostPostman, Cat } from './character.js';
import {
  drawScene,
  drawCharacter,
  drawHotspots,
  drawDialogue,
  drawInventory,
  drawTitle,
  drawWin,
  drawCursor,
  drawHint
} from './render.js';
import { Input } from './input.js';
import { Synth } from './audio.js';
import { SHOT_POSES } from './shots.js';

// ---- wiring constants (numbers the renderer and the logic files agree on)
const FRAME_MS = 1000 / 60;
const SCENE_SEED = 7;
const HINT_TEXT =
  'Klik kotak dialog untuk lanjut — klik hotspot untuk berinteraksi — 1/2/3 pilih, Esc tutup dialog';
const DIALOG_BOX = { x: 120, y: 590, w: 1160, h: 110 };
const GHOST_TOUCH_X = 120;
const GHOST_TOUCH_Y = { min: 300, max: 620 };
const CURSOR_PARK = { x: 1180, y: 660 };
const SPOT_KEYS = ['mailbox', 'wallClock', 'drawer'];

// Where Pak Pos stops next to a spot, so he never stands inside the rect he
// just walked to — a click on him would then hit the spot instead of him.
const PARK_BESIDE = {
  mailbox: (r) => r.x + r.w + 90,
  wallClock: (r) => r.x - 90,
  drawer: (r) => r.x - 130
};

// Keyboard dispatch: key -> what the game does with it. Space/Enter always
// preventDefault (they scroll the page otherwise); the number keys only act
// while playing with no dialogue open.
const KEY_BINDINGS = {
  1: (g) => g.useSpotNumber(0),
  2: (g) => g.useSpotNumber(1),
  3: (g) => g.useSpotNumber(2),
  Escape: (g) => {
    if (g.talk.active) g.talk.close();
  },
  ' ': (g) => {
    if (g.talk.active) g.talk.advance();
  },
  Enter: (g) => {
    if (g.talk.active) g.talk.advance();
  },
  m: (g) => g.sounds.toggleMute(),
  M: (g) => g.sounds.toggleMute(),
  r: (g) => g.freshStart(),
  R: (g) => g.freshStart()
};

class PostOfficeGame {
  constructor(canvas) {
    this.canvas = canvas;
    canvas.style.cursor = 'none';
    this.ctx = canvas.getContext('2d');
    this.sounds = new Synth();
    this.ears = new Input(canvas);
    this.pointer = { x: 0, y: 0 };
    this.lastTick = null;
    this.freshStart();
    this.attachListeners();
  }

  // Rebuild every subsystem from scratch and go back to the title screen.
  // Pointer position, sounds and the loop clock are intentionally left
  // alone: a restart is a fresh room, not a fresh page.
  freshStart() {
    this.room = buildScene(SCENE_SEED);
    this.spots = new Hotspots();
    this.talk = new Dialogue();
    this.bag = new Inventory();
    this.ghost = new GhostPostman();
    this.pet = new Cat();
    this.ears.clear();
    this.phase = 'title';
    this.hovered = null;
    this.clockMs = 0;
  }

  attachListeners() {
    this.canvas.addEventListener('mousemove', (e) => this.onPointerMove(e));
    this.canvas.addEventListener('click', (e) => this.onPointerDown(e));
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  // ---- input ---------------------------------------------------------------

  onPointerMove(e) {
    const box = this.canvas.getBoundingClientRect();
    this.pointer.x = e.clientX - box.left;
    this.pointer.y = e.clientY - box.top;
  }

  onPointerDown(e) {
    this.sounds.ensure();
    this.onPointerMove(e);
    if (this.phase === 'title') {
      this.phase = 'playing';
      this.talk.close();
      return;
    }
    if (this.phase !== 'playing') return;
    this.actOnPointer(this.classifyPointer(this.pointer.x, this.pointer.y));
  }

  onKey(e) {
    if (e.repeat) return;
    const binding = KEY_BINDINGS[e.key];
    if (!binding) return;
    if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
    binding(this);
  }

  // One shared "is this point on Pak Pos" test: a wide, tall box around
  // the ghost, used both for clicks and for the hover glow.
  touchesGhost(x, y) {
    return (
      Math.abs(x - this.ghost.x) <= GHOST_TOUCH_X &&
      y >= GHOST_TOUCH_Y.min &&
      y <= GHOST_TOUCH_Y.max
    );
  }

  // A click is first classified, then acted on. While a dialogue is open
  // the only click that does anything is one inside the dialogue box:
  // stray clicks are swallowed, so dialogue cannot be skipped by accident
  // and a random clicker cannot brute-force the puzzle chain.
  classifyPointer(x, y) {
    if (this.talk.active) {
      return pointInRect(x, y, DIALOG_BOX) ? { kind: 'dialogue' } : { kind: 'none' };
    }
    const spot = this.spots.list().find((s) => pointInRect(x, y, s.rect));
    if (spot) return { kind: 'spot', spot };
    if (this.touchesGhost(x, y)) return { kind: 'ghost' };
    return { kind: 'none' };
  }

  actOnPointer(target) {
    if (target.kind === 'dialogue') {
      this.talk.advance();
      this.sounds.dialogueBlip();
    } else if (target.kind === 'spot') {
      this.sendGhostTo(target.spot);
    } else if (target.kind === 'ghost') {
      this.greetGhost();
    }
  }

  // ---- puzzle ---------------------------------------------------------------

  sendGhostTo(spot) {
    const park = PARK_BESIDE[spot.id];
    const stopX = park ? park(spot.rect) : spot.rect.x - 130;
    this.ghost.walkTo(stopX, () => this.visitSpot(spot));
  }

  // What happens when Pak Pos arrives at each spot, as a table so the chain
  // reads as data: the mailbox hands out the stamp, the clock only talks,
  // the drawer ends the game once the key exists.
  visitSpot(spot) {
    const visits = {
      mailbox: () => {
        if (!this.bag.has('stamp')) {
          this.bag.add('stamp');
          this.talk.talk('mailbox');
          this.sounds.letterRustle();
        } else {
          this.talk.talk('mailboxLook');
        }
        this.spots.markUsed('mailbox');
      },
      wallClock: () => {
        this.talk.talk('clock');
        this.sounds.dialogueBlip();
        this.spots.markUsed('wallClock');
      },
      drawer: () => {
        if (!this.bag.has('drawerKey')) {
          this.talk.talk('drawer', { hasKey: false });
        } else {
          this.phase = 'won';
          this.talk.talk('win');
          this.sounds.winChime();
          this.sounds.letterRustle();
          this.spots.markUsed('drawer');
        }
      }
    };
    const run = visits[spot.id];
    if (run) run();
  }

  // Pak Pos remembers: no stamp yet he turns you away; first time with the
  // stamp he hands over the drawer key and never forgets you after that.
  greetGhost() {
    if (!this.bag.has('stamp')) {
      this.talk.talk('postman', { hasStamp: false });
      this.sounds.dialogueBlip();
      return;
    }
    if (!this.talk.gotKey) {
      this.bag.add('drawerKey');
      this.talk.talk('postman', { hasStamp: true });
      this.sounds.keyJingle();
      return;
    }
    this.talk.talk('postman', { hasStamp: true });
    this.sounds.dialogueBlip();
  }

  useSpotNumber(n) {
    if (this.phase !== 'playing' || this.talk.active) return;
    const spot = this.spots.getById(SPOT_KEYS[n]);
    if (spot) this.sendGhostTo(spot);
  }

  // ---- update + paint ---------------------------------------------------------

  tick(dtMs) {
    this.clockMs += dtMs;
    this.hovered = this.hoverUnderPointer();
    this.ghost.update(dtMs / 1000);
    this.pet.update(dtMs / 1000);
  }

  hoverUnderPointer() {
    const spot = this.spots.list().find((s) => pointInRect(this.pointer.x, this.pointer.y, s.rect));
    if (spot) return spot.id;
    return this.touchesGhost(this.pointer.x, this.pointer.y) ? 'postman' : null;
  }

  // The exact draw order is load-bearing for the staged screenshots: scene,
  // hotspot outlines, characters, inventory strip, dialogue, title/win
  // overlay, cursor, hint bar.
  paint() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    drawScene(ctx, this.room);
    drawHotspots(ctx, this.spotView(), this.hovered);
    drawCharacter(ctx, this.ghost, this.pet, this.clockMs);
    drawInventory(ctx, this.bagView());
    if (this.talk.active && this.phase !== 'won') {
      drawDialogue(ctx, this.talk.current(), 'PAK POS');
    }
    if (this.phase === 'title') drawTitle(ctx);
    if (this.phase === 'won') drawWin(ctx);
    drawCursor(ctx, this.pointer.x, this.pointer.y, this.pointerShape());
    if (!this.talk.active) drawHint(ctx, HINT_TEXT);
  }

  // Flat view for the renderer: id + label + flat x/y/w/h, in list order.
  spotView() {
    return this.spots.list().map((s) => ({
      id: s.id,
      label: s.label,
      x: s.x,
      y: s.y,
      w: s.w,
      h: s.h
    }));
  }

  // Always exactly two slots; empty ones render as dashed outlines.
  bagView() {
    return [this.bag.slots[0] || null, this.bag.slots[1] || null];
  }

  pointerShape() {
    if (this.talk.active) return 'look';
    if (this.hovered === 'postman' && this.bag.has('stamp')) return 'use';
    if (this.hovered) return 'look';
    return 'walk';
  }

  // Fixed-step loop: the same FRAME_MS slice every tick, leftover time
  // carried over, so the walk speed never depends on frame rate.
  run() {
    const step = (now) => {
      if (this.lastTick === null) this.lastTick = now;
      let left = now - this.lastTick;
      this.lastTick = now;
      while (left >= FRAME_MS) {
        this.tick(FRAME_MS);
        left -= FRAME_MS;
      }
      this.paint();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // One frozen frame for a staged screenshot: the pose forces exact state,
  // the cursor parks bottom-right off the hero, and the clock never runs,
  // so the same pose always paints the same pixels.
  poseFrame(shotName) {
    const api = {
      setState: (s) => {
        this.phase = s;
      },
      inventory: this.bag,
      dialogue: this.talk,
      postman: this.ghost,
      hotspots: this.spots,
      win: () => this.phase === 'won'
    };
    SHOT_POSES[shotName](api);
    this.pointer.x = CURSOR_PARK.x;
    this.pointer.y = CURSOR_PARK.y;
    this.paint();
  }
}

// ---- boot --------------------------------------------------------------------
const canvas = document.getElementById('game');
const game = new PostOfficeGame(canvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot && SHOT_POSES[shot]) {
  game.poseFrame(shot);
} else {
  game.run();
}

// ---- debug handle for the headless playtests ----------------------------------
// state/win read the live phase; the subsystem objects are the ones this
// game started with, exactly as the playtests expect.
window.__game = {
  state: () => game.phase,
  inventory: game.bag,
  dialogue: game.talk,
  postman: game.ghost,
  hotspots: game.spots,
  win: () => game.phase === 'won'
};

export function resetGame() {
  game.freshStart();
}
