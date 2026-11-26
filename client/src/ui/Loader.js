/** Drives the loading screen markup in index.html (bear + deer, progress bar, start button). */
export class Loader {
  constructor() {
    this.el = document.getElementById('loader');
    this.fill = document.getElementById('loader-fill');
    this.text = document.getElementById('loader-text');
    this.startBtn = document.getElementById('loader-start');
    this.shownAt = performance.now();
  }

  /** 0..1 progress plus a short cozy message. */
  set(progress, message) {
    this.fill.style.width = `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%`;
    if (message) this.text.textContent = message;
  }

  /**
   * Everything is loaded: show "Tap to start". Resolves on her tap/key, which also
   * counts as the gesture browsers need before music can play.
   */
  async waitForStart(minVisibleMs = 1500) {
    const left = minVisibleMs - (performance.now() - this.shownAt);
    if (left > 0) await new Promise((r) => setTimeout(r, left)); // no flash on fast loads
    this.set(1, 'Your little planet is ready!');
    this.startBtn.hidden = false;
    this.startBtn.focus();
    await new Promise((resolve) => {
      // `click` (after the finger lifts) is a real gesture on phones, so sound and
      // fullscreen are allowed inside it. `pointerdown` is not.
      const go = (e) => {
        if (e.type === 'keydown' && e.repeat) return;
        window.removeEventListener('keydown', go);
        this.el.removeEventListener('click', go);
        this.onStart?.(); // runs inside the gesture (fullscreen + landscape lock)
        resolve();
      };
      window.addEventListener('keydown', go);
      this.el.addEventListener('click', go);
    });
  }

  hide() {
    this.el.classList.add('ld-hide');
    setTimeout(() => this.el.remove(), 900);
  }

  /** Error state: message stays, no start button. */
  fail(message) {
    this.text.textContent = message;
    this.fill.style.background = '#e85a5a';
  }
}
