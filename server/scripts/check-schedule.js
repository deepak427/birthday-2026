/**
 * Read-only check of the unlock rules against the real DB, at chosen moments in IST.
 * Usage: node --env-file=.env scripts/check-schedule.js
 */
import { connect, close } from '../src/db.js';
import { getState } from '../src/services/game.js';

const ist = (iso) => Date.parse(`${iso}+05:30`);
const MOMENTS = [
  ['26 Nov 23:59 IST', ist('2026-11-26T23:59:00')],
  ['27 Nov 00:00 IST', ist('2026-11-27T00:00:00')],
  ['27 Nov 09:00 IST', ist('2026-11-27T09:00:00')],
  ['28 Nov 23:59 IST', ist('2026-11-28T23:59:00')],
  ['29 Nov 00:00 IST', ist('2026-11-29T00:00:00')],
  [' 5 Dec 23:59 IST', ist('2026-12-05T23:59:00')],
  [' 6 Dec 00:00 IST', ist('2026-12-06T00:00:00')],
];

try {
  await connect();
  for (const [label, now] of MOMENTS) {
    const { days } = await getState(now);
    const open = days.filter((d) => d.state !== 'locked').map((d) => d.day);
    console.log(`${label}  ${days.map((d) => d.state[0]).join('')}  open: ${open.join(',') || 'none'}`);
  }
  console.log('(l = locked, a = unlocked not acquired, c = acquired)');
} finally {
  await close();
}
