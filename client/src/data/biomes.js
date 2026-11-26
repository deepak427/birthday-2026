/**
 * Zones on the planet. lat/lon/radius are in degrees (1 degree ~ 0.87 world units).
 * `terrain`: { level } flattens/lowers the ground to that height, { add } raises it.
 */
/** Where she starts. The area around it is kept clear of trees and props. */
export const SPAWN = { lat: -3, lon: 2 };

export const BIOMES = {
  neighborhood: { lat: 0, lon: 0, radius: 16, terrain: { level: 0.4 } },
  plaza: { lat: 6, lon: 34, radius: 13, terrain: { level: 0.4 } },
  forest: { lat: -8, lon: 100, radius: 22 },
  beach: { lat: -6, lon: 190, radius: 20, terrain: { level: -2.4 } },
  lookout: { lat: 48, lon: 60, radius: 10, terrain: { add: 3 } },
  secret: { lat: -52, lon: 295, radius: 10, terrain: { level: 0.5 } },
};
