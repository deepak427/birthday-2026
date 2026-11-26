import gsap from 'gsap';
import { label } from './labels.js';

/** Envelope-opening letter overlay. `open()` resolves when she closes it. */
export class LetterPanel {
  constructor(parent, input) {
    this.parent = parent;
    this.input = input;
  }

  async open({ title, lines }) {
    const bg = document.createElement('div');
    bg.className = 'letter-bg';
    bg.innerHTML = `
      <div class="env"><div class="env-flap"></div><div class="env-seal">\u{1F496}</div></div>
      <div class="paper"><h2></h2><div class="paper-body"></div>
        <button class="paper-close">Close \u2661</button></div>`;
    bg.querySelector('h2').textContent = title;
    const body = bg.querySelector('.paper-body');
    for (const line of lines) {
      const p = document.createElement('p');
      p.textContent = line;
      body.append(p);
    }
    this.parent.append(bg);

    const env = bg.querySelector('.env');
    const flap = bg.querySelector('.env-flap');
    const paper = bg.querySelector('.paper');
    const paras = body.querySelectorAll('p');
    gsap.set(paper, { opacity: 0, y: 80, scale: 0.55 });
    gsap.set(paras, { opacity: 0, y: 10 });

    await gsap
      .timeline()
      .from(bg, { opacity: 0, duration: 0.3 })
      .from(env, { y: 120, scale: 0.5, opacity: 0, duration: 0.6, ease: 'back.out(1.6)' })
      .to(flap, { rotateX: 180, duration: 0.55, ease: 'power2.inOut' }, '+=0.25')
      .to(paper, { opacity: 1, duration: 0.2 }, '-=0.1')
      .to(env, { y: 200, opacity: 0, duration: 0.5, ease: 'power2.in' })
      .to(paper, { y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.2)' }, '-=0.45')
      .to(paras, { opacity: 1, y: 0, stagger: 0.45, duration: 0.5 });

    const closeBtn = bg.querySelector('.paper-close');
    closeBtn.title = `or ${label('confirm')}`;
    await Promise.race([
      new Promise((r) => closeBtn.addEventListener('click', r, { once: true })),
      this.input.waitForPress(['confirm', 'cancel']),
    ]);
    await gsap.to(bg, { opacity: 0, duration: 0.35 });
    bg.remove();
  }
}
