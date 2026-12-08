import { collections } from '../db.js';
import { config } from '../config.js';
import { HttpError } from '../http.js';

/** 'locked' (not its day yet) | 'available' (open, not solved) | 'conquered' (solved) */
const stateOf = (day, solved, now) =>
  solved.has(day._id) ? 'conquered' : now >= day.unlockAt.getTime() ? 'available' : 'locked';

async function solvedDays() {
  const rows = await collections().progress.find({}, { projection: { _id: 1 } }).toArray();
  return new Set(rows.map((r) => r._id));
}

async function getDay(dayNum) {
  const day = await collections().days.findOne({ _id: dayNum });
  if (!day) throw new HttpError(404, 'no_such_day');
  return day;
}

/** Everything the client needs to draw the houses. No answers, no letters. */
export async function getState(now) {
  const [days, solved, player] = await Promise.all([
    collections().days.find({}, { projection: { unlockAt: 1 } }).sort({ _id: 1 }).toArray(),
    solvedDays(),
    collections().player.findOne({ _id: 'her' }),
  ]);
  return {
    now,
    days: days.map((d) => ({ day: d._id, unlockAt: d.unlockAt.getTime(), state: stateOf(d, solved, now) })),
    hasRose: Boolean(player?.roseAt), // he gave her the rose (day 10); she keeps it in her hair
    // How long ago (real time) she applied lip balm; relative, so device clocks don't matter.
    balmAgeMs: player?.balmAppliedAt ? Date.now() - player.balmAppliedAt.getTime() : null,
  };
}

const sample = (match) =>
  collections().questions.aggregate([{ $match: match }, { $sample: { size: 1 } }]).next();

/**
 * Random question from the shared bank, for any house:
 * 1. one she has never been shown, else 2. one she hasn't solved yet, else 3. any.
 */
async function pickQuestion() {
  const { attempts, progress } = collections();
  const [seen, solved] = await Promise.all([
    attempts.distinct('questionId'),
    progress.distinct('questionId'),
  ]);
  const q = (await sample({ _id: { $nin: seen } }))
    ?? (await sample({ _id: { $nin: solved } }))
    ?? (await sample({}));
  if (!q) throw new HttpError(500, 'no_questions');
  return q;
}

/** Her birthday: no question in this house, she only has to get there (see celebrate). */
export const PARTY_DAY = 10;

/** Starts a timed attempt for an unlocked, not yet acquired day. Never sends the answer. */
export async function startAttempt(dayNum, now) {
  const day = await getDay(dayNum);
  const state = stateOf(day, await solvedDays(), now);
  if (state === 'locked') throw new HttpError(403, 'day_locked');
  if (state === 'conquered') throw new HttpError(409, 'already_solved');
  if (dayNum === PARTY_DAY) throw new HttpError(409, 'no_puzzle_today');

  const q = await pickQuestion();
  const startedAt = new Date();
  const { insertedId } = await collections().attempts.insertOne({
    day: dayNum,
    questionId: q._id,
    startedAt,
    deadline: new Date(startedAt.getTime() + q.time * 1000),
    answeredAt: null,
    choice: null,
    outcome: null,
  });
  return {
    attemptId: insertedId.toString(),
    day: dayNum,
    subject: q.subject,
    time: q.time,
    question: { text: q.text, options: q.options },
    // Testing aid: only with ALLOW_DEBUG=true (never in production).
    ...(config.allowDebug ? { debugAnswer: q.answer } : {}),
  };
}

/**
 * Checks an answer on the server. `choice` = 0..4, or null when her time ran out.
 * Answers after the deadline (plus a little network grace) count as 'timeout'.
 */
export async function answerAttempt(attemptId, choice) {
  const { attempts, questions, progress } = collections();
  const attempt = await attempts.findOne({ _id: attemptId });
  if (!attempt) throw new HttpError(404, 'no_such_attempt');
  if (attempt.outcome) throw new HttpError(409, 'already_answered');

  const q = await questions.findOne({ _id: attempt.questionId });
  if (!q) throw new HttpError(410, 'question_removed');
  const late = Date.now() > attempt.deadline.getTime() + config.answerGraceMs;
  const outcome = choice === null || late ? 'timeout' : choice === q.answer ? 'correct' : 'wrong';

  const res = await attempts.updateOne(
    { _id: attemptId, outcome: null }, // guards against double submits
    { $set: { outcome, choice, answeredAt: new Date() } },
  );
  if (!res.modifiedCount) throw new HttpError(409, 'already_answered');
  if (outcome === 'correct') {
    await progress.updateOne(
      { _id: attempt.day },
      { $setOnInsert: { solvedAt: new Date(), attemptId, questionId: q._id } }, // permanent
      { upsert: true },
    );
  }
  // The correct option is only revealed when she got it right.
  return outcome === 'correct'
    ? { outcome, answer: q.answer, explain: q.explain }
    : { outcome };
}

/** The birthday house is acquired by arriving at the party (once it has opened). */
export async function celebrate(dayNum, now) {
  if (dayNum !== PARTY_DAY) throw new HttpError(403, 'not_a_party_day');
  const day = await getDay(dayNum);
  if (stateOf(day, await solvedDays(), now) === 'locked') throw new HttpError(403, 'day_locked');
  await collections().progress.updateOne(
    { _id: dayNum }, { $setOnInsert: { solvedAt: new Date(), celebrated: true } }, { upsert: true },
  );
  return { state: 'conquered' };
}

/** The day's letter, only once that day is conquered. */
export async function getLetter(dayNum) {
  const [day, solved] = await Promise.all([getDay(dayNum), solvedDays()]);
  if (!solved.has(dayNum)) throw new HttpError(403, 'not_solved_yet');
  return day.letter;
}

export async function applyBalm() {
  const balmAppliedAt = new Date();
  await collections().player.updateOne({ _id: 'her' }, { $set: { balmAppliedAt } }, { upsert: true });
  return { balmAppliedAt: balmAppliedAt.getTime() };
}

/** He gave her the rose (first time only; stays forever). */
export async function giveRose() {
  await collections().player.updateOne(
    { _id: 'her' }, { $min: { roseAt: new Date() } }, { upsert: true }, // keeps the first time
  );
  return { hasRose: true };
}

/** A letter on its own page (e.g. /birthday). */
export async function getNote(id) {
  const note = await collections().notes.findOne({ _id: id }, { projection: { _id: 0 } });
  if (!note) throw new HttpError(404, 'no_such_note');
  return note;
}

/** Debug only: wipes her progress (content stays). */
export async function resetProgress() {
  const { progress, attempts, player } = collections();
  await Promise.all([progress.deleteMany({}), attempts.deleteMany({}), player.deleteMany({})]);
}
