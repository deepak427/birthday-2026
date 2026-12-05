import { Scene, PerspectiveCamera, Color, Vector3 } from 'three';
import gsap from 'gsap';
import { Character } from '@/entities/Character.js';
import { LipBalm } from '@/entities/LipBalm.js';
import { LOOKS } from '@/data/characters.js';
import { lighting, setNight } from '@/rendering/lighting.js';
import { appearance } from '@/state/Appearance.js';
import { gameState } from '@/state/GameState.js';
import { isBirthday } from '@/state/birthday.js';
import { SparkleBurst } from '@/fx/SparkleBurst.js';
import { wait } from '@/utils/async.js';
import { buildRoom } from './Room.js';
import { WallClock } from './WallClock.js';
import { PhotoFrame } from './PhotoFrame.js';
import { Mirror } from './Mirror.js';
import { createEnvelope, placeEnvelope, createBalloons, bobBalloons, popIn } from './Extras.js';
import { PartyRoom } from './PartyRoom.js';
import { birthdayCardTexture } from './birthdayCard.js';
import { cameraPose, roomPanLimit } from './cameraPoses.js';
import { damp } from '@/math/damp.js';
import { BOARD, STAND, MIRROR_STAND, useRoom } from './layout.js';
import { MIRROR_FROM_DAY, BIRTHDAY_DAY } from '@/data/houses.js';

const WALK_SPEED = 2.6;
const _look = new Vector3();
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** The room she enters: its own scene and camera, rendered instead of the world. */
export class InteriorView {
  constructor() {
    this.scene = new Scene();
    this.scene.background = new Color('#f9e3d6');
    this.camera = new PerspectiveCamera(45, 1, 0.1, 100);
    this.camPos = new Vector3();
    this.camTarget = new Vector3();
    this.shake = new Vector3();
    this.poseName = 'room';
    this.poseRect = undefined;
    this.pan = 0; // sideways camera offset on narrow screens
    this.panLimit = 0;
    this.room = null;
    this.t = 0;
    this.walking = false;
    this.aspect = 0;

    this.clock = new WallClock();
    this.clock.group.position.set(3.6, 2.9, -3.42); // back wall, right of the board
    this.clock.group.scale.setScalar(0.85);
    this.animSpeed = 0; // walk animation speed while she is moved by the player (RoomRoam)
    this.roam = null; // set by RoomRoam while she walks around freely
    this.frame = new PhotoFrame();
    this.mirror = new Mirror();
    this.envelope = createEnvelope();
    this.balloons = createBalloons();
    this.character = new Character(LOOKS.her);
    this.character.object.scale.setScalar(1.25);
    this.character.lipGlowSource = () => appearance.lipGlow();
    this.party = new PartyRoom(); // day 10 only: added to the scene in begin()
    this.isParty = false;
    this.balm = new LipBalm();
    this.character.hold(this.balm.group);
    this.sparkles = new SparkleBurst(this.scene, { radial: false });
    this.scene.add(
      this.clock.group, this.frame.group, this.mirror.group, this.envelope, this.balloons,
      this.character.object, this.sparkles.points,
    );
  }

  /** Prepares the room for a house (wall color) with her at the entrance. */
  begin(house) {
    if (this.room) {
      this.scene.remove(this.room);
      this.room.traverse((o) => o.geometry?.dispose());
      this.room = null;
    }
    this.scene.remove(this.party.group);
    this.isParty = house.day === BIRTHDAY_DAY;
    useRoom(this.isParty ? 'party' : 'normal'); // before anything reads the layout
    if (this.isParty) {
      this.party.enter(house.wallColor);
      this.scene.add(this.party.group);
    } else {
      this.room = buildRoom(house.wallColor);
      this.scene.add(this.room);
    }
    this.mirror.place();
    placeEnvelope(this.envelope);
    this.clock.group.visible = !this.isParty; // the party room has the gallery there instead
    this.balloons.visible = !this.isParty;
    this.hasMirror = house.day >= MIRROR_FROM_DAY;
    this.mirror.group.visible = this.hasMirror;

    lighting.direction.set(0.3, 0.9, 0.7).normalize();
    setNight(0); // rooms are always cozily lit; the world restores day/night when she leaves
    this.poseName = 'room';
    this.poseRect = undefined;
    this.#snapCamera();
    const ch = this.character;
    ch.setLook(isBirthday() ? LOOKS.herParty : LOOKS.her); // same outfit as outside
    ch.setHairRose(gameState.hasRose);
    ch.holdLeft = false;
    ch.object.position.set(STAND.x, 0, this.#entranceZ());
    this.pan = Math.max(-this.panLimit, Math.min(this.panLimit, STAND.x)); // start on her
    ch.object.rotation.set(0, 0, 0);
    ch.tilt = 0;
    ch.swipe = false;
    ch.setPose(null);
    this.frame.clear(); // curtain down + no photo, before the screen fades in
    if (this.isParty) this.birthdayCard ??= birthdayCardTexture();
    this.frame.setCoverArt(this.isParty ? this.birthdayCard : null); // day 10: no question
    this.balm.group.visible = false;
    this.envelope.visible = false;
    this.roam = null;
    this.animSpeed = 0;
    this.mirror.setActive(false);
    this.clock.stop();
    this.clock.elapsed = 0;
  }

  /**
   * Smoothly moves the camera to a named framing ('room' | 'board' | 'mirror').
   * For 'board', `rect` ({ w, h, y }) is what to fill the screen with (puzzle sheet, photo).
   */
  focus(name, duration = 1.1, rect = undefined) {
    this.poseName = name;
    this.poseRect = rect;
    const { pos, target } = cameraPose(name, this.aspect, this.camera.fov, rect);
    const ease = 'power2.inOut';
    return Promise.all([
      gsap.to(this.camPos, { x: pos.x, y: pos.y, z: pos.z, duration, ease, overwrite: true }),
      gsap.to(this.camTarget, { x: target.x, y: target.y, z: target.z, duration, ease, overwrite: true }),
    ]);
  }

  /** Walks from the doorway to her spot beside the board, then faces it (or `lookAt` {x, z}). */
  async walkIn(lookAt = null) {
    await this.#walkPath([[STAND.x, STAND.z]]);
    const { x, z } = this.character.object.position;
    await this.#face(lookAt ? Math.atan2(-(lookAt.x - x), -(lookAt.z - z)) : 0);
  }

  /** She turns back toward the board. */
  faceBoard() {
    return this.#face(0);
  }

  /** Day 10, after the story: the two of them side by side on the rug, holding hands. */
  standTogether() {
    const ch = this.character;
    ch.object.position.set(-0.5, 0, 1.0);
    ch.object.rotation.y = Math.PI; // facing the camera
    ch.holdLeft = true;
    this.party.standWith(ch.object);
  }

  /** Stops any playing video (board and gallery) when she leaves. */
  pauseMedia() {
    this.frame.pauseMedia();
    this.party.pause();
  }

  /** Thrown out: shakes, then tumbles gently toward the door (past the camera). */
  async eject() {
    await gsap.to(this.shake, { x: 0.12, y: 0.06, duration: 0.05, yoyo: true, repeat: 9 });
    this.shake.set(0, 0, 0);
    const obj = this.character.object;
    const state = { t: 0 };
    const from = obj.position.z;
    const to = this.camPos.z + 1;
    this.character.tilt = 0.5;
    await gsap.to(state, {
      t: 1, duration: 1.1, ease: 'power2.in',
      onUpdate: () => {
        obj.position.z = from + (to - from) * state.t;
        obj.position.y = Math.sin(state.t * Math.PI) * 1.2;
        obj.rotation.y = state.t * 0.8;
      },
    });
  }

  /** At the mirror: steps up to it, takes out her lip balm, applies it watching her reflection. */
  async applyLipBalm(audio) {
    const ch = this.character;
    const back = this.focus('mirror', 1.2);
    await this.#walkPath([[MIRROR_STAND.x, MIRROR_STAND.z]]);
    await this.#face(-Math.PI / 2); // face the right wall
    await back;
    this.mirror.setActive(true);
    await wait(0.4);

    ch.setPose('pocket'); // reach into the kurti pocket
    await wait(0.55);
    await this.balm.show();
    audio.sfx('pop');
    ch.setPose('hold'); // bring it up in front of her
    await wait(0.5);
    await this.balm.uncap();
    await wait(0.15);

    ch.setPose('lips');
    await wait(0.55);
    ch.swipe = true; // glide it across her lips
    await wait(0.6);
    appearance.applyBalm(); // lips glow for the next 2 minutes
    const mouth = ch.object.localToWorld(new Vector3(0, 1.1, -0.3));
    this.sparkles.burst(mouth, 22, '#ff7fa8', 1.6);
    await wait(0.6);
    ch.swipe = false;

    ch.setPose('hold');
    await wait(0.4);
    this.balm.recap();
    await wait(0.2);
    ch.setPose('pocket');
    await wait(0.35);
    await this.balm.hide();
    ch.setPose(null);
    this.sparkles.burst(mouth, 14, '#ffd86b', 1.8);
    audio.sfx('success');
    await wait(1.0);

    this.mirror.setActive(false);
    await this.focus('room', 1.2);
  }

  /** Walks out through the front of the room. */
  async walkOut() {
    const { x } = this.character.object.position;
    await this.#walkPath([[x * 0.3, this.#entranceZ()]]);
  }

  showPhoto(texture, { animate }) {
    this.frame.setPhoto(texture);
    if (!animate) {
      this.frame.cover(false);
      return Promise.resolve();
    }
    this.sparkles.burst(new Vector3(BOARD.x, BOARD.y, BOARD.z + 0.5), 70, '#ffd86b', 5);
    return this.frame.reveal();
  }

  showEnvelope() {
    this.sparkles.burst(this.envelope.position, 16, '#ff9ec0', 2);
    return popIn(this.envelope);
  }

  /** Mirror pass first (if she is at the mirror), then the room. */
  render(renderer) {
    this.mirror.render(renderer, this.scene);
    renderer.render(this.scene, this.camera);
  }

  update(dt) {
    this.t += dt;
    const aspect = window.innerWidth / window.innerHeight;
    if (aspect !== this.aspect) this.#snapCamera();
    // Narrow screens can't show the whole room: pan sideways after her (room view only).
    const want = this.poseName === 'room'
      ? Math.max(-this.panLimit, Math.min(this.panLimit, this.character.object.position.x))
      : 0;
    this.pan += (want - this.pan) * damp(3, dt);
    _look.copy(this.camTarget).x += this.pan;
    this.camera.position.copy(this.camPos).add(this.shake).x += this.pan;
    this.camera.lookAt(_look);
    this.clock.update(dt);
    this.roam?.update(dt);
    this.character.update(dt, this.walking ? 1 : this.animSpeed);
    bobBalloons(this.balloons, this.t);
    if (this.isParty) this.party.update(dt, this.character.object, this.walking ? 1 : this.animSpeed);
    this.sparkles.update(dt);
  }

  /** Front edge of the room, close to the camera, so she walks in from the doorway side. */
  #entranceZ() {
    return Math.min(4.6, cameraPose('room', this.aspect, this.camera.fov).pos.z - 1.2);
  }

  /** Jumps to the current pose (after resize, or when entering). */
  #snapCamera() {
    this.aspect = window.innerWidth / window.innerHeight;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    const { pos, target } = cameraPose(this.poseName, this.aspect, this.camera.fov, this.poseRect);
    this.panLimit = roomPanLimit(this.aspect, this.camera.fov);
    gsap.killTweensOf([this.camPos, this.camTarget]);
    this.camPos.copy(pos);
    this.camTarget.copy(target);
    this.camera.position.copy(pos);
    this.camera.lookAt(target);
  }

  async #face(yaw) {
    const rot = this.character.object.rotation;
    await gsap.to(rot, { y: rot.y + wrapAngle(yaw - rot.y), duration: 0.25 });
  }

  async #walkPath(points) {
    const obj = this.character.object;
    this.walking = true;
    for (const [x, z] of points) {
      const dx = x - obj.position.x;
      const dz = z - obj.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1e-3) continue;
      await this.#face(Math.atan2(-dx, -dz));
      await gsap.to(obj.position, { x, z, duration: dist / WALK_SPEED, ease: 'none' });
    }
    this.walking = false;
  }
}
