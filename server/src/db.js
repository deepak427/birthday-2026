import { MongoClient } from 'mongodb';
import { config } from './config.js';

/**
 * Collections:
 *   days      { _id: day, unlockAt, letter }                                   content (seeded)
 *   questions { _id, subject, time, text, options[5], answer, explain }      question bank (seeded)
 *   progress  { _id: day, solvedAt, attemptId, questionId }                 her acquired days
 *   attempts  { day, questionId, startedAt, deadline, answeredAt, choice, outcome }
 *   player    { _id: 'her', balmAppliedAt, roseAt }
 *   notes     { _id, title, photo, lines[] }                                 letters on their own page (seeded)
 */
const client = new MongoClient(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
let db = null;

export async function connect() {
  if (db) return db;
  await client.connect();
  db = client.db(config.dbName);
  await db.collection('attempts').createIndex({ day: 1, startedAt: -1 });
  return db;
}

export const collections = () => ({
  days: db.collection('days'),
  questions: db.collection('questions'),
  progress: db.collection('progress'),
  attempts: db.collection('attempts'),
  player: db.collection('player'),
  notes: db.collection('notes'),
});

export const close = () => client.close();
