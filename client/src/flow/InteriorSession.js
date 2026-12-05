import { Vector3 } from 'three';
import { api } from '@/net/api.js';
import { gameState } from '@/state/GameState.js';
import { loadPhoto } from '@/interior/photos.js';
import { RoomRoam } from '@/interior/RoomRoam.js';
import { wait } from '@/utils/async.js';
import { prepareParty, playParty } from './partyScene.js';

const OFFLINE_LETTER = {
  title: 'Oops',
  lines: ["The letter couldn't be loaded right now. Check the internet and try again in a moment \u2661"],
};

/**
 * What happens inside a house: puzzle -> photo + song -> envelope appears on the table,
 * then she walks around freely (letter, mirror, door).
 * Returns 'fail' (wrong / timeout: thrown out) or 'left' (walked out herself).
 * The server decides everything: the question, whether the answer is right, the letter.
 */
export class InteriorSession {
  constructor({ view, puzzle, letter, audio, input, prompt, buttons, story }) {
    Object.assign(this, { view, puzzle, letter, audio, input, prompt, buttons, story });
    this.roam = new RoomRoam({ view, input, prompt, buttons, audio });
    this.photo = null;
  }

  /**
   * Sets up the room while the screen is still black. The board is always covered first;
   * the real photo is put in the frame only for an acquired house, otherwise only at the
   * moment the curtain rolls up after a correct answer (see showPhoto).
   */
  async prepare(house, conquered) {
    this.view.begin(house); // curtain down, frame blank
    if (this.view.isParty) return prepareParty({ view: this.view, audio: this.audio, conquered });
    this.photo = await loadPhoto(house.day);
    if (conquered) this.view.frame.setPhoto(this.photo);
  }

  async play(house, conquered) {
    const { view, audio } = this;
    const { day } = house;
    this.storyShown = false; // day 10: the story plays after her first read of the letter, each visit
    if (view.isParty) {
      await playParty({ view, audio, day, conquered }); // day 10: no question
    } else {
      const outcome = await this.#enter(day, conquered);
      if (outcome !== 'correct') return outcome;
    }

    await view.focus('room', 1.4);
    await wait(0.3);
    await view.showEnvelope();
    audio.sfx('pop');

    // Her turn: walk around; nothing opens until she goes there and presses the button.
    await this.roam.run({ openLetter: () => this.#readLetter(day) });
    return 'left';
  }

  /** Normal houses: the photo (acquired) or the puzzle first. 'correct' = go on to the letter. */
  async #enter(day, conquered) {
    const { view, audio } = this;
    await view.walkIn();
    if (conquered) {
      view.frame.cover(false);
      await view.focus('board', 1.2, view.frame.photoRect());
      view.sparkles.burst(new Vector3(0, 2.6, -3.2), 30, '#ffd86b', 4);
      await wait(2.2);
    } else {
      const outcome = await this.#solve(day);
      if (outcome !== 'correct') return outcome === 'error' ? 'left' : 'fail';
      gameState.markConquered(day);
      audio.sfx('success');
      await wait(0.3);
      await view.showPhoto(this.photo, { animate: true });
      await view.focus('board', 1.0, view.frame.photoRect()); // photo fills the screen
      await wait(2.4); // let her look at the photo up close
    }
    return 'correct';
  }

  /** Camera moves up to the board, the server hands out a question, the clock starts. */
  async #solve(day) {
    const { view, audio } = this;
    await view.focus('board', 1.2, this.puzzle.prepare()); // wide board or tall sheet
    let puzzle;
    try {
      puzzle = await api.startAttempt(day);
    } catch (err) {
      console.warn('[puzzle] could not start', err.message);
      await view.focus('room', 0.9);
      return 'error';
    }
    view.clock.start();
    const outcome = await this.puzzle.ask(puzzle, (choice) => api.answer(puzzle.attemptId, choice));
    view.clock.stop();
    if (outcome === 'wrong' || outcome === 'timeout') {
      audio.sfx('fail');
      await view.focus('room', 0.9);
      audio.sfx('whoosh');
      await view.eject();
    } else if (outcome === 'error') {
      await view.focus('room', 0.9);
    }
    return outcome;
  }

  async #readLetter(day) {
    let letter;
    try {
      letter = await api.letter(day);
    } catch {
      letter = OFFLINE_LETTER;
    }
    await this.letter.open(letter);
    if (this.view.isParty && letter !== OFFLINE_LETTER && !this.storyShown) {
      this.storyShown = true;
      // she closes her eyes... (story/StoryPlayer.js), and wakes up hand in hand with him
      await this.story.play({ beforeWake: () => this.view.standTogether() });
    }
  }
}
