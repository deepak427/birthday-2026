import { Game } from '@/core/Game.js';
import { gameState } from '@/state/GameState.js';
import { loadPhoto } from '@/interior/photos.js';
import { Loader } from '@/ui/Loader.js';
import { enterLandscape } from '@/ui/landscape.js';

const DAYS = 10;
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

/**
 * Loading screen (bear + deer) stays up until everything is ready:
 * her progress from the server, the world, all photos, the music, compiled shaders.
 */
async function boot() {
  const loader = new Loader();

  loader.set(0.08, 'Waking up the little planet\u2026');
  try {
    await gameState.load();
  } catch (err) {
    console.error('[boot] server unreachable', err);
    loader.fail("Couldn't reach the game server. Please check the internet and reload \u2661");
    return;
  }

  loader.set(0.25, 'Planting trees and building houses\u2026');
  await nextFrame(); // let the message paint before the heavy build
  const game = new Game(document.getElementById('game'));

  let photos = 0;
  loader.set(0.45, 'Hanging up the photos\u2026');
  await Promise.all(Array.from({ length: DAYS }, (_, i) =>
    loadPhoto(i + 1).then(() => loader.set(0.45 + (++photos / DAYS) * 0.35))));

  loader.set(0.85, 'Tuning the music\u2026');
  await game.audio.preloadMusic();

  loader.set(0.95, 'Almost there\u2026');
  await nextFrame();
  game.warmUp();
  game.start();
  await nextFrame();

  loader.onStart = () => {
    game.audio.startMusic(); // inside her tap: phones allow sound now
    enterLandscape(); // Android: fullscreen + sideways (iPhone: rotate overlay)
  };
  await loader.waitForStart();
  game.input.clearPresses();
  loader.hide();

  if (import.meta.hot) import.meta.hot.dispose(() => game.dispose());
}

boot();
