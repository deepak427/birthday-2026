import { Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { dateLabel } from '@/utils/timeLabels.js';

const STYLE = {
  locked: { bg: '#8d92a8', icon: '\u{1F512}' },
  available: { bg: '#ffb84d', icon: '\u2728' },
  conquered: { bg: '#ff7fa8', icon: '\u{1F496}' },
};

/** Sign above the door: "DAY 3" plus date/status. Redrawn when the state changes. */
export class Plaque {
  constructor(day) {
    this.day = day;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256;
    this.canvas.height = 92;
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.mesh = new Mesh(
      new PlaneGeometry(1.3, 0.47),
      new MeshBasicMaterial({ map: this.texture, transparent: true }),
    );
    this.mesh.position.set(0, 2.1, -1.62);
    this.mesh.rotation.y = Math.PI; // plane faces +Z by default
  }

  setState(state, unlockAt) {
    const { bg, icon } = STYLE[state];
    const ctx = this.canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 92);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(4, 4, 248, 84, 22);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 34px system-ui, sans-serif';
    ctx.fillText(`DAY ${this.day}`, 128, 34);
    ctx.font = '600 24px system-ui, sans-serif';
    const sub = state === 'locked' ? dateLabel(unlockAt) : state === 'available' ? 'Ready' : 'Done';
    ctx.fillText(`${icon} ${sub}`, 128, 66);
    this.texture.needsUpdate = true;
  }
}
