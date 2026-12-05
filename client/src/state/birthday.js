import { gameState } from './GameState.js';
import { BIRTHDAY_DAY } from '@/data/houses.js';

/** True from 6 Dec 00:00 IST (by the server clock; in dev, `?day=10`). */
export const isBirthday = () => gameState.unlockAt(BIRTHDAY_DAY) <= gameState.now();
