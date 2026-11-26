/**
 * CLI: `npm run seed -w server` inserts missing days/questions;
 *      `npm run seed -w server -- --force` re-writes all questions, letters and dates
 *      (her progress is kept).
 */
import { connect, close } from '../db.js';
import { seedContent } from './seed.js';

const force = process.argv.includes('--force');
try {
  await connect();
  const r = await seedContent({ force });
  console.log(`[seed] days ${r.days}, questions ${r.questions} written${force ? `, ${r.removed} removed (force)` : ''}`);
} catch (err) {
  console.error('[seed] failed:', err.message);
  process.exitCode = 1;
} finally {
  await close();
}
