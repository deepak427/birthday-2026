import { Group, Vector3 } from 'three';
import { createHouse } from '@/world/props/house.js';
import { DoorRig } from './DoorRig.js';
import { HouseMarker } from './HouseMarker.js';
import { Plaque } from './Plaque.js';

const DOOR_OFFSET = 1.62; // door plane distance from the house center
const DOOR_COLOR = { locked: 'stoneDark', available: 'woodDark', conquered: 'pink' };
const LOCK_KIND = { locked: 'sealed', available: 'pickable', conquered: null };

/** One of the 10 daily puzzle houses. Local -Z is the front (door side). */
export class PuzzleHouse {
  constructor({ day, wall, roof, beacon = false }) {
    this.day = day;
    this.wallColor = wall;
    this.state = 'locked';
    this.object = new Group();
    this.door = new DoorRig();
    this.marker = new HouseMarker(beacon);
    this.plaque = new Plaque(day);
    this.object.add(createHouse({ wall, roof, door: false }), this.door.pivot, this.plaque.mesh, this.marker.group);
    this.setState('locked');
  }

  /**
   * locked    = not its day yet: silver lock that can't be picked
   * available = open but not solved yet (never tried, wrong or timed out): gold lock to pick
   * conquered = solved: no lock, the door opens by itself
   */
  setState(state, unlockAt) {
    this.state = state;
    this.door.setColor(DOOR_COLOR[state]);
    this.door.setLock(LOCK_KIND[state]);
    this.marker.setState(state);
    this.plaque.setState(state, unlockAt);
  }

  /** Unit vector pointing out of the door (world space). */
  frontDir(out = new Vector3()) {
    return out.set(0, 0, -1).applyQuaternion(this.object.quaternion);
  }

  /** World position of the doorway at ground level. */
  doorPoint(out = new Vector3()) {
    return out.copy(this.object.position).addScaledVector(this.frontDir(), DOOR_OFFSET);
  }

  update(dt) {
    this.marker.update(dt);
  }
}
