/**
 * CLI: `npm run seed -w server` inserts missing days/questions into the DB in server/.env;
 *      add `-- --force` to re-write all questions, letters and dates (progress is kept);
 *      add `--db=birthday` to target another database (e.g. the live one).
 *   Examples:
 *     npm run seed -w server -- --force                 (local test DB)
 *     npm run seed -w server -- --force --db=birthday   (her real DB, used by the live site)
 */
const dbArg = process.argv.find((a) => a.startsWith('--db='));
if (dbArg) process.env.MONGODB_DB = dbArg.slice(5);
const force = process.argv.includes('--force');

// Imported after MONGODB_DB is set, so the config picks up --db.
const { connect, close } = await import('../db.js');
const { seedContent } = await import('./seed.js');
const { config } = await import('../config.js');

try {
  await connect();
  const r = await seedContent({ force });
  console.log(`[seed] db "${config.dbName}": days ${r.days}, questions ${r.questions} written${force ? `, ${r.removed} removed (force)` : ''}`);
} catch (err) {
  console.error('[seed] failed:', err.message);
  process.exitCode = 1;
} finally {
  await close();
}
