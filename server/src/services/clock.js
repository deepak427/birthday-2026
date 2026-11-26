import { config } from '../config.js';
import { unlockAt, TOTAL_DAYS } from '../content/index.js';

/**
 * Server time is the only clock that matters (her phone's clock can't unlock days early).
 * With ALLOW_DEBUG=true, the `x-debug-day: N` header pretends day N has just opened.
 */
export function nowFor(req) {
  if (config.allowDebug) {
    const day = Number(req.get('x-debug-day'));
    if (Number.isInteger(day) && day >= 1 && day <= TOTAL_DAYS) return unlockAt(day).getTime() + 1000;
  }
  return Date.now();
}
