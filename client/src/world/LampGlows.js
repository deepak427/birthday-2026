import { Group, Sprite, SpriteMaterial, AdditiveBlending } from 'three';
import { glowTexture } from '@/fx/glowTexture.js';

/**
 * Warm halos around light points (street-lamp bulbs, fairy lights, candle flames), visible
 * only at night with a soft flicker. `size` = halo size, `color` = glow color.
 */
export class LampGlows {
  constructor(bulbs, { size = 3.2, color = '#ffd88a', strength = 1 } = {}) {
    this.group = new Group();
    this.strength = strength; // < 1 = softer halos
    this.material = new SpriteMaterial({
      map: glowTexture(color), transparent: true, depthWrite: false,
      blending: AdditiveBlending, opacity: 0,
    });
    for (const p of bulbs) {
      const s = new Sprite(this.material);
      s.position.copy(p);
      s.scale.setScalar(size);
      this.group.add(s);
    }
    this.group.visible = false;
  }

  update(amount, t) {
    this.group.visible = amount > 0.01;
    this.material.opacity = this.strength * amount * (0.85 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 2.1) * 0.05);
  }
}
