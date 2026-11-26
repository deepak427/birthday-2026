/** Fixed-step update + variable-rate render. */
export class Loop {
  constructor({ step, update, render }) {
    this.step = step;
    this.update = update;
    this.render = render;
    this.acc = 0;
    this.last = 0;
    this.raf = 0;
  }

  start() {
    this.last = performance.now();
    const tick = (now) => {
      this.raf = requestAnimationFrame(tick);
      this.acc += Math.min((now - this.last) / 1000, 0.1);
      this.last = now;
      while (this.acc >= this.step) {
        this.update(this.step);
        this.acc -= this.step;
      }
      this.render(this.acc / this.step);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.raf);
  }
}
