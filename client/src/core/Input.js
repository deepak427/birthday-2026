/** A key can mean several things: D walks right AND reads the letter (when at the table). */
const KEYMAP = {
  KeyW: ['forward'], ArrowUp: ['forward'],
  KeyS: ['back', 'carry'], ArrowDown: ['back'], // S near him: "take me to today's house"
  KeyA: ['left'], ArrowLeft: ['left'],
  KeyD: ['right', 'letter'], ArrowRight: ['right'],
  Space: ['jump'], ShiftLeft: ['run'], ShiftRight: ['run'],
  KeyJ: ['confirm'], Enter: ['confirm'], Escape: ['cancel'],
};

/** Pressing these two together (J + D) is its own action. */
const CHORD = { keys: ['confirm', 'letter'], action: 'balm' };

/** Keyboard + on-screen joystick for movement, pointer drag/wheel for the camera. */
export class Input {
  actions = Object.create(null);
  virtual = { x: 0, y: 0 }; // written by ui/Joystick
  enabled = true; // false during cutscenes: no movement or camera control
  #pressed = new Set();
  #listeners = new Set();
  #look = { dx: 0, dy: 0 };
  #zoom = 0;
  #drag = null;
  #cleanup = [];

  constructor(canvas) {
    this.#on(window, 'keydown', (e) => this.#key(e, true));
    this.#on(window, 'keyup', (e) => this.#key(e, false));
    this.#on(canvas, 'pointerdown', (e) => this.#down(e, canvas));
    this.#on(canvas, 'pointermove', (e) => this.#move(e));
    this.#on(canvas, 'pointerup', (e) => this.#up(e));
    this.#on(canvas, 'pointercancel', (e) => this.#up(e));
    this.#on(canvas, 'wheel', (e) => (this.#zoom += Math.sign(e.deltaY)), { passive: true });
  }

  #on(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    this.#cleanup.push(() => target.removeEventListener(type, fn, opts));
  }

  #key(e, value) {
    const actions = KEYMAP[e.code];
    if (!actions) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (value && e.repeat) return;
    for (const action of actions) {
      if (value) this.#press(action);
      this.actions[action] = value;
    }
  }

  /** Fires `action`, or the chord action if the other chord key is already held. */
  #press(action) {
    const i = CHORD.keys.indexOf(action);
    if (i >= 0 && this.actions[CHORD.keys[1 - i]]) this.trigger(CHORD.action);
    else this.trigger(action);
  }

  /** Registers a one-shot press of `action` (also used by on-screen buttons). */
  trigger(action) {
    this.#pressed.add(action);
    this.#listeners.forEach((fn) => fn(action));
  }

  /** True once per press. */
  consumePress(action) {
    return this.#pressed.delete(action);
  }

  clearPresses() {
    this.#pressed.clear();
  }

  /** Resolves with the first of `actions` pressed from now on. */
  waitForPress(actions) {
    return new Promise((resolve) => {
      const fn = (a) => {
        if (!actions.includes(a)) return;
        this.#listeners.delete(fn);
        resolve(a);
      };
      this.#listeners.add(fn);
    });
  }

  #down(e, canvas) {
    if (this.#drag !== null) return;
    this.#drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  }

  #move(e) {
    const d = this.#drag;
    if (!d || d.id !== e.pointerId) return;
    this.#look.dx += e.clientX - d.x;
    this.#look.dy += e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
  }

  #up(e) {
    if (this.#drag?.id === e.pointerId) this.#drag = null;
  }

  /** Movement intent { x: strafe, y: forward }, length clamped to 1. */
  get axis() {
    if (!this.enabled) return { x: 0, y: 0 };
    const a = this.actions;
    let x = (a.right ? 1 : 0) - (a.left ? 1 : 0) + this.virtual.x;
    let y = (a.forward ? 1 : 0) - (a.back ? 1 : 0) + this.virtual.y;
    const len = Math.hypot(x, y);
    if (len > 1) [x, y] = [x / len, y / len];
    return { x, y };
  }

  /** Camera drag since last call, in pixels. */
  consumeLook() {
    const out = this.enabled ? { ...this.#look } : { dx: 0, dy: 0 };
    this.#look.dx = this.#look.dy = 0;
    return out;
  }

  /** Wheel steps since last call (+ = zoom out). */
  consumeZoom() {
    const z = this.enabled ? this.#zoom : 0;
    this.#zoom = 0;
    return z;
  }

  dispose() {
    this.#cleanup.forEach((fn) => fn());
  }
}
