import { damp } from '@/math/damp.js';
import { label } from '@/ui/labels.js';
import { FLOOR, OBSTACLES, SPOTS } from './layout.js';

const SPEED = 2.4;
const TURN = 12;
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const near = (pos, spot) => Math.hypot(pos.x - spot.x, pos.z - spot.z) < spot.r;

/**
 * Free walking inside the room after the puzzle. Nothing happens on its own:
 * she walks to the table (D = read the letter), the mirror (J + D = lip balm; only in
 * rooms from day 5 on) or the doorway (J = go outside). `run()` resolves when she leaves.
 */
export class RoomRoam {
  constructor({ view, input, prompt, buttons, audio }) {
    Object.assign(this, { view, input, prompt, buttons, audio });
    this.active = false;
    this.busy = false;
  }

  /** `openLetter` is an async fn showing the letter. */
  run({ openLetter }) {
    this.openLetter = openLetter;
    this.readOnce = false;
    this.active = true;
    this.busy = false;
    this.input.enabled = true;
    this.input.clearPresses();
    this.view.roam = this;
    return new Promise((resolve) => (this.resolve = resolve));
  }

  update(dt) {
    if (!this.active || this.busy) return;
    this.#move(dt);
    const presses = ['confirm', 'letter', 'balm'].filter((a) => this.input.consumePress(a));
    const pos = this.view.character.object.position;

    if (this.view.hasMirror && near(pos, SPOTS.mirror)) {
      this.#show('balm', `\u{1FA9E} ${label('balm')} to put on lip balm`);
      if (presses.includes('balm')) this.#act(() => this.view.applyLipBalm(this.audio));
    } else if (near(pos, SPOTS.letter)) {
      this.#show('letter', `\u{1F48C} ${label('letter')} to read your letter`);
      if (presses.includes('letter') || presses.includes('balm')) {
        this.readOnce = true;
        this.#act(() => this.openLetter());
      }
    } else if (near(pos, SPOTS.exit)) {
      this.#show('confirm', `\u{1F6AA} ${label('confirm')} to go outside`);
      if (presses.includes('confirm') || presses.includes('balm')) this.#leave();
    } else {
      const after = this.view.hasMirror ? 'Walk to the mirror or the door' : 'Walk to the door to go outside';
      this.#show(null, this.readOnce ? after : 'A letter is waiting for you on the table \u{1F48C}');
    }
  }

  #move(dt) {
    const obj = this.view.character.object;
    const { x, y } = this.input.axis;
    const amount = Math.min(1, Math.hypot(x, y));
    this.view.animSpeed = amount;
    if (amount < 0.05) return;

    const mx = x / Math.max(amount, 1e-6);
    const mz = -y / Math.max(amount, 1e-6); // forward on screen = toward the back wall (-Z)
    const step = SPEED * amount * dt;
    const nx = Math.min(FLOOR.maxX, Math.max(FLOOR.minX, obj.position.x + mx * step));
    const nz = Math.min(FLOOR.maxZ, Math.max(FLOOR.minZ, obj.position.z + mz * step));
    // Slide along obstacles: try both axes, then each axis alone.
    for (const [px, pz] of [[nx, nz], [nx, obj.position.z], [obj.position.x, nz]]) {
      if (!OBSTACLES.some((o) => Math.hypot(px - o.x, pz - o.z) < o.r)) {
        obj.position.x = px;
        obj.position.z = pz;
        break;
      }
    }
    const target = Math.atan2(-mx, -mz);
    obj.rotation.y += wrapAngle(target - obj.rotation.y) * damp(TURN, dt);
  }

  /** Shows the hint, and on phones only the button that does something here. */
  #show(action, text) {
    this.prompt.show(text);
    for (const a of ['letter', 'balm']) this.buttons.show(a, a === action);
  }

  async #act(fn) {
    this.busy = true;
    this.view.animSpeed = 0;
    this.input.enabled = false;
    this.prompt.hide();
    try {
      await fn();
    } finally {
      this.input.enabled = true;
      this.input.clearPresses();
      this.busy = false;
    }
  }

  async #leave() {
    this.active = false;
    this.view.animSpeed = 0;
    this.input.enabled = false;
    this.prompt.hide();
    this.#show(null, '');
    this.prompt.hide();
    await this.view.walkOut();
    this.view.roam = null;
    this.resolve('left');
  }
}
