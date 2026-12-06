// dialogue.js — Pak Pos dialogue state machine. The NPC remembers: once the
// stamp is given, his greeting changes permanently (gaveStamp/gotKey flags).
import { CONFIG } from './config.js';

const REMEMBERED_LINE = ['Pak Pos: Kamu sudah memberiku perangko. Laci itu menunggumu, Nak.'];

export class Dialogue {
  constructor() {
    this.lines = [];
    this.index = 0;
    this.active = false;
    this.gaveStamp = false;
    this.gotKey = false;
    this.finished = false;
  }

  talk(kind, state = {}) {
    const d = CONFIG.dialogue;
    let lines;

    switch (kind) {
      case 'postman':
        if (!state.hasStamp) {
          lines = d.greetNoStamp;
        } else if (!this.gotKey) {
          lines = d.greetHasStamp;
          this.gaveStamp = true;
          this.gotKey = true;
        } else {
          lines = d.greetRemembered || REMEMBERED_LINE;
        }
        break;

      case 'mailbox':
        lines = d.mailboxTake;
        break;

      case 'mailboxLook':
        lines = d.mailboxLook;
        break;

      case 'clock':
        lines = d.clockLook;
        break;

      case 'drawer':
        lines = state.hasKey
          ? (d.drawerOpen || ['Kunci berputar. Laci terbuka.'])
          : d.drawerLocked;
        break;

      case 'win':
        lines = d.win;
        this.finished = true;
        break;

      default:
        lines = [];
    }

    this.lines = Array.isArray(lines) ? lines.slice() : lines ? [lines] : [];
    this.index = 0;
    this.active = true;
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

  current() {
    return this.lines[this.index] || '';
  }
}
