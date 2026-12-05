import gsap from 'gsap';

/**
 * Screen layer for the story: two eyelids (she closes her eyes in the room, opens them in the
 * dream, and blinks between scenes), a warm golden glow that hides each cut, a black layer
 * for the very end, and the caption.
 */
export class StoryOverlay {
  constructor(parent) {
    this.parent = parent;
    this.el = document.createElement('div');
    this.el.className = 'story';
    this.el.innerHTML = `<div class="story-black"></div><div class="story-glow"></div><div class="story-fx"></div><div class="story-lid top"></div>
      <div class="story-lid bottom"></div><div class="story-caption"></div>`;
    this.black = this.el.querySelector('.story-black');
    this.glow = this.el.querySelector('.story-glow');
    this.fx = this.el.querySelector('.story-fx');
    this.fxType = null;
    this.top = this.el.querySelector('.top');
    this.bottom = this.el.querySelector('.bottom');
    this.caption = this.el.querySelector('.story-caption');
    this.captionKey = null;
    this.lids = 0;
  }

  mount() {
    this.parent.append(this.el);
    this.setLids(0);
    this.setBlack(0);
    this.setGlow(0);
    this.setFx(null, 0);
    this.setCaption(null, 0);
  }

  unmount() {
    this.el.remove();
  }

  /** 0 = eyes open, 1 = closed. */
  setLids(closed) {
    this.lids = closed;
    const off = (1 - closed) * 102;
    this.top.style.transform = `translateY(${-off}%)`;
    this.bottom.style.transform = `translateY(${off}%)`;
  }

  setBlack(opacity) {
    this.black.style.opacity = String(opacity);
  }

  /** A transition layer (story.css `.fx-*`): `shift` = sideways position in % (wipes). */
  setFx(type, opacity, shift = 0) {
    if (type !== this.fxType) {
      this.fxType = type;
      this.fx.className = `story-fx ${type ? `fx-${type}` : ''}`;
    }
    this.fx.style.opacity = String(type ? opacity : 0);
    this.fx.style.transform = shift ? `translateX(${shift}%)` : '';
  }

  /** Golden light through closed eyes, 0..1. */
  setGlow(opacity) {
    this.glow.style.opacity = String(opacity);
  }

  /** `cap` = { text, sub?, style?: 'title' | 'big' } or null. */
  setCaption(cap, opacity) {
    if (cap !== this.captionKey) {
      this.captionKey = cap;
      this.caption.className = `story-caption ${cap?.style ?? ''}`;
      this.caption.textContent = '';
      const line = document.createElement('span');
      line.className = 'line';
      line.textContent = cap?.text ?? '';
      this.caption.append(line);
      if (cap?.sub) {
        const small = document.createElement('small');
        small.textContent = cap.sub;
        this.caption.append(small);
      }
    }
    this.caption.style.opacity = String(cap ? opacity : 0);
  }

  /** Heavy eyelids: half closed, a slow blink back, then closed. */
  closeEyes() {
    const s = { c: this.lids };
    const set = () => this.setLids(s.c);
    return gsap.timeline()
      .to(s, { c: 0.55, duration: 0.9, ease: 'sine.inOut', onUpdate: set })
      .to(s, { c: 0.3, duration: 0.5, ease: 'sine.inOut', onUpdate: set })
      .to(s, { c: 1, duration: 1.1, ease: 'sine.in', onUpdate: set })
      .then(() => undefined);
  }

  /** Waking up: a flutter, then wide open. */
  openEyes() {
    const s = { c: this.lids };
    const set = () => this.setLids(s.c);
    return gsap.timeline()
      .to(s, { c: 0.6, duration: 0.6, ease: 'sine.out', onUpdate: set })
      .to(s, { c: 0.85, duration: 0.35, ease: 'sine.inOut', onUpdate: set })
      .to(s, { c: 0, duration: 1.2, ease: 'sine.out', onUpdate: set })
      .then(() => undefined);
  }
}
