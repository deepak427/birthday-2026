import { CanvasTexture, SRGBColorSpace } from 'three';

const PASTELS = ['#f9c6d8', '#fbe7a6', '#bcd6f5', '#d8c8f0', '#bfe8d2', '#fbd0b4'];

/** Day 10: what's written on the board instead of a question (3:2, like the board). */
export function birthdayCardTexture() {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 800;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff6ec';
  ctx.fillRect(0, 0, 1200, 800);
  // soft confetti dots, kept to the edges so the words stay clear
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % 1200;
    const y = (i * 97) % 800;
    if (x > 140 && x < 1060 && y > 150 && y < 650) continue;
    ctx.fillStyle = PASTELS[i % PASTELS.length];
    ctx.beginPath();
    ctx.arc(x, y, 9 + (i % 3) * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#f3b9cb';
  ctx.lineWidth = 10;
  ctx.setLineDash([26, 18]);
  ctx.strokeRect(30, 30, 1140, 740);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e07a9f';
  ctx.font = "800 130px 'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";
  ctx.fillText('Happy Birthday', 600, 330);
  ctx.fillStyle = '#8a6aa8';
  ctx.font = "italic 700 130px Georgia, 'Times New Roman', serif";
  ctx.fillText('Love \u2661', 600, 510);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
