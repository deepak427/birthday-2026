import { Vector3 } from 'three';
import { api } from '@/net/api.js';
import { gameState } from '@/state/GameState.js';
import { HIM_SPOT, BOARD } from '@/interior/layout.js';
import { wait } from '@/utils/async.js';
import { TRACKS } from '@/audio/Music.js';

const SONG_MAX_MS = 26000; // the song is ~20 s; if sound is blocked he still stops dancing
const WIDE_AFTER = 7; // seconds of the stage close-up before the camera shows the whole party

/**
/** Day 10, first visit: the song, as she steps through the door (Encounter starts it). */
export function startPartySong(audio) {
  audio.setTrack('birthday', 0.6);
}

/**
 * Day 10 (screen still black): he is already dancing on the stage, so that's the first
 * thing she sees. Only the first time (not yet acquired).
 */
export function prepareParty({ view, audio, conquered }) {
  fetch(TRACKS.story.url).catch(() => {}); // warm the cache: the story song plays after the letter
  if (conquered) return;
  startPartySong(audio); // already playing if she came in through the door (no-op then)
  view.party.him.dancing = true;
}

/**
 * Day 10 inside: no question. First visit: she walks in while he dances to the song; near
 * its end he stops, holds out his hand to stop the music, and the usual music comes back. The board says "Happy Birthday Love". Later visits: he waves.
 * The server marks the day acquired (so the letter can be read).
 */
export async function playParty({ view, audio, day, conquered }) {
  const { party } = view;
  const acquired = conquered ? null : api.celebrate(day).catch((err) => console.warn('[party]', err.message));
  await view.walkIn(HIM_SPOT); // she stops and looks up at him
  await view.focus('stage', 1.2);

  if (conquered) {
    await party.greet();
  } else {
    const nearEnd = audio.untilSongEnd(4.5, SONG_MAX_MS);
    const first = await Promise.race([wait(WIDE_AFTER).then(() => 'wide'), nearEnd.then(() => 'end')]);
    if (first === 'wide') {
      await view.focus('room', 1.4); // the whole party: him dancing, the photos, her watching
      await nearEnd;
      await view.focus('stage', 1.0);
    }
    party.him.dancing = false;
    await wait(0.6);
    party.him.setPose('stop'); // "stop the music"
    audio.setTrack('normal'); // the song fades out, then the usual music comes back
    await wait(1.6);
    party.him.setPose(null);
    if (await acquired) gameState.markConquered(day);
  }

  // The board, close up: "Happy Birthday Love" (then InteriorSession goes back to the room).
  view.faceBoard();
  await view.focus('board', 1.3);
  view.sparkles.burst(new Vector3(BOARD.x, BOARD.y, BOARD.z + 0.5), 60, '#ffd86b', 5);
  audio.sfx('success');
  await wait(2.6);
}
