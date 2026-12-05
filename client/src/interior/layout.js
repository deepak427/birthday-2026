/**
 * Room measurements (world units). Camera looks toward -Z.
 * Back wall front face: z = -3.5 (both rooms). The day 10 party room is wider.
 *
 * The exported objects are MUTATED in place by `useRoom()` (when she enters a house), so
 * every module that imported them sees the current room.
 */
export const WALL_H = 4.4;

/** The big board on the back wall: shows the puzzle first, then her photo (3:2). Same in both rooms. */
export const BOARD = { x: 0, y: 2.5, z: -3.42, w: 4.8, h: 3.2 };

export const ROOM = { kind: 'normal', halfW: 4.6 };
export const MIRROR = {};
export const MIRROR_STAND = {};
export const STAND = {};
export const TABLE = {};
export const FLOOR = {};
export const OBSTACLES = [];
export const SPOTS = {};
/** Day 10: the stage along the back wall, and where he waits on it. */
export const STAGE = { x: 0, z: -2.75, w: 11.6, d: 1.6, h: 0.4 };
export const HIM_SPOT = { x: 4.2, z: -2.7 }; // off to the side: out of the board close-ups
/** Day 10: the easel with the day 9 photo, front right. */
export const EASEL = { x: 4.4, z: 0.9, yaw: -0.45 };

const LAYOUTS = {
  normal: {
    room: { kind: 'normal', halfW: 4.6 },
    mirror: { x: 4.42, y: 1.55, z: -0.9, w: 1.3, h: 1.6 }, // right wall, facing -X
    mirrorStand: { x: 3.55, z: -0.9 },
    stand: { x: -3.1, z: -1.0 }, // beside the board, so she never covers it
    table: { x: -3.6, z: -2.9, top: 0.85 },
    floor: { minX: -4.05, maxX: 4.0, minZ: -3.0, maxZ: 3.4 },
    obstacles: [{ x: -3.6, z: -2.9, r: 0.85 }, { x: 4.1, z: 0.8, r: 0.5 }, { x: -4.1, z: 0.6, r: 0.5 }],
    spots: {
      letter: { x: -3.0, z: -1.9, r: 1.3 },
      mirror: { x: 3.55, z: -0.9, r: 1.1 },
      exit: { x: 0, z: 3.1, r: 1.5 },
    },
  },
  party: {
    room: { kind: 'party', halfW: 6.6 },
    mirror: { x: 6.42, y: 1.55, z: 2.3, w: 1.3, h: 1.6 }, // walls centred at x = +-halfW
    mirrorStand: { x: 5.55, z: 2.3 },
    stand: { x: -3.6, z: -0.4 },
    table: { x: -5.7, z: 1.3, top: 0.85 },
    floor: { minX: -6.0, maxX: 5.95, minZ: -1.5, maxZ: 3.4 }, // the stage step ends at z = -1.6
    obstacles: [{ x: -5.7, z: 1.3, r: 0.85 }, { x: 4.4, z: 0.8, r: 0.65 }], // table, easel
    spots: {
      letter: { x: -4.8, z: 0.7, r: 1.3 },
      mirror: { x: 5.55, z: 2.3, r: 1.1 },
      exit: { x: 0, z: 3.1, r: 1.5 },
    },
  },
};

/** Switches every room measurement to 'normal' or 'party' (day 10). */
export function useRoom(kind) {
  const L = LAYOUTS[kind] ?? LAYOUTS.normal;
  Object.assign(ROOM, L.room);
  Object.assign(MIRROR, L.mirror);
  Object.assign(MIRROR_STAND, L.mirrorStand);
  Object.assign(STAND, L.stand);
  Object.assign(TABLE, L.table);
  Object.assign(FLOOR, L.floor);
  OBSTACLES.splice(0, OBSTACLES.length, ...L.obstacles.map((o) => ({ ...o })));
  for (const k of Object.keys(SPOTS)) delete SPOTS[k];
  for (const [k, v] of Object.entries(L.spots)) SPOTS[k] = { ...v };
}

useRoom('normal');
