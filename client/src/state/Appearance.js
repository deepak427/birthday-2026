import { api } from '@/net/api.js';
import { gameState } from './GameState.js';

const BALM_MS = 2 * 60 * 1000; // glow lasts 2 minutes
const FADE_IN_MS = 600;
const FADE_OUT_MS = 10 * 1000; // last 10 s fade back to natural

/**
 * Lip balm timing. When she applied it is stored in the DB (player.balmAppliedAt), so the glow
 * survives leaving the house or reloading, and always wears off after 2 minutes.
 */
class Appearance {
  applyBalm() {
    gameState.balmAppliedAt = Date.now(); // glow starts right away
    api.applyBalm().catch((err) => console.warn('[balm] not saved', err.message));
  }

  /** The rose from him (day 10): shown in her hair right away, saved in the DB. */
  giveRose() {
    gameState.hasRose = true;
    api.giveRose().catch((err) => console.warn('[rose] not saved', err.message));
  }

  /** Glow strength 0..1 (fades in on application, fades out at the end). */
  lipGlow() {
    if (!gameState.balmAppliedAt) return 0;
    const elapsed = Date.now() - gameState.balmAppliedAt;
    if (elapsed < 0 || elapsed >= BALM_MS) return 0;
    return Math.min(1, elapsed / FADE_IN_MS, (BALM_MS - elapsed) / FADE_OUT_MS);
  }
}

export const appearance = new Appearance();
