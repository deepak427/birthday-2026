import { CanvasTexture, NearestFilter, SRGBColorSpace } from 'three';
import { PALETTE } from '@/data/palette.js';

export const ATLAS_SIZE = 16;

/** Builds the 16x16 atlas from palette data (swap for a PNG later if desired). */
export function createColorAtlas(palette = PALETTE) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext('2d');
  palette.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(i % ATLAS_SIZE, Math.floor(i / ATLAS_SIZE), 1, 1);
  });
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.magFilter = tex.minFilter = NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

/** UV at the center of swatch `index`. */
export function swatchCoords(index) {
  return [
    ((index % ATLAS_SIZE) + 0.5) / ATLAS_SIZE,
    1 - (Math.floor(index / ATLAS_SIZE) + 0.5) / ATLAS_SIZE,
  ];
}

/** Points every UV of `geometry` at the center of swatch `index`. */
export function swatchUV(geometry, index) {
  const [u, v] = swatchCoords(index);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u, v);
  uv.needsUpdate = true;
}
