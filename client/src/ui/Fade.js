import gsap from 'gsap';

/** Full-screen fade to/from a warm color, used for scene transitions. */
export class Fade {
  constructor(parent) {
    this.el = document.createElement('div');
    this.el.className = 'fade';
    this.el.style.pointerEvents = 'none';
    parent.append(this.el);
  }

  /** Fade to opaque. */
  out(seconds = 0.5) {
    this.el.style.pointerEvents = 'auto';
    return gsap.to(this.el, { opacity: 1, duration: seconds, ease: 'power1.in' });
  }

  /** Fade back to the scene. */
  in(seconds = 0.5) {
    return gsap
      .to(this.el, { opacity: 0, duration: seconds, ease: 'power1.out' })
      .then(() => (this.el.style.pointerEvents = 'none'));
  }
}
