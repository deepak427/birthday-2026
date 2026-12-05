import { Group, Vector3 } from 'three';
import { Character } from '@/entities/Character.js';
import { LOOKS } from '@/data/characters.js';
import { damp } from '@/math/damp.js';
import { wait } from '@/utils/async.js';
import { buildPartyDecor, createEasel, EASEL_PHOTO } from './partyDecor.js';
import { GalleryFrame } from './GalleryFrame.js';
import { loadPhoto } from './photos.js';
import { ROOM, STAGE, HIM_SPOT, EASEL } from './layout.js';

const HIM_SCALE = 1.25 * 1.1; // room scale of her, and he is a little taller
const FRAME_COLORS = ['pastelPink', 'pastelLilac', 'pastelMint', 'pastelPeach', 'pastelBlue', 'pastelYellow'];
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const BESIDE = 1.0; // how far to her left he walks, hand in hand
const _beside = new Vector3();

/**
 * Days 1-9 around the room, in order: left wall, back wall beside the board, right wall,
 * then an easel at the front. Day 8 (the blank sky) is left out: it looked like an empty frame. Side-wall frames stay toward the back, where the wide room
 * camera still sees them. [day, x, y, z, yaw]; x = null for the easel.
 */
const GALLERY = (halfW) => [
  [1, -halfW + 0.13, 2.35, -0.8, Math.PI / 2],
  [2, -halfW + 0.13, 2.35, -2.3, Math.PI / 2],
  [3, -5.15, 3.3, -3.46, 0],
  [4, -3.75, 3.3, -3.46, 0],
  [5, 3.75, 3.3, -3.46, 0],
  [6, 5.15, 3.3, -3.46, 0],
  [7, halfW - 0.13, 2.35, -2.3, -Math.PI / 2],
  [9, null],
];

/**
 * The day 10 room: the wide decorated party room (partyDecor.js), a small gallery of every
 * photo and video so far, and him waiting on the stage. Built once, the first time it's needed.
 */
export class PartyRoom {
  constructor() {
    this.group = new Group();
    this.decor = null;
    this.frames = [];
    this.him = new Character(LOOKS.himParty);
    this.him.object.scale.setScalar(HIM_SCALE);
    this.group.add(this.him.object);
    this.visit = 0;
    this.together = false; // after the story: hand in hand, he walks wherever she walks
  }

  /** Call after useRoom('party'). Every real photo and video of days 1-9 is on the walls. */
  enter(wallColor) {
    if (!this.decor) this.#build(wallColor);
    const visit = ++this.visit;
    for (const { day, frame } of this.frames) {
      loadPhoto(day).then((tex) => visit === this.visit && frame.set(tex)); // preloaded at boot
    }
    const { object } = this.him;
    object.position.set(HIM_SPOT.x, STAGE.h, HIM_SPOT.z);
    object.rotation.set(0, Math.PI, 0); // toward the doorway, where she comes in
    this.him.wave = false;
    this.him.dancing = false;
    this.together = false;
    this.him.setPose(null);
  }

  /** After the story: he stands at her left (her = her object), holding her hand. */
  standWith(her) {
    this.together = true;
    this.him.object.position.copy(this.#besideHer(her));
    this.him.object.rotation.y = her.rotation.y;
    this.him.setPose('holdHand'); // his right hand in her left
  }

  /** He waves at her, then opens his arms wide (the camera is on the stage meanwhile). */
  async greet() {
    this.him.wave = true;
    await wait(1.6);
    this.him.wave = false;
    this.him.setPose('srk');
    await wait(1.8);
    this.him.setPose(null);
  }

  /** Stops gallery videos (when she leaves). */
  pause() {
    this.visit++;
    for (const { frame } of this.frames) frame.pause();
  }

  /**
   * On the stage he keeps turning to look at her wherever she walks; after the story he
   * walks beside her instead (speed = her walk animation).
   */
  update(dt, her, speed) {
    const { object } = this.him;
    if (this.together) {
      object.position.lerp(this.#besideHer(her), damp(10, dt));
      object.rotation.y += wrapAngle(her.rotation.y - object.rotation.y) * damp(10, dt);
      this.him.update(dt, speed);
      return;
    }
    const { position: p } = her;
    const yaw = Math.atan2(-(p.x - object.position.x), -(p.z - object.position.z));
    object.rotation.y += wrapAngle(yaw - object.rotation.y) * damp(3, dt);
    this.him.update(dt, 0);
  }

  /** The spot at her left side, kept inside the room. */
  #besideHer(her) {
    const yaw = her.rotation.y;
    const lim = ROOM.halfW - 0.45;
    return _beside.set(
      Math.max(-lim, Math.min(lim, her.position.x - Math.cos(yaw) * BESIDE)),
      0,
      Math.max(-1.6, Math.min(3.5, her.position.z + Math.sin(yaw) * BESIDE)),
    );
  }

  #build(wallColor) {
    this.decor = buildPartyDecor(wallColor);
    this.group.add(this.decor);
    GALLERY(ROOM.halfW).forEach(([day, x, y, z, yaw], i) => {
      const small = yaw === 0 || x === null; // back wall and easel
      const frame = new GalleryFrame({ maxW: small ? 1.05 : 1.15, maxH: small ? 0.95 : 1.1, color: FRAME_COLORS[i % FRAME_COLORS.length] });
      if (x === null) {
        const easel = createEasel();
        easel.position.set(EASEL.x, 0, EASEL.z);
        easel.rotation.y = EASEL.yaw;
        frame.group.position.set(0, EASEL_PHOTO.y, EASEL_PHOTO.z);
        frame.group.rotation.x = EASEL_PHOTO.tilt;
        easel.add(frame.group);
        this.group.add(easel);
      } else {
        frame.group.position.set(x, y, z);
        frame.group.rotation.y = yaw;
        this.group.add(frame.group);
      }
      this.frames.push({ day, frame });
    });
  }
}
