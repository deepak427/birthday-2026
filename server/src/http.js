import { ObjectId } from 'mongodb';

/** Error with an HTTP status; the message is a short machine-readable code. */
export class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

/** Wraps async route handlers so thrown errors reach the error middleware. */
export const route = (fn) => (req, res, next) => fn(req, res).catch(next);

export function parseDay(value) {
  const day = Number(value);
  if (!Number.isInteger(day) || day < 1 || day > 31) throw new HttpError(400, 'bad_day');
  return day;
}

export function parseObjectId(value) {
  if (typeof value !== 'string' || !ObjectId.isValid(value)) throw new HttpError(400, 'bad_id');
  return new ObjectId(value);
}

/** null (time ran out) or an integer 0..4. */
export function parseChoice(value) {
  if (value === null) return null;
  if (!Number.isInteger(value) || value < 0 || value > 4) throw new HttpError(400, 'bad_choice');
  return value;
}
