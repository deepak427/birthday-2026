import { Color } from 'three';
import { config } from '@/core/config.js';
import { gameState } from '@/state/GameState.js';
import { setNight } from '@/rendering/lighting.js';
import { isBirthday } from '@/state/birthday.js';
import { NightSky } from '@/world/NightSky.js';
import { LampGlows } from '@/world/LampGlows.js';

const HOUR_MS = 3600 * 1000;
const IST_OFFSET_H = 5.5;
const DAY_SKY = new Color(config.sky);
const NIGHT_SKY = new Color('#1f2650');
// the birthday: a soft pink-lavender day sky, and a slightly purple night
const BIRTHDAY_SKY = new Color('#efe8f6');
const BIRTHDAY_NIGHT = new Color('#2a2152');

// Dev only: ?hour=21.5 forces a time of day (IST) to preview night.
const forcedHour = import.meta.env.DEV
  ? Number(new URLSearchParams(window.location.search).get('hour') ?? NaN)
  : NaN;

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** IST hour of day (0..24) from the server-synced clock. */
export function istHour() {
  if (Number.isFinite(forcedHour)) return forcedHour;
  return (((gameState.now() / HOUR_MS + IST_OFFSET_H) % 24) + 24) % 24;
}

/** 0 = day, 1 = night. Dusk 17:30-19:00, dawn 05:30-07:00 (IST). */
export function nightAmount(hour) {
  return hour >= 12 ? smoothstep(17.5, 19, hour) : 1 - smoothstep(5.5, 7, hour);
}

/** Outdoor day/night: tints, sky, moon and stars, glowing lamps and windows. */
export class DayNightSystem {
  constructor({ scene, camera, player, planet }) {
    Object.assign(this, { scene, camera, player });
    this.sky = new NightSky(scene, planet.ctx.rng);
    this.lamps = new LampGlows(planet.landmarks.lamps);
    scene.add(this.lamps.group);
    this.t = 0;
    this.amount = -1;
  }

  update(dt) {
    this.t += dt;
    const amount = nightAmount(istHour());
    const birthday = isBirthday();
    if (Math.abs(amount - this.amount) > 1e-4 || birthday !== this.birthday) {
      this.amount = amount;
      this.birthday = birthday;
      this.scene.background.lerpColors(birthday ? BIRTHDAY_SKY : DAY_SKY, birthday ? BIRTHDAY_NIGHT : NIGHT_SKY, amount);
    }
    setNight(amount); // re-applied every frame: rooms reset it while she's inside
    this.sky.update(this.camera, this.player.position, amount, this.t);
    this.lamps.update(amount, this.t);
  }
}
