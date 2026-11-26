import { CanvasTexture, SRGBColorSpace } from 'three';

const cache = new Map();

/** Soft round radial gradient, for halos (lamps, moon) and stars. Cached per color. */
export function glowTexture(color = '#ffe6a8') {
  if (cache.has(color)) return cache.get(color);
  const size = 128;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, color);
  g.addColorStop(0.25, `${color}aa`);
  g.addColorStop(1, `${color}00`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  cache.set(color, tex);
  return tex;
}
