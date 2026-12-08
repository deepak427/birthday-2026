import { LETTERS } from './letters.js';

export { buildQuestions } from './questions/index.js';
export { NOTES } from './notes.js';

export const TOTAL_DAYS = 10;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Day 1 opens 27 Nov 2026, 00:00 IST (= 26 Nov 18:30 UTC); one more house each midnight IST. */
const FIRST_UNLOCK_UTC = Date.UTC(2026, 10, 26, 18, 30);

export const unlockAt = (day) => new Date(FIRST_UNLOCK_UTC + (day - 1) * DAY_MS);

/** The documents written to the `days` collection: when it opens + its letter. */
export function buildDays() {
  return Array.from({ length: TOTAL_DAYS }, (_, i) => {
    const day = i + 1;
    if (!LETTERS[day]) throw new Error(`content: no letter for day ${day}`);
    return { _id: day, unlockAt: unlockAt(day), letter: LETTERS[day] };
  });
}
