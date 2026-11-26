import { isTouch } from './labels.js';

/** Phones (not tablets): the game is played sideways. */
export const isPhone = () => isTouch && Math.min(window.screen.width, window.screen.height) < 600;

/**
 * Call inside the "Tap to start" gesture. On Android this goes fullscreen and locks the
 * screen sideways. iPhones can't lock orientation from a web page; there the "turn your
 * phone" overlay (index.html + CSS) asks her to rotate instead. Never throws.
 */
export function enterLandscape() {
  if (!isPhone()) return;
  const root = document.documentElement;
  const request = root.requestFullscreen ?? root.webkitRequestFullscreen;
  if (!request) return;
  Promise.resolve(request.call(root, { navigationUI: 'hide' }))
    .then(() => window.screen.orientation?.lock?.('landscape'))
    .catch(() => { /* not allowed here: the rotate overlay still guides her */ });
}
