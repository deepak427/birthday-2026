/**
 * Days that show a video (public/assets/photos/dayNN.mp4) instead of a photo.
 * If the .mp4 is missing, that day falls back to its .webp photo.
 */
export const VIDEO_DAYS = [6];

/** The birthday: party wear, the birthday song, and the rose instead of the usual carry. */
export const BIRTHDAY_DAY = 10;
/** Play the birthday song (audio/bgm-day10.mp3) on day 10. Off for now: bgm.mp3 everywhere. */
export const USE_BIRTHDAY_SONG = false;

/** Rooms get a mirror (lip balm) from this day on, this day included. */
export const MIRROR_FROM_DAY = 5;

/**
 * The 10 puzzle houses. `ring` = distance from the biome center as a fraction of its radius,
 * `az` = compass angle in radians (placement auto-shifts if the spot is blocked).
 *   Days 1-5: neighborhood (start) | 6-7: plaza | 8: forest | 9: beach | 10: secret grove
 */
export const HOUSES = [
  { day: 1, biome: 'neighborhood', ring: 0.62, az: 0.6, wall: 'wallCream', roof: 'roofRed' },
  { day: 2, biome: 'neighborhood', ring: 0.62, az: 2.4, wall: 'wallPink', roof: 'roofBlue' },
  { day: 3, biome: 'neighborhood', ring: 0.62, az: 3.6, wall: 'wallYellow', roof: 'roofTeal' },
  { day: 4, biome: 'neighborhood', ring: 0.62, az: 4.8, wall: 'wallBlue', roof: 'roofRed' },
  { day: 5, biome: 'neighborhood', ring: 0.62, az: 6.0, wall: 'wallCream', roof: 'roofPurple' },
  { day: 6, biome: 'plaza', ring: 0.8, az: 2.6, wall: 'wallPink', roof: 'roofTeal' },
  { day: 7, biome: 'plaza', ring: 0.8, az: 5.4, wall: 'wallYellow', roof: 'roofBlue' },
  { day: 8, biome: 'forest', ring: 0.8, az: 1.2, wall: 'wallBlue', roof: 'roofPurple' },
  { day: 9, biome: 'beach', ring: 0.8, az: 3.8, wall: 'wallCream', roof: 'roofTeal' },
  { day: 10, biome: 'secret', ring: 0.35, az: 0.5, wall: 'wallPink', roof: 'roofPurple', beacon: true },
];
