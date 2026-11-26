import { Vector3 } from 'three';
import { BOARD, MIRROR, MIRROR_STAND } from './layout.js';

/** Room half-width the camera may show; on narrow screens the camera pans to follow her. */
export const ROOM_HALF_W = 4.6;

/**
 * Camera framings for the room, computed for the current screen aspect.
 * room   = the dollhouse room like a stage (on portrait screens: closer, and it pans)
 * board  = close-up of a rect on the back wall (`rect` = { w, h, y }: the board, the
 *          puzzle sheet, or the photo itself, so each fills the screen as much as it can)
 * mirror = over-the-shoulder view of her at the mirror
 */
export function cameraPose(name, aspect, fov, rect = BOARD) {
  const tanHalf = Math.tan((fov * Math.PI) / 360);

  if (name === 'board') {
    const margin = aspect < 1 ? 0.18 : 0.35;
    const halfW = rect.w / 2 + margin;
    const halfH = rect.h / 2 + 0.25;
    const dist = Math.max(halfW / (aspect * tanHalf), halfH / tanHalf);
    const y = rect.y ?? BOARD.y;
    return {
      pos: new Vector3(BOARD.x, y, BOARD.z + dist),
      target: new Vector3(BOARD.x, y, BOARD.z),
    };
  }

  if (name === 'mirror') {
    // Over her left shoulder toward the right-wall mirror, so both she and her reflection show.
    const target = new Vector3((MIRROR.x + MIRROR_STAND.x) / 2, 1.55, MIRROR.z);
    const offset = new Vector3(-2.6, 0.55, 1.9).multiplyScalar(Math.max(1, 1.15 / aspect));
    return { pos: target.clone().add(offset), target };
  }

  // room. Wide screens: fit the full room width (never closer than 7.5).
  // Portrait: a closer view (she stays a good size) that pans sideways after her.
  const dist = aspect >= 1
    ? Math.min(18, Math.max(7.5, 4.8 / (aspect * tanHalf)))
    : 10.5 + (1 - aspect) * 3;
  return {
    pos: new Vector3(0, 2.2 + dist * 0.07, dist),
    target: new Vector3(0, 1.8, -1.5),
  };
}

/** How far sideways the room camera may pan on this screen (0 when the room fits). */
export function roomPanLimit(aspect, fov) {
  const tanHalf = Math.tan((fov * Math.PI) / 360);
  const dist = cameraPose('room', aspect, fov).pos.z - -1.5; // distance to the look-at point
  return Math.max(0, ROOM_HALF_W - dist * tanHalf * aspect);
}
