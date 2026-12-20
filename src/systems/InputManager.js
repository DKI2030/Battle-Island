class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = {};
    this.mouse = { x: 0, y: 0, down: false };
    this.touch = { left: false, right: false, jump: false, jet: false, fire: false, reload: false };
    this.jumpPressed = false;
    this.reloadPressed = false;
    this.bindEvents();
  }
  bindEvents() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) e.preventDefault();
      if (code === 'Space' && !this.keys[code]) this.jumpPressed = true;
      if (code === 'KeyR' && !this.keys[code]) this.reloadPressed = true;
      this.keys[code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });
    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.mouse.down = true;
    });
    window.addEventListener('mouseup', () => {
      this.mouse.down = false;
    });
  }
  bindTouchButton(el, prop, onDown) {
    const start = (e) => {
      e.preventDefault();
      this.touch[prop] = true;
      el.classList.add('active');
      if (onDown) onDown();
    };
    const end = (e) => {
      e.preventDefault();
      this.touch[prop] = false;
      el.classList.remove('active');
    };
    el.addEventListener('touchstart', start, { passive: false });
    el.addEventListener('touchend', end, { passive: false });
    el.addEventListener('touchcancel', end, { passive: false });
    el.addEventListener('mousedown', start);
    el.addEventListener('mouseup', end);
    el.addEventListener('mouseleave', end);
  }
  isLeft()    { return this.keys['KeyA'] || this.keys['ArrowLeft'] || this.touch.left; }
  isRight()   { return this.keys['KeyD'] || this.keys['ArrowRight'] || this.touch.right; }
  isJetpack() { return this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.touch.jet; }
  isFire()    { return this.mouse.down || this.touch.fire; }
  consumeJump() {
    const j = this.jumpPressed;
    this.jumpPressed = false;
    return j;
  }
  consumeReload() {
    const r = this.reloadPressed;
    this.reloadPressed = false;
    return r;
  }
}
