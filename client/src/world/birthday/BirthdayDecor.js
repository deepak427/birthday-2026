import { Group, Vector3 } from 'three';
import { config } from '@/core/config.js';
import { latLonToDir, offsetDir } from '@/math/sphere.js';
import { SPAWN } from '@/data/biomes.js';
import { BIRTHDAY_DAY } from '@/data/houses.js';
import { LampGlows } from '@/world/LampGlows.js';
import { findPath } from '@/world/pathfind.js';
import { createBalloons, createBanner, createCake, createPole, createLantern, POLE_TOP } from './decorProps.js';
import { createBunting } from './Bunting.js';
import { Confetti } from './Confetti.js';

const R = config.planetRadius;
const BANNER_TEXT = 'Happy Birthday, Jyoti! \u{1F382}';
const LANTERN_EVERY = 7; // units along the way
const BALLOONS_EVERY = 3; // every 3rd lantern spot also gets a balloon bunch (other side)
const _p = new Vector3();

/**
 * Day 10 decorations, building up toward her house: a light touch at the start, soft paper
 * lanterns (and a few balloons) beside the path, and the day 10 house dressed up most:
 * banner, cake, pennant strings along its sides, balloons all around. Nothing crosses the
 * walk or the camera's view of the door; tall things get small colliders so the camera
 * pulls in instead of passing through them. Built once, the first time it's the birthday.
 */
export class BirthdayDecor {
  constructor({ planet, scene }) {
    this.planet = planet;
    this.balloons = [];
    this.lights = []; // fairy bulbs
    this.lanterns = []; // lantern + candle glows
    this.t = 0;
    const spawn = latLonToDir(SPAWN.lat, SPAWN.lon);
    const house = planet.houses.find((h) => h.day === BIRTHDAY_DAY);

    // start: just two small bunches off to the sides (his spot is at az 1.9)
    for (const az of [0.6, 3.7]) this.#balloons(this.#free(spawn, [3.8, 4.4], [az], 0.5));
    if (house) {
      this.#alongTheWay(spawn, house);
      this.#house(house);
    }

    this.glow = new Group();
    this.fairy = new LampGlows(this.lights, { size: 0.55, color: '#fff0c8', strength: 0.7 });
    this.warm = new LampGlows(this.lanterns, { size: 1.3, color: '#ffd9a0', strength: 0.7 });
    this.glow.add(this.fairy.group, this.warm.group);
    this.confetti = new Confetti();
    scene.add(this.glow, this.confetti.points);
  }

  /** Lanterns beside the real path, alternating sides; skips the start and the house area. */
  #alongTheWay(spawn, house) {
    const target = house.doorPoint().addScaledVector(house.frontDir(), 2.3);
    const route = findPath(this.planet, spawn.clone().multiplyScalar(R), target);
    if (!route) return;
    let walked = 0;
    let next = 6;
    let n = 0;
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1];
      const b = route[i];
      const seg = a.distanceTo(b);
      while (walked + seg >= next) {
        const p = a.clone().lerp(b, (next - walked) / seg);
        if (p.distanceTo(target) > 9) {
          const across = new Vector3().crossVectors(b.clone().sub(a), p).normalize();
          const sideSign = n % 2 ? 1 : -1;
          this.#lantern(p.clone().addScaledVector(across, 1.9 * sideSign).normalize());
          if (n % BALLOONS_EVERY === 1) this.#balloons(this.#walkable(p.clone().addScaledVector(across, -2.6 * sideSign).normalize(), 0.4));
          n++;
        }
        next += LANTERN_EVERY;
      }
      walked += seg;
    }
  }

  /** The day 10 house: the most decorated spot on the planet. */
  #house(house) {
    const door = house.doorPoint();
    const front = house.frontDir();
    const side = new Vector3().crossVectors(front, door.clone().normalize()).normalize();
    const at = (f, s) => door.clone().addScaledVector(front, f).addScaledVector(side, s).normalize();

    // banner off to one side, angled toward her as she arrives (not across her way in)
    for (const s of [4.6, -4.6]) {
      const dir = this.#walkable(at(5.5, s), 2.4);
      if (!dir) continue;
      const banner = createBanner(BANNER_TEXT);
      this.planet.placeEntity(banner, dir, { facing: at(14, 0) });
      banner.updateMatrixWorld(true);
      for (const p of banner.userData.poles) this.#block(banner.localToWorld(p.clone()), 0.25);
      break;
    }

    // the cake beside the door, clear of where the two of them stand on day 10
    for (const s of [-3.4, 3.4, -4.2]) {
      const dir = this.#walkable(at(3.0, s), 1.2);
      if (!dir) continue;
      const cake = createCake();
      this.planet.placeEntity(cake, dir, { facing: at(8, 0), collide: 1.05 });
      cake.updateMatrixWorld(true);
      for (const f of cake.userData.flames) this.lanterns.push(cake.localToWorld(f.clone()));
      break;
    }

    // pennant strings along both sides of the house (front corner -> back corner)
    for (const s of [3.3, -3.3]) {
      const a = this.#pole(at(1.0, s));
      const b = this.#pole(at(-3.2, s));
      if (a && b) this.#string(a, b, s > 0 ? 0 : 3);
    }

    // balloons all around the house
    for (const [f, s] of [[2.2, 2.4], [2.2, -2.4], [0.2, 4.0], [0.2, -4.0], [-2.4, 4.2], [-2.4, -4.2], [-5.0, 2.0], [-5.0, -2.0]]) {
      this.#balloons(this.#walkable(at(f, s), 0.3));
    }
  }

  /** A free, dry spot near `center` at one of `dists` (units) / `azs`. */
  #free(center, dists, azs, margin) {
    for (const d of dists) {
      for (const az of azs) {
        for (const nudge of [0, 0.35, -0.35]) {
          const dir = this.#walkable(offsetDir(center, d / R, az + nudge), margin);
          if (dir) return dir;
        }
      }
    }
    return null;
  }

  #walkable(dir, margin) {
    return this.planet.isWalkable(_p.copy(dir).multiplyScalar(R + 1), margin) ? dir : null;
  }

  #lantern(dir) {
    if (!this.#walkable(dir, 0.3)) return;
    const lantern = createLantern(this.planet.ctx.rng);
    this.planet.placeEntity(lantern, dir, {});
    lantern.updateMatrixWorld(true);
    this.lanterns.push(lantern.localToWorld(lantern.userData.light.clone()));
    this.#block(lantern.position, 0.15);
  }

  #balloons(dir) {
    if (!dir) return;
    const b = createBalloons(this.planet.ctx.rng);
    this.planet.placeEntity(b, dir, {});
    this.#block(b.position, 0.45); // the camera pulls in instead of passing through them
    this.balloons.push(b);
  }

  #pole(dir) {
    if (!this.#walkable(dir, 0.25)) return null;
    const pole = createPole();
    this.planet.placeEntity(pole, dir, { yaw: 0 });
    pole.updateMatrixWorld(true);
    this.#block(pole.position, 0.15);
    return pole.localToWorld(new Vector3(0, POLE_TOP, 0));
  }

  #string(a, b, offset) {
    const { mesh, bulbs } = createBunting(a, b, offset);
    this.planet.ctx.special.add(mesh);
    this.lights.push(...bulbs);
  }

  #block(point, radius) {
    this.planet.ctx.colliders.push({ dir: point.clone().normalize(), ang: radius / R });
  }

  update(dt, night, player) {
    this.t += dt;
    for (const b of this.balloons) {
      const s = b.userData.sway + this.t;
      b.children[0].rotation.set(Math.sin(s * 0.9) * 0.05, 0, Math.cos(s * 0.7) * 0.06);
    }
    this.fairy.update(night, this.t);
    this.warm.update(night, this.t * 1.3);
    this.confetti.update(dt, player);
  }
}
