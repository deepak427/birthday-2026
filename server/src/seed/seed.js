import { collections } from '../db.js';
import { buildDays, buildQuestions, NOTES } from '../content/index.js';

/** Upserts docs: inserts missing ones, or (force) overwrites their content. */
async function upsertAll(collection, docs, force, unset) {
  let written = 0;
  for (const { _id, ...content } of docs) {
    const update = force
      ? { $set: content, ...(unset ? { $unset: unset } : {}) }
      : { $setOnInsert: content };
    const res = await collection.updateOne({ _id }, update, { upsert: true });
    if (res.upsertedCount || res.modifiedCount) written++;
  }
  return written;
}

/**
 * Writes content into the DB: `days` (unlock time + letter), `questions` (the bank) and
 * `notes` (letters on their own page, e.g. /birthday).
 * - default: only inserts what is missing (safe on every server start)
 * - force:   overwrites content (after you edit questions, letters or dates) and removes
 *            questions that were deleted from the files
 * Never touches `progress`, `attempts` or `player`.
 */
export async function seedContent({ force = false } = {}) {
  const { days, questions, notes } = collections();
  const dayDocs = buildDays();
  const questionDocs = buildQuestions();
  // Old layout kept questions inside each day; drop those fields when forcing.
  const daysWritten = await upsertAll(days, dayDocs, force, { subject: '', time: '', questions: '' });
  const questionsWritten = await upsertAll(questions, questionDocs, force);
  await upsertAll(notes, NOTES, force);
  let removed = 0;
  if (force) {
    const ids = questionDocs.map((q) => q._id);
    removed = (await questions.deleteMany({ _id: { $nin: ids } })).deletedCount;
  }
  return { days: `${daysWritten}/${dayDocs.length}`, questions: `${questionsWritten}/${questionDocs.length}`, removed };
}
