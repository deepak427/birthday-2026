import { Group, Mesh, Vector3 } from 'three';
import { config } from '@/core/config.js';
import { getToonMaterial } from '@/rendering/ToonMaterial.js';
import { createTerrainGeometry, terrainHeight, WATER_LEVEL } from './terrain.js';
import { PlanetCollider } from './PlanetCollider.js';
import { createContext } from './WorldContext.js';
import { buildBiomes } from './biomes/index.js';
import { batchGroup } from './builders/batch.js';
import { createWater } from './Water.js';
import { createClouds } from './Clouds.js';

const _dir = new Vector3();

/** The whole world: terrain, water, batched decor, landmarks, clouds. */
export class Planet {
  constructor() {
    this.object = new Group();
    this.ctx = createContext();
    this.landmarks = this.ctx.landmarks;

    this.terrain = new Mesh(createTerrainGeometry(), getToonMaterial());
    this.water = createWater();
    this.clouds = createClouds(this.ctx.rng);
    buildBiomes(this.ctx);

    this.object.add(
      this.terrain,
      this.water.mesh,
      batchGroup(this.ctx.decor),
      this.ctx.special,
      this.clouds.object,
    );
    this.collider = new PlanetCollider(this.terrain);
  }

  /** The 10 puzzle houses (PuzzleHouse instances), ordered by day. */
  get houses() {
    return this.landmarks.houses;
  }

  update(dt) {
    this.water.update(dt);
    this.clouds.update(dt);
  }

  /** Places an entity (player, NPC) on the surface. Options as in WorldContext.place. */
  placeEntity(object, dir, opts = {}) {
    return this.ctx.place(object, dir, { parent: this.ctx.special, ...opts });
  }

  /** Distance from the center to the ground below `position`. */
  groundRadius(position) {
    return this.collider.groundRadius(position) ?? config.planetRadius;
  }

  /** True if a camera at `position` would sit inside a tree crown or building. */
  isViewBlocked(position, margin = 1.9) {
    _dir.copy(position).normalize();
    return this.ctx.isBlocked(_dir, margin);
  }

  /** False for deep water or solid props. `margin` is the walker's radius. */
  isWalkable(position, margin = 0.35) {
    _dir.copy(position).normalize();
    return terrainHeight(_dir) > WATER_LEVEL + 0.1 && !this.ctx.isBlocked(_dir, margin);
  }
}
