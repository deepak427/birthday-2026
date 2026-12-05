/**
 * Day 10 only, on the database in MONGODB_DB (or --db=...). Touches nothing else.
 *   --status   show day 10's record and whether the rose was given (read-only)
 *   --backup   save day 10's record + the rose state to scripts/day10-backup.json
 *   --reset    make day 10 fresh again: not acquired, no rose yet (days 1-9 untouched)
 *   --restore  put day 10's record + rose state back exactly as in the backup
 * Usage: node --env-file=.env scripts/day10.js --status --db=birthday
 */
import { readFile, writeFile } from 'node:fs/promises';
import { MongoClient } from 'mongodb';

const DAY = 10;
const FILE = new URL('./day10-backup.json', import.meta.url);
const arg = (name) => process.argv.includes(`--${name}`);
const dbName = process.argv.find((a) => a.startsWith('--db='))?.slice(5) ?? process.env.MONGODB_DB;

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(dbName);
const progress = db.collection('progress');
const player = db.collection('player');

const snapshot = async () => ({
  progress: await progress.findOne({ _id: DAY }),
  roseAt: (await player.findOne({ _id: 'her' }))?.roseAt ?? null,
});

try {
  console.log(`[day10] db "${dbName}"`);
  if (arg('backup')) {
    await writeFile(FILE, JSON.stringify(await snapshot(), null, 2));
    console.log('[day10] backup saved to scripts/day10-backup.json');
  }
  if (arg('reset')) {
    await progress.deleteOne({ _id: DAY });
    await player.updateOne({ _id: 'her' }, { $unset: { roseAt: '' } });
    console.log('[day10] reset: day 10 not acquired, no rose yet');
  }
  if (arg('restore')) {
    const saved = JSON.parse(await readFile(FILE, 'utf8'));
    await progress.deleteOne({ _id: DAY });
    if (saved.progress) {
      const { solvedAt, attemptId, ...rest } = saved.progress;
      await progress.insertOne({
        ...rest,
        solvedAt: new Date(solvedAt),
        ...(attemptId ? { attemptId: new (await import('mongodb')).ObjectId(attemptId) } : {}),
      });
    }
    await player.updateOne(
      { _id: 'her' },
      saved.roseAt ? { $set: { roseAt: new Date(saved.roseAt) } } : { $unset: { roseAt: '' } },
    );
    console.log('[day10] restored from backup');
  }
  const now = await snapshot();
  console.log('[day10] now:', now.progress ? `acquired ${now.progress.solvedAt.toISOString()}` : 'not acquired',
    '| rose:', now.roseAt ? now.roseAt.toISOString() : 'not given');
} finally {
  await client.close();
}
