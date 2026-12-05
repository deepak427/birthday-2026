/**
 * Talks to the game server (server/). All rules live there: unlock times, answers, progress.
 * In dev, Vite proxies /api to localhost:8787. Set VITE_API_URL when the API is hosted elsewhere.
 */
const BASE = import.meta.env.VITE_API_URL ?? '/api';

// Dev-only time travel: ?day=N pretends day N has opened (the server must have ALLOW_DEBUG=true).
const params = new URLSearchParams(window.location.search);
const debugDay = import.meta.env.DEV ? params.get('day') : null;
export const wantsReset = import.meta.env.DEV && params.has('reset');

export class ApiError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

async function request(method, path, body) {
  const headers = { 'content-type': 'application/json' };
  if (debugDay) headers['x-debug-day'] = debugDay;
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'offline');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? 'server_error');
  return data;
}

export const api = {
  /** { now, days: [{ day, unlockAt, state }], balmAppliedAt } */
  state: () => request('GET', '/state'),
  /** { attemptId, day, subject, time, question: { text, options } } */
  startAttempt: (day) => request('POST', `/days/${day}/attempts`),
  /** { outcome: 'correct' | 'wrong' | 'timeout', answer?, explain? } */
  answer: (attemptId, choice) => request('POST', `/attempts/${attemptId}/answer`, { choice }),
  /** Day 10 only: acquired by arriving at the party (no question). */
  celebrate: (day) => request('POST', `/days/${day}/celebrate`),
  letter: (day) => request('GET', `/days/${day}/letter`),
  applyBalm: () => request('POST', '/balm'),
  giveRose: () => request('POST', '/rose'),
  resetProgress: () => request('POST', '/debug/reset'),
};
