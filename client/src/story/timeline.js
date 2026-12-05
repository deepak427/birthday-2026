import { field } from './scenes/field.js';
import { park } from './scenes/park.js';
import { ride } from './scenes/ride.js';
import { kitchen } from './scenes/kitchen.js';
import { rooftop } from './scenes/rooftop.js';
import { family } from './scenes/family.js';
import { bench } from './scenes/bench.js';

/**
 * The day 10 story, timed to "Sunflower" (story.mp3, 2:41). All times are seconds into the
 * song. Before the first scene her eyes are closed (black) with the opening line.
 */
export const STORY_END = 161;
export const EYES_OPEN = [10, 12.5]; // she opens her eyes in the dream

/** `from` = when the set appears; its own time starts there. */
export const SCENES = [
  { from: 9, build: field },
  { from: 35, build: park },
  { from: 55, build: ride },
  { from: 75, build: kitchen },
  { from: 95, build: rooftop },
  { from: 115, build: family },
  { from: 140, build: bench },
];

/**
 * How each set hands over to the next (Zach King style: the motion or an object carries you
 * through; one hard cut on the beat). `half` = seconds on each side of the cut. The sets'
 * camera moves are written to meet these (e.g. ride ends on the headlight, kitchen starts on
 * the tawa).
 *   whip:   a fast pan, out of one set and into the next
 *   wipe:   leaves sweep across the lens
 *   zoom:   punch into a light, a flash, and out of the next
 *   window: into the kitchen window... out of the night sky
 *   cut:    sharp cut
 *   sky:    up into the sky, a warm light leak (years pass), down to the lake
 */
export const TRANSITIONS = [
  { at: 35, type: 'whip', half: 0.45 },
  { at: 55, type: 'wipe', half: 0.5 },
  { at: 75, type: 'zoom', half: 0.6 },
  { at: 95, type: 'window', half: 0.7 },
  { at: 115, type: 'cut', half: 0 },
  { at: 140, type: 'sky', half: 1.1 },
];
export const FINAL_FADE = [157.6, 160.8];

export const CAPTIONS = [
  { from: 1.2, to: 9.4, style: 'title', text: 'If only we were together\u2026' },
  { from: 16, to: 24, text: "We'd walk without counting the minutes" },
  { from: 38.5, to: 47, text: "I'd feed you Maggi in the park, one bite at a time" },
  { from: 58, to: 67, text: 'Every road would be our road', sub: '(obviously, after I had learnt to ride the bike)' },
  { from: 78, to: 86, text: 'Home would smell of burnt roti and laughter', sub: "(as I don't know how to make roti yet)" },
  { from: 98, to: 107, text: "We'd fall asleep counting stars" },
  { from: 124, to: 133, text: 'And they (our kids) would ask, "Papa, why always Pulse and Crax?"' },
  { from: 145.5, to: 152.4, style: 'big', text: 'Happy Birthday, Moti \u{1F49B}', sub: 'I wish all of this comes true\u2026' },
  { from: 152.8, to: 157.8, style: 'big', text: '\u2026in our next life.' }, // as the camera rises to the sun
];