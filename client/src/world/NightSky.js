import {
  Group, Mesh, SphereGeometry, MeshBasicMaterial, Sprite, SpriteMaterial, Points,
  BufferGeometry, BufferAttribute, PointsMaterial, AdditiveBlending, Vector3,
} from 'three';
import { glowTexture } from '@/fx/glowTexture.js';

const MOON_DIST = 160;
const STAR_DIST = 230;
const _up = new Vector3();
const _fwd = new Vector3();
const _right = new Vector3();
const _dir = new Vector3();

/**
 * Moon + stars. Both follow the camera so they always hang in her sky: the moon sits
 * up and ahead, slightly to the right; stars surround everything. `amount` 0..1 fades them.
 */
export class NightSky {
  constructor(scene, rng) {
    this.group = new Group();
    this.moon = new Group();
    this.moon.add(new Mesh(new SphereGeometry(7, 24, 16), new MeshBasicMaterial({ color: '#fff4d6', transparent: true })));
    const halo = new Sprite(new SpriteMaterial({
      map: glowTexture('#fff1c4'), transparent: true, depthWrite: false, blending: AdditiveBlending,
    }));
    halo.scale.setScalar(46);
    this.moon.add(halo);
    this.moonMaterials = this.moon.children.map((c) => c.material);

    this.stars = this.#createStars(rng);
    this.group.add(this.moon, this.stars);
    this.group.visible = false;
    scene.add(this.group);
  }

  #createStars(rng) {
    const COUNT = 600;
    const pos = new Float32Array(COUNT * 3);
    const v = new Vector3();
    for (let i = 0; i < COUNT; i++) {
      v.set(rng() - 0.5, rng() - 0.5, rng() - 0.5).setLength(STAR_DIST);
      pos.set(v.toArray(), i * 3);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    const points = new Points(geo, new PointsMaterial({
      size: 2.2, map: glowTexture('#ffffff'), transparent: true, depthWrite: false,
      blending: AdditiveBlending, sizeAttenuation: true,
    }));
    points.frustumCulled = false;
    return points;
  }

  update(camera, playerPos, amount, t) {
    this.group.visible = amount > 0.01;
    if (!this.group.visible) return;
    this.group.position.copy(camera.position);

    _up.copy(playerPos).normalize();
    camera.getWorldDirection(_fwd);
    _right.crossVectors(_fwd, _up).normalize();
    _dir.copy(_fwd).addScaledVector(_up, 0.75).addScaledVector(_right, 0.45).normalize();
    this.moon.position.copy(_dir).multiplyScalar(MOON_DIST);

    this.moonMaterials.forEach((m) => (m.opacity = amount));
    this.stars.material.opacity = amount * (0.75 + Math.sin(t * 1.7) * 0.12);
  }
}
