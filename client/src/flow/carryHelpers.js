import { Vector3, Quaternion, Matrix4 } from 'three';
import { surfaceUp, projectOnTangent, orientationFromUp } from '@/math/sphere.js';
import { findPath } from '@/world/pathfind.js';

const _up = new Vector3();
const _m = new Matrix4();
const _pos = new Vector3();
const _quat = new Quaternion();
const _scale = new Vector3();
const SHOT_DISTANCE = 4.6;
const SHOT_HEIGHT = 1.7;

/**
 * Where she lies in his arms, in his local space (bridal carry): lying across his forearms,
 * head to his left, facing up toward him. Her scale undoes his so she keeps her size.
 */
export function carriedLocal(hisScale) {
  const basis = new Matrix4().makeBasis(
    new Vector3(0, 0, 1), // her right  -> his back
    new Vector3(-0.96, 0.28, 0).normalize(), // her up (head) -> his left, a little raised
    new Vector3(0.28, 0.96, 0).normalize().negate(), // her back -> down onto his arms
  );
  const q = new Quaternion().setFromRotationMatrix(basis);
  const s = 1 / hisScale;
  return new Matrix4().compose(new Vector3(0.62, 0.98, -0.34), q, new Vector3(s, s, s));
}

/** Her world transform while carried (`blend` 0 = standing where she was, 1 = in his arms). */
export function applyCarry(player, him, local, standPos, standQuat, blend) {
  him.object.updateMatrixWorld();
  _m.multiplyMatrices(him.object.matrixWorld, local).decompose(_pos, _quat, _scale);
  player.object.position.lerpVectors(standPos, _pos, blend);
  player.object.quaternion.slerpQuaternions(standQuat, _quat, blend);
  player.object.scale.setScalar(1);
}

/**
 * A camera "subject" between the two of them, turned so the camera looks at them from the
 * side (both faces in view), a little toward her front. Picks a side where the camera isn't
 * inside a lamp, tree or house: near side, far side, then over his shoulder at her face.
 */
export function twoShot(her, him, camera, planet, prefer = null) {
  const shot = { position: new Vector3(), quaternion: new Quaternion(), moving: false };
  const frame = () => {
    shot.position.lerpVectors(her.position, him.position, 0.5);
    surfaceUp(shot.position, _up);
    const along = projectOnTangent(him.position.clone().sub(her.position), _up).normalize();
    return { along, side: new Vector3().crossVectors(_up, along) };
  };
  // choose once: [side weight, along weight] of the camera direction
  const { along, side } = frame();
  // `prefer`: a direction the camera should come from (e.g. the open front of a house)
  const ref = prefer ?? camera.position.clone().sub(shot.position);
  const near = Math.sign(ref.dot(side)) || 1;
  const options = [[near, 0.35], [-near, 0.35], [0.4, 1], [-0.4, 1]];
  const spot = (s, a) => shot.position.clone()
    .addScaledVector(side.clone().multiplyScalar(s).addScaledVector(along, a).normalize(), SHOT_DISTANCE)
    .addScaledVector(_up, SHOT_HEIGHT);
  const [ws, wa] = options.find(([s, a]) => !planet.isViewBlocked(spot(s, a), 1.0)) ?? options[0];

  shot.update = () => {
    const f = frame();
    const behind = f.side.multiplyScalar(ws).addScaledVector(f.along, wa).normalize();
    orientationFromUp(_up, behind.negate(), shot.quaternion); // camera sits on the +Z ("behind") side
  };
  shot.update();
  return shot;
}

/** Puts her down on her feet at `point`, facing `facing`. */
export function standAt(player, point, facing) {
  player.carried = false;
  player.position.copy(point);
  player.facing.copy(facing);
  orientationFromUp(surfaceUp(point, _up), facing, player.quaternion);
}

/** Route on walkable ground from where he is to her door (straight line if none is found). */
export const routeTo = (planet, him, target) =>
  findPath(planet, him.position.clone(), target) ?? [him.position.clone(), target];

/** World point `height` above someone's feet. */
export const above = (who, height) =>
  who.position.clone().addScaledVector(surfaceUp(who.position, new Vector3()), height);
