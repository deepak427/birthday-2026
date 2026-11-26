import { CanvasTexture, TextureLoader, SRGBColorSpace } from 'three';

const loader = new TextureLoader();
const cache = new Map();
const fileName = (day) => `day${String(day).padStart(2, '0')}.webp`;

function placeholder(day) {
  const c = document.createElement('canvas');
  c.width = 600;
  c.height = 400;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffe3ec';
  ctx.fillRect(0, 0, 600, 400);
  ctx.fillStyle = '#ff7fa8';
  ctx.font = '120px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('\u{1F496}', 300, 200);
  ctx.fillStyle = '#4a3550';
  ctx.font = '600 30px system-ui';
  ctx.fillText(`Photo for day ${day} goes here`, 300, 290);
  ctx.font = '20px system-ui';
  ctx.fillText(`public/assets/photos/${fileName(day)}`, 300, 330);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** Loads public/assets/photos/dayNN.webp (cached), falling back to a placeholder card. */
export function loadPhoto(day) {
  if (!cache.has(day)) {
    const url = `/assets/photos/${fileName(day)}`;
    cache.set(
      day,
      new Promise((resolve) => {
        loader.load(
          url,
          (tex) => {
            tex.colorSpace = SRGBColorSpace;
            resolve(tex); // shown whole at its own aspect (see PhotoFrame.setPhoto)
          },
          undefined,
          () => resolve(placeholder(day)),
        );
      }),
    );
  }
  return cache.get(day);
}
