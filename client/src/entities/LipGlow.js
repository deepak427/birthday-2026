import { Mesh, MeshBasicMaterial, SphereGeometry, Color } from 'three';
import { getToonMaterial } from '@/rendering/ToonMaterial.js';

const NATURAL = new Color('#c97c72');
const BALM = new Color('#ff5f8f');
const SHIMMER = new Color('#ffc2d6');
const shineGeo = new SphereGeometry(0.012, 8, 6);

/**
 * Switches the lips between their normal toon color and a glossy, gently pulsing glow.
 * `update(dt, strength)` with strength 0 (natural) to 1 (fresh lip balm).
 */
export class LipGlow {
  constructor(lips) {
    this.lips = lips;
    this.material = new MeshBasicMaterial({ color: NATURAL.clone() });
    this.shine = new Mesh(shineGeo, new MeshBasicMaterial({ color: '#ffffff', transparent: true }));
    this.shine.position.set(0.018, -0.052, -0.012); // glossy highlight on the lower lip
    this.shine.scale.set(1.4, 0.6, 0.6);
    this.shine.visible = false;
    lips.add(this.shine);
    this.t = 0;
  }

  update(dt, strength) {
    this.t += dt;
    const on = strength > 0.001;
    this.lips.material = on ? this.material : getToonMaterial();
    this.shine.visible = on;
    if (!on) return;
    const pulse = 0.5 + 0.5 * Math.sin(this.t * 3.5);
    this.material.color.copy(BALM).lerp(SHIMMER, pulse * 0.35);
    this.material.color.lerp(NATURAL, 1 - strength);
    this.shine.material.opacity = strength * (0.55 + 0.45 * pulse);
  }
}
