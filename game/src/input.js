// Gobble Dash — keyboard and mouse input.
// Keys are tracked as a live set plus an edge-triggered "pressed" queue,
// so a jump fires on the exact frame the key goes down and holding a key
// never repeats it. Mouse clicks are reported as canvas coordinates for
// the menu buttons.
export class Input {
  constructor(canvas) {
    this.down = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.canvas = canvas;

    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.down.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.down.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.down.clear();
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.clicks.push({ x, y });
    });
  }

  held(...codes) {
    return codes.some((code) => this.down.has(code));
  }

  wasPressed(...codes) {
    return codes.some((code) => this.pressed.has(code));
  }

  // Call once per frame after the game has read the input.
  endFrame() {
    this.pressed.clear();
    this.clicks.length = 0;
  }
}

// A clickable rectangle on a menu screen. Returns true on the frame it
// is clicked, and the caller decides what the click means.
export function buttonHit(clicks, rect) {
  for (const click of clicks) {
    if (
      click.x >= rect.x && click.x <= rect.x + rect.w &&
      click.y >= rect.y && click.y <= rect.y + rect.h
    ) {
      return true;
    }
  }
  return false;
}
