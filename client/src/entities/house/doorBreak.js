import { Group, Mesh, BoxGeometry } from 'three';
import gsap from 'gsap';
import { swatchUV } from '@/rendering/colorAtlas.js';
import { getToonMaterial } from '@/rendering/ToonMaterial.js';

const COLS = 2;
const ROWS = 3;
const DOOR_W = 0.8;
const DOOR_H = 1.6;

/**
 * Splits the door into planks (in the door pivot's space) and blasts them into the house:
 * they fly inward (+Z), spin, drop to the floor, then vanish. Returns the timeline.
 */
export function shatterDoor(pivot, swatch) {
  const group = new Group();
  pivot.add(group);
  const tl = gsap.timeline({ onComplete: () => group.removeFromParent() });

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const w = DOOR_W / COLS - 0.02;
      const h = DOOR_H / ROWS - 0.02;
      const geo = new BoxGeometry(w, h, 0.12);
      swatchUV(geo, swatch);
      const piece = new Mesh(geo, getToonMaterial());
      piece.position.set((c + 0.5) * (DOOR_W / COLS), (r + 0.5) * (DOOR_H / ROWS), 0);
      group.add(piece);

      const dur = 0.55 + Math.random() * 0.25;
      const p = piece.position;
      tl.to(p, { x: p.x + (Math.random() - 0.5) * 1.4, z: 1.4 + Math.random() * 1.6, duration: dur, ease: 'power2.out' }, 0)
        .to(p, { y: p.y + 0.35 + Math.random() * 0.3, duration: dur * 0.35, ease: 'power2.out' }, 0)
        .to(p, { y: 0.06, duration: dur * 0.65, ease: 'bounce.out' }, dur * 0.35)
        .to(piece.rotation, {
          x: (Math.random() - 0.5) * 7, y: (Math.random() - 0.5) * 7, z: (Math.random() - 0.5) * 7,
          duration: dur, ease: 'power2.out',
        }, 0)
        .to(piece.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35 }, dur + 0.6);
    }
  }
  return tl;
}
