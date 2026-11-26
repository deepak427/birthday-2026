const RADIUS_FRACTION = 0.42; // knob travel, as a fraction of the pad's width

/** Touch joystick (bottom-left). Only created on touch devices. */
export class Joystick {
  constructor(parent, input) {
    this.input = input;
    this.id = null;

    this.base = document.createElement('div');
    this.base.className = 'joystick';
    this.knob = document.createElement('div');
    this.knob.className = 'joystick-knob';
    this.base.append(this.knob);
    parent.append(this.base);

    this.base.addEventListener('pointerdown', (e) => this.#start(e));
    this.base.addEventListener('pointermove', (e) => this.#move(e));
    this.base.addEventListener('pointerup', (e) => this.#end(e));
    this.base.addEventListener('pointercancel', (e) => this.#end(e));
  }

  static isNeeded() {
    return window.matchMedia('(pointer: coarse)').matches;
  }

  #start(e) {
    if (this.id !== null) return;
    this.id = e.pointerId;
    this.base.setPointerCapture(e.pointerId);
    this.#move(e);
  }

  #move(e) {
    if (e.pointerId !== this.id) return;
    const r = this.base.getBoundingClientRect();
    const radius = r.width * RADIUS_FRACTION; // the pad scales with the screen
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > radius) [dx, dy] = [(dx / len) * radius, (dy / len) * radius];
    this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
    this.input.virtual.x = dx / radius;
    this.input.virtual.y = -dy / radius;
  }

  #end(e) {
    if (e.pointerId !== this.id) return;
    this.id = null;
    this.knob.style.transform = '';
    this.input.virtual.x = this.input.virtual.y = 0;
  }
}
