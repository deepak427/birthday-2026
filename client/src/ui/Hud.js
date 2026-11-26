import { gameState } from '@/state/GameState.js';

/** Small top-left progress pill. */
export class Hud {
  constructor(parent) {
    this.el = document.createElement('div');
    this.el.className = 'hud';
    parent.append(this.el);
    this.refresh();
  }

  refresh() {
    const g = gameState;
    this.el.textContent = `\u{1F496} ${g.solvedCount}/${g.total} solved  \u00B7  ${g.openCount} open`;
  }
}
