import gsap from 'gsap';

/** Bottom-center hint pill ("Press J to unlock"). */
export class Prompt {
  constructor(parent) {
    this.el = document.createElement('div');
    this.el.className = 'hint';
    this.el.style.opacity = 0;
    parent.append(this.el);
    this.text = '';
  }

  show(text) {
    if (text === this.text) return;
    this.text = text;
    this.el.textContent = text;
    gsap.to(this.el, { opacity: 1, duration: 0.25, overwrite: true });
  }

  hide() {
    if (!this.text) return;
    this.text = '';
    gsap.to(this.el, { opacity: 0, duration: 0.2, overwrite: true });
  }
}
