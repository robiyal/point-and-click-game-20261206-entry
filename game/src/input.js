// input.js — mouse position/clicks and the game keys (1/2/3 pick a hotspot,
// Esc closes dialogue, M mutes, R restarts). Tracks state only; main.js
// wires its own listeners and acts on the game, so this class is a
// standalone tracker that nothing in the loop depends on.
const GAME_KEYS = new Set(['1', '2', '3', 'Escape', 'm', 'r']);

export class Input {
  constructor(canvas) {
    this.mouseX = 0;
    this.mouseY = 0;
    this.clicked = false;
    this.clickX = 0;
    this.clickY = 0;
    this.keys = new Set();
    this._canvas = canvas;
    this._bind();
  }

  _bind() {
    const canvas = this._canvas;
    canvas.addEventListener('mousemove', (e) => {
      const box = canvas.getBoundingClientRect();
      this.mouseX = e.clientX - box.left;
      this.mouseY = e.clientY - box.top;
    });
    canvas.addEventListener('click', (e) => {
      const box = canvas.getBoundingClientRect();
      this.clickX = e.clientX - box.left;
      this.clickY = e.clientY - box.top;
      this.clicked = true;
    });
    const view = (canvas.ownerDocument && canvas.ownerDocument.defaultView) || window;
    view.addEventListener('keydown', (e) => {
      if (GAME_KEYS.has(e.key)) e.preventDefault();
      this.keys.add(e.key);
    });
  }

  consumeClick() {
    if (!this.clicked) return null;
    this.clicked = false;
    return { x: this.clickX, y: this.clickY };
  }

  hover() {
    return { x: this.mouseX, y: this.mouseY };
  }

  wasPressed(key) {
    if (!this.keys.has(key)) return false;
    this.keys.delete(key);
    return true;
  }

  clear() {
    this.clicked = false;
    this.clickX = 0;
    this.clickY = 0;
    this.keys.clear();
  }
}
