// dialogue.js — Pak Pos' memory: what he says depends on what the player
// has already done. talk() picks the right lines for the moment, advance()
// steps through them, and gotKey flips permanently the first time he hands
// over the drawer key — after that he remembers you. Pure logic, no DOM.
// The lines array and index are plain fields so a staged screenshot pose
// can swap in its own line (see shots.js).
import { CONFIG } from './config.js';

const LINES = CONFIG.dialogue;

// Kinds whose lines never change with memory: one table, no branching.
const STATIC_LINES = {
  mailbox: 'mailboxTake',
  mailboxLook: 'mailboxLook',
  clock: 'clockLook',
  win: 'win'
};

export class Dialogue {
  constructor() {
    this.lines = [];
    this.index = 0;
    this.active = false;
    this.gaveStamp = false;
    this.gotKey = false;
    this.finished = false;
  }

  talk(kind, opts) {
    const o = opts || {};
    let picked = [];
    if (kind === 'postman') {
      // The remembering branch: no stamp yet -> turn away; first time with
      // the stamp -> hand over the key and remember it forever after.
      if (!o.hasStamp) {
        picked = LINES.greetNoStamp;
      } else if (!this.gotKey) {
        this.gaveStamp = true;
        this.gotKey = true;
        picked = LINES.greetHasStamp;
      } else {
        picked = LINES.greetRemembered;
      }
    } else if (kind === 'drawer') {
      picked = o.hasKey ? LINES.drawerOpen : LINES.drawerLocked;
    } else if (kind === 'win') {
      this.finished = true;
      picked = LINES.win;
    } else if (STATIC_LINES[kind]) {
      picked = LINES[STATIC_LINES[kind]];
    }
    this.lines = picked.slice();
    this.index = 0;
    // Always activates, even when the picked list is empty: a talk() call
    // is a deliberate beat, and advance() on an empty list closes it on
    // the next step. (No caller in main.js ever talks an unknown kind.)
    this.active = true;
  }

  current() {
    return this.lines[this.index] || '';
  }

  advance() {
    if (!this.active) return false;
    this.index += 1;
    if (this.index >= this.lines.length) {
      this.active = false;
      return false;
    }
    return true;
  }

  close() {
    this.active = false;
    this.index = 0;
  }
}
