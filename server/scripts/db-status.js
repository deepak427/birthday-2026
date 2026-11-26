/**
 * Read-only overview of the test DB and her real DB.
 * Usage (from server/): node --env-file=.env scripts/db-status.js
 */
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
for (const name of ['birthday_dev', 'birthday']) {
  const db = client.db(name);
  const [days, questions, solved, attempts] = await Promise.all([
    db.collection('days').countDocuments(),
    db.collection('questions').countDocuments(),
    db.collection('progress').find({}, { projection: { _id: 1 } }).toArray(),
    db.collection('attempts').countDocuments(),
  ]);
  const day1 = await db.collection('days').findOne({ _id: 1 });
  console.log(`${name.padEnd(13)} days ${days}, questions ${questions}, acquired [${solved.map((s) => s._id).join(',')}], attempts ${attempts}, day 1 letter: "${day1?.letter?.lines?.[0] ?? '-'}"`);
}
await client.close();
