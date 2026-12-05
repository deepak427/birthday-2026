import { BufferGeometry, BufferAttribute, Points, PointsMaterial, Color, Vector3 } from 'three';
import { surfaceUp, tangentFromYaw } from '@/math/sphere.js';

const COUNT = 90; // a light sprinkle, not a storm
const RADIUS = 6; // around her
const COLORS = ['#f9c6d8', '#fbe7a6', '#bcd6f5', '#d8c8f0', '#bfe8d2', '#fbd0b4', '#ffffff'].map((c) => new Color(c));
const _up = new Vector3();
const _t = new Vector3();

/** Gentle confetti falling around her wherever she walks (birthday only). */
export class Confetti {
  constructor() {
    this.pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    this.speed = new Float32Array(COUNT);
    this.phase = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      COLORS[i % COLORS.length].toArray(col, i * 3);
      this.speed[i] = 0.35 + Math.random() * 0.4;
      this.phase[i] = Math.random() * 10;
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new BufferAttribute(col, 3));
    this.points = new Points(geo, new PointsMaterial({ size: 0.08, vertexColors: true, transparent: true, opacity: 0.75 }));
    this.points.frustumCulled = false;
    this.seeded = false;
    this.t = 0;
  }

  #respawn(i, around, up, anyHeight) {
    tangentFromYaw(up, Math.random() * Math.PI * 2, _t);
    const p = _t.multiplyScalar(Math.sqrt(Math.random()) * RADIUS).add(around)
      .addScaledVector(up, anyHeight ? 0.5 + Math.random() * 6 : 5 + Math.random() * 2);
    p.toArray(this.pos, i * 3);
  }

  update(dt, player) {
    this.t += dt;
    const her = player.position;
    surfaceUp(her, _up);
    const ground = her.length();
    for (let i = 0; i < COUNT; i++) {
      if (!this.seeded) { this.#respawn(i, her, _up, true); continue; }
      const o = i * 3;
      _t.fromArray(this.pos, o);
      const down = _t.clone().normalize();
      _t.addScaledVector(down, -this.speed[i] * dt); // falls toward the planet's center
      _t.x += Math.sin(this.t * 2 + this.phase[i]) * 0.25 * dt; // flutter
      _t.z += Math.cos(this.t * 1.7 + this.phase[i]) * 0.25 * dt;
      if (_t.length() < ground - 0.2 || _t.distanceTo(her) > RADIUS + 6) this.#respawn(i, her, _up, false);
      else _t.toArray(this.pos, o);
    }
    this.seeded = true;
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}
