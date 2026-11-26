import { BufferGeometry, BufferAttribute, Points, PointsMaterial, AdditiveBlending, Color, Vector3 } from 'three';

const MAX = 400;
const _g = new Vector3();

/** Pooled glowing particles. `radial` = fall toward the planet center, else straight down. */
export class SparkleBurst {
  constructor(parent, { radial = true } = {}) {
    this.radial = radial;
    this.pos = new Float32Array(MAX * 3);
    this.col = new Float32Array(MAX * 3);
    this.vel = new Float32Array(MAX * 3);
    this.base = new Float32Array(MAX * 3);
    this.life = new Float32Array(MAX);
    this.next = 0;

    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new BufferAttribute(this.col, 3));
    this.points = new Points(
      geo,
      new PointsMaterial({
        size: 0.22, vertexColors: true, transparent: true, depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    this.points.frustumCulled = false;
    parent.add(this.points);
  }

  /** Emits `count` particles from `origin` (Vector3) with the given color and speed. */
  burst(origin, count = 30, color = '#ffd86b', speed = 3) {
    const c = new Color(color);
    for (let n = 0; n < count; n++) {
      const i = this.next;
      this.next = (this.next + 1) % MAX;
      this.pos.set([origin.x, origin.y, origin.z], i * 3);
      this.base.set([c.r, c.g, c.b], i * 3);
      const v = new Vector3(Math.random() - 0.5, Math.random() - 0.1, Math.random() - 0.5)
        .normalize()
        .multiplyScalar(speed * (0.4 + Math.random() * 0.8));
      this.vel.set([v.x, v.y, v.z], i * 3);
      this.life[i] = 0.7 + Math.random() * 0.7;
    }
  }

  update(dt) {
    for (let i = 0; i < MAX; i++) {
      const l = this.life[i];
      if (l <= 0) {
        this.col[i * 3] = this.col[i * 3 + 1] = this.col[i * 3 + 2] = 0;
        continue;
      }
      this.life[i] = l - dt;
      const o = i * 3;
      if (this.radial) {
        _g.set(this.pos[o], this.pos[o + 1], this.pos[o + 2]).normalize().multiplyScalar(-4 * dt);
        this.vel[o] += _g.x; this.vel[o + 1] += _g.y; this.vel[o + 2] += _g.z;
      } else {
        this.vel[o + 1] -= 4 * dt;
      }
      for (let k = 0; k < 3; k++) {
        this.pos[o + k] += this.vel[o + k] * dt;
        this.col[o + k] = this.base[o + k] * Math.min(1, l * 1.5);
      }
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }
}
