import { isTouch } from './labels.js';

const DEFS = [
  { action: 'confirm', text: 'J', cls: 'main letter-key' },
  { action: 'letter', text: '\u2709', cls: 'small' },
  { action: 'balm', text: '\u{1F484}', cls: 'small second' },
  { action: 'carry', text: 'S', cls: 'small letter-key' }, // only next to him, outdoors
];

/** On-screen action buttons for touch devices (J, D and J + D on a keyboard). */
export class ActionButtons {
  constructor(parent, input) {
    this.buttons = {};
    if (!isTouch) return;
    for (const { action, text, cls } of DEFS) {
      const b = document.createElement('button');
      b.className = `action-btn ${cls}`;
      b.textContent = text;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        input.trigger(action);
      });
      parent.append(b);
      this.buttons[action] = b;
    }
    this.show('letter', false);
    this.show('balm', false);
    this.show('carry', false);
  }

  show(action, visible) {
    const b = this.buttons[action];
    if (b) b.style.display = visible ? 'block' : 'none';
  }
}
