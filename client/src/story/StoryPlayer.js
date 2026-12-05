import { lighting } from '@/rendering/lighting.js';
import { StoryOverlay } from './StoryOverlay.js';
import { StoryView } from './StoryView.js';
import { ramp } from './shots.js';
import {
  STORY_END, EYES_OPEN, SCENES, TRANSITIONS, FINAL_FADE, CAPTIONS,
} from './timeline.js';

const NO_SONG_AFTER = 4; // s without the song playing: run on the clock instead (sound blocked)
const WHIP = 1.35; // radians the camera swings in a whip pan
const easeIn = (x) => x * x * x;
const easeOut = (x) => 1 - (1 - x) ** 3;

/**
 * Day 10, after the letter: she closes her eyes in the room, "Sunflower" fades in, and the
 * story of how we could be plays (story/timeline.js). Then she opens her eyes in the room
 * again and the usual music comes back. Timed by the song itself, so it stays in sync.
 */
export class StoryPlayer {
  constructor({ game, audio, ui }) {
    Object.assign(this, { game, audio });
    this.view = new StoryView();
    this.overlay = new StoryOverlay(ui);
    this.done = null;
  }

  /** `beforeWake` runs while her eyes are still closed, back in the room. */
  async play({ beforeWake } = {}) {
    const { overlay, audio, game, view } = this;
    const saved = saveLighting();
    overlay.mount();
    document.body.classList.add('story-on'); // hides the joystick, buttons and HUD
    audio.setTrack('story', 1.0); // the room music fades as her eyes close; the song fades in
    await overlay.closeEyes();
    Object.assign(this, { t: 0, waited: 0, onClock: false, index: -1 });
    game.setView('story');
    await new Promise((resolve) => (this.done = resolve));

    view.clear();
    restoreLighting(saved);
    game.setView('interior');
    overlay.setBlack(0);
    overlay.setGlow(0);
    overlay.setCaption(null, 0);
    overlay.setLids(1);
    beforeWake?.();
    audio.setTrack('normal', 1.5);
    await overlay.openEyes(); // back in the party room
    overlay.unmount();
    document.body.classList.remove('story-on');
  }

  /** Called every frame while the story is on screen. */
  update(dt) {
    if (!this.done) return;
    const song = this.audio.songTime('story');
    if (!this.onClock && song > 0.05) this.t = song;
    else if (this.onClock || (this.waited += dt) > NO_SONG_AFTER) {
      this.onClock = true;
      this.t += dt;
    }
    const { t } = this;
    let index = -1;
    SCENES.forEach((s, i) => t >= s.from && (index = i));
    if (index !== this.index) {
      this.index = index;
      if (index >= 0) this.view.show(SCENES[index].build);
    }
    if (index >= 0) this.view.frame(t - SCENES[index].from, dt);
    this.#overlay(t);
    if (t >= STORY_END || song === Infinity) {
      const finish = this.done;
      this.done = null;
      finish();
    }
  }

  /** The hand-over between two sets, around each cut (see TRANSITIONS). */
  #transition(t) {
    const { view, overlay } = this;
    view.whip = 0;
    view.zoom = 1;
    const tr = TRANSITIONS.find((x) => x.half > 0 && Math.abs(t - x.at) < x.half);
    if (!tr) return overlay.setFx(null, 0);
    const u = (t - tr.at) / tr.half; // -1 .. 0 (cut) .. 1
    const peak = 1 - Math.abs(u);
    switch (tr.type) {
      case 'whip':
        view.whip = u < 0 ? -WHIP * easeIn(u + 1) : WHIP * (1 - easeOut(u));
        return overlay.setFx('streak', ramp(peak, 0.2, 0.9));
      case 'wipe':
        return overlay.setFx('leaves', 1, u * 120);
      case 'zoom':
        view.zoom = 1 + 2.6 * peak * peak;
        return overlay.setFx('flash', ramp(peak, 0.45, 0.95));
      case 'window':
        return overlay.setFx('night', ramp(peak, 0.35, 0.95));
      default: // sky
        return overlay.setFx('leak', ramp(peak, 0.25, 0.9));
    }
  }

  render(renderer) {
    this.view.render(renderer);
  }

  #overlay(t) {
    const { overlay } = this;
    overlay.setLids(1 - ramp(t, ...EYES_OPEN));
    overlay.setGlow(ramp(t, 8.6, 10) * (1 - ramp(t, 10.6, 12.8)) * 0.85); // light as her eyes open
    overlay.setBlack(ramp(t, ...FINAL_FADE));
    this.#transition(t);
    const cap = CAPTIONS.find((c) => t >= c.from && t <= c.to) ?? null;
    const fade = cap ? Math.min(ramp(t, cap.from, cap.from + 0.9), 1 - ramp(t, cap.to - 0.9, cap.to)) : 0;
    overlay.setCaption(cap, fade);
  }
}

function saveLighting() {
  return {
    direction: lighting.direction.clone(), warm: lighting.warm.clone(),
    cool: lighting.cool.clone(), night: lighting.night.value,
  };
}

function restoreLighting(s) {
  lighting.direction.copy(s.direction);
  lighting.warm.copy(s.warm);
  lighting.cool.copy(s.cool);
  lighting.night.value = s.night;
}
