import { Vector3 } from 'three';
import { Character } from './Character.js';
import { LOOKS } from '@/data/characters.js';
import { appearance } from '@/state/Appearance.js';

export class Player {
  constructor(lookId = 'her') {
    this.character = new Character(LOOKS[lookId]);
    this.character.lipGlowSource = () => appearance.lipGlow();
    this.object = this.character.object;
    this.moving = false;
    this.facing = new Vector3(0, 0, -1); // tangent-plane heading
    this.lift = 0; // extra height above ground (jumps, being thrown out)
    this.autoSpeed = null; // when set, drives the walk animation during cutscenes
  }

  get position() {
    return this.object.position;
  }

  get quaternion() {
    return this.object.quaternion;
  }
}
