import { Group, Sprite, SpriteMaterial, AdditiveBlending } from 'three';
import { glowTexture } from '@/fx/glowTexture.js';

/** Warm halos around every street-lamp bulb, visible only at night (with a soft flicker). */
export class LampGlows {
  constructor(bulbs) {
    this.group = new Group();
    this.material = new SpriteMaterial({
      map: glowTexture('#ffd88a'), transparent: true, depthWrite: false,
      blending: AdditiveBlending, opacity: 0,
    });
    for (const p of bulbs) {
      const s = new Sprite(this.material);
      s.position.copy(p);
      s.scale.setScalar(3.2);
      this.group.add(s);
    }
    this.group.visible = false;
  }

  update(amount, t) {
    this.group.visible = amount > 0.01;
    this.material.opacity = amount * (0.85 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 2.1) * 0.05);
  }
}
