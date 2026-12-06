// input.js — mouse position/clicks and game keys (1/2/3, Esc, M, R).
export class Input {
  constructor(canvas) {
    this.mouseX = 0;
    this.mouseY = 0;
    this.clicked = false;
    this.clickX = 0;
    this.clickY = 0;
    this.keys = new Set();

    const preventKeys = new Set(['1', '2', '3', 'Escape', 'm', 'r']);

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;
    });

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.clickX = e.clientX - rect.left;
      this.clickY = e.clientY - rect.top;
      this.clicked = true;
    });

    const win = (canvas.ownerDocument && canvas.ownerDocument.defaultView) || window;
    win.addEventListener('keydown', (e) => {
      if (preventKeys.has(e.key)) {
        e.preventDefault();
      }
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
    if (this.keys.has(key)) {
      this.keys.delete(key);
      return true;
    }
    return false;
  }

  clear() {
    this.clicked = false;
    this.clickX = 0;
    this.clickY = 0;
    this.keys.clear();
  }
}
