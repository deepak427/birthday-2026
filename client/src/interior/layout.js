/**
 * Shared room measurements (world units). Camera looks toward -Z.
 * Back wall front face: z = -3.5. Right wall inner face: x = 4.5. Left wall: x = -4.5.
 */
export const WALL_H = 4.4;

/** The big board on the back wall: shows the puzzle first, then her photo (3:2). */
export const BOARD = { x: 0, y: 2.5, z: -3.42, w: 4.8, h: 3.2 };

/** Mirror on the right wall, facing into the room (-X). `w` runs along Z. */
export const MIRROR = { x: 4.42, y: 1.55, z: -0.9, w: 1.3, h: 1.6 };
/** Where she stands to use it (faces +X). */
export const MIRROR_STAND = { x: 3.55, z: -0.9 };

/** Where she first walks to (beside the board, so she never covers it). */
export const STAND = { x: -3.1, z: -1.0 };

export const TABLE = { x: -3.6, z: -2.9, top: 0.85 };

/** Walkable floor rectangle and round obstacles she can't walk through. */
export const FLOOR = { minX: -4.05, maxX: 4.0, minZ: -3.0, maxZ: 3.4 };
export const OBSTACLES = [
  { x: TABLE.x, z: TABLE.z, r: 0.85 },
  { x: 4.1, z: 0.8, r: 0.5 }, // plant
  { x: -4.1, z: 0.6, r: 0.5 }, // plant
];

/** Interaction spots: stand within `r` to use them. */
export const SPOTS = {
  letter: { x: TABLE.x + 0.6, z: TABLE.z + 1.0, r: 1.3 },
  mirror: { x: MIRROR_STAND.x, z: MIRROR_STAND.z, r: 1.1 },
  exit: { x: 0, z: 3.1, r: 1.5 },
};
